// Bold large relic drawing: every relic is one chunky silhouette with a
// gem, a band and a shadow, so each of the 9 visual mutation ops (the 36
// taxonomy classes map onto them) reads at thumbnail size.
const HUES = ["#e63946", "#f4841f", "#ffd23b", "#2ec46b", "#1f8ef4", "#9b3bf4"];
export function drawRelic(c, kind, x, y, s, hue, mut) {
  // mut: -1 identical, else 0..8 mutation op applied to the twin
  const col = HUES[(hue + (mut === 0 ? 3 : 0)) % 6];
  const col2 = HUES[(hue + 2 + (mut === 0 ? 1 : 0)) % 6];
  c.save(); c.translate(x, y);
  if (mut === 3) c.scale(-1, 1);                 // mirrored crest
  if (mut === 4) c.rotate(0.28);                 // tilted finial
  if (mut === 5) c.scale(0.72, 0.72);            // shrunk relic
  c.lineWidth = 4; c.strokeStyle = "#2b1408"; c.lineJoin = "round";
  if (mut !== 6) {                               // shadow (vanished = tell)
    c.fillStyle = "rgba(43,20,8,.35)";
    c.beginPath(); c.ellipse(4, s * 0.52, s * 0.42, s * 0.11, 0, 0, 7); c.fill();
  }
  const P = (pts, fill) => {
    c.beginPath(); pts.forEach(([px, py], i) => i ? c.lineTo(px * s, py * s) : c.moveTo(px * s, py * s));
    c.closePath(); c.fillStyle = fill; c.fill(); c.stroke();
  };
  const O = (cx, cy, rx, ry, fill) => {
    c.beginPath(); c.ellipse(cx * s, cy * s, rx * s, ry * s, 0, 0, 7);
    c.fillStyle = fill; c.fill(); c.stroke();
  };
  const R = (rx, ry, w, h, fill) => { c.fillStyle = fill; c.fillRect(rx * s, ry * s, w * s, h * s); c.strokeRect(rx * s, ry * s, w * s, h * s); };
  switch (kind) {
    case "crown": P([[-.45,.35],[-.45,-.3],[-.22,0],[0,-.45],[.22,0],[.45,-.3],[.45,.35]], "#ffd23b"); R(-.45,.35,.9,.16,col); break;
    case "vase": P([[-.16,-.45],[.16,-.45],[.2,-.2],[.42,.1],[.3,.45],[-.3,.45],[-.42,.1],[-.2,-.2]], col); R(-.2,-.52,.4,.1,col2); break;
    case "sword": P([[0,-.55],[.09,-.3],[.09,.25],[-.09,.25],[-.09,-.3]], "#dfe9f5"); R(-.32,.25,.64,.1,"#ffd23b"); R(-.06,.35,.12,.18,col); break;
    case "globe": O(0,-.08,.42,.42,"#7fd0ff"); P([[-.3,-.3],[-.05,-.42],[.05,-.15],[-.2,0]], "#2ec46b"); P([[.08,.05],[.35,-.05],[.3,.25],[.05,.3]], "#2ec46b"); R(-.3,.42,.6,.1,"#8a5a2b"); break;
    case "mask": O(0,0,.4,.48,col); O(-.16,-.12,.09,.06,"#fff"); O(.16,-.12,.09,.06,"#fff"); c.beginPath(); c.arc(0,.12,.18*s,.15*Math.PI,.85*Math.PI); c.stroke(); break;
    case "throne": R(-.38,-.5,.76,.85,col); R(-.48,.3,.96,.16,"#ffd23b"); O(0,-.28,.16,.16,col2); break;
    case "telescope": c.save(); c.rotate(-.6); R(-.5,-.13,1,.26,col); R(.38,-.18,.16,.36,"#ffd23b"); c.restore(); P([[-.05,.1],[.05,.1],[.3,.5],[.18,.5]],"#8a5a2b"); P([[-.05,.1],[.05,.1],[-.18,.5],[-.3,.5]],"#8a5a2b"); break;
    case "harp": P([[-.35,.5],[-.35,-.45],[.4,-.2],[.1,.5]], "#ffd23b"); c.lineWidth=2; for(let i=0;i<4;i++){c.beginPath();c.moveTo((-.22+i*.13)*s,(-.38+i*.05)*s);c.lineTo((-.22+i*.09)*s,.42*s);c.stroke();} break;
    case "shield": P([[-.4,-.45],[.4,-.45],[.4,.05],[0,.52],[-.4,.05]], col); P([[-.4,-.45],[0,-.45],[0,.52],[-.4,.05]], col2); break;
    case "egg": O(0,0,.34,.46,col); c.beginPath(); c.moveTo(-.34*s,.05*s); for(let i=0;i<4;i++) c.lineTo((-.17+i*.17)*s,(i%2?.16:-.06)*s); c.stroke(); break;
    case "key": O(-.25,-.2,.24,.24,"#ffd23b"); c.save(); c.rotate(.7); R(-.05,-.05,.62,.13,"#ffd23b"); R(.38,.08,.12,.2,"#ffd23b"); R(.55,.08,.12,.26,"#ffd23b"); c.restore(); break;
    case "ship": P([[-.48,.25],[.48,.25],[.3,.5],[-.3,.5]], "#8a5a2b"); R(-.04,-.5,.08,.75,"#5a3a1a"); P([[.04,-.48],[.04,-.05],[.42,-.05]], "#fff"); P([[-.04,-.4],[-.04,-.05],[-.34,-.05]], col); break;
    case "lantern": R(-.28,-.32,.56,.72,col); R(-.36,-.46,.72,.14,"#2b1408"); O(0,.05,.15,.22,"#fff3a3"); R(-.36,.4,.72,.12,"#2b1408"); break;
    case "teapot": O(-.05,.08,.42,.34,col); P([[.3,-.05],[.58,-.3],[.62,-.18],[.36,.12]], col2); c.beginPath(); c.arc(-.45*s,.05*s,.18*s,.6*Math.PI,1.5*Math.PI); c.lineWidth=6; c.stroke(); R(-.2,-.34,.3,.1,"#2b1408"); break;
    case "clock": O(0,-.05,.44,.44,"#fff8e6"); c.lineWidth=5; c.beginPath(); c.moveTo(0,-.05*s); c.lineTo(0,-.36*s); c.moveTo(0,-.05*s); c.lineTo(.24*s,.08*s); c.stroke(); R(-.3,.42,.6,.1,col); break;
    case "mirror": O(0,-.14,.34,.4,"#bfeaff"); O(-.1,-.26,.1,.16,"#ffffff"); R(-.07,.26,.14,.26,"#ffd23b"); break;
    case "helmet": c.beginPath(); c.arc(0,.15,.44*s,Math.PI,0); c.closePath(); c.fillStyle=col; c.fill(); c.stroke(); P([[-.08,-.5],[.3,-.42],[.08,-.22],[-.3,-.3]], col2); R(-.48,.15,.96,.12,"#ffd23b"); break;
    default: /* chalice */ P([[-.36,-.42],[.36,-.42],[.24,.05],[-.24,.05]], "#ffd23b"); R(-.06,.05,.12,.3,"#ffd23b"); R(-.3,.35,.6,.12,col); break;
  }
  // band + stripes (extra / removed stripe tells)
  const stripes = mut === 2 ? 3 : mut === 7 ? 0 : 2;
  c.fillStyle = "#2b1408";
  for (let i = 0; i < stripes; i++) c.fillRect(-.3 * s, (.34 + i * .07) * s, .6 * s, .035 * s);
  // gem (missing / recoloured tell) — the proven anchor tell family
  if (mut !== 1) { O(0, -0.02, 0.11, 0.14, mut === 8 ? "#ffffff" : col2); }
  if (mut === 7) { c.fillStyle = "#2b1408"; [[-.25,-.3],[.25,-.3],[0,.25]].forEach(([px,py])=>{c.beginPath();c.arc(px*s,py*s,.05*s,0,7);c.fill();}); }
  if (mut === 8) { c.strokeStyle="#2b1408"; c.lineWidth=3; c.beginPath(); c.moveTo(-.3*s,-.4*s); c.lineTo(-.05*s,-.05*s); c.lineTo(-.25*s,.3*s); c.stroke(); }
  c.restore();
}
export function sparkle(c, x, y, s) {
  c.save(); c.translate(x, y); c.fillStyle = "#ffffff"; c.strokeStyle = "#b8860b"; c.lineWidth = 2;
  c.beginPath();
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? s * .35 : s; c[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); }
  c.closePath(); c.fill(); c.stroke(); c.restore();
}
