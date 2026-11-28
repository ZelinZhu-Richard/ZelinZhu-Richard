// Style 03: a celestial-atlas star chart. Projects are the stars of one constellation.
// Run: node build.mjs  ->  ../../assets/constellation.svg
import { writeFileSync } from 'node:fs';

const W = 880, H = 460;
const MONO = "ui-monospace,SFMono-Regular,'SF Mono',Menlo,Consolas,'Liberation Mono',monospace";
const SERIF = "'Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif";

// ---------- seeded randomness ----------
let seed = 20261128;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const gauss = () => { let u = 0, v = 0; while (!u) u = rnd(); v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
const f = (n) => (Math.round(n * 10) / 10).toString();
const f2 = (n) => (Math.round(n * 100) / 100).toString();

// ---------- frame geometry ----------
const O = 12;   // outer frame inset
const I = 30;   // inner frame inset (chart area)
const CX0 = I, CY0 = I, CX1 = W - I, CY1 = H - I;

// ---------- constellation ----------
// cat: now | shipped | exp | film
const COL = { now: '#7ff5cf', shipped: '#f2f0ff', exp: '#c3aefe', film: '#9cc9ff' };
const stars = {
  a: { g: 'α', name: 'ZeroMind', x: 446, y: 206, r: 3.6, cat: 'now', lx: 16, ly: -12, sub: 'building now' },
  b: { g: 'β', name: 'Nexus Tensor Alpha', x: 300, y: 158, r: 2.7, cat: 'shipped', lx: -12, ly: -10, anchor: 'end' },
  c: { g: 'γ', name: 'EqualVoice', x: 168, y: 214, r: 2.5, cat: 'shipped', lx: 11, ly: -9 },
  d: { g: 'δ', name: 'Apex Analysis', x: 526, y: 290, r: 2.6, cat: 'now', lx: 4, ly: 26 },
  e: { g: 'ε', name: 'Paper Piano', x: 612, y: 164, r: 2.3, cat: 'exp', lx: 11, ly: -9 },
  z: { g: 'ζ', name: 'Domain Expansion', x: 742, y: 214, r: 2.0, cat: 'exp', lx: -10, ly: -11, anchor: 'end' },
  h: { g: 'η', name: 'Gym', x: 690, y: 300, r: 1.9, cat: 'exp', lx: 8, ly: 20 },
  t: { g: 'θ', name: 'Daily', x: 800, y: 292, r: 1.8, cat: 'exp', lx: 0, ly: 24, anchor: 'middle' },
  i: { g: 'ι', name: 'The Starsea Line', x: 372, y: 318, r: 2.4, cat: 'film', lx: 4, ly: 24 },
  k: { g: 'κ', name: 'POV Films', x: 232, y: 330, r: 2.1, cat: 'film', lx: -10, ly: 18, anchor: 'end' },
  l: { g: 'λ', name: 'Neon Rain', x: 96, y: 286, r: 2.0, cat: 'film', lx: 0, ly: -14, anchor: 'middle' },
};
const edges = [['a', 'b'], ['b', 'c'], ['c', 'l'], ['l', 'k'], ['k', 'i'], ['i', 'd'], ['d', 'a'],
  ['a', 'e'], ['e', 'z'], ['z', 'h'], ['h', 'd'], ['h', 't']];

const T0 = 1.7, STEP = 0.42, DUR = 0.5;
const appear = { a: 1.2 };
edges.forEach(([p, q], k) => {
  const end = T0 + STEP * k + DUR;
  if (appear[q] === undefined) appear[q] = end - 0.08;
  if (appear[p] === undefined) appear[p] = end - 0.08;
});

// approximate label boxes, used to keep bright field stars off the labels
const labelBox = (s) => {
  const w = (s.name.length + 2) * 7.4 + (s.sub ? 0 : 0);
  const fs = s.cat === 'now' && s.g === 'α' ? 15 : 12.5;
  const x = s.x + s.lx;
  const x0 = s.anchor === 'end' ? x - w : s.anchor === 'middle' ? x - w / 2 : x;
  const y = s.y + s.ly;
  return { x0: x0 - 6, x1: x0 + w + 6, y0: y - fs - 4, y1: y + (s.sub ? 20 : 6) };
};
const boxes = Object.values(stars).map(labelBox);
// title + footer zones
boxes.push({ x0: 250, x1: 630, y0: 44, y1: 112 });
boxes.push({ x0: 40, x1: 160, y0: 38, y1: 82 });
boxes.push({ x0: 720, x1: 846, y0: 38, y1: 82 });
boxes.push({ x0: 36, x1: 400, y0: H - 66, y1: H - 32 });
boxes.push({ x0: 520, x1: 846, y0: H - 66, y1: H - 32 });
const inBox = (x, y) => boxes.some((b) => x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1);

// ---------- Milky Way ----------
// band through (MX,MY), direction angle MA
const MX = 450, MY = 236, MA = -24 * Math.PI / 180;
const ux = Math.cos(MA), uy = Math.sin(MA), nx = -uy, ny = ux;
const noise1 = (t) => 0.55 + 0.25 * Math.sin(t * 0.011 + 1.3) + 0.2 * Math.sin(t * 0.027 + 0.4) + 0.12 * Math.sin(t * 0.063 + 2.1);
const dust = { a: [], b: [], c: [] };
for (let n = 0; n < 7600; n++) {
  const t = (rnd() * 2 - 1) * 620;
  const width = 46 + 22 * Math.sin(t * 0.009 + 0.7);
  const o = gauss() * width * 0.62 + 10 * Math.sin(t * 0.02);
  // density clumps
  if (rnd() > noise1(t)) continue;
  // dark dust lane slightly off the spine
  const lane = o - (6 + 9 * Math.sin(t * 0.016 + 1));
  if (Math.abs(lane) < 7 + 3 * Math.sin(t * 0.05) && rnd() < 0.82) continue;
  const x = MX + ux * t + nx * o, y = MY + uy * t + ny * o;
  if (x < CX0 + 1 || x > CX1 - 1 || y < CY0 + 1 || y > CY1 - 1) continue;
  const q = rnd();
  (q < 0.6 ? dust.a : q < 0.9 ? dust.b : dust.c).push(`M${f(x)} ${f(y)}h.01`);
}

// ---------- field stars ----------
const field = { s0: [], s1: [], s2: [], s3: [], tw: [[], [], [], [], []] };
const glows = [];
for (let n = 0; n < 1300; n++) {
  // bias toward the band
  let x, y;
  if (rnd() < 0.42) {
    const t = (rnd() * 2 - 1) * 600, o = gauss() * 80;
    x = MX + ux * t + nx * o; y = MY + uy * t + ny * o;
  } else { x = CX0 + rnd() * (CX1 - CX0); y = CY0 + rnd() * (CY1 - CY0); }
  if (x < CX0 + 3 || x > CX1 - 3 || y < CY0 + 3 || y > CY1 - 3) continue;
  // keep clear of constellation stars
  if (Object.values(stars).some((s) => Math.hypot(s.x - x, s.y - y) < 9)) continue;
  const m = Math.pow(rnd(), 3.2); // most stars faint
  const p = `M${f(x)} ${f(y)}h.01`;
  if (m < 0.35) field.s0.push(p);
  else if (m < 0.62) (inBox(x, y) ? field.s0 : field.s1).push(p);
  else if (inBox(x, y)) field.s0.push(p);
  else if (m < 0.85) { field.s2.push(p); if (rnd() < 0.5) field.tw[n % 5].push(p); }
  else {
    field.s3.push(p); field.tw[n % 5].push(p);
    if (m > 0.93) glows.push({ x, y, c: rnd() < 0.3 ? '#bfe9ff' : rnd() < 0.4 ? '#d9c8ff' : '#ffffff' });
  }
}

// ---------- coordinate grid (curved, like a conic atlas projection) ----------
const GC = { x: 440, y: 1500 }; // pole far below the chart
const grid = [];
for (let R = 1180; R <= 1500; R += 64) {
  const a0 = -Math.PI / 2 - 0.36, a1 = -Math.PI / 2 + 0.36;
  const pts = [];
  for (let a = a0; a <= a1 + 1e-9; a += 0.012) pts.push(`${f(GC.x + R * Math.cos(a))} ${f(GC.y + R * Math.sin(a))}`);
  grid.push(`M${pts.join('L')}`);
}
for (let a = -Math.PI / 2 - 0.33; a <= -Math.PI / 2 + 0.33 + 1e-9; a += 0.066) {
  grid.push(`M${f(GC.x + 1100 * Math.cos(a))} ${f(GC.y + 1100 * Math.sin(a))}L${f(GC.x + 1520 * Math.cos(a))} ${f(GC.y + 1520 * Math.sin(a))}`);
}

// ---------- border scales ----------
const scale = [];
const ticks = [];
const tlabels = [];
// alternating degree strip between O and O+4
const seg = 22;
for (let x = O, k = 0; x < W - O; x += seg, k++) {
  const w = Math.min(seg, W - O - x);
  if (k % 2 === 0) { scale.push(`M${f(x)} ${O}h${f(w)}v4h${f(-w)}z`); scale.push(`M${f(x)} ${H - O - 4}h${f(w)}v4h${f(-w)}z`); }
}
for (let y = O + 4, k = 0; y < H - O - 4; y += seg, k++) {
  const h = Math.min(seg, H - O - 4 - y);
  if (k % 2 === 1) { scale.push(`M${O} ${f(y)}h4v${f(h)}h-4z`); scale.push(`M${W - O - 4} ${f(y)}h4v${f(h)}h-4z`); }
}
// ticks on the inner frame
for (let x = CX0 + 10; x < CX1; x += 10) {
  const major = (x - CX0) % 80 === 0;
  const len = major ? 6 : 3;
  ticks.push(`M${x} ${CY0}v${-len}M${x} ${CY1}v${len}`);
}
for (let y = CY0 + 10; y < CY1; y += 10) {
  const major = (y - CY0) % 80 === 0;
  const len = major ? 6 : 3;
  ticks.push(`M${CX0} ${y}h${-len}M${CX1} ${y}h${len}`);
}
// RA hour labels (top & bottom), Dec labels (sides)
const roman = ['XVIII', 'XIX', 'XX', 'XXI', 'XXII', 'XXIII', '0', 'I', 'II', 'III'];
let ri = 0;
for (let x = CX0 + 80; x < CX1 - 20; x += 80, ri++) {
  const lab = roman[ri] === '0' ? '0ʰ' : `${roman[ri]}ʰ`;
  tlabels.push(`<text x="${x}" y="${O + 14.5}" text-anchor="middle">${lab}</text>`);
  tlabels.push(`<text x="${x}" y="${H - O - 6.5}" text-anchor="middle">${lab}</text>`);
}
const decs = ['+60°', '+50°', '+40°', '+30°', '+20°'];
let di = 0;
for (let y = CY0 + 80; y < CY1 - 20; y += 80, di++) {
  tlabels.push(`<text x="${O + 9}" y="${y}" text-anchor="middle" transform="rotate(-90 ${O + 9} ${y})" dy="3">${decs[di]}</text>`);
  tlabels.push(`<text x="${W - O - 9}" y="${y}" text-anchor="middle" transform="rotate(90 ${W - O - 9} ${y})" dy="3">${decs[di]}</text>`);
}

// ---------- constellation svg ----------
const lines = edges.map(([p, q], k) => {
  const A = stars[p], B = stars[q];
  const dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy);
  const g0 = A.r + 7, g1 = B.r + 7;
  const x0 = A.x + dx / L * g0, y0 = A.y + dy / L * g0, x1 = B.x - dx / L * g1, y1 = B.y - dy / L * g1;
  return `<path class="ln" pathLength="1" d="M${f(x0)} ${f(y0)}L${f(x1)} ${f(y1)}" style="animation-delay:${f2(T0 + STEP * k)}s"/>`;
}).join('\n');

const starSvg = Object.entries(stars).map(([id, s]) => {
  const c = COL[s.cat];
  const t = appear[id];
  const big = id === 'a';
  const halo = big ? 22 : 9 + s.r * 2;
  let out = `<g class="st" style="animation-delay:${f2(t)}s">`;
  out += `<circle cx="${s.x}" cy="${s.y}" r="${f(halo)}" fill="url(#halo-${s.cat})"${big ? ' class="pulse"' : ''}/>`;
  if (big) {
    out += `<path d="M${s.x - 26} ${s.y}H${s.x + 26}" stroke="url(#spike)" stroke-width=".9"/><path d="M${s.x} ${s.y - 26}V${s.y + 26}" stroke="url(#spikeV)" stroke-width=".9"/>`;
    out += `<circle cx="${s.x}" cy="${s.y}" r="8.5" fill="none" stroke="${c}" stroke-opacity=".55" stroke-width=".8"/>`;
  } else if (s.cat === 'now') {
    out += `<circle cx="${s.x}" cy="${s.y}" r="6.2" fill="none" stroke="${c}" stroke-opacity=".5" stroke-width=".7"/>`;
  }
  out += `<circle cx="${s.x}" cy="${s.y}" r="${s.r}" fill="${c}"/>`;
  out += `<circle cx="${s.x}" cy="${s.y}" r="${f(s.r * 0.45)}" fill="#fff"/>`;
  out += `</g>`;
  return out;
}).join('\n');

const labelSvg = Object.entries(stars).map(([id, s]) => {
  const t = appear[id] + 0.18;
  const x = s.x + s.lx, y = s.y + s.ly;
  const anchor = s.anchor || 'start';
  const big = id === 'a';
  let out = `<g class="lb" style="animation-delay:${f2(t)}s">`;
  out += `<text x="${x}" y="${y}" text-anchor="${anchor}" class="${big ? 'nm big' : 'nm'}"><tspan class="gk">${s.g}</tspan> ${s.name}</text>`;
  if (s.sub) out += `<text x="${x + 17}" y="${y + 16}" text-anchor="${anchor}" class="sub">${s.sub}</text>`;
  out += `</g>`;
  return out;
}).join('\n');

const glowSvg = glows.map((g) => `<circle cx="${f(g.x)}" cy="${f(g.y)}" r="7" fill="url(#${g.c === '#bfe9ff' ? 'sgc' : 'sg'})"/>`).join('');

// legend
const LY = H - 49;
const leg = [['now', 'now'], ['shipped', 'shipped'], ['exp', 'experiment'], ['film', 'film']];
let lx = 52;
const legendSvg = leg.map(([cat, word]) => {
  const s = `<circle cx="${lx}" cy="${LY - 4}" r="2.6" fill="${COL[cat]}"/><text x="${lx + 9}" y="${LY}" class="leg">${word}</text>`;
  lx += 22 + word.length * 7.4 + 14;
  return s;
}).join('');

// twinkle groups
const twDur = [4.1, 5.3, 6.7, 7.9, 9.3];
const twSvg = field.tw.map((arr, k) => `<path class="tw" d="${arr.join('')}" stroke="#ffffff" stroke-width="${k % 2 ? 1.9 : 1.6}" style="animation-duration:${twDur[k]}s;animation-delay:${f2(7.6 + k * 0.7)}s"/>`).join('\n');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Richard (Zelin) Zhu, a high school senior into ML and quant, drawn as a star chart: the constellation of things shipped. ZeroMind, the startup he is building now, is the brightest star, joined to Nexus Tensor Alpha, EqualVoice, Apex Analysis, Paper Piano, The Starsea Line, POV Films and his other projects.">
<title>Richard Zhu · the constellation of things shipped</title>
<style>
text{font-family:${MONO}}
.ttl{font-family:${SERIF};fill:#efeaff;font-size:27px;letter-spacing:9px}
.ttl2{font-family:${SERIF};font-style:italic;fill:#b9b0ec;font-size:16px;letter-spacing:.6px}
.corner{fill:#8a82c4;font-size:12px;letter-spacing:2px}
.scl text{fill:#8178bb;font-size:8.5px;letter-spacing:.5px}
.nm,.sub{stroke:#0e0b2c;stroke-opacity:.75;stroke-width:3.2px;stroke-linejoin:round;paint-order:stroke}
.nm{fill:#d8d3fb;font-size:12.5px}
.nm.big{fill:#9ff8dc;font-size:15px;font-weight:600}
.gk{font-family:${SERIF};font-style:italic;fill:#8f86cf;font-size:14px}
.big .gk{fill:#7ff5cf;font-size:16px}
.sub{fill:#a39cd8;font-size:12px;letter-spacing:.4px}
.leg{fill:#a49dd6;font-size:12px;letter-spacing:.5px}
.foot{fill:#a49dd6;font-size:12px;letter-spacing:.5px}
.ln{fill:none;stroke:#8fe8d2;stroke-opacity:.62;stroke-width:1;stroke-linecap:round;stroke-dasharray:1;animation:draw ${DUR}s cubic-bezier(.45,0,.3,1) backwards}
.st{animation:pop .7s cubic-bezier(.2,.9,.3,1.2) backwards;transform-box:fill-box;transform-origin:center}
.lb{animation:fade .8s ease-out backwards}
.sky{animation:fade 1.6s ease-out backwards}
.ttlg{animation:rise 1.4s ease-out .3s backwards}
.late{animation:fade 1s ease-out 6.9s backwards}
.tw{fill:none;stroke-linecap:round;opacity:0;animation:tw 5s ease-in-out infinite}
.pulse{animation:pulse 5.5s ease-in-out 7.8s infinite;transform-box:fill-box;transform-origin:center}
@keyframes draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@keyframes pop{0%{opacity:0;transform:scale(.2)}100%{opacity:1;transform:scale(1)}}
@keyframes fade{from{opacity:0}to{opacity:1}}
@keyframes rise{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@keyframes tw{0%,100%{opacity:0}50%{opacity:.8}}
@keyframes pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.7;transform:scale(1.18)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<defs>
<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="#0d0a2a"/><stop offset=".5" stop-color="#140f3c"/><stop offset="1" stop-color="#0a0c2a"/>
</linearGradient>
<radialGradient id="vig" cx=".5" cy=".5" r=".75">
<stop offset=".55" stop-color="#05041a" stop-opacity="0"/><stop offset="1" stop-color="#05041a" stop-opacity=".7"/>
</radialGradient>
<radialGradient id="halo-now"><stop offset="0" stop-color="#7ff5cf" stop-opacity=".55"/><stop offset=".35" stop-color="#5fe0c0" stop-opacity=".18"/><stop offset="1" stop-color="#5fe0c0" stop-opacity="0"/></radialGradient>
<radialGradient id="halo-shipped"><stop offset="0" stop-color="#ffffff" stop-opacity=".5"/><stop offset=".4" stop-color="#d9d4ff" stop-opacity=".14"/><stop offset="1" stop-color="#d9d4ff" stop-opacity="0"/></radialGradient>
<radialGradient id="halo-exp"><stop offset="0" stop-color="#c3aefe" stop-opacity=".5"/><stop offset=".4" stop-color="#a98bff" stop-opacity=".14"/><stop offset="1" stop-color="#a98bff" stop-opacity="0"/></radialGradient>
<radialGradient id="halo-film"><stop offset="0" stop-color="#9cc9ff" stop-opacity=".5"/><stop offset=".4" stop-color="#7fb2ff" stop-opacity=".14"/><stop offset="1" stop-color="#7fb2ff" stop-opacity="0"/></radialGradient>
<linearGradient id="spikeV" gradientUnits="userSpaceOnUse" x1="0" y1="${stars.a.y - 26}" x2="0" y2="${stars.a.y + 26}">
<stop offset="0" stop-color="#bff" stop-opacity="0"/><stop offset=".5" stop-color="#e8fff7"/><stop offset="1" stop-color="#bff" stop-opacity="0"/>
</linearGradient>
<radialGradient id="sg"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".3" stop-color="#e6e0ff" stop-opacity=".16"/><stop offset="1" stop-color="#e6e0ff" stop-opacity="0"/></radialGradient>
<radialGradient id="sgc"><stop offset="0" stop-color="#cfefff" stop-opacity=".55"/><stop offset=".3" stop-color="#9fd8ff" stop-opacity=".16"/><stop offset="1" stop-color="#9fd8ff" stop-opacity="0"/></radialGradient>
<filter id="cloud" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".011 .022" numOctaves="4" seed="7"/><feColorMatrix values="0 0 0 0 .72  0 0 0 0 .66  0 0 0 0 1  0 0 0 1.9 -.78"/></filter>
<filter id="cloud2" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".02 .05" numOctaves="3" seed="23"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .95  0 0 0 0 .85  0 0 0 2.2 -1.15"/></filter>
<mask id="band" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><g transform="rotate(${f(MA * 180 / Math.PI)} ${MX} ${MY})" filter="url(#blur)"><ellipse cx="${MX}" cy="${MY}" rx="560" ry="62" fill="#fff"/></g></mask>
<linearGradient id="spike" gradientUnits="userSpaceOnUse" x1="${stars.a.x - 26}" y1="0" x2="${stars.a.x + 26}" y2="0">
<stop offset="0" stop-color="#bff" stop-opacity="0"/><stop offset=".5" stop-color="#e8fff7"/><stop offset="1" stop-color="#bff" stop-opacity="0"/>
</linearGradient>
<filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="26"/></filter>
<filter id="blur2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>
<clipPath id="chart"><rect x="${CX0}" y="${CY0}" width="${CX1 - CX0}" height="${CY1 - CY0}"/></clipPath>
</defs>
<rect width="${W}" height="${H}" rx="12" fill="url(#bg)"/>
<g clip-path="url(#chart)">
<g class="sky">
<g transform="rotate(${f(MA * 180 / Math.PI)} ${MX} ${MY})" filter="url(#blur)">
<ellipse cx="${MX - 300}" cy="${MY + 6}" rx="230" ry="44" fill="#5b45d6" opacity=".34"/>
<ellipse cx="${MX - 40}" cy="${MY}" rx="260" ry="52" fill="#6a52e8" opacity=".36"/>
<ellipse cx="${MX + 250}" cy="${MY - 6}" rx="240" ry="40" fill="#4f5fe0" opacity=".32"/>
<ellipse cx="${MX - 120}" cy="${MY + 2}" rx="150" ry="20" fill="#bfb0ff" opacity=".2"/>
<ellipse cx="${MX + 160}" cy="${MY - 4}" rx="130" ry="18" fill="#9fdcff" opacity=".16"/>
<ellipse cx="${MX + 40}" cy="${MY + 26}" rx="170" ry="22" fill="#3fd8b0" opacity=".1"/>
</g>
<g transform="rotate(${f(MA * 180 / Math.PI)} ${MX} ${MY})" filter="url(#blur2)">
<ellipse cx="${MX - 60}" cy="${MY - 4}" rx="200" ry="5" fill="#0a0824" opacity=".45"/>
<ellipse cx="${MX + 210}" cy="${MY - 9}" rx="120" ry="4" fill="#0a0824" opacity=".4"/>
</g>
<g mask="url(#band)"><rect width="${W}" height="${H}" filter="url(#cloud)" opacity=".46"/><rect width="${W}" height="${H}" filter="url(#cloud2)" opacity=".35"/></g>
<path d="${grid.join('')}" fill="none" stroke="#8e7ff0" stroke-opacity=".13" stroke-width=".7"/>
<path d="${dust.a.join('')}" stroke="#cfc6ff" stroke-opacity=".42" stroke-width=".9" stroke-linecap="round" fill="none"/>
<path d="${dust.b.join('')}" stroke="#d8f6ff" stroke-opacity=".55" stroke-width="1.05" stroke-linecap="round" fill="none"/>
<path d="${dust.c.join('')}" stroke="#ffffff" stroke-opacity=".6" stroke-width="1.1" stroke-linecap="round" fill="none"/>
${glowSvg}
<path d="${field.s0.join('')}" stroke="#c9c4f2" stroke-opacity=".55" stroke-width=".8" stroke-linecap="round" fill="none"/>
<path d="${field.s1.join('')}" stroke="#e6e3ff" stroke-opacity=".75" stroke-width="1.1" stroke-linecap="round" fill="none"/>
<path d="${field.s2.join('')}" stroke="#ffffff" stroke-opacity=".9" stroke-width="1.5" stroke-linecap="round" fill="none"/>
<path d="${field.s3.join('')}" stroke="#ffffff" stroke-width="2.1" stroke-linecap="round" fill="none"/>
</g>
${twSvg}
</g>
<rect width="${W}" height="${H}" rx="12" fill="url(#vig)"/>
<g class="scl sky">
<rect x="${O}" y="${O}" width="${W - 2 * O}" height="${H - 2 * O}" fill="none" stroke="#7d73c4" stroke-opacity=".75" stroke-width=".8"/>
<rect x="${I}" y="${I}" width="${W - 2 * I}" height="${H - 2 * I}" fill="none" stroke="#7d73c4" stroke-opacity=".75" stroke-width=".8"/>
<path d="${scale.join('')}" fill="#7d73c4" fill-opacity=".55"/>
<path d="${ticks.join('')}" stroke="#7d73c4" stroke-opacity=".8" stroke-width=".7"/>
${tlabels.join('')}
</g>
<g class="ttlg">
<text x="${W / 2}" y="72" text-anchor="middle" class="ttl">RICHARD ZHU</text>
<path d="M${W / 2 - 150} 86h128M${W / 2 + 22} 86h128" stroke="#7d73c4" stroke-opacity=".7" stroke-width=".7"/>
<path d="M${W / 2} 81.5l2.2 4.5-2.2 4.5-2.2-4.5z" fill="#7ff5cf"/>
<text x="${W / 2}" y="106" text-anchor="middle" class="ttl2">the constellation of things shipped</text>
<text x="48" y="56" class="corner">TAB. I</text>
<text x="48" y="74" class="corner">ML + QUANT</text>
<text x="${W - 48}" y="56" text-anchor="end" class="corner">EPOCH 2026</text>
<text x="${W - 48}" y="74" text-anchor="end" class="corner">ZELIN ZHU</text>
</g>
${lines}
${starSvg}
${labelSvg}
<g class="late">
${legendSvg}
<text x="${W - 50}" y="${LY}" text-anchor="end" class="foot">zelinzhu-richard.github.io  ·  @zzl_richard</text>
</g>
</svg>
`;

writeFileSync(new URL('../../assets/constellation.svg', import.meta.url), svg);
console.log(`header.svg ${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB`);
