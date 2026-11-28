// Style 05: ski resort trail map. Run: node build.mjs  ->  ../../assets/trail-map.svg
// Run: node build.mjs
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const W = 880, H = 500;
const OUT = join(dirname(fileURLToPath(import.meta.url)), '../../assets/trail-map.svg');

// ---------- seeded randomness ----------
let seed = 20261128;
const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
const rr = (a, b) => a + (b - a) * rnd();
const f = (n) => Math.round(n * 10) / 10;

const SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";
const SERIF = "'Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif";

// ---------- geometry helpers ----------
function displace(a, b, rough, depth) {
  if (depth === 0) return [a];
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const m = [(a[0] + b[0]) / 2 + rr(-0.15, 0.15) * len * rough * 0.4, (a[1] + b[1]) / 2 + rr(-1, 1) * len * rough];
  return [...displace(a, m, rough, depth - 1), ...displace(m, b, rough, depth - 1)];
}
function jagged(keys, rough = 0.09, depth = 4) {
  const out = [];
  for (let i = 0; i < keys.length - 1; i++) out.push(...displace(keys[i], keys[i + 1], rough, depth));
  out.push(keys[keys.length - 1]);
  return out;
}
const poly = (pts) => 'M' + pts.map((p) => f(p[0]) + ' ' + f(p[1])).join('L');
// Catmull-Rom -> cubic bezier path, plus dense samples
function smooth(pts) {
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  const samples = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
    for (let t = 0; t < 1; t += 0.05) {
      const u = 1 - t;
      samples.push([
        u * u * u * p1[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p2[0],
        u * u * u * p1[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p2[1],
      ]);
    }
  }
  samples.push(pts[pts.length - 1]);
  return { d, samples };
}
function inPoly(x, y, pts) {
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
function ridgeY(x, ridge) {
  for (let i = 0; i < ridge.length - 1; i++) {
    const a = ridge[i], b = ridge[i + 1];
    if (x >= a[0] && x <= b[0]) return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0] || 1);
  }
  return H;
}

// ---------- the massif ----------
const P2 = [350, 152], S1 = [432, 198], P1 = [540, 60], S2 = [652, 178], P3 = [750, 124];
const ridge = jagged([[-4, 352], [110, 326], [228, 246], P2, S1, P1, S2, P3, [826, 196], [884, 236]], 0.085, 4);
// spurs (peaks) and gullies (saddles) run from the skyline to the valley
const spur = (top, bottom, bend, k = 0.06) => jagged([top, [(top[0] * 2 + bottom[0]) / 3 + bend, (top[1] * 2 + bottom[1]) / 3], [(top[0] + bottom[0] * 2) / 3 + bend * 1.3, (top[1] + bottom[1] * 2) / 3], bottom], k, 3);
const FOOT = 410;
const L0 = [[-4, 352], [-4, FOOT]];
const lines = [
  L0,
  spur([228, 246], [180, FOOT], -6),
  spur(P2, [372, FOOT], -10),
  spur(S1, [440, FOOT], 6, 0.04),
  spur(P1, [536, FOOT], -14),
  spur(S2, [640, FOOT], 8, 0.04),
  spur(P3, [770, FOOT], 12),
  [[884, 236], [884, FOOT]],
];
const keyX = [-4, 228, P2[0], S1[0], P1[0], S2[0], P3[0], 884];
function ridgeBetween(x0, x1) {
  return ridge.filter((p) => p[0] > x0 && p[0] < x1);
}
const faces = [];
for (let i = 0; i < lines.length - 1; i++) {
  const left = lines[i], right = lines[i + 1];
  const pts = [...left.slice().reverse().reverse(), ...[]];
  // polygon: down the left line reversed (bottom->top), ridge, down the right line
  const polyPts = [...left.slice().reverse(), ...ridgeBetween(keyX[i], keyX[i + 1]), ...right];
  // lit = west-facing (left of a peak). Peaks are at lines 2,4,6 (and 1 is a shoulder)
  const lit = [0, 1, 3, 5].includes(i);
  faces.push({ pts: polyPts, lit, i });
}
// secondary ribs: a thin shaded strip beside each rib gives the faces relief
const ribs = [];
faces.forEach((fc, k) => {
  const x0 = keyX[k], x1 = keyX[k + 1];
  const n = Math.max(1, Math.round((x1 - x0) / 45));
  for (let j = 0; j < n; j++) {
    const x = x0 + (x1 - x0) * (j + rr(0.3, 0.75)) / n;
    const top = ridgeY(x, ridge) + 2;
    const len = rr(70, 170);
    const dir = fc.lit ? -1 : 1;
    const a = [x, top], b = [x + dir * len * rr(0.15, 0.35), top + len];
    const rib = jagged([a, [(a[0] + b[0]) / 2 + rr(-5, 5), (a[1] + b[1]) / 2], b], 0.05, 3);
    const wmax = rr(7, 15);
    const side = fc.lit ? 1 : -1; // shadow east of rib on lit faces, highlight west of rib on shadow faces
    const other = rib.map((p, q) => [p[0] + side * wmax * Math.sin((Math.PI * q) / (rib.length - 1)) ** 0.7, p[1] + 2]).reverse();
    ribs.push({ k, lit: fc.lit, d: poly([...rib, ...other]) + 'Z', line: poly(rib) });
  }
});
const massif = [...ridge, [884, H + 4], [-4, H + 4]];
const apron = jagged([[-4, 384], [90, 372], [200, 392], [300, 376], [420, 396], [540, 380], [660, 398], [780, 380], [884, 392]], 0.05, 3);

// ---------- runs ----------
const runs = [
  { id: 'eq', name: 'EqualVoice', diff: 'blue', pts: [[344, 164], [328, 204], [302, 244], [290, 288], [310, 332], [288, 380], [300, 430], [288, 504]] },
  { id: 'pp', name: 'Paper Piano', diff: 'green', pts: [[430, 208], [414, 242], [390, 274], [408, 314], [384, 354], [398, 400], [386, 450], [396, 504]] },
  { id: 'zm', name: 'ZeroMind', diff: 'dbl', pts: [[539, 70], [546, 112], [537, 160], [529, 206], [523, 246]], dashed: true },
  { id: 'ap', name: 'Apex Analysis', diff: 'blue', pts: [[553, 78], [580, 116], [602, 160], [590, 210], [614, 262], [596, 316], [608, 370], [590, 420], [598, 504]] },
  { id: 'dy', name: 'Daily', diff: 'green', pts: [[654, 186], [668, 226], [690, 262], [678, 306], [698, 350], [684, 400], [692, 450], [686, 504]] },
  { id: 'nx', name: 'Nexus Tensor Alpha', diff: 'black', pts: [[756, 138], [774, 180], [784, 226], [802, 262], [808, 300]], closed: true },
];
for (const r of runs) Object.assign(r, smooth(r.pts));
const COLORS = { green: '#1f9d5c', blue: '#2456d6', black: '#141127', dbl: '#141127' };

// ---------- chairlift ----------
const LB = [432, 454], LT = [500, 120];
const lift = { a: LB, b: LT };

// ---------- label boxes (keep trees out) ----------
const keepOut = [
  [16, 16, 324, 132], // cartouche
  [690, 360, 866, 488], // legend
  [420, 446, 580, 496], // base lodge
  [14, 470, 300, 500], // footer
];
const nearSamples = (x, y, samples, d) => samples.some((p) => (p[0] - x) ** 2 + (p[1] - y) ** 2 < d * d);
function distSeg(x, y, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy);
}

// ---------- label layout (defined here so trees avoid them) ----------
// [run id, x, y, anchor, leader to [x,y] or null, sub-line]
const labels = [
  { id: 'eq', x: 236, y: 300, anchor: 'end', leader: [296, 300] },
  { id: 'pp', x: 346, y: 404, anchor: 'end', leader: [396, 404] },
  { id: 'zm', x: 600, y: 48, anchor: 'start', leader: [542, 88], sub: 'opening soon · under construction', tag: [590, 31, 220, 42] },
  { id: 'ap', x: 584, y: 330, anchor: 'end', leader: [601, 330] },
  { id: 'dy', x: 712, y: 282, anchor: 'start', leader: [683, 282] },
  { id: 'nx', x: 866, y: 324, anchor: 'end', leader: null, sub: 'closed 06/2026' },
];
const approxW = (s, px) => s.length * px * 0.6;
for (const l of labels) {
  const r = runs.find((q) => q.id === l.id);
  const w = approxW(r.name, 12.5) + 30;
  const x0 = l.anchor === 'end' ? l.x - w : l.x, x1 = l.anchor === 'end' ? l.x : l.x + w;
  keepOut.push([x0 - 4, l.y - 16, x1 + 4, l.y + (l.sub ? 22 : 6)]);
}

// ---------- svg pieces ----------
const parts = [];
const push = (s) => parts.push(s);

// stars
let stars = '';
for (let i = 0; i < 150; i++) {
  const x = rr(10, W - 10), y = rr(10, 260);
  if (y > ridgeY(x, ridge) - 30) continue;
  const big = rnd() < 0.1;
  const cls = rnd() < 0.18 ? ` class="tw tw${1 + Math.floor(rnd() * 3)}"` : '';
  stars += `<circle cx="${f(x)}" cy="${f(y)}" r="${big ? 1.25 : f(rr(0.45, 0.85))}" opacity="${f(rr(0.45, 0.95))}"${cls}/>`;
}

// aurora rays: thin vertical strips whose base follows a slow wave
function auroraBand(x0, x1, base, amp, wl, hMin, hMax, op) {
  let s = '';
  for (let x = x0; x < x1; x += 2.2) {
    const y = base + amp * Math.sin(x / wl) + 10 * Math.sin(x / (wl * 0.37));
    const h = rr(hMin, hMax) * (0.6 + 0.4 * Math.sin(x / (wl * 0.6)) ** 2);
    s += `<rect x="${f(x)}" y="${f(y - h)}" width="2.2" height="${f(h)}" opacity="${f(op * rr(0.5, 1))}"/>`;
  }
  return s;
}
const aur1 = auroraBand(240, 880, 150, 26, 90, 40, 105, 0.5);
const aur2 = auroraBand(380, 880, 112, 18, 70, 25, 70, 0.32);

// far range
const far1 = jagged([[-4, 250], [70, 214], [150, 238], [214, 196], [300, 232], [380, 206], [470, 236], [610, 214], [700, 236], [800, 190], [884, 214]], 0.08, 4);
const far2 = jagged([[-4, 282], [90, 258], [180, 274], [260, 252], [400, 270], [600, 262], [760, 246], [884, 262]], 0.06, 3);

// face hachures and rock
let hach = '';
const clipDefs = faces.map((fc, k) => `<clipPath id="fc${k}"><path d="${poly(fc.pts)}Z"/></clipPath>`).join('');
faces.forEach((fc, k) => {
  let s = '';
  const xs = fc.pts.map((p) => p[0]), ys = fc.pts.map((p) => p[1]);
  const xmin = Math.min(...xs), xmax = Math.max(...xs), ymin = Math.min(...ys);
  const n = Math.round((xmax - xmin) * 0.55);
  for (let j = 0; j < n; j++) {
    const x = rr(xmin, xmax), top = ridgeY(x, ridge);
    const y = rr(top + 2, Math.min(top + 190, 420));
    if (!inPoly(x, y, fc.pts)) continue;
    const len = rr(10, 34) * (1 - (y - top) / 260);
    if (len < 5) continue;
    const dir = fc.lit ? -1 : 1;
    const dx = dir * len * rr(0.25, 0.5), dy = len;
    s += `M${f(x)} ${f(y)}q${f(dx * 0.3)} ${f(dy * 0.5)} ${f(dx)} ${f(dy)}`;
  }
  // rock bands near the skyline
  let rock = '';
  for (let j = 0; j < n * 0.5; j++) {
    const x = rr(xmin, xmax), top = ridgeY(x, ridge);
    const y = top + rr(3, 34) * rr(0.4, 1);
    if (!inPoly(x, y, fc.pts)) continue;
    const dir = fc.lit ? -1 : 1;
    rock += `M${f(x)} ${f(y)}l${f(dir * rr(1, 4))} ${f(rr(3, 9))}`;
  }
  hach += `<g clip-path="url(#fc${k})"><path d="${s}" class="${fc.lit ? 'hl' : 'hs'}"/><path d="${rock}" class="rk"/></g>`;
});

// trees
const trees = [];
for (let j = 0; j < 5200 && trees.length < 1150; j++) {
  const x = rr(-2, W + 2), y = rr(250, H + 4);
  const top = ridgeY(x, ridge);
  const treeline = 300 + 22 * Math.sin(x / 47) + 14 * Math.sin(x / 13) + rr(-14, 14);
  if (y < top + 26 || y < treeline) continue;
  // more trees lower down
  if (rnd() > Math.min(1, (y - treeline) / 70 + 0.15)) continue;
  if (keepOut.some((b) => x > b[0] && x < b[2] && y > b[1] && y < b[3] + 8)) continue;
  if (runs.some((r) => nearSamples(x, y, r.samples, r.id === 'zm' ? 0 : 8))) continue;
  if (distSeg(x, y, LB, LT) < 7) continue;
  // glades: a few open meadows
  if (Math.hypot(x - 128, y - 420) < 30 || Math.hypot(x - 742, y - 300) < 18) continue;
  trees.push([x, y, rnd() < 0.3 ? 2 : rnd() < 0.6 ? 1 : 0]);
}
trees.sort((a, b) => a[1] - b[1]);
const treeSvg = trees.map(([x, y, s]) => `<use href="#t${s}" x="${f(x)}" y="${f(y)}"/>`).join('');

// runs
function runSvg(r) {
  const col = COLORS[r.diff];
  let s = `<path d="${r.d}" class="cut"/>`;
  if (r.dashed) {
    s += `<path d="${r.d}" class="case"/><path d="${r.d}" stroke="${col}" class="ln dash"/>`;
  } else if (r.closed) {
    s += `<path d="${r.d}" class="case"/><path d="${r.d}" stroke="${col}" class="ln draw" pathLength="1" opacity=".62"/>`;
  } else {
    s += `<path d="${r.d}" class="case"/><path d="${r.d}" stroke="${col}" class="ln draw" pathLength="1"/>`;
  }
  return `<g class="run r-${r.id}">${s}</g>`;
}

// difficulty symbol, centred at (x,y)
function sym(diff, x, y, s = 1) {
  if (diff === 'green') return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(5 * s)}" fill="#1f9d5c" stroke="#f4f6ff" stroke-width="1.2"/>`;
  if (diff === 'blue') return `<rect x="${f(x - 4.6 * s)}" y="${f(y - 4.6 * s)}" width="${f(9.2 * s)}" height="${f(9.2 * s)}" fill="#2456d6" stroke="#f4f6ff" stroke-width="1.2"/>`;
  const dia = (cx) => `<path d="M${f(cx)} ${f(y - 6.2 * s)}l${f(5.2 * s)} ${f(6.2 * s)}l${f(-5.2 * s)} ${f(6.2 * s)}l${f(-5.2 * s)} ${f(-6.2 * s)}Z" fill="#141127" stroke="#f4f6ff" stroke-width="1.2"/>`;
  if (diff === 'black') return dia(x);
  return dia(x - 5.2 * s) + dia(x + 5.2 * s);
}
const symW = (diff) => (diff === 'dbl' ? 22 : 12);

function labelSvg(l, k) {
  const r = runs.find((q) => q.id === l.id);
  const sw = symW(r.diff);
  const delay = (2.6 + k * 0.18).toFixed(2);
  let s = '';
  if (l.tag) s += `<rect x="${l.tag[0]}" y="${l.tag[1]}" width="${l.tag[2]}" height="${l.tag[3]}" rx="2.5" class="paper"/>`;
  const lx = l.tag ? l.tag[0] : l.anchor === 'end' ? l.x + 6 : l.x - 6;
  if (l.leader) s += `<path d="M${lx} ${l.y - 4}L${l.leader[0]} ${l.leader[1]}" class="lead${l.tag ? ' leadsky' : ''}"/><circle cx="${l.leader[0]}" cy="${l.leader[1]}" r="1.8" class="leaddot"/>`;
  let tx, sx;
  if (l.anchor === 'end') { sx = l.x - sw / 2; tx = l.x - sw - 5; }
  else { sx = l.x + sw / 2; tx = l.x + sw + 5; }
  s += sym(r.diff, sx, l.y - 4.5);
  s += `<text x="${tx}" y="${l.y}" text-anchor="${l.anchor}" class="rn">${r.name}</text>`;
  if (l.sub) s += `<text x="${l.anchor === 'end' ? l.x : l.x}" y="${l.y + 16}" text-anchor="${l.anchor}" class="rs">${l.sub}</text>`;
  return `<g class="lab" style="animation-delay:${delay}s">${s}</g>`;
}

// chairlift
function liftSvg() {
  const [ax, ay] = LB, [bx, by] = LT;
  const len = Math.hypot(bx - ax, by - ay);
  const ux = (bx - ax) / len, uy = (by - ay) / len; // up the line
  const nx = -uy, ny = ux; // normal
  const off = 3;
  const up = [[ax + nx * off, ay + ny * off], [bx + nx * off, by + ny * off]];
  const dn = [[ax - nx * off, ay - ny * off], [bx - nx * off, by - ny * off]];
  let s = '';
  // towers
  const nT = 8;
  for (let i = 1; i < nT; i++) {
    const t = i / nT, x = ax + (bx - ax) * t, y = ay + (by - ay) * t;
    s += `<path d="M${f(x)} ${f(y + 11)}V${f(y)}M${f(x - 3.5)} ${f(y)}h7" class="tower"/>`;
  }
  s += `<path d="M${f(up[0][0])} ${f(up[0][1])}L${f(up[1][0])} ${f(up[1][1])}M${f(dn[0][0])} ${f(dn[0][1])}L${f(dn[1][0])} ${f(dn[1][1])}" class="cable"/>`;
  // chairs: N per side, each moves one spacing per cycle (seamless)
  const N = 9, sp = len / N;
  const chair = '<path d="M0 0v5.5" class="hang"/><path d="M0 5.5h3.6v-2.6" class="chair"/>';
  let cu = '', cd = '';
  for (let i = 0; i < N; i++) {
    const t = (i + 0.5) / N;
    cu += `<g transform="translate(${f(up[0][0] + (up[1][0] - up[0][0]) * t)} ${f(up[0][1] + (up[1][1] - up[0][1]) * t)})">${chair}</g>`;
    const t2 = (i + 0.0) / N;
    cd += `<g transform="translate(${f(dn[0][0] + (dn[1][0] - dn[0][0]) * t2)} ${f(dn[0][1] + (dn[1][1] - dn[0][1]) * t2)})"><g transform="scale(-1 1)">${chair}</g></g>`;
  }
  // clip to the span between terminals
  const pad = 9;
  const clip = [[ax - nx * pad, ay - ny * pad], [ax + nx * pad, ay + ny * pad + 10], [bx + nx * pad, by + ny * pad + 10], [bx - nx * pad, by - ny * pad]];
  const css = `@keyframes cu{to{transform:translate(${f(ux * sp)}px,${f(uy * sp)}px)}}@keyframes cd{to{transform:translate(${f(-ux * sp)}px,${f(-uy * sp)}px)}}`;
  s += `<clipPath id="lc"><path d="${poly(clip)}Z"/></clipPath><g clip-path="url(#lc)"><g class="cu">${cu}</g><g class="cd">${cd}</g></g>`;
  // terminals
  s += `<rect x="${ax - 7}" y="${ay - 3}" width="14" height="9" rx="1.5" class="term"/><rect x="${bx - 6}" y="${by - 3}" width="12" height="8" rx="1.5" class="term"/>`;
  s += `<circle cx="${ax + 17}" cy="${ay + 1}" r="6.5" class="liftno"/><text x="${ax + 17}" y="${ay + 5.2}" text-anchor="middle" class="liftnot">1</text>`;
  return { s, css };
}
const L = liftSvg();

// skier along Apex Analysis
const ap = runs.find((r) => r.id === 'ap');

// ---------- assemble ----------
const css = `
.bgsky{fill:url(#sky)}
.st circle{fill:#fff}
.tw{animation:tw 5s ease-in-out infinite}.tw2{animation-duration:7s;animation-delay:-2s}.tw3{animation-duration:9s;animation-delay:-5s}
@keyframes tw{50%{opacity:.15}}
.aur{animation:aur 14s ease-in-out infinite alternate}
.aur2{animation:aur 19s ease-in-out -6s infinite alternate}
@keyframes aur{from{opacity:.55;transform:translateX(-6px)}to{opacity:1;transform:translateX(8px)}}
.hl{fill:none;stroke:#8f9ad6;stroke-width:.8;opacity:.55}
.hs{fill:none;stroke:#3f4590;stroke-width:.8;opacity:.6}
.rk{fill:none;stroke:#2d2862;stroke-width:1.1;stroke-linecap:round;opacity:.55}
.cut{fill:none;stroke:#dfe4fb;stroke-width:8;stroke-linecap:round;stroke-linejoin:round;opacity:.92}
.case{fill:none;stroke:#f6f8ff;stroke-width:5;stroke-linecap:round;stroke-linejoin:round}
.ln{fill:none;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
.dash{stroke-dasharray:6 4;animation:fadein 1.2s ease 2.2s backwards}
.draw{stroke-dasharray:1;stroke-dashoffset:0;animation:draw 2.2s cubic-bezier(.5,0,.3,1) 1s backwards}
.r-pp .draw{animation-delay:1.25s}.r-ap .draw{animation-delay:1.1s}.r-dy .draw{animation-delay:1.4s}.r-nx .draw{animation-delay:1.55s}
@keyframes draw{from{stroke-dashoffset:1}}
@keyframes fadein{from{opacity:0}}
.lab{animation:fadein .8s ease backwards}
.rn{font:700 12.5px ${SANS};fill:#15112e;stroke:#f6f8ff;stroke-width:3.4px;stroke-linejoin:round;paint-order:stroke}
.rs{font:italic 600 12px ${SANS};fill:#3a2f86;stroke:#f6f8ff;stroke-width:3.4px;stroke-linejoin:round;paint-order:stroke}
.lead{fill:none;stroke:#15112e;stroke-width:.9}
.leaddot{fill:#15112e}.leadsky{stroke:#eef0fb;stroke-width:1}
.tower{fill:none;stroke:#2a2552;stroke-width:1.2}
.cable{fill:none;stroke:#221d48;stroke-width:.9}
.chair{fill:none;stroke:#1a1638;stroke-width:1.6;stroke-linejoin:round;stroke-linecap:round}.hang{stroke:#1a1638;stroke-width:.8}
.term{fill:#2a2552;stroke:#f6f8ff;stroke-width:1}
.liftno{fill:#f6f8ff;stroke:#2a2552;stroke-width:1.2}
.liftnot{font:700 12px ${SANS};fill:#2a2552}
.cu{animation:cu 6s linear infinite}.cd{animation:cd 6s linear infinite}
${L.css}
.skier{animation:fadein 1s ease 4s backwards}
.mtn{animation:fadein 1.4s ease backwards}
.cart{animation:fadein 1s ease .2s backwards}
.leg{animation:fadein 1s ease 3.4s backwards}
.lodgew{fill:#ffcf7a;animation:glow 6s ease-in-out infinite alternate}
@keyframes glow{to{fill:#ffb85c}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
`;

// legend
function legend() {
  const x = 696, y = 366, w = 166, h = 118;
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" class="paper"/><rect x="${x + 3.5}" y="${y + 3.5}" width="${w - 7}" height="${h - 7}" rx="1.5" class="paperline"/>`;
  s += `<text x="${x + 12}" y="${y + 20}" class="legh">TRAIL LEGEND</text>`;
  const rows = [['green', 'Easiest'], ['blue', 'More difficult'], ['black', 'Most difficult'], ['dbl', 'Experts only']];
  rows.forEach(([d, t], i) => {
    const ry = y + 38 + i * 16;
    s += sym(d, x + (d === 'dbl' ? 24 : 19), ry - 4.5, 0.85);
    s += `<text x="${x + 40}" y="${ry}" class="legt">${t}</text>`;
  });
  const ry = y + 38 + 4 * 16 + 1;
  s += `<path d="M${x + 11} ${ry - 4}h18" stroke="#221d48" stroke-width="1.2"/><path d="M${x + 14} ${ry - 4}v4.5h3.5M${x + 23} ${ry - 4}v4.5h3.5" class="chair"/>`;
  s += `<text x="${x + 40}" y="${ry}" class="legt">Chairlift</text>`;
  return `<g class="leg">${s}</g>`;
}

// cartouche
function cartouche() {
  const x = 22, y = 20, w = 296, h = 104;
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" class="paper"/>`;
  s += `<rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}" rx="1.5" class="paperline"/>`;
  s += `<text x="${x + w / 2}" y="${y + 33}" text-anchor="middle" class="ct1" textLength="252" lengthAdjust="spacingAndGlyphs">RICHARD ZHU MOUNTAIN</text>`;
  s += `<path d="M${x + 30} ${y + 45}h${w / 2 - 52}M${x + w / 2 + 22} ${y + 45}h${w / 2 - 52}" class="crule"/>`;
  s += `<path d="M${x + w / 2} ${y + 39.5}l5 5.5l-5 5.5l-5 -5.5Z" fill="#3a2f86"/>`;
  s += `<text x="${x + w / 2}" y="${y + 67}" text-anchor="middle" class="ct2">trail map</text>`;
  s += `<text x="${x + w / 2}" y="${y + 89}" text-anchor="middle" class="ct3">ML + quant · one shipped thing at a time</text>`;
  return `<g class="cart">${s}</g>`;
}

// construction sawhorse at the end of ZeroMind
function barrier(x, y) {
  return `<g class="lab" style="animation-delay:2.6s"><path d="M${x - 7} ${y + 6}l2 -6M${x + 7} ${y + 6}l-2 -6" stroke="#2a2552" stroke-width="1.1"/><rect x="${x - 8}" y="${y - 3.5}" width="16" height="4" fill="#ffb347" stroke="#2a2552" stroke-width=".8"/><path d="M${x - 5} ${y + .5}l2.5 -4M${x} ${y + .5}l2.5 -4M${x + 5} ${y + .5}l2.5 -4" stroke="#2a2552" stroke-width="1"/></g>`;
}

// base lodge + you are here
function lodge() {
  const x = 486, y = 472;
  let s = `<path d="M${x - 20} ${y}l20 -13l20 13Z" fill="#f4f6ff" stroke="#2a2552" stroke-width="1"/>`;
  s += `<rect x="${x - 16}" y="${y}" width="32" height="12" fill="#3a3270" stroke="#2a2552" stroke-width="1"/>`;
  for (let i = 0; i < 4; i++) s += `<rect x="${x - 12.5 + i * 7}" y="${y + 3}" width="4" height="5" class="lodgew"/>`;
  s += `<text x="${x + 26}" y="${y + 11}" class="base">BASE LODGE</text>`;
  return s;
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Richard Zhu Mountain trail map: Richard (Zelin) Zhu, a high school senior in ML and quant who builds one shipped thing at a time. Runs are named after his work: Paper Piano and Daily (easiest), Apex Analysis and EqualVoice (more difficult), Nexus Tensor Alpha (most difficult, closed June 2026), and his startup ZeroMind (experts only, under construction).">
<style>${css}
.paper{fill:#eef0fb;stroke:#2a2552;stroke-width:1.2}
.paperline{fill:none;stroke:#3a2f86;stroke-width:.8;opacity:.7}
.ct1{font:700 18px ${SERIF};letter-spacing:2px;fill:#1d1748}
.ct2{font:italic 400 21px ${SERIF};fill:#3a2f86}
.ct3{font:600 12.5px ${SANS};fill:#2a2552;letter-spacing:.2px}
.crule{stroke:#3a2f86;stroke-width:.9}
.legh{font:700 12px ${SANS};letter-spacing:1.6px;fill:#1d1748}
.legt{font:500 12px ${SANS};fill:#1d1748}
.base{font:700 12px ${SANS};letter-spacing:1px;fill:#15112e;stroke:#f6f8ff;stroke-width:3px;paint-order:stroke;stroke-linejoin:round}
.foot{font:600 12px ${SANS};fill:#2a2552;letter-spacing:.3px}
</style>
<defs>
<clipPath id="frame"><rect width="${W}" height="${H}" rx="12"/></clipPath>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#110c2e"/><stop offset=".38" stop-color="#261d66"/><stop offset=".62" stop-color="#4a4aa6"/><stop offset="1" stop-color="#7c84cf"/>
</linearGradient>
<linearGradient id="aurg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7d6bff" stop-opacity="0"/><stop offset=".45" stop-color="#5ff0c8" stop-opacity=".55"/><stop offset="1" stop-color="#3fe0a8" stop-opacity=".9"/></linearGradient>
<filter id="blur" x="-10%" y="-30%" width="120%" height="160%"><feGaussianBlur stdDeviation="2.2"/></filter>
<filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14"/></filter>
<linearGradient id="far1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6e74c4"/><stop offset="1" stop-color="#4a4c9e"/></linearGradient>
<linearGradient id="far2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#565aa8"/><stop offset="1" stop-color="#3b3c88"/></linearGradient>
<linearGradient id="lit" x1="0" y1="0" x2="1" y2=".25"><stop offset="0" stop-color="#bcc4ee"/><stop offset=".7" stop-color="#e6eafc"/><stop offset="1" stop-color="#f7f8ff"/></linearGradient>
<linearGradient id="shd" x1="0" y1="0" x2="1" y2=".25"><stop offset="0" stop-color="#5e64b0"/><stop offset=".45" stop-color="#7279c4"/><stop offset="1" stop-color="#8d95d8"/></linearGradient>
<linearGradient id="haze" gradientUnits="userSpaceOnUse" x1="0" y1="60" x2="0" y2="420"><stop offset="0" stop-color="#3b3d8e" stop-opacity="0"/><stop offset=".55" stop-color="#3b3d8e" stop-opacity=".06"/><stop offset="1" stop-color="#2c2e78" stop-opacity=".34"/></linearGradient>
<linearGradient id="apron" gradientUnits="userSpaceOnUse" x1="0" y1="350" x2="0" y2="500"><stop offset="0" stop-color="#9da6dc"/><stop offset="1" stop-color="#7f88c8"/></linearGradient>
<linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8cff1"/><stop offset="1" stop-color="#a3abdf"/></linearGradient>
<g id="t0"><path d="M0-6.5L2.6 .8H-2.6Z" fill="#163a45"/><path d="M0-6.5L-2.6 .8H0Z" fill="#23595e"/></g>
<g id="t1"><path d="M0-8.5L3.3 1H-3.3Z" fill="#12323f"/><path d="M0-8.5L-3.3 1H0Z" fill="#1f5359"/></g>
<g id="t2"><path d="M0-10.5L4 1.2H-4Z" fill="#0f2a37"/><path d="M0-10.5L-4 1.2H0Z" fill="#1c4b53"/><path d="M0-10.5L1.2-7H-1.2Z" fill="#e8ecff" opacity=".7"/></g>
${clipDefs}
</defs>
<g clip-path="url(#frame)">
<rect width="${W}" height="${H}" class="bgsky"/>
<g class="st">${stars}</g>
<g filter="url(#blur)" fill="url(#aurg)"><g class="aur">${aur1}</g><g class="aur2">${aur2}</g></g>
<ellipse cx="640" cy="160" rx="260" ry="46" fill="#4fe3b5" opacity=".12" filter="url(#soft)"/>
<g class="mtn">
<path d="${poly(far1)}L884 ${H}L-4 ${H}Z" fill="url(#far1)" opacity=".85"/>
<path d="${poly(far2)}L884 ${H}L-4 ${H}Z" fill="url(#far2)"/>
${faces.map((fc) => `<path d="${poly(fc.pts)}Z" fill="url(#${fc.lit ? 'lit' : 'shd'})"/>`).join('')}
${ribs.map((r) => `<g clip-path="url(#fc${r.k})"><path d="${r.d}" fill="${r.lit ? '#6f77c2' : '#c9cff4'}" opacity="${r.lit ? 0.32 : 0.28}"/><path d="${r.line}" fill="none" stroke="${r.lit ? '#ffffff' : '#d7dcfa'}" stroke-width=".9" opacity=".6"/></g>`).join('')}
${hach}
<path d="${poly(massif)}Z" fill="url(#haze)"/>
<path d="${poly(apron)}L884 ${H + 4}L-4 ${H + 4}Z" fill="url(#apron)"/>
<path d="${poly(ridge)}" fill="none" stroke="#ffffff" stroke-width="1.1" opacity=".55"/>
<path d="M-4 ${H}L-4 458Q120 444 260 452T520 448T760 446T884 452L884 ${H}Z" fill="url(#floor)"/>
</g>
${runs.map(runSvg).join('')}
<g class="mtn">${treeSvg}</g>
<g class="lift">${L.s}</g>
<g class="skier"><g><animateMotion dur="11s" repeatCount="indefinite" calcMode="spline" keyTimes="0;1" keySplines=".35 0 .65 1" path="${ap.d}"/><circle r="5.5" fill="#ffb347" opacity=".3"/><circle r="2.7" fill="#ff9d2e" stroke="#fff" stroke-width="1"/></g></g>
${barrier(523, 254)}
<g class="lab" style="animation-delay:2.8s"><path d="M752 156v-8M771 152v-8" stroke="#2a2552" stroke-width="1.4"/><path d="M752 149q9.5 4 19 -4" fill="none" stroke="#ffb347" stroke-width="1.6"/><path d="M758.5 147.5l5 5M763.5 147.5l-5 5" stroke="#2a2552" stroke-width="1.3"/></g>
${lodge()}
${labels.map(labelSvg).join('')}
${cartouche()}
${legend()}
<text x="22" y="${H - 14}" class="foot">zelinzhu-richard.github.io · @zzl_richard</text>
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="11.5" fill="none" stroke="#c9ccf2" stroke-opacity=".25"/>
</g>
</svg>
`;
writeFileSync(OUT, svg);
console.log('wrote', OUT, (Buffer.byteLength(svg) / 1024).toFixed(1) + ' KB', 'trees', trees.length);
