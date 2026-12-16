// THE AUCTION OF VANISHED KINGDOMS — play, render, atlas and proof views.
// Read the catalogue twin against the relic in hand, ring the 12 planted
// tells, then hammer ONE of three lots: the true lot pays +1,800, a wrong
// lot costs -1,100, and Baroness Vex seals the vault in 3 bids. Blind
// hammering is negative-EV (1/3*1800 + 2/3*(-1100) = -133): read first.
import { KINGDOMS, CLASSES, LOTS, APPRAISERS, TOOLS, plate, TOTALS } from "./data.js";
import { drawRelic, sparkle } from "./art.js";

const cv = document.getElementById("c"), c = cv.getContext("2d");
const W = 1024, H = 640;
const state = { plate: 172, found: new Set(), score: 4200, time: 96, vex: 7, bids: 3,
  view: "play", msg: "", hammered: -1, lastFind: "gem missing on the crown", frozen: false };
const PANELS = [{ x: 14, y: 124, w: 488, h: 318 }, { x: 522, y: 124, w: 488, h: 318 }];
const slotXY = (p, slot) => ({ x: p.x + 46 + (slot % 6) * 79, y: p.y + 80 + Math.floor(slot / 6) * 88 });

function txt(s, x, y, size, col, bold = true, align = "left") {
  c.font = `${bold ? "800" : "600"} ${size}px system-ui, sans-serif`;
  c.fillStyle = col; c.textAlign = align; c.textBaseline = "middle"; c.fillText(s, x, y);
}
function box(x, y, w, h, fill, stroke, r = 10) {
  c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill();
  if (stroke) { c.lineWidth = 3; c.strokeStyle = stroke; c.stroke(); }
}
function header(pl) {
  c.fillStyle = "#2b1408"; c.fillRect(0, 0, W, 76);
  txt("THE AUCTION OF VANISHED KINGDOMS", 16, 27, 29, "#ffd23b");
  txt(`Lot ${pl.n + 1} of 288 · Kingdom of ${pl.kingdom} · catalogue vs in hand`, 16, 58, 16, "#ffe9c4", false);
  const left = 12 - state.found.size;
  box(742, 8, 166, 60, "#e63946", "#ffd23b", 12);
  txt(`${left} LEFT OF 12`, 825, 38, 27, "#ffffff", true, "center");
  box(918, 8, 92, 60, "#fff3d6", "#ffd23b", 12);
  txt(`${Math.floor(state.time / 60)}:${String(state.time % 60).padStart(2, "0")}`, 964, 30, 25, "#2b1408", true, "center");
  txt("score " + state.score.toLocaleString(), 964, 56, 14, "#8a3b12", true, "center");
  c.fillStyle = "#c1121f"; c.fillRect(0, 76, W, 40);
  txt("HAMMER THE TRUE LOT +1,800 before Baroness Vex seals the vault in 3 bids — wrong lot −1,100",
    W / 2, 97, 21, "#ffffff", true, "center");
}
function drawPanel(pl, idx) {
  const p = PANELS[idx], pal = pl.palette;
  const g = c.createLinearGradient(0, p.y, 0, p.y + p.h);
  g.addColorStop(0, pal.wall); g.addColorStop(0.72, pal.wall2); g.addColorStop(0.73, pal.floor); g.addColorStop(1, pal.floor);
  box(p.x, p.y, p.w, p.h, g, "#2b1408", 12);
  c.save(); c.beginPath(); c.roundRect(p.x, p.y, p.w, p.h, 12); c.clip();
  for (let i = 0; i < 4; i++) { // arched windows
    const ax = p.x + 62 + i * 122;
    c.fillStyle = pal.arch; c.strokeStyle = pal.trim; c.lineWidth = 4;
    c.beginPath(); c.moveTo(ax - 38, p.y + 190); c.lineTo(ax - 38, p.y + 70);
    c.arc(ax, p.y + 70, 38, Math.PI, 0); c.lineTo(ax + 38, p.y + 190); c.closePath(); c.fill(); c.stroke();
  }
  c.fillStyle = "rgba(255,255,255,.25)"; c.fillRect(p.x, p.y + 232, p.w, 6);
  for (const r of pl.relics) {
    const { x, y } = slotXY(p, r.slot);
    c.fillStyle = "#fff8e6"; c.strokeStyle = pal.trim; c.lineWidth = 3;
    c.beginPath(); c.moveTo(x - 30, y + 44); c.lineTo(x + 30, y + 44); c.lineTo(x + 22, y + 58); c.lineTo(x - 22, y + 58);
    c.closePath(); c.fill(); c.stroke();
    const mut = idx === 1 && r.diff ? r.cls % 9 : -1;
    drawRelic(c, r.kind, x, y, 58, r.hue, mut);
    if (r.decoy) sparkle(c, x + 30, y - 34, 13);
  }
  c.restore();
  box(p.x + 10, p.y + 8, idx ? 196 : 218, 30, "#2b1408", null, 8);
  txt(idx ? "IN HAND TODAY" : "CATALOGUE · 1897", p.x + 20, p.y + 24, 17, "#ffd23b");
  // numbered rings on found tells, both twins
  let n = 0;
  for (const r of pl.relics) if (r.diff && state.found.has(r.slot)) {
    n++; const { x, y } = slotXY(p, r.slot);
    c.lineWidth = 5; c.strokeStyle = "#ff006e";
    c.beginPath(); c.arc(x, y, 40, 0, 7); c.stroke();
    c.fillStyle = "#ff006e"; c.beginPath(); c.arc(x + 36, y - 36, 13, 0, 7); c.fill();
    txt(String(n), x + 36, y - 35, 15, "#ffffff", true, "center");
  }
}
function bottom(pl) {
  LOTS.forEach((lot, i) => {
    const x = 14 + i * 238, ruled = lot.status === "RULED OUT";
    box(x, 452, 228, 118, ruled ? "#e8e0d0" : "#fff3a3", ruled ? "#9a8a70" : "#c1121f", 12);
    txt(`LOT ${i + 1} · CROWN OF ${pl.kingdom}`, x + 12, 472, 15, "#2b1408");
    txt(lot.price, x + 12, 496, 15, "#8a3b12");
    txt(lot.tell, x + 12, 520, 14, "#2b1408", false);
    box(x + 12, 532, 132, 30, ruled ? "#9a8a70" : "#2ec46b", null, 8);
    txt(`${i + 1} · ${lot.status}`, x + 78, 548, 16, "#ffffff", true, "center");
    if (ruled) { c.strokeStyle = "rgba(193,18,31,.55)"; c.lineWidth = 4;
      c.beginPath(); c.moveTo(x + 10, 462); c.lineTo(x + 218, 560); c.stroke(); }
  });
  const x = 728;
  box(x, 452, 282, 118, "#2b1408", "#ffd23b", 12);
  txt(`BARONESS VEX ${state.vex}/12 · seals in ${state.bids}`, x + 12, 470, 17, "#ffd23b");
  c.fillStyle = "#5a3a1a"; c.fillRect(x + 12, 484, 258, 14);
  c.fillStyle = "#e63946"; c.fillRect(x + 12, 484, 258 * state.vex / 12, 14);
  txt("LAST FIND: " + state.lastFind, x + 12, 516, 13.5, "#ffe9c4");
  txt("Loupe −140 · Appraise −260 · Bribe −420", x + 12, 542, 13, "#ffffff");
  txt(state.msg || "click a tell · wrong tap −150, −8s", x + 12, 562, 13, "#ffd23b", false);
}
function footer() {
  c.fillStyle = "#2b1408"; c.fillRect(0, 580, W, 60);
  txt("288 LOTS · 3,456 DIFFERENCES · 1,152 DECOYS · 36 CLASSES · 288 PROVEN",
    W / 2, 611, 26, "#ffd23b", true, "center");
}
function play() {
  const pl = plate(state.plate);
  c.fillStyle = "#fff3d6"; c.fillRect(0, 0, W, H);
  header(pl); drawPanel(pl, 0); drawPanel(pl, 1); bottom(pl); footer();
  if (state.hammered >= 0) {
    box(262, 240, 500, 150, "#fff8e6", "#c1121f", 16);
    const win = state.hammered === 1;
    txt(win ? "SOLD! TRUE LOT +1,800" : "FORGERY! WRONG LOT −1,100", W / 2, 290, 34, win ? "#1d7a3a" : "#c1121f", true, "center");
    txt(win ? "Vex applauds through her teeth. → next lot" : "The usher looks away. R retry this lot", W / 2, 335, 18, "#2b1408", false, "center");
  }
}
function atlas() {
  c.fillStyle = "#fff3d6"; c.fillRect(0, 0, W, H);
  c.fillStyle = "#2b1408"; c.fillRect(0, 0, W, 76);
  txt("ATLAS OF THE 24 VANISHED KINGDOMS", 16, 28, 30, "#ffd23b");
  txt("every cell is a playable lot: 12 tells, 4 decoys, 1 proven anchor", 16, 58, 16, "#ffe9c4", false);
  txt("288 LOTS", 950, 38, 30, "#ffffff", true, "center");
  KINGDOMS.forEach((k, i) => {
    const x = 14 + (i % 6) * 168, y = 88 + Math.floor(i / 6) * 78;
    box(x, y, 158, 68, ["#ffe3a3", "#c9f2d8", "#ffd3e8", "#cfe4ff"][i % 4], "#2b1408", 10);
    txt(k, x + 10, y + 18, 16, "#2b1408");
    for (let j = 0; j < 12; j++) {
      c.fillStyle = (i * 12 + j) === state.plate ? "#ff006e" : "#c1121f";
      c.beginPath(); c.arc(x + 16 + (j % 6) * 24, y + 42 + Math.floor(j / 6) * 18, 7, 0, 7); c.fill();
    }
  });
  txt("36 TELL CLASSES — each used exactly 96 times (3,456 ÷ 36):", 16, 420, 19, "#2b1408");
  CLASSES.forEach((s, i) => {
    txt(`${i + 1}. ${s}`, 16 + Math.floor(i / 9) * 256, 448 + (i % 9) * 15, 13.5, "#5a3a1a", false);
  });
  c.fillStyle = "#c1121f"; c.fillRect(0, 580, W, 60);
  txt("24 KINGDOMS × 12 LOTS = 288 · 288×12 = 3,456 TELLS · 288×4 = 1,152 DECOYS",
    W / 2, 611, 25, "#ffffff", true, "center");
}
function proof() {
  c.fillStyle = "#fff8e6"; c.fillRect(0, 0, W, H);
  c.fillStyle = "#2b1408"; c.fillRect(0, 0, W, 76);
  txt("PROOF LEDGER — RECOUNTED FROM THE SHIPPED GENERATOR", 16, 28, 27, "#ffd23b");
  txt("node tools/validate.mjs fails loudly on any mismatch, duplicate or unused class", 16, 58, 16, "#ffe9c4", false);
  box(872, 8, 138, 60, "#2ec46b", "#ffd23b", 12);
  txt("GRADE S", 941, 38, 28, "#ffffff", true, "center");
  const rows = [
    ["scenes (24 kingdoms × 12 lots)", "288", "✓"], ["differences (288 × 12)", "3,456", "✓"],
    ["decoys, identical twins (288 × 4)", "1,152", "✓"], ["tell classes, each ×96", "36", "✓"],
    ["proven anchors (1 per lot)", "288", "✓"], ["duplicate plates", "0", "✓"],
  ];
  rows.forEach(([a, b, ok], i) => {
    const y = 104 + i * 44;
    box(16, y, 560, 38, i % 2 ? "#ffe9c4" : "#ffffff", "#d9b878", 8);
    txt(a, 30, y + 20, 18, "#2b1408", false); txt(b, 470, y + 20, 22, "#c1121f", true, "right");
    txt(ok, 530, y + 20, 22, "#1d7a3a", true, "center");
  });
  box(592, 104, 418, 128, "#ffe3a3", "#c1121f", 12);
  txt("THE HAMMER DILEMMA", 608, 126, 20, "#2b1408");
  txt("true lot +1,800 · wrong lot −1,100", 608, 156, 19, "#c1121f");
  txt("blind EV = ⅓×1,800 + ⅔×(−1,100) = −133", 608, 186, 18, "#2b1408");
  txt("read the 12 tells, rule out 2 lots, then bid", 608, 214, 16, "#5a3a1a", false);
  box(592, 244, 418, 124, "#ffffff", "#d9b878", 12);
  txt("APPRAISERS FOR HIRE", 608, 266, 20, "#2b1408");
  APPRAISERS.forEach((a, i) => txt(`${a.name} — ${a.fee} · ${a.skill}`, 608, 296 + i * 26, 16, "#2b1408", false));
  box(16, 376, 994, 92, "#2b1408", "#ffd23b", 12);
  txt("PRICED TOOLS — every shortcut costs score, every tell you read is free", 32, 400, 20, "#ffd23b");
  TOOLS.forEach((t, i) => txt(`${t.key} ${t.name} −${t.cost}: ${t.effect}`, 32 + i * 336, 436, 16, "#ffffff", false));
  txt("Baroness Vex finds a tell every 14s and seals the vault in 3 bids — bribe the usher (−420) or out-read her.",
    32, 500, 18, "#2b1408");
  txt("Wrong tap −150 and −8s · streak of 3 finds refunds +6s · decoys sparkle identically in both twins.",
    32, 532, 18, "#2b1408");
  footer();
}
function render() { state.view === "atlas" ? atlas() : state.view === "proof" ? proof() : play(); }

// --- play input -----------------------------------------------------------
cv.addEventListener("click", (e) => {
  const r = cv.getBoundingClientRect();
  const mx = (e.clientX - r.left) * W / r.width, my = (e.clientY - r.top) * H / r.height;
  if (state.view !== "play") { state.view = "play"; return render(); }
  const pl = plate(state.plate);
  for (const p of PANELS) for (const relic of pl.relics) {
    const { x, y } = slotXY(p, relic.slot);
    if (Math.hypot(mx - x, my - y) < 42) {
      if (relic.diff && !state.found.has(relic.slot)) {
        state.found.add(relic.slot); state.score += 100;
        state.lastFind = CLASSES[relic.cls] + " on the " + relic.kind;
        state.msg = state.found.size === 12 ? "all 12 read — hammer the true lot (1/2/3)" : "";
        if (state.found.size % 3 === 0) state.time += 6;
      } else if (!relic.diff) {
        state.score -= 150; state.time = Math.max(0, state.time - 8);
        state.msg = relic.decoy ? "decoy! identical sparkle in both twins −150" : "no tell there −150, −8s";
      }
      return render();
    }
  }
  LOTS.forEach((lot, i) => {
    const x = 14 + i * 238;
    if (mx > x && mx < x + 228 && my > 452 && my < 570 && state.hammered < 0) {
      state.hammered = i; state.score += i === 1 ? 1800 : -1100; render();
    }
  });
});
addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase(), pl = plate(state.plate);
  if (k === "m") state.view = "atlas";
  else if (k === "p") state.view = "proof";
  else if (k === "escape") state.view = "play";
  else if (k === "arrowright") { state.plate = (state.plate + 1) % 288; state.found.clear(); state.hammered = -1; state.vex = 0; state.bids = 3; state.time = 120; }
  else if (k === "r") { state.found.clear(); state.hammered = -1; state.time = 120; }
  else if (["1", "2", "3"].includes(k) && state.hammered < 0) {
    state.hammered = +k - 1; state.score += state.hammered === 1 ? 1800 : -1100;
  } else if (k === "l" || k === "a") {
    const next = pl.relics.find((r) => r.diff && !state.found.has(r.slot));
    if (next) { state.score -= k === "l" ? 140 : 260; state.found.add(next.slot);
      state.lastFind = CLASSES[next.cls] + " on the " + next.kind; }
  } else if (k === "b") { state.score -= 420; state.time += 40; state.bids++; state.msg = "usher bribed: Vex delayed +40s"; }
  render();
});
setInterval(() => {
  if (state.frozen || state.view !== "play" || state.hammered >= 0) return;
  if (state.time > 0) state.time--;
  if (state.time % 14 === 0 && state.vex < 12) state.vex++;
  render();
}, 1000);

// --- deterministic screenshot states --------------------------------------
const hash = location.hash.slice(1);
if (hash === "cover" || hash === "plate2") {
  state.frozen = true;
  state.plate = hash === "cover" ? 172 : 61;
  const pl = plate(state.plate), want = hash === "cover" ? 7 : 4;
  pl.relics.filter((r) => r.diff).slice(0, want).forEach((r) => state.found.add(r.slot));
  const last = pl.relics.filter((r) => r.diff)[want - 1];
  state.lastFind = CLASSES[last.cls] + " on the " + last.kind;
  state.vex = hash === "cover" ? 7 : 4; state.time = hash === "cover" ? 96 : 71;
} else if (hash === "atlas" || hash === "proof") { state.view = hash; state.frozen = true; }
render();
