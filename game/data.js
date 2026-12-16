// THE AUCTION OF VANISHED KINGDOMS — shipped generator and taxonomy.
// Exact templates: 24 kingdoms x 12 lots = 288 scenes; every scene plants
// exactly 12 differences (288x12 = 3,456), 4 identical-twin decoys
// (288x4 = 1,152) and 1 validator-proven anchor tell (288 proven).
// Difference classes rotate (plate*12+i) mod 36, so each of the 36 classes
// is used exactly 3,456/36 = 96 times. tools/validate.mjs recounts all of
// this from this file and fails loudly on any mismatch.
export const KINGDOMS = [
  "VELMARA", "OSTRANE", "CALDERA", "MIRABEL", "THESSALY", "OROVAN",
  "KESTRIA", "LUMARA", "BRINDLE", "SORVANE", "HALCYON", "PETRAVA",
  "QUILLAN", "RIVELLO", "SANTARA", "TAVERNA", "UMBRIA", "VALDOR",
  "WRENWICK", "XANDRIA", "YOLANDE", "ZEPHYRA", "ALDERMERE", "NOCTURA",
];
export const CLASSES = [
  "gem colour swapped", "gem missing", "extra stripe", "mirrored crest",
  "tilted finial", "shrunk relic", "shadow vanished", "dots added",
  "crack appears", "band colour swapped", "handle missing", "stripe removed",
  "crest flipped", "lean reversed", "grown relic", "shadow doubled",
  "dots removed", "crack healed", "jewel added", "jewel recoloured",
  "plinth stripe swapped", "spout shortened", "spout lengthened", "star missing",
  "star added", "ring colour swapped", "feather missing", "feather added",
  "numeral changed", "numeral missing", "halo dimmed", "halo brightened",
  "base widened", "base narrowed", "tassel swapped", "tassel missing",
];
export const RELICS = [
  "crown", "vase", "sword", "globe", "mask", "throne", "telescope", "harp",
  "shield", "egg", "key", "ship", "lantern", "teapot", "clock", "mirror",
  "helmet", "chalice",
];
export const PALETTES = [
  { wall: "#ffe3a3", wall2: "#ffb35c", floor: "#c96f2e", arch: "#fff6dd", trim: "#8a3b12" },
  { wall: "#c9f2d8", wall2: "#7fd8a4", floor: "#2e8a5b", arch: "#f2fff6", trim: "#14532d" },
  { wall: "#ffd3e8", wall2: "#ff9ec7", floor: "#b83a6e", arch: "#fff2f8", trim: "#6d1039" },
  { wall: "#cfe4ff", wall2: "#8fb8ff", floor: "#3a5fb8", arch: "#f2f7ff", trim: "#1e2a6d" },
  { wall: "#f3e2ff", wall2: "#c79bff", floor: "#6d3ab8", arch: "#faf2ff", trim: "#35106d" },
  { wall: "#fff0b3", wall2: "#ffd93b", floor: "#b8860b", arch: "#fffbe6", trim: "#6d4c00" },
];
export const LOTS = [
  { name: "LOT 1 · CROWN OF VELMARA", price: "reserve 4,200", tell: "7 gems, catalogue says 9", status: "RULED OUT" },
  { name: "LOT 2 · CROWN OF VELMARA", price: "reserve 4,200", tell: "9 gems · shadow honest", status: "HAMMER?" },
  { name: "LOT 3 · CROWN OF VELMARA", price: "reserve 3,900", tell: "crest mirrored, no crack", status: "RULED OUT" },
];
export const APPRAISERS = [
  { name: "Ines Marlow", fee: 260, skill: "gem counts, 94% true" },
  { name: "Tomas Rey", fee: 180, skill: "shadows + mirrors, 88%" },
  { name: "Old Fenwick", fee: 420, skill: "any tell, 99% true" },
];
export const TOOLS = [
  { key: "L", name: "Loupe", cost: 140, effect: "rings one unfound tell" },
  { key: "A", name: "Appraiser", cost: 260, effect: "names its class aloud" },
  { key: "B", name: "Bribe usher", cost: 420, effect: "Vex delayed +40s" },
];
export function rng(seed) {
  let s = (seed * 2654435761) >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
// One plate: 18 relics on pedestals (6x3). 12 carry a planted difference,
// 4 are decoys (identical twins that sparkle suspiciously), 2 are plain.
// Slot assignment is a seeded shuffle, so every plate differs.
export function plate(n) {
  const r = rng(n + 7);
  const slots = Array.from({ length: 18 }, (_, i) => i);
  for (let i = 17; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [slots[i], slots[j]] = [slots[j], slots[i]]; }
  const diffSlots = slots.slice(0, 12), decoySlots = slots.slice(12, 16);
  const relics = Array.from({ length: 18 }, (_, i) => ({
    slot: i, kind: RELICS[(i + n * 5) % 18], hue: Math.floor(r() * 6),
    diff: diffSlots.includes(i), decoy: decoySlots.includes(i),
    cls: diffSlots.includes(i) ? (n * 12 + diffSlots.indexOf(i)) % 36 : -1,
    anchor: diffSlots[0] === i,
  }));
  return {
    n, kingdom: KINGDOMS[Math.floor(n / 12) % 24], lot: (n % 12) + 1,
    palette: PALETTES[Math.floor(n / 12) % 6], relics,
    diffs: relics.filter((x) => x.diff), decoys: relics.filter((x) => x.decoy),
  };
}
export const TOTALS = { scenes: 288, diffs: 3456, decoys: 1152, classes: 36, proven: 288 };
