// Kinara v3 motion engine. One clock (GSAP ticker) drives Lenis, the cursor, plates and canvases.
// Pattern follows Prompt Base _review/IMMERSION-TEARDOWN.md section 1 (plate shader, idle drift, word reveal).
(function () {
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const E = (window.KE = { RM });
  const gsap = window.gsap;
  if (window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  // ---------- smooth scroll ----------
  E.lenis = null;
  if (!RM && window.Lenis) {
    E.lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 });
    E.lenis.on("scroll", () => window.ScrollTrigger && ScrollTrigger.update());
    gsap.ticker.add((t) => E.lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // ---------- pointer model (low-passed, idle Lissajous drift) ----------
  const P = (E.ptr = { tx: 0, ty: 0, x: 0, y: 0, cx: innerWidth / 2, cy: innerHeight / 2, last: performance.now(), idle: true });
  addEventListener("pointermove", (e) => {
    P.cx = e.clientX; P.cy = e.clientY;
    P.tx = Math.max(-0.92, Math.min(0.92, (e.clientX / innerWidth) * 2 - 1));
    P.ty = Math.max(-0.92, Math.min(0.92, -((e.clientY / innerHeight) * 2 - 1)));
    P.last = performance.now(); P.idle = false;
  }, { passive: true });
  let prev = performance.now();
  gsap.ticker.add(() => {
    const now = performance.now(), dt = Math.min(0.05, (now - prev) / 1000); prev = now;
    if (now - P.last > 3000) { P.idle = true; P.tx = Math.sin(now / 2600) * 0.5; P.ty = Math.sin(now / 3700 + 1.2) * 0.35; }
    const k = 1 - Math.exp(-5 * dt); P.x += (P.tx - P.x) * k; P.y += (P.ty - P.y) * k;
  });

  // ---------- custom cursor: ring + dot with states ----------
  E.cursor = function () {
    if (RM || !matchMedia("(hover: hover) and (pointer: fine)").matches || innerWidth < 900) return;
    const ring = document.createElement("div"), dot = document.createElement("div"), lab = document.createElement("div");
    ring.className = "cur-ring"; dot.className = "cur-dot"; lab.className = "cur-lab";
    document.body.append(ring, dot, lab); document.documentElement.classList.add("has-cursor");
    let rx = innerWidth / 2, ry = innerHeight / 2;
    gsap.ticker.add(() => {
      rx += (P.cx - rx) * 0.18; ry += (P.cy - ry) * 0.18;
      ring.style.transform = `translate3d(${rx}px,${ry}px,0)`; lab.style.transform = `translate3d(${rx}px,${ry}px,0)`;
      dot.style.transform = `translate3d(${P.cx}px,${P.cy}px,0)`;
    });
    document.addEventListener("pointerover", (e) => {
      const t = e.target.closest("[data-cursor],a,button,input,select,label");
      document.documentElement.dataset.cur = t ? (t.dataset.cursor || "link") : "";
      lab.textContent = t && t.dataset.cursorLabel ? t.dataset.cursorLabel : "";
    });
  };

  // ---------- magnetic buttons ----------
  E.magnetic = (sel = "[data-magnetic]") => {
    if (RM) return;
    document.querySelectorAll(sel).forEach((el) => {
      const qx = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3" }), qy = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3" });
      el.addEventListener("pointermove", (e) => { const r = el.getBoundingClientRect(); qx((e.clientX - r.left - r.width / 2) * 0.3); qy((e.clientY - r.top - r.height / 2) * 0.35); });
      el.addEventListener("pointerleave", () => { qx(0); qy(0); });
    });
  };

  // ---------- headline word-mask intro ----------
  E.splitWords = (el) => {
    const txt = el.textContent.trim(); el.setAttribute("aria-label", txt);
    el.innerHTML = txt.split(/\s+/).map((w) => `<span class="w-mask" aria-hidden="true"><span class="w">${w}</span></span>`).join(" ");
    return el.querySelectorAll(".w");
  };
  E.reveal = () => {
    document.querySelectorAll("[data-split]").forEach((el) => {
      const ws = E.splitWords(el);
      if (RM) return;
      gsap.from(ws, { yPercent: 110, duration: 1.05, ease: "power3.out", stagger: 0.06, delay: +(el.dataset.delay || 0),
        scrollTrigger: el.dataset.split === "scroll" ? { trigger: el, start: "top 85%" } : undefined });
    });
    if (RM) return;
    document.querySelectorAll("[data-reveal]").forEach((el) => gsap.from(el, { y: 30, opacity: 0, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%" } }));
    document.querySelectorAll("[data-count]").forEach((el) => {
      const to = +el.dataset.count, o = { v: 0 }, fmt = (v) => (el.dataset.prefix || "") + Math.round(v).toLocaleString("en-IN") + (el.dataset.suffix || "");
      el.textContent = fmt(0);
      gsap.to(o, { v: to, duration: 1.7, ease: "power2.out", onUpdate: () => (el.textContent = fmt(o.v)), scrollTrigger: { trigger: el, start: "top 85%" } });
    });
  };

  // ---------- WebGL2 plate: graded moving image with cursor lens ----------
  const VS = `#version 300 es
  in vec2 p; out vec2 vUv; void main(){ vUv = p*.5+.5; gl_Position = vec4(p,0.,1.); }`;
  const FS = `#version 300 es
  precision highp float; in vec2 vUv; out vec4 o;
  uniform sampler2D uA, uB; uniform float uMix, uTime, uZoom, uDepth, uAb, uHal, uGrain, uVig, uMap, uLensR, uLensOn, uSat, uContrast;
  uniform vec2 uPtr, uRes, uSrc, uFocus; uniform vec3 uShadow, uMid, uHigh, uHalCol;
  float lum(vec3 c){ return dot(c, vec3(.299,.587,.114)); }
  float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
  vec3 src(vec2 uv, float b){ return mix(texture(uA, uv, b).rgb, texture(uB, uv, b).rgb, uMix); }
  void main(){
    float ar = uRes.x/uRes.y, sa = uSrc.x/uSrc.y;
    vec2 s = ar > sa ? vec2(1., sa/ar) : vec2(ar/sa, 1.);
    float z = uZoom*(1.04+.03*sin(uTime*.17));
    vec2 uv = (vUv-.5)*s/z + uFocus; uv.y = 1.-uv.y;
    float l0 = lum(src(uv, 1.)); uv += vec2(uPtr.x, -uPtr.y)*uDepth*(l0-.35);
    vec2 d = vUv-.5; vec2 ab = d*uAb*(.4+dot(d,d)*3.);
    vec3 c = vec3(src(uv+ab,0.).r, src(uv,0.).g, src(uv-ab,0.).b);
    vec3 b = src(uv,4.)*.5 + src(uv,6.)*.5; c += uHalCol*max(lum(b)-.42,0.)*uHal*1.6;
    float L = lum(c); c = (c-.5)*uContrast+.5; c = mix(vec3(L), c, uSat);
    vec3 gm = L<.5 ? mix(uShadow,uMid,L*2.) : mix(uMid,uHigh,(L-.5)*2.); c = mix(c, gm, uMap);
    vec2 q = vUv-(uPtr*.5+.5); q.x *= ar; float lens = smoothstep(uLensR, uLensR*.72, length(q))*uLensOn;
    // inside the lens: a teal duotone (the brand's "Kinara view"), sharper and brighter
    float Ls = lum(src(uv, 0.)); vec3 duo = Ls<.5 ? mix(uShadow, vec3(.11,.42,.40), Ls*2.) : mix(vec3(.11,.42,.40), uHigh, (Ls-.5)*2.);
    c = mix(c, duo, lens*.88);
    float rim = smoothstep(uLensR*.985, uLensR, length(q)) - smoothstep(uLensR, uLensR*1.015, length(q)); c += rim*.12*uLensOn;
    float g = hash(floor(gl_FragCoord.xy/1.5)+floor(uTime*24.)); c += (g-.5)*uGrain*(1.-abs(L-.5)*1.2);
    c *= mix(1., smoothstep(.95,.25,length(d)*1.15), uVig);
    o = vec4(c,1.);
  }`;
  const hex = (h) => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
  E.plate = function (canvas, opts) {
    const o = Object.assign({ zoom: 1, depth: 0.014, ab: 0.0012, hal: 0.5, halCol: "#ffb36b", grain: 0.07, vig: 0.35, map: 0.16, lensR: 0.16, lens: true,
      sat: 0.95, contrast: 1.05, shadow: "#1F2235", mid: "#8a7a63", high: "#F5EFE6", focus: [0.5, 0.5] }, opts);
    const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" });
    const fallback = () => { const m = o.video ? Object.assign(document.createElement("video"), { src: o.video, muted: true, loop: true, autoplay: true, playsInline: true }) : Object.assign(new Image(), { src: o.image, alt: "" });
      m.className = canvas.className; m.style.objectFit = "cover"; m.style.filter = "contrast(1.08) saturate(.92)"; canvas.replaceWith(m); };
    if (!gl || RM) return fallback();
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(x)); return x; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = (n) => gl.getUniformLocation(pr, n);
    const mkTex = (unit) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
    const tA = mkTex(0), tB = mkTex(1); gl.uniform1i(U("uA"), 0); gl.uniform1i(U("uB"), 1);
    const upload = (t, unit, m) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, m); gl.generateMipmap(gl.TEXTURE_2D); };
    let A = null, B = null, srcW = 16, srcH = 9, ready = false, visible = true, isVideo = !!o.video;
    if (isVideo) {
      const mk = () => Object.assign(document.createElement("video"), { src: o.video, muted: true, loop: true, playsInline: true, crossOrigin: "anonymous", preload: "auto" });
      A = mk(); B = mk();
      A.addEventListener("loadeddata", () => { srcW = A.videoWidth; srcH = A.videoHeight; B.currentTime = A.duration / 2; A.play(); B.play(); ready = true; canvas.classList.add("ready"); });
    } else {
      A = new Image(); A.crossOrigin = "anonymous"; A.src = o.image;
      A.onload = () => { srcW = A.naturalWidth; srcH = A.naturalHeight; upload(tA, 0, A); upload(tB, 1, A); ready = true; canvas.classList.add("ready"); };
    }
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (isVideo && A) { visible ? (A.play(), B.play()) : (A.pause(), B.pause()); } }).observe(canvas);
    const resize = () => { const dpr = Math.min(devicePixelRatio, 1.75); canvas.width = canvas.clientWidth * dpr; canvas.height = canvas.clientHeight * dpr; gl.viewport(0, 0, canvas.width, canvas.height); };
    addEventListener("resize", resize); resize();
    const set = () => {
      gl.uniform1f(U("uZoom"), o.zoom); gl.uniform1f(U("uDepth"), o.depth); gl.uniform1f(U("uAb"), o.ab); gl.uniform1f(U("uHal"), o.hal); gl.uniform3fv(U("uHalCol"), hex(o.halCol));
      gl.uniform1f(U("uGrain"), o.grain); gl.uniform1f(U("uVig"), o.vig); gl.uniform1f(U("uMap"), o.map); gl.uniform1f(U("uLensR"), o.lensR); gl.uniform1f(U("uSat"), o.sat); gl.uniform1f(U("uContrast"), o.contrast);
      gl.uniform3fv(U("uShadow"), hex(o.shadow)); gl.uniform3fv(U("uMid"), hex(o.mid)); gl.uniform3fv(U("uHigh"), hex(o.high)); gl.uniform2fv(U("uFocus"), o.focus);
    };
    set();
    const t0 = performance.now();
    gsap.ticker.add(() => {
      if (!ready || !visible) return;
      if (isVideo) { upload(tA, 0, A); upload(tB, 1, B); const D = A.duration || 1, sA = Math.sin(Math.PI * A.currentTime / D) ** 2, sB = Math.sin(Math.PI * B.currentTime / D) ** 2; gl.uniform1f(U("uMix"), sB / (sA + sB + 1e-5)); }
      else gl.uniform1f(U("uMix"), 0);
      gl.uniform1f(U("uTime"), (performance.now() - t0) / 1000); gl.uniform2f(U("uRes"), canvas.width, canvas.height); gl.uniform2f(U("uSrc"), srcW, srcH);
      gl.uniform2f(U("uPtr"), P.x, P.y); gl.uniform1f(U("uLensOn"), o.lens ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    });
    return { set: (n) => { Object.assign(o, n); set(); } };
  };

  // ---------- marquee with scroll-velocity speed ----------
  E.marquee = (sel = "[data-marquee]") => document.querySelectorAll(sel).forEach((el) => {
    const track = el.querySelector(".mq-track"); if (!track || RM) return;
    track.innerHTML += track.innerHTML; let x = 0, v = 1, dir = el.dataset.dir === "rev" ? 1 : -1;
    gsap.ticker.add(() => { const vel = E.lenis ? Math.abs(E.lenis.velocity) : 0; v += ((1 + vel * 0.08) - v) * 0.1; x += dir * v * 0.6; const w = track.scrollWidth / 2; if (x < -w) x += w; if (x > 0) x -= w; track.style.transform = `translate3d(${x}px,0,0)`; });
  });

  // ---------- 3D tilt cards ----------
  E.tilt = (sel = "[data-tilt]") => { if (RM) return; document.querySelectorAll(sel).forEach((el) => {
    const rx = gsap.quickTo(el, "rotationX", { duration: 0.6, ease: "power3" }), ry = gsap.quickTo(el, "rotationY", { duration: 0.6, ease: "power3" });
    el.style.transformPerspective = "900px";
    el.addEventListener("pointermove", (e) => { const r = el.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - 0.5) * 10); rx(-((e.clientY - r.top) / r.height - 0.5) * 10); });
    el.addEventListener("pointerleave", () => { rx(0); ry(0); });
  }); };
})();
