// Size and fit-plan logic shared by the product page and the fit finder.
(function () {
  const K = window.KINARA;
  // returns {status:"ok"|"above"|"below", size, between}
  K.sizeFor = (w, h) => {
    if (!w && !h) return null;
    const rng = (s, key) => s[key].split("-").map(Number);
    const first = K.sizes[0], last = K.sizes[K.sizes.length - 1];
    if ((w && w < rng(first, "waist")[0] - 3) || (h && h < rng(first, "hip")[0] - 3)) return { status: "below" };
    if ((w && w > rng(last, "waist")[1]) || (h && h > rng(last, "hip")[1])) return { status: "above" };
    const idx = (v, key) => (v ? Math.max(0, K.sizes.findIndex((s) => v <= rng(s, key)[1])) : -1);
    const iw = idx(w, "waist"), ih = idx(h, "hip");
    const i = Math.max(iw, ih);
    return { status: "ok", size: K.sizes[i].s, between: iw >= 0 && ih >= 0 && iw !== ih };
  };
  // pairs needed for one cycle
  K.planFor = ({ flow, len, hd, wash, use }) => {
    hd = Math.min(hd, len);
    const rot = wash === 1 ? 2 : 3; // days of supply while pairs wash and dry
    const heavyDays = flow === "light" ? 0 : hd, lightDays = len - heavyDays;
    let night = 0, heavy = 0, day = 0, withPad = false;
    if (use === "backup") { day = Math.min(rot, 3); night = heavyDays ? 1 : 0; }
    else {
      night = heavyDays ? Math.min(heavyDays, rot) : 0;
      // daytime pairs per heavy day: medium 1, heavy 3 (6-8 h each), very heavy 3 + a pad
      const perDay = { light: 0, medium: 1, heavy: 3, vheavy: 3 }[flow];
      heavy = heavyDays ? perDay * Math.min(heavyDays, rot) : 0;
      withPad = flow === "vheavy";
      day = Math.min(lightDays, rot) * (heavyDays ? 1 : 2);
    }
    day = Math.min(day, 6);
    return { night, heavy, day, pairs: night + heavy + day, rot, heavyDays, lightDays, withPad };
  };
})();
