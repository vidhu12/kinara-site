// Kinara site v2: shared layout, bag, drawer, helpers. Everything stays in this browser (localStorage).
(function () {
  const K = window.KINARA;
  const R = window.KINARA_REVIEWS || { items: [] };
  const page = document.body.dataset.page || "";
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const rs = (n) => "₹" + Math.round(n).toLocaleString("en-IN");
  Object.assign(K, {
    esc, rs,
    byId: (id) => K.products.find((p) => p.id === id),
    kitById: (id) => K.kits.find((k) => k.id === id),
    founding: (p) => Math.round(p * (1 - K.preorderOff)),
    kitPairs: (k) => Object.values(k.items).reduce((a, b) => a + b, 0),
    kitSingles: (k) => Object.entries(k.items).reduce((s, [id, n]) => s + K.byId(id).price * n, 0),
  });
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };
  K.store = store;

  // ---------- icons ----------
  const I = {
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></svg>',
    refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/></svg>',
    ruler: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="8" width="20" height="8" rx="2"/><path d="M6 8v3M10 8v4M14 8v3M18 8v4"/></svg>',
    flask: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2h12.4a1.5 1.5 0 0 0 1.3-2L14 9V3"/><path d="M7 15h10"/></svg>',
    truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 5h16v11H9l-5 4z"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    bag: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
  };
  K.icon = I;
  const star = (fill) => `<svg viewBox="0 0 20 20"><path d="M10 1.8l2.5 5.2 5.7.8-4.1 4 1 5.6L10 14.8 4.9 17.4l1-5.6-4.1-4 5.7-.8z" fill="${fill}" stroke="#C98A1E" stroke-width="1"/></svg>`;
  K.stars = (v) => `<span class="stars" aria-label="${v.toFixed(1)} out of 5 stars">${[1, 2, 3, 4, 5].map((i) => star(v >= i - 0.25 ? "#E3A33A" : v >= i - 0.75 ? "url(#half)" : "transparent")).join("")}</span>`;
  K.reviewsFor = (pid) => R.items.filter((r) => !pid || r.p === pid);
  K.ratingOf = (pid) => { const r = K.reviewsFor(pid); return r.length ? { avg: r.reduce((s, x) => s + x.stars, 0) / r.length, n: r.length } : null; };
  K.ratingLine = (pid) => { const r = K.ratingOf(pid); return r ? `<span class="rating">${K.stars(r.avg)} <b>${r.avg.toFixed(1)}</b> (${r.n}) <span class="sample-tag" title="Placeholder reviews for this concept site">sample</span></span>` : ""; };
  K.meter = (level, label) => `<span class="meter" aria-label="Absorbency ${level} of 4">${[1, 2, 3, 4].map((n) => `<i class="${n <= level ? "on" : ""}"></i>`).join("")}${label ? `<b>${label}</b>` : ""}</span>`;
  K.productCard = (p) => `<a class="pcard" href="product.html?id=${p.id}">
    ${p.badge ? `<span class="tag badge">${p.badge}</span>` : ""}
    <div class="ph"><img src="${p.img}" alt="${esc(p.name)}" loading="lazy"><img class="alt" src="${p.imgs[1]}" alt="" loading="lazy"></div>
    <div class="body"><span class="eyebrow" style="margin:0">${p.short}</span><h3>${p.name}</h3>
      ${K.ratingLine(p.id)}
      ${K.meter(p.level, "designed for up to " + p.ml + " ml")}
      <div class="price">${rs(K.founding(p.price))}<s>${rs(p.price)}</s></div>
      <div style="display:flex;justify-content:space-between;align-items:center"><span class="small muted">XS to 4XL</span><span class="swatch-row">${K.colours.map((c) => `<i style="background:${c.hex}"></i>`).join("")}</span></div></div></a>`;
  K.kitCard = (k) => {
    const singles = K.kitSingles(k), pairs = K.kitPairs(k), fp = K.founding(k.price);
    return `<a class="pcard" href="product.html?kit=${k.id}">
      <span class="tag badge ${k.id === "starter" ? "" : "teal"}">${k.id === "starter" ? "Best first order" : "Best value"}</span>
      <div class="ph"><img src="${k.img}" alt="Kinara ${k.name}" loading="lazy"></div>
      <div class="body"><span class="eyebrow" style="margin:0">${k.pairsLabel} · ${rs(fp / pairs)} a pair</span><h3>${k.name}</h3>
      <p class="small muted" style="margin:0">${Object.entries(k.items).map(([id, n]) => `${n} × ${K.byId(id).name.replace("Kinara ", "")}`).join(" · ")}</p>
      <div class="price">${rs(fp)}<s>${rs(k.price)}</s><span class="save">${rs(K.founding(singles) - fp)} less than single pairs</span></div></div></a>`;
  };

  // ---------- layout ----------
  const links = [["shop.html", "Shop", "shop"], ["fit.html", "Find your fit", "fit"], ["care.html", "Washing & drying", "care"], ["trial.html", "60-day trial", "trial"], ["faq.html", "Questions", "faq"]];
  const msgs = [`Pre-orders ship from ${K.shipsFrom} to Bengaluru and Pune`, `Founding price, 15% off, until ${K.foundingEnds}`, `60-day trial: up to 3 pairs refunded, no need to send them back`, `Free delivery above ${rs(K.shipFreeAbove)}`, `<a href="fit.html">Find your size and absorbency in 1 minute</a>`];
  const head = document.createElement("div");
  head.innerHTML = `<a class="sr" href="#main">Skip to content</a>
  <svg width="0" height="0" style="position:absolute"><defs><linearGradient id="half"><stop offset="50%" stop-color="#E3A33A"/><stop offset="50%" stop-color="transparent"/></linearGradient></defs></svg>
  <div class="announce" aria-label="Offers"><div class="track">${[...msgs, ...msgs].map((m) => `<span>${m}</span>`).join("")}</div></div>
  <header class="site"><div class="wrap nav">
    <a class="logo" href="index.html" aria-label="Kinara home"><img src="assets/logo-wordmark.svg" alt="kinara"></a>
    <ul id="navlist">${links.map(([h, t, id]) => `<li><a href="${h}" ${id === page ? 'aria-current="page"' : ""}>${t}</a></li>`).join("")}</ul>
    <div class="actions">
      <button class="icon-btn" id="bagBtn" aria-haspopup="dialog" aria-controls="bagDrawer">${I.bag}<span class="sr">Bag, items:</span><span class="count" id="bagCount">0</span></button>
      <button class="icon-btn menu-btn" id="menuBtn" aria-expanded="false" aria-controls="navlist">Menu</button>
    </div></div></header>`;
  document.body.prepend(head);
  const main = document.querySelector("main"); if (main) main.id = "main";

  const foot = document.createElement("footer");
  foot.className = "site";
  foot.innerHTML = `<div class="wrap"><div class="cols">
    <div><img src="assets/logo-wordmark-light.svg" alt="kinara" style="height:36px;margin-bottom:14px">
      <p>Reusable period underwear for heavy days and nights, made for Indian homes and weather. Bengaluru and Pune first.</p>
      <p class="small" style="opacity:.8">Concept site for a go-to-market assignment. Absorbency, wash life and drying times are design targets that will be tested by an accredited lab against IS 17514:2025 before the first pair ships. People in photos are AI-generated and illustrative. Reviews shown are samples, not customer reviews.</p></div>
    <div><h4>Shop</h4><ul><li><a href="product.html?kit=starter">Starter kit</a></li><li><a href="product.html?kit=cycle">Full-cycle kit</a></li><li><a href="product.html?id=day">Kinara Day</a></li><li><a href="product.html?id=heavy">Kinara Heavy</a></li><li><a href="product.html?id=night">Kinara Night</a></li></ul></div>
    <div><h4>Help</h4><ul><li><a href="fit.html">Size & absorbency</a></li><li><a href="care.html">Washing & drying</a></li><li><a href="trial.html">60-day trial</a></li><li><a href="faq.html">Questions</a></li><li><a href="faq.html#sources">Sources</a></li></ul></div>
    <div><h4>Talk to us</h4><ul><li>WhatsApp: number shared at launch</li><li>hello@kinara.example</li><li><a href="faq.html#waitlist">Not in Bengaluru or Pune?</a></li></ul></div>
  </div><p class="tiny" style="margin-top:34px;opacity:.65">© 2026 Kinara (working name). Prices include GST.</p></div>`;
  document.body.append(foot);

  // ---------- menu ----------
  const menuBtn = document.getElementById("menuBtn"), navlist = document.getElementById("navlist");
  const closeMenu = () => { navlist.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); };
  menuBtn.addEventListener("click", () => { const o = navlist.classList.toggle("open"); menuBtn.setAttribute("aria-expanded", String(o)); if (o) navlist.querySelector("a").focus(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && navlist.classList.contains("open")) { closeMenu(); menuBtn.focus(); } });

  // ---------- dialogs with focus trap ----------
  let lastFocus = null;
  K.openDialog = (el, focusSel) => {
    lastFocus = document.activeElement; el.classList.add("open"); document.body.style.overflow = "hidden";
    (el.querySelector(focusSel || "button, a, input, select") || el).focus();
  };
  K.closeDialog = (el) => { el.classList.remove("open"); document.body.style.overflow = ""; if (lastFocus && lastFocus.focus) lastFocus.focus(); };
  document.addEventListener("keydown", (e) => {
    const open = document.querySelector(".overlay.open"); if (!open) return;
    if (e.key === "Escape") { K.closeDialog(open); return; }
    if (e.key !== "Tab") return;
    const f = [...open.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex="0"]')].filter((x) => x.offsetParent !== null);
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  });

  // ---------- bag ----------
  const bag = {
    items() { return store.get("kinara_bag", []); },
    save(items) { store.set("kinara_bag", items); render(); },
    add(item) { const items = this.items(); const same = items.find((i) => i.key === item.key); if (same) same.qty += item.qty; else items.push(item); this.save(items); },
    setQty(key, qty) { this.save(this.items().map((i) => (i.key === key ? { ...i, qty: Math.min(qty, 10) } : i)).filter((i) => i.qty > 0)); },
    clear() { this.save([]); },
    totals(opts = {}) {
      const items = this.items();
      const mrp = items.reduce((s, i) => s + i.mrp * i.qty, 0);
      const sub = items.reduce((s, i) => s + i.price * i.qty, 0);
      const pairs = items.reduce((s, i) => s + i.pairs * i.qty, 0);
      const coupon = opts.coupon && K.coupons[opts.coupon] ? K.coupons[opts.coupon] : 0;
      const ship = !items.length ? 0 : opts.express ? K.express : sub >= K.shipFreeAbove ? 0 : K.ship;
      const cod = opts.cod ? K.codFee : 0;
      return { mrp, sub, pairs, saved: mrp - sub, coupon, ship, cod, total: Math.max(0, sub - coupon) + ship + cod, count: items.reduce((s, i) => s + i.qty, 0) };
    },
  };
  K.bag = bag;
  K.addProduct = (p, o) => bag.add({ key: `${p.id}|${o.style}|${o.size}|${o.colour}`, kind: "pair", id: p.id, name: p.name, detail: `${o.style} · ${o.size} · ${K.colours.find((c) => c.id === o.colour).name}`, mrp: p.price, price: K.founding(p.price), qty: o.qty || 1, pairs: 1, img: p.img });
  K.addKit = (k, o) => bag.add({ key: `${k.id}|${o.size}|${o.colour}`, kind: "kit", id: k.id, name: `${k.name} (${k.pairsLabel})`, detail: `Size ${o.size} · ${o.colour === "mix" ? "Mixed colours" : K.colours.find((c) => c.id === o.colour).name}`, mrp: k.price, price: K.founding(k.price), qty: o.qty || 1, pairs: K.kitPairs(k), img: k.img });

  const drawer = document.createElement("div");
  drawer.className = "overlay"; drawer.id = "bagDrawer";
  drawer.innerHTML = `<div class="drawer-panel" role="dialog" aria-modal="true" aria-labelledby="bagTitle">
    <div class="drawer-head"><h2 id="bagTitle" style="margin:0;font-size:1.6rem">Your bag</h2><button class="icon-btn" id="closeBag">Close</button></div>
    <div class="drawer-body" id="bagLines"></div><div class="drawer-foot" id="bagFoot"></div></div>`;
  document.body.append(drawer);
  K.openBag = () => K.openDialog(drawer, "#closeBag");
  document.getElementById("bagBtn").addEventListener("click", K.openBag);
  document.getElementById("closeBag").addEventListener("click", () => K.closeDialog(drawer));
  drawer.addEventListener("click", (e) => { if (e.target === drawer) K.closeDialog(drawer); });

  function render(focusKey) {
    const items = bag.items(), t = bag.totals();
    document.getElementById("bagCount").textContent = t.count;
    const left = Math.max(0, K.shipFreeAbove - t.sub);
    const hasNight = items.some((i) => i.id === "night" || i.kind === "kit");
    const night = K.byId("night");
    document.getElementById("bagLines").innerHTML = (items.length ? `
      <div class="card" style="padding:12px 14px"><div class="small">${left ? `Add <b>${rs(left)}</b> more for free delivery` : `<b>Free delivery</b> on this order`}</div><div class="progress"><i style="width:${Math.min(100, (t.sub / K.shipFreeAbove) * 100)}%"></i></div></div>
      ${items.map((i) => `<div class="line"><img src="${i.img}" alt=""><div><b>${esc(i.name)}</b><div class="small muted">${esc(i.detail)}</div><div class="small"><b>${rs(i.price)}</b> <s class="muted">${rs(i.mrp)}</s></div></div>
        <div class="qty"><button aria-label="One fewer ${esc(i.name)}" data-k="${esc(i.key)}" data-d="-1">−</button><span aria-live="polite">${i.qty}</span><button aria-label="One more ${esc(i.name)}" data-k="${esc(i.key)}" data-d="1">+</button></div></div>`).join("")}
      ${!hasNight ? `<div class="upsell"><img src="${night.img}" alt=""><div><b>Add a Night pair?</b><div class="small">We suggest one for your heaviest night. ${rs(K.founding(night.price))}</div></div><a class="btn sm" href="product.html?id=night">View</a></div>` : ""}
      <div class="note small">${I.shield.replace("<svg", '<svg style="width:18px;height:18px;vertical-align:-4px;margin-right:6px"')}Covered by the 60-day trial: up to 3 pairs refunded, no return.</div>`
      : `<div class="center" style="padding:30px 0"><p class="display" style="font-size:1.6rem">Your bag is empty</p><p class="muted">We suggest starting with the Starter kit: one of each absorbency, covered by the trial.</p><a class="btn" href="product.html?kit=starter">See the Starter kit</a></div>`);
    document.getElementById("bagFoot").innerHTML = items.length ? `
      <div class="sum-row"><span>Subtotal (${t.pairs} ${t.pairs === 1 ? "pair" : "pairs"})</span><b>${rs(t.sub)}</b></div>
      <div class="sum-row small" style="color:var(--teal)"><span>Founding price saving</span><span>−${rs(t.saved)}</span></div>
      <div class="sum-row small muted"><span>Delivery</span><span>${t.ship ? rs(t.ship) : "Free"}</span></div>
      <a class="btn block mt-s" href="checkout.html">Checkout · ${rs(t.sub + t.ship)}</a>
      <p class="tiny muted center" style="margin:8px 0 0">UPI, cards, netbanking or cash on delivery. Ships from ${K.shipsFrom}.</p>` : "";
    document.querySelectorAll("#bagLines button[data-k]").forEach((b) => b.addEventListener("click", () => {
      const it = bag.items().find((x) => x.key === b.dataset.k); if (!it) return;
      const nq = it.qty + Number(b.dataset.d); bag.setQty(b.dataset.k, nq);
      const again = document.querySelector(`#bagLines button[data-k="${CSS.escape(b.dataset.k)}"][data-d="${b.dataset.d}"]`) || document.getElementById("closeBag");
      again.focus();
    }));
    document.dispatchEvent(new CustomEvent("bag:change"));
  }
  K.renderBag = render;
  render();

  // ---------- first-order sheet (once per browser) ----------
  if (!["checkout", "order"].includes(page) && !store.get("kinara_sheet_seen", false)) {
    const sh = document.createElement("div");
    sh.className = "sheet"; sh.setAttribute("role", "dialog"); sh.setAttribute("aria-label", "Get ₹100 off");
    sh.innerHTML = `<div style="display:flex;justify-content:space-between;gap:12px;align-items:start"><p class="display" style="font-size:1.5rem;margin:0 0 6px">₹${K.firstOrderOff} off your first order</p><button class="link-btn" style="color:var(--sand);flex:none" id="shX" aria-label="Close">Close</button></div>
      <p class="small" style="opacity:.85">Leave your WhatsApp number or email. We'll send the code, and a message when lab results are published. Nothing else.</p>
      <form id="shForm" novalidate style="display:flex;gap:8px"><input id="shIn" aria-label="WhatsApp number or email" placeholder="98xxxxxxxx or email"><button class="btn sm" style="background:var(--marigold);color:var(--ink)">Get code</button></form><div class="err" id="shErr" hidden></div>`;
    document.body.append(sh);
    const done = () => { sh.classList.remove("show"); store.set("kinara_sheet_seen", true); };
    setTimeout(() => { sh.classList.add("show"); }, 9000);
    sh.querySelector("#shX").onclick = done;
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && sh.classList.contains("show")) done(); });
    sh.querySelector("#shForm").onsubmit = (e) => {
      e.preventDefault(); const v = sh.querySelector("#shIn").value.trim();
      if (!K.validContact(v)) { const er = sh.querySelector("#shErr"); er.textContent = "Enter a 10-digit Indian mobile number or an email address."; er.hidden = false; return; }
      K.saveLead(v, "sheet");
      sh.innerHTML = `<p class="display" style="font-size:1.4rem;margin:0 0 6px">Your code: WELCOME100</p><p class="small" style="opacity:.85;margin:0">Use it at checkout for ₹100 off. We've saved your contact in this browser only (demo).</p>`;
      setTimeout(done, 5000);
    };
  }
  K.validContact = (c) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c) || /^(\+?91)?[6-9]\d{9}$/.test(c.replace(/[\s-]/g, ""));
  K.saveLead = (c, src, extra = {}) => { const l = store.get("kinara_leads", []); if (!l.some((x) => x.c === c)) l.push({ c, src, at: new Date().toISOString(), ...extra }); store.set("kinara_leads", l); };

  // ---------- reveal on scroll ----------
  const io = "IntersectionObserver" in window ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.12 }) : null;
  K.reveal = () => document.querySelectorAll(".reveal:not(.in)").forEach((el) => (io ? io.observe(el) : el.classList.add("in")));
  window.addEventListener("load", K.reveal);
})();
