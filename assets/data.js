// Kinara catalogue: the single source of prices, absorbency and offer terms for the whole site.
// Prices and absorbency are launch ASSUMPTIONS (research/assumptions-register.md). Absorbency, wash life and
// drying times are DESIGN TARGETS, to be verified by an accredited lab against IS 17514:2025 before shipping.
window.KINARA = {
  preorderOff: 0.15,               // founding price, pre-orders until 28 Feb 2027
  foundingEnds: "28 February 2027",
  shipsFrom: "1 February 2027",
  shipFreeAbove: 999,
  ship: 79,
  express: 99,
  codFee: 49,
  trialDays: 60,
  trialPairs: 3,
  firstOrderOff: 100,              // WhatsApp / email sign-up
  products: [
    {
      id: "day", name: "Kinara Day", short: "Light days and spotting", need: "light",
      ml: 15, level: 1, price: 499, badge: "",
      styles: ["Hipster", "High-waist brief"],
      img: "assets/img/p-day.jpg", imgs: ["assets/img/p-day.jpg", "assets/img/label.jpg", "assets/img/studio-yoga.jpg", "assets/img/layers.jpg"],
      blurb: "For the start and end of your period, spotting, or as backup with a cup. Thin enough to wear under jeans or office trousers.",
      wear: "Up to 8 hours on a light day",
    },
    {
      id: "heavy", name: "Kinara Heavy", short: "Daytime on heavy days", need: "heavy",
      ml: 40, level: 3, price: 649, badge: "Our pick for heavy days",
      styles: ["High-waist brief", "Hipster", "Boyshort"],
      img: "assets/img/p-heavy.jpg", imgs: ["assets/img/p-heavy.jpg", "assets/img/label.jpg", "assets/img/studio-plus.jpg", "assets/img/layers.jpg"],
      blurb: "The absorbent core runs from the front to high up the back, with bonded leg seams designed to stop flow wicking out at the edges.",
      wear: "Up to 6 to 8 hours on a heavy day; if you usually change a pad every 2 to 3 hours, plan on 3 pairs a day or wear it with a pad",
    },
    {
      id: "night", name: "Kinara Night", short: "Overnight and your heaviest day", need: "night",
      ml: 80, level: 4, price: 849, badge: "For heavy nights",
      styles: ["High-waist brief", "Boyshort"],
      img: "assets/img/p-night.jpg", imgs: ["assets/img/p-night.jpg", "assets/img/sleep.jpg", "assets/img/label.jpg", "assets/img/layers.jpg"],
      blurb: "Built for sleeping on your back or side: the core is longest at the back, where flow runs when you lie down, and the waist sits high so nothing shifts.",
      wear: "Up to 12 hours overnight",
    },
  ],
  kits: [
    { id: "starter", name: "Starter kit", pairsLabel: "3 pairs", items: { day: 1, heavy: 1, night: 1 }, price: 1799, img: "assets/img/box.jpg",
      note: "One of each absorbency, a carry pouch and a mesh drying sleeve. The whole kit is covered by the 60-day trial." },
    { id: "cycle", name: "Full-cycle kit", pairsLabel: "6 pairs", items: { day: 2, heavy: 2, night: 2 }, price: 3399, img: "assets/img/boxopen.jpg",
      note: "Enough for most people to get through a 5-day period washing every day. Two carry pouches and two drying sleeves." },
  ],
  colours: [ { id: "ink", name: "Ink", hex: "#1F2235" }, { id: "teal", name: "River teal", hex: "#1C6B65" }, { id: "blush", name: "Clay blush", hex: "#E7C3B4" } ],
  sizes: [
    { s: "XS", waist: "61-66", hip: "86-91" }, { s: "S", waist: "67-72", hip: "92-97" },
    { s: "M", waist: "73-80", hip: "98-105" }, { s: "L", waist: "81-89", hip: "106-113" },
    { s: "XL", waist: "90-99", hip: "114-121" }, { s: "2XL", waist: "100-109", hip: "122-129" },
    { s: "3XL", waist: "110-119", hip: "130-137" }, { s: "4XL", waist: "120-129", hip: "138-145" },
  ],
  // Cost per cycle. Pad prices: BigBasket/Nykaa listings read 2 Dec 2026. Pads per cycle are assumptions.
  pads: { heavyPremium: { n: 20, each: 12.25 }, heavyMid: { n: 20, each: 8 }, average: { n: 12, each: 8 } },
  // Serviceable PIN prefixes (Bengaluru 560xxx, Pune 411xxx and 412xxx)
  pins: [{ pre: ["560"], city: "Bengaluru", state: "Karnataka" }, { pre: ["411", "412"], city: "Pune", state: "Maharashtra" }],
  coupons: { ANANYA100: 100, CAMPUS100: 100, WELCOME100: 100 }, // demo creator / ambassador codes
};
