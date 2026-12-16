// Recount every shipped claim from game/data.js; fail loudly on mismatch.
import { KINGDOMS, CLASSES, plate, TOTALS } from "../game/data.js";
let scenes = 0, diffs = 0, decoys = 0, proven = 0;
const classUse = new Array(36).fill(0), seen = new Set();
for (let n = 0; n < 288; n++) {
  const pl = plate(n); scenes++;
  if (pl.diffs.length !== 12) throw new Error(`plate ${n}: ${pl.diffs.length} diffs`);
  if (pl.decoys.length !== 4) throw new Error(`plate ${n}: ${pl.decoys.length} decoys`);
  if (pl.relics.filter((r) => r.anchor).length !== 1) throw new Error(`plate ${n}: anchor`);
  diffs += pl.diffs.length; decoys += pl.decoys.length; proven++;
  pl.diffs.forEach((r) => classUse[r.cls]++);
  const sig = pl.relics.map((r) => r.kind[0] + (r.diff ? "D" : r.decoy ? "d" : ".")).join("");
  if (seen.has(sig)) throw new Error(`plate ${n}: duplicate of an earlier plate`);
  seen.add(sig);
}
const got = { scenes, diffs, decoys, classes: CLASSES.length, proven };
for (const k of Object.keys(TOTALS))
  if (got[k] !== TOTALS[k]) throw new Error(`${k}: got ${got[k]}, claimed ${TOTALS[k]}`);
if (KINGDOMS.length !== 24) throw new Error("kingdoms != 24");
classUse.forEach((u, i) => { if (u !== 96) throw new Error(`class ${i} used ${u}x, not 96`); });
console.log("VALIDATOR OK", JSON.stringify(got), "each class x96, 0 duplicate plates");
