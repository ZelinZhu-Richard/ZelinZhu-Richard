// Style 15: a 1930s night-train / ski resort travel poster, Art Deco lithograph, framed.
// Run: node build.mjs  ->  ../../assets/travel-poster.svg
//      PREVIEW_T=<sec> OUT=<file> node build.mjs  -> freezes every CSS animation at that moment
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const W = 880, H = 520;
const OUT = process.env.OUT || join(dirname(fileURLToPath(import.meta.url)), '../../assets/travel-poster.svg');
const PREVIEW_T = process.env.PREVIEW_T ? Number(process.env.PREVIEW_T) : null;

// ---------- seeded randomness ----------
let seed = 19361215;
const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
const rr = (a, b) => a + (b - a) * rnd();
const f = (n) => Math.round(n * 10) / 10;
const P = (pts) => 'M' + pts.map((p) => `${f(p[0])} ${f(p[1])}`).join('L') + 'Z';

// ---------- the five inks (plus the frame) ----------
const INK = '#1d1a48';    // deep indigo, the key plate
const VIO = '#5b4c9f';    // violet
const CYA = '#45b49c';    // cyan-green
const PAPER = '#eee7d6';  // unprinted paper = snow
const AMB = '#eea13a';    // warm accent: lit windows, headlamp
const FRAME = '#14122b';

// plate misregistration: each colour plate is a hair off the key plate
const REG = { cya: 'translate(0.9 -0.6)', vio: 'translate(-0.5 0.7)', amb: 'translate(-0.8 0.5)' };

const GEO = "Futura,'Century Gothic','Avenir Next','Trebuchet MS',-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";

// ---------- layout ----------
const PX0 = 12, PY0 = 12, PX1 = 868, PY1 = 508;      // the printed sheet
const IX0 = 28, IY0 = 28, IX1 = 852, IY1 = 330;      // the picture
const O = [604, 258];                                 // aurora ray origin, behind the peak

// ---------- aurora: Deco sunray bands ----------
function sector(a0, a1, r0, r1) {
  const pts = [];
  const n = 3;
  for (let k = 0; k <= n; k++) { const a = a0 + ((a1 - a0) * k) / n; pts.push([O[0] + r1 * Math.cos(a), O[1] + r1 * Math.sin(a)]); }
  for (let k = n; k >= 0; k--) { const a = a0 + ((a1 - a0) * k) / n; pts.push([O[0] + r0 * Math.cos(a), O[1] + r0 * Math.sin(a)]); }
  return P(pts);
}
const deg = Math.PI / 180;
// zones: solid ink near the source, then dot screens getting lighter outward
const ZONES = [[0, 250, 'solid'], [250, 340, 'd3'], [340, 430, 'd2'], [430, 520, 'd1']];
let raysC = '', raysV = '';
{
  let a = 184 * deg;
  let i = 0;
  while (a < 356 * deg) {
    const wdt = rr(4.2, 7.5) * deg;
    const kind = i % 2 === 0 ? 'c' : 'v';
    const lenK = kind === 'c' ? rr(0.86, 1.05) : rr(0.8, 1.0);
    for (const [r0, r1raw, z] of ZONES) {
      const r1 = Math.min(r1raw, 520 * lenK);
      if (r1 <= r0) continue;
      const fill = z === 'solid' ? (kind === 'c' ? CYA : VIO) : `url(#${kind}${z})`;
      const s = `<path d="${sector(a, a + wdt, r0, r1)}" fill="${fill}"/>`;
      if (kind === 'c') raysC += s; else raysV += s;
    }
    a += wdt + rr(1.6, 3.4) * deg;
    i++;
  }
}

// ---------- stars ----------
let stars = '';
for (let k = 0; k < 70; k++) {
  const x = rr(IX0 + 6, IX1 - 6), y = rr(IY0 + 6, 200);
  const r = rnd() < 0.15 ? 1.4 : rr(0.6, 1.0);
  stars += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}"/>`;
}

// ---------- far range ----------
const farRidge = [[IX0 - 2, 196], [62, 170], [96, 184], [146, 136], [176, 160], [200, 150], [236, 180], [270, 164], [300, 188], [340, 150], [372, 176], [400, 166], [440, 196], [480, 214], [520, 246]];
const farPoly = [[IX0 - 2, 250], ...farRidge, [520, 250]];
// snow caps on the lit (left) faces of the far peaks
let farSnow = '';
for (let k = 1; k < farRidge.length - 1; k++) {
  const [px, py] = farRidge[k], [lx, ly] = farRidge[k - 1], [nx, ny] = farRidge[k + 1];
  if (py > ly || py > ny) continue; // only summits
  const t = 0.55;
  const L = [px + (lx - px) * t, py + (ly - py) * t];
  const R = [px + (nx - px) * 0.22, py + (ny - py) * 0.22];
  const mid = [px + 2, py + (L[1] - py) * 0.95];
  const notch = [px + (L[0] - px) * 0.5, py + (L[1] - py) * 0.62];
  farSnow += `<path d="${P([[px, py], R, [px + 1, (R[1] + mid[1]) / 2 + 2], mid, notch, [notch[0] - 3, L[1] - 2], L])}"/>`;
}

// ---------- the main massif (crisp facets, lit from the left) ----------
const A = [600, 56];
const leftRidge = [A, [566, 102], [540, 128], [512, 168], [484, 212], [460, 252]];
const rightRidge = [[772, 252], [742, 212], [702, 168], [664, 128], [632, 94], A];
const arete = [A, [596, 120], [607, 182], [592, 252]];
const lit = [...leftRidge, ...arete.slice().reverse()];
const shade = [...arete, ...rightRidge];
// second summit, behind and to the right
const A2 = [776, 110];
const lit2 = [A2, [744, 146], [716, 190], [700, 252], [784, 252], [770, 176]];
const shade2 = [A2, [770, 176], [784, 252], [862, 252], [862, 178], [824, 152]];
// shading facets on lit faces (violet dot screen)
const litShadow = [
  [[540, 128], [552, 150], [530, 204], [516, 252], [494, 252], [512, 196]],
  [[596, 120], [588, 150], [584, 200], [592, 252], [607, 182]],
  [[744, 146], [752, 160], [736, 210], [732, 252], [716, 252], [726, 196]],
];
// deep shadow facets on the dark faces (indigo line screen)
const deep = [
  [[664, 128], [702, 168], [742, 212], [772, 252], [680, 252], [676, 186]],
  [[824, 152], [862, 178], [862, 252], [820, 252], [812, 200]],
];
// a secondary arete catching the light on the shadow face
const fields = [
  [[632, 94], [644, 124], [640, 178], [634, 252], [628, 252], [632, 180], [636, 126]],
];

// ---------- shoreline forest ----------
let forest = '';
for (let x = IX0 - 4; x < IX1 + 4; x += rr(3.5, 7)) {
  const h = rr(6, 15), w = h * rr(0.32, 0.42);
  const base = 250 + rr(-1, 2);
  forest += `M${f(x - w)} ${f(base)}L${f(x)} ${f(base - h)}L${f(x + w)} ${f(base)}Z`;
}

// ---------- viaduct ----------
const DECK = 226, VX0 = IX0 - 4, VX1 = 476;
const PITCH = 40, PIER = 11;
let arches = '';
for (let x = VX0 + 6; x + PIER < VX1 - 4; x += PITCH) {
  const ox = x + PIER, ow = PITCH - PIER, r = ow / 2, spring = DECK + 11 + r;
  if (ox + ow > VX1 - 6) break;
  arches += `M${f(ox)} 340V${f(spring)}A${f(r)} ${f(r)} 0 0 1 ${f(ox + ow)} ${f(spring)}V340Z`;
}

// ---------- the train (streamlined, heading left) ----------
const TY = DECK; // rails
let train = '', trainLit = '', trainWin = '';
{
  // locomotive: bullet nose, skirted wheels, cab at the back
  const x0 = 112;
  train += `<path d="M${x0 + 60} ${TY - 1}H${x0 + 9}C${x0 + 1} ${TY - 1} ${x0 - 1} ${TY - 8} ${x0 + 1} ${TY - 12}C${x0 + 4} ${TY - 18} ${x0 + 12} ${TY - 20} ${x0 + 22} ${TY - 20}H${x0 + 46}V${TY - 25}H${x0 + 60}Z"/>`;
  train += `<rect x="${x0 + 22}" y="${TY - 24}" width="4" height="5"/>`; // chimney
  // tender
  train += `<rect x="${x0 + 62}" y="${TY - 17}" width="18" height="16" rx="1.5"/>`;
  // speed stripe and roof light (paper)
  trainLit += `<path d="M${x0 + 3} ${TY - 9}H${x0 + 80}" stroke="${PAPER}" stroke-width="1.2"/>`;
  trainLit += `<path d="M${x0 + 14} ${TY - 19.4}H${x0 + 46}M${x0 + 46} ${TY - 24.4}H${x0 + 60}M${x0 + 62.5} ${TY - 16.4}H${x0 + 79.5}" stroke="${PAPER}" stroke-width="1"/>`;
  trainWin += `<rect x="${x0 + 50}" y="${TY - 22}" width="6" height="5"/>`;
  trainWin += `<circle cx="${x0 + 2.4}" cy="${TY - 11}" r="1.8"/>`;
  // carriages
  let cx = x0 + 83;
  for (let c = 0; c < 5; c++) {
    const cw = 40;
    train += `<rect x="${cx}" y="${TY - 17}" width="${cw}" height="16" rx="2.5"/>`;
    trainLit += `<path d="M${cx + 2.5} ${TY - 16.4}H${cx + cw - 2.5}" stroke="${PAPER}" stroke-width="1"/>`;
    for (let wx = cx + 4; wx + 4 <= cx + cw - 3; wx += 6.4) trainWin += `<rect x="${f(wx)}" y="${TY - 13}" width="3.6" height="5"/>`;
    cx += cw + 3;
  }
}
const CHIMNEY = [112 + 24, TY - 25];

// ---------- steam: Deco puffs drifting back over the train ----------
const NPUFF = 16, PUFF_DUR = 9;
let puffs = '', puffsStatic = '';
const puff = (x, y, r) => `<circle cx="${f(x + r * 0.22)}" cy="${f(y + r * 0.26)}" r="${f(r)}" fill="${VIO}"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${PAPER}"/>`;
for (let k = 0; k < NPUFF; k++) {
  puffs += `<g class="pf" style="animation-delay:${f(-k * (PUFF_DUR / NPUFF))}s">${puff(CHIMNEY[0], CHIMNEY[1] - 3, 5)}</g>`;
}
// static plume for reduced motion
[[0, 0, 2.5], [14, -10, 5.8], [30, -15, 7.5], [52, -19, 8.7], [78, -21, 9.5], [108, -24, 10], [136, -25, 9], [160, -26, 7.5]].forEach(([dx, dy, r]) => {
  puffsStatic += puff(CHIMNEY[0] + dx, CHIMNEY[1] - 3 + dy, r);
});

// ---------- lake reflections ----------
let reflC = '';
for (let y = 258; y < 330; y += rr(4, 7)) {
  const spread = 40 + (y - 258) * 2.4;
  const n = 1 + Math.floor(rnd() * 3);
  for (let k = 0; k < n; k++) {
    const cx = O[0] + rr(-spread, spread) - 40;
    const len = rr(10, 46);
    reflC += `M${f(cx)} ${f(y)}h${f(len)}`;
  }
}

// ---------- foreground drifts ----------
const driftL = [[IX0 - 4, 300], [60, 292], [110, 290], [170, 296], [240, 310], [300, 324], [340, 334], [IX0 - 4, 334]];
const driftR = [[470, 334], [540, 322], [610, 312], [680, 303], [740, 298], [800, 299], [860, 304], [860, 334]];
const smoothPath = (pts) => {
  // open curve through points, closed by straight lines along the bottom
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 1; i < pts.length - 2; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    const p2 = pts[i + 1];
    const mx = (x1 + p2[0]) / 2, my = (y1 + p2[1]) / 2;
    d += `Q${f(x1)} ${f(y1)} ${f(mx)} ${f(my)}`;
  }
  const last = pts[pts.length - 2];
  d += `L${f(last[0])} ${f(last[1])}L${f(pts[pts.length - 1][0])} ${f(pts[pts.length - 1][1])}Z`;
  return d;
};
// shadow swoops on the drifts (violet screen)
const swoopL = `M${IX0 - 4} 312Q90 300 170 310Q240 320 300 334H${IX0 - 4}Z`;
const swoopR = `M520 334Q600 320 680 316Q760 312 860 318V334Z`;

// foreground firs on the left drift (stacked Deco tiers)
let firs = '', firSnow = '';
[[44, 296, 58], [70, 293, 74], [98, 292, 50], [126, 294, 36]].forEach(([x, base, h]) => {
  const tiers = 4;
  firs += `<rect x="${x - 1.2}" y="${base - 6}" width="2.4" height="7"/>`;
  for (let t = 0; t < tiers; t++) {
    const top = base - h + (h * t) / tiers * 0.82;
    const bot = top + h * 0.36;
    const w = h * (0.16 + t * 0.07);
    firs += `<path d="M${f(x)} ${f(top)}L${f(x + w)} ${f(bot)}L${f(x - w)} ${f(bot)}Z"/>`;
    firSnow += `<path d="M${f(x)} ${f(top)}L${f(x - w * 0.62)} ${f(top + (bot - top) * 0.62)}L${f(x - w * 0.15)} ${f(top + (bot - top) * 0.5)}Z"/>`;
  }
});

// ---------- the watcher (from behind), skis planted beside him ----------
const FX = 742, FY = 299;
const figure = `
<path d="M${FX - 6.2} ${FY - 25}C${FX - 6.6} ${FY - 29} ${FX + 6.6} ${FY - 29} ${FX + 6.2} ${FY - 25}L${FX + 7.4} ${FY - 10}H${FX - 7.4}Z"/>
<rect x="${FX - 4.6}" y="${FY - 11}" width="3.8" height="11.5"/><rect x="${FX + 0.8}" y="${FY - 11}" width="3.8" height="11.5"/>
<circle cx="${FX}" cy="${FY - 31.5}" r="3.9"/>
<path d="M${FX - 4} ${FY - 33}C${FX - 4} ${FY - 38} ${FX + 4} ${FY - 38} ${FX + 4} ${FY - 33}Z"/>
<circle cx="${FX}" cy="${FY - 38.2}" r="1.6"/>
<path d="M${FX + 14} ${FY + 1}L${FX + 15.2} ${FY - 40}M${FX + 17.2} ${FY + 1}L${FX + 17.4} ${FY - 40}" stroke="${INK}" stroke-width="1.9" stroke-linecap="round"/>
<path d="M${FX + 20.5} ${FY + 1}L${FX + 23} ${FY - 26}M${FX + 23.5} ${FY + 1}L${FX + 20} ${FY - 26}" stroke="${INK}" stroke-width="0.9"/>`;
const figShadow = `M${FX - 5} ${FY + 0.5}L${FX + 46} ${FY + 4.5}L${FX + 44} ${FY + 7}L${FX - 4} ${FY + 2.5}Z`;
// carved ski track: one S-curve coming up the drift to him
const track = `M560 334C600 326 640 324 660 318C690 309 700 305 728 300`;

// ---------- the name, drawn as Deco letterforms ----------
const CH = 70, SW = 12.5, LW = 41, TR = 13, SPACE = 30;
const a = SW / 2, r = (LW - SW) / 2;
function glyph(ch, w) {
  const h = CH, mid = h * 0.5;
  switch (ch) {
    case 'I': return { w: SW, s: `<rect x="0" y="0" width="${SW}" height="${h}"/>` };
    case 'H': return { w, s: `<path d="M${a} 0V${h}M${w - a} 0V${h}M${a} ${mid}H${w - a}" class="st"/>` };
    case 'U': return { w, s: `<path d="M${a} 0V${f(h - a - r)}A${r} ${r} 0 0 0 ${w - a} ${f(h - a - r)}V0" class="st"/>` };
    case 'C': return { w, s: `<path d="M${w - a} ${f(a + r)}A${r} ${r} 0 0 0 ${a} ${f(a + r)}V${f(h - a - r)}A${r} ${r} 0 0 0 ${w - a} ${f(h - a - r)}" class="st"/>` };
    case 'A': return { w, s: `<path d="M${a} ${h}V${f(a + r)}A${r} ${r} 0 0 1 ${w - a} ${f(a + r)}V${h}M${a} ${f(h * 0.58)}H${w - a}" class="st"/>` };
    case 'D': return { w, s: `<path d="M${a} 0V${h}M${a} ${a}H${f(w - a - r)}A${r} ${r} 0 0 1 ${w - a} ${f(a + r)}V${f(h - a - r)}A${r} ${r} 0 0 1 ${f(w - a - r)} ${h - a}H${a}" class="st"/>` };
    case 'R': {
      const rb = (h * 0.52 - a) / 2, cxb = w - a - rb, yb = a + 2 * rb;
      return { w, s: `<path d="M${a} 0V${h}M${a} ${a}H${f(cxb)}A${f(rb)} ${f(rb)} 0 0 1 ${f(cxb)} ${f(yb)}H${a}M${f(cxb - 3)} ${f(yb - a)}L${f(w - a + 1)} ${h + 10}" class="st"/>` };
    }
    case 'Z': {
      const d = SW * 1.45;
      return { w, s: `<path d="${P([[0, 0], [w, 0], [w, SW], [d, h - SW], [w, h - SW], [w, h], [0, h], [0, h - SW], [w - d, SW], [0, SW]])}"/>` };
    }
  }
}
let nameW = 0;
const parts = [];
for (const ch of 'RICHARD ZHU') {
  if (ch === ' ') { nameW += SPACE - TR; continue; }
  const g = glyph(ch, LW);
  parts.push({ x: nameW, s: g.s });
  nameW += g.w + TR;
}
nameW -= TR;
const NAME_Y = 368;
const NAME_X = f(W / 2 - nameW / 2);
const nameBody = parts.map((p) => `<g transform="translate(${f(p.x)} 0)">${p.s}</g>`).join('');

// ---------- assemble ----------
const anim = (d) => (PREVIEW_T == null ? d : d);
let freezeCss = '';
if (PREVIEW_T != null) {
  freezeCss = `*{animation-play-state:paused!important}`;
}
const delayFor = (base) => (PREVIEW_T == null ? base : base - PREVIEW_T);

// rewrite delays for frozen previews
const fixDelays = (s) => s.replace(/animation-delay:(-?[\d.]+)s/g, (_, d) => `animation-delay:${f(delayFor(Number(d)))}s`);

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Richard Zhu: a high school senior working on ML and quant, building in public one shipped thing at a time, now building his startup ZeroMind. Drawn as a 1930s travel poster of a night train crossing a viaduct under the northern lights.">
<title>Richard Zhu: ML + quant, now building ZeroMind</title>
<style>
.st{fill:none;stroke:currentColor;stroke-width:${SW};stroke-linecap:butt;stroke-linejoin:miter}
.ray-c{transform-box:view-box;transform-origin:${O[0]}px ${O[1]}px;animation:swayc 30s ease-in-out infinite;animation-delay:${f(delayFor(0))}s}
.ray-v{transform-box:view-box;transform-origin:${O[0]}px ${O[1]}px;animation:swayv 38s ease-in-out infinite;animation-delay:${f(delayFor(0))}s}
@keyframes swayc{0%{transform:rotate(0deg)}25%{transform:rotate(2.2deg)}75%{transform:rotate(-2.2deg)}100%{transform:rotate(0.01deg)}}
@keyframes swayv{0%{transform:rotate(0deg)}25%{transform:rotate(-1.8deg)}75%{transform:rotate(1.8deg)}100%{transform:rotate(-0.01deg)}}
.pf{transform-box:fill-box;transform-origin:50% 50%;opacity:0;animation:steam ${PUFF_DUR}s linear infinite}
@keyframes steam{
0%{transform:translate(0,0) scale(.45);opacity:0}
4%{opacity:1}
18%{transform:translate(14px,-10px) scale(1.15)}
40%{transform:translate(52px,-19px) scale(1.75)}
70%{transform:translate(112px,-24px) scale(2)}
86%{opacity:.95}
100%{transform:translate(168px,-26px) scale(1.5);opacity:0}}
.ps{display:none}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.pf{display:none}.ps{display:inline}}
${freezeCss}
</style>
<defs>
${['c', 'v'].map((k) => {
  const col = k === 'c' ? CYA : VIO;
  const ang = k === 'c' ? 15 : 75;
  return [['d3', 1.55], ['d2', 1.05], ['d1', 0.6]].map(([z, rad]) => `<pattern id="${k}${z}" width="4.2" height="4.2" patternUnits="userSpaceOnUse" patternTransform="rotate(${ang})"><circle cx="2.1" cy="2.1" r="${rad}" fill="${col}"/></pattern>`).join('');
}).join('\n')}
<pattern id="vdot" width="3.4" height="3.4" patternUnits="userSpaceOnUse" patternTransform="rotate(75)"><circle cx="1.7" cy="1.7" r="0.95" fill="${VIO}"/></pattern>
<pattern id="vdotL" width="3.4" height="3.4" patternUnits="userSpaceOnUse" patternTransform="rotate(75)"><circle cx="1.7" cy="1.7" r="0.6" fill="${VIO}"/></pattern>
<pattern id="iline" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)"><rect width="3" height="1.1" fill="${INK}"/></pattern>
<pattern id="ihline" width="3" height="3" patternUnits="userSpaceOnUse"><rect width="3" height="0.9" fill="${INK}" opacity=".85"/></pattern>
<clipPath id="pic"><rect x="${IX0}" y="${IY0}" width="${IX1 - IX0}" height="${IY1 - IY0}"/></clipPath>
<clipPath id="cap"><rect x="-4" y="0" width="${nameW + 30}" height="${CH}"/></clipPath>
<mask id="viaMask"><rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/><path d="${arches}" fill="#000"/></mask>
<filter id="grain" x="0" y="0" width="100%" height="100%">
<feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="11" result="n"/>
<feColorMatrix in="n" type="matrix" values="0 0 0 0 0.16  0 0 0 0 0.12  0 0 0 0 0.08  -3 0 0 0 1.45"/>
</filter>
<filter id="specks" x="0" y="0" width="100%" height="100%">
<feTurbulence type="fractalNoise" baseFrequency="0.62" numOctaves="1" seed="4" result="n"/>
<feColorMatrix in="n" type="matrix" values="0 0 0 0 0.933  0 0 0 0 0.906  0 0 0 0 0.84  9 0 0 0 -6.1"/>
</filter>
<filter id="blotch" x="0" y="0" width="100%" height="100%">
<feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves="2" seed="9" result="n"/>
<feColorMatrix in="n" type="matrix" values="0 0 0 0 0.93  0 0 0 0 0.9  0 0 0 0 0.84  1.6 0 0 0 -0.7"/>
</filter>
<g id="name" clip-path="url(#cap)" fill="currentColor">${nameBody}</g>
</defs>

<!-- frame and sheet -->
<rect width="${W}" height="${H}" rx="12" fill="${FRAME}"/>
<rect x="3.5" y="3.5" width="${W - 7}" height="${H - 7}" rx="9" fill="none" stroke="#2c2858" stroke-width="1"/>
<rect x="${PX0 - 1.5}" y="${PY0 - 1.5}" width="${PX1 - PX0 + 3}" height="${PY1 - PY0 + 3}" fill="#07060f"/>
<rect x="${PX0}" y="${PY0}" width="${PX1 - PX0}" height="${PY1 - PY0}" fill="${PAPER}"/>
<path d="M${PX0} ${PY1}V${PY0}H${PX1}" fill="none" stroke="#000" stroke-opacity=".16" stroke-width="5"/>
<path d="M${PX0} ${PY1}V${PY0}H${PX1}" fill="none" stroke="#000" stroke-opacity=".12" stroke-width="2"/>

<!-- the picture -->
<g clip-path="url(#pic)">
<rect x="${IX0}" y="${IY0}" width="${IX1 - IX0}" height="${IY1 - IY0}" fill="${INK}"/>
<g fill="${PAPER}">${stars}</g>
<g transform="${REG.vio}"><g class="ray-v">${raysV}</g></g>
<g transform="${REG.cya}"><g class="ray-c">${raysC}</g></g>

<!-- far range -->
<g transform="${REG.vio}"><path d="${P(farPoly)}" fill="${VIO}"/></g>
<path d="${P(farPoly)}" fill="url(#ihline)"/>
<g fill="${PAPER}">${farSnow}</g>

<!-- main massif -->
<path d="${P(lit2)}" fill="${PAPER}"/>
<g transform="${REG.vio}"><path d="${P(shade2)}" fill="${VIO}"/></g>
<path d="${P(lit)}" fill="${PAPER}"/>
<g transform="${REG.vio}">
<path d="${P(shade)}" fill="${VIO}"/>
${litShadow.map((p) => `<path d="${P(p)}" fill="url(#vdot)"/>`).join('')}
</g>
${deep.map((p) => `<path d="${P(p)}" fill="url(#iline)"/>`).join('')}
<g fill="${PAPER}">${fields.map((p) => `<path d="${P(p)}"/>`).join('')}</g>

<!-- lake -->
<g transform="${REG.vio}"><rect x="${IX0}" y="248" width="${IX1 - IX0}" height="${IY1 - 248}" fill="${VIO}"/></g>
<path d="M${IX0} 252H${IX1}" stroke="${INK}" stroke-width="1" opacity=".55"/>
<g transform="${REG.cya}"><path d="${reflC}" stroke="${CYA}" stroke-width="1.6"/></g>
<path d="${forest}" fill="${INK}"/>

<!-- viaduct and train -->
<g fill="${INK}" mask="url(#viaMask)"><rect x="${VX0}" y="${DECK}" width="${VX1 - VX0}" height="${IY1 - DECK + 10}"/>
<path d="M${VX1 - 2} ${DECK}H${VX1 + 12}L${VX1 + 30} ${DECK + 12}L${VX1 + 44} ${DECK + 18}L${VX1 + 62} 252.5H${VX1 - 2}Z"/></g>
<path d="M${VX0} ${DECK + 0.6}H${VX1 + 2}" stroke="${PAPER}" stroke-width="1.1"/>
<g fill="${INK}">${train}</g>
${trainLit}
<g transform="${REG.amb}" fill="${AMB}">${trainWin}</g>
<g class="steam">${puffs}</g>
<g class="ps">${puffsStatic}</g>

<!-- foreground -->
<path d="${smoothPath(driftL)}" fill="${PAPER}"/>
<path d="${smoothPath(driftR)}" fill="${PAPER}"/>
<g transform="${REG.vio}"><path d="${swoopL}" fill="url(#vdot)"/><path d="${swoopR}" fill="url(#vdot)"/>
<path d="${track}" fill="none" stroke="${VIO}" stroke-width="2"/><path d="${track}" fill="none" stroke="${VIO}" stroke-width="2" transform="translate(-1 4.5)"/>
<path d="${figShadow}" fill="${VIO}"/></g>
<g fill="${INK}">${firs}</g>
<g fill="${PAPER}">${firSnow}</g>
<g fill="${INK}">${figure}</g>
</g>

<!-- ink texture over the picture: blotchy coverage and paper showing through -->
<g clip-path="url(#pic)" opacity=".5"><rect x="${IX0}" y="${IY0}" width="${IX1 - IX0}" height="${IY1 - IY0}" filter="url(#blotch)" opacity=".18"/>
<rect x="${IX0}" y="${IY0}" width="${IX1 - IX0}" height="${IY1 - IY0}" filter="url(#specks)"/></g>
<rect x="${IX0}" y="${IY0}" width="${IX1 - IX0}" height="${IY1 - IY0}" fill="none" stroke="${INK}" stroke-width="1.6"/>

<!-- lettering -->
<g font-family="${GEO}" text-anchor="middle">
<text x="${W / 2}" y="356" font-size="13" font-weight="700" fill="${VIO}" textLength="260" lengthAdjust="spacing">BY NIGHT TRAIN TO</text>
<path d="M${W / 2 - 300} 351.5H${W / 2 - 150}M${W / 2 + 150} 351.5H${W / 2 + 300}" stroke="${VIO}" stroke-width="1.2"/>
</g>
<g transform="translate(${NAME_X} ${NAME_Y})">
<use href="#name" x="4.5" y="3.5" color="${CYA}"/>
<use href="#name" color="${INK}"/>
</g>
<g font-family="${GEO}" text-anchor="middle">
<text x="${W / 2}" y="466" font-size="14.5" font-weight="700" fill="${INK}" textLength="560" lengthAdjust="spacing">ML + QUANT · ONE SHIPPED THING AT A TIME</text>
<text x="${W / 2}" y="492" font-size="12" fill="${VIO}" font-weight="500" letter-spacing="0.6">Now building ZeroMind · zelinzhu-richard.github.io</text>
</g>

<!-- paper grain over the whole sheet -->
<rect x="${PX0}" y="${PY0}" width="${PX1 - PX0}" height="${PY1 - PY0}" filter="url(#grain)" opacity=".22"/>
</svg>
`;

const out = fixDelays(svg);
writeFileSync(OUT, out);
console.log(`wrote ${OUT} (${(out.length / 1024).toFixed(1)} KB), name width ${f(nameW)}`);
