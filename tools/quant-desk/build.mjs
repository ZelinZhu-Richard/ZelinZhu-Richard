// Style 01 · Quant Desk (v2, restrained): a plain market-terminal screen for Richard Zhu.
// Run: node build.mjs  ->  ../../assets/quant-desk.svg
// PREVIEW_T=<sec> OUT=<file> node build.mjs  freezes every CSS animation at that moment
// (headless Chrome's virtual time does not advance CSS animations). See preview.sh.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const W = 880, H = 412;
const MONO = "ui-monospace,SFMono-Regular,'SF Mono',Menlo,Consolas,'Liberation Mono',monospace";

// palette: black; slate violet for labels and headings (LABEL env to try others);
// Bloomberg orange only for the command layer (ZHU <GO>, function codes, tape tickers);
// cyan for up/active, red for down/closed; off-white values; grey dims
const C = {
  bg: '#000', bar: '#1a1a1a', label: process.env.LABEL || '#a49ccc', orange: '#ee8a2a', cyan: '#3dd6dc', red: '#ef4f4f', white: '#d8d8d8', grey: '#6a6a6a',
  rule: '#2e2e2e', grid: '#1c1c1c',
};

let seed = 20261128;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const gauss = () => { let u = 0; for (let i = 0; i < 6; i++) u += rnd(); return u - 3; };

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const f = n => +n.toFixed(2);
const t = (x, y, s, o = {}) => {
  const a = [`x="${f(x)}"`, `y="${f(y)}"`, `fill="${o.fill || C.white}"`];
  if (o.size) a.push(`font-size="${o.size}"`);
  if (o.weight) a.push(`font-weight="${o.weight}"`);
  if (o.anchor) a.push(`text-anchor="${o.anchor}"`);
  return `<text ${a.join(' ')}>${esc(s)}</text>`;
};
const hline = (x1, x2, y, c = C.rule) => `<rect x="${f(x1)}" y="${f(y)}" width="${f(x2 - x1)}" height="1" fill="${c}"/>`;
const CH = 7.6; // per-char budget at 12.5px, with slack

const out = [], css = [];

// ---------- frame ----------
out.push(`<rect width="${W}" height="${H}" rx="6" fill="${C.bg}"/>`);
out.push(`<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="5.5" fill="none" stroke="${C.rule}"/>`);

// ---------- command bar ----------
out.push(`<rect x="12" y="10" width="${W - 24}" height="20" fill="${C.bar}"/>`);
out.push(t(20, 24.5, 'ZHU <GO>', { fill: C.orange, size: 13, weight: 700 }));
out.push(`<rect class="cursor" x="${20 + 8 * 8.2 + 4}" y="14" width="7.5" height="13" fill="${C.orange}"/>`);
let mx = 150;
for (const w of ['ML', 'QUANT', 'BUILD', 'SHIP', 'FILMS', 'LABS']) {
  out.push(t(mx, 24.5, w, { fill: C.grey, size: 12.5 }));
  mx += w.length * CH + 22;
}
out.push(t(W - 20, 24.5, 'ZelinZhu-Richard', { fill: C.grey, size: 12.5, anchor: 'end' }));

// ---------- security header ----------
out.push(t(12, 56, 'ZHU Richard (Zelin)', { fill: C.white, size: 20, weight: 700 }));
out.push(t(12 + 19 * 12.4 + 16, 56, 'ML + QUANT', { fill: C.label, size: 20, weight: 700 }));
const field = (x, y, k, v) => {
  out.push(t(x, y, k, { fill: C.label, size: 12 }));
  out.push(t(x + k.length * 7.4 + 8, y, v, { fill: C.white, size: 12.5 }));
};
field(12, 77, 'STAGE', 'high school senior');
field(232, 77, 'OBJ', 'algorithm developer · trader · hedge fund manager');
field(12, 94, 'WEB', 'zelinzhu-richard.github.io');
field(286, 94, 'X', '@zzl_richard');
field(426, 94, 'LANG', 'EN · MANDARIN · SHANGHAINESE');
out.push(hline(12, W - 12, 103));

// ---------- panel helper: square, 1px rules; function code in orange, title in slate violet ----------
const panel = (x, y, w, h, num, title, right) => {
  out.push(`<rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="${h - 1}" fill="none" stroke="${C.rule}"/>`);
  out.push(t(x + 8, y + 15, `${num})`, { fill: C.white, size: 12.5 }));
  const [code, ...rest] = title.split('  ');
  out.push(`<text x="${x + 32}" y="${y + 15}" font-size="12.5" font-weight="700" xml:space="preserve"><tspan fill="${C.orange}">${esc(code)}</tspan><tspan fill="${C.label}">  ${esc(rest.join('  '))}</tspan></text>`);
  if (right) out.push(t(x + w - 8, y + 15, right, { fill: C.grey, size: 12, anchor: 'end' }));
  out.push(hline(x + 1, x + w - 1, y + 21));
};

// ---------- 1) chart ----------
const P = { x: 12, y: 110, w: 432, h: 198 };
panel(P.x, P.y, P.w, P.h, '1', 'GP  SHIPPING CADENCE', 'one shipped thing at a time');
const pl = { x0: P.x + 10, x1: P.x + P.w - 48, y0: P.y + 32, y1: P.y + P.h - 26 };
const pw = pl.x1 - pl.x0, ph = pl.y1 - pl.y0;
for (const [lab, v] of [['SHIP', 0.94], ['DEMO', 0.65], ['REPO', 0.36], ['IDEA', 0.07]]) {
  const y = pl.y1 - v * ph;
  out.push(hline(pl.x0, pl.x1 + 4, y, C.grid));
  out.push(t(pl.x1 + 10, y + 4, lab, { fill: C.grey, size: 12 }));
}
const months = 23; // Jan 2025 -> Nov 2026
const mX = m => pl.x0 + (m / months) * pw;
out.push(hline(pl.x0, pl.x1, pl.y1 + 4, C.rule));
for (let m = 0; m <= months; m++) {
  const big = m === 0 || m === 12;
  out.push(`<rect x="${f(mX(m))}" y="${pl.y1 + 5}" width="1" height="${big ? 5 : 2}" fill="${big ? C.grey : C.rule}"/>`);
}
out.push(t(mX(0), pl.y1 + 19, '2025', { fill: C.grey, size: 12 }));
out.push(t(mX(12), pl.y1 + 19, '2026', { fill: C.grey, size: 12 }));
out.push(t(mX(23), pl.y1 + 19, 'NOW', { fill: C.white, size: 12, anchor: 'end' }));
// NTA closed marker (06/2026)
const ntaX = Math.round(mX(17.5)) + 0.5;
out.push(`<line x1="${ntaX}" y1="${pl.y0 - 2}" x2="${ntaX}" y2="${pl.y1 + 4}" stroke="${C.grey}" stroke-dasharray="2 3"/>`);
out.push(t(ntaX - 5, pl.y0 + 8, 'NTA closed 06/26', { fill: C.grey, size: 12, anchor: 'end' }));

// candles: a playful exponential run (no real numbers): flat near IDEA, a small pullback
// at the NTA close (q ~ 0.76), then a steep climb to SHIP. Noise scales with the level.
const N = 46;
const K = 4.4;
const expo = q => (Math.exp(K * q) - 1) / (Math.exp(K) - 1);
const trend = q => 0.07 + 0.86 * expo(q) - 0.045 * Math.exp(-((q - 0.77) ** 2) / 0.0012);
const series = [];
let prev = trend(0);
for (let i = 0; i < N; i++) {
  const q = i / (N - 1);
  const vol = 0.006 + 0.05 * trend(q);
  const o = prev + gauss() * vol * 0.3;
  let c = trend(q) + gauss() * vol;
  if (i === N - 1) c = Math.max(c, o + 0.035);
  const hi = Math.max(o, c) + Math.abs(gauss()) * vol * 0.5 + 0.003;
  const lo = Math.min(o, c) - Math.abs(gauss()) * vol * 0.5 - 0.003;
  series.push({ o, c, hi, lo });
  prev = c;
}
const all = series.flatMap(s => [s.hi, s.lo]);
const mn = Math.min(...all), mxv = Math.max(...all);
const yv = q => pl.y1 - (0.04 + 0.9 * (q - mn) / (mxv - mn)) * ph;
const step = pw / N, bw = Math.max(3, Math.round(step * 0.6));
const cx = i => Math.round(pl.x0 + step * (i + 0.5)) + 0.5;
const drawStart = 0.4, drawDur = 3.0;
const cdl = [];
series.forEach((s, i) => {
  const up = s.c >= s.o;
  const yt = Math.round(yv(Math.max(s.o, s.c))) + 0.5, yb = Math.round(yv(Math.min(s.o, s.c))) + 0.5;
  const col = up ? C.cyan : C.red;
  // wick drawn in two parts so it does not cross a hollow body
  cdl.push(`<line x1="${cx(i)}" y1="${f(yv(s.hi))}" x2="${cx(i)}" y2="${yt}" stroke="${col}"/>`);
  cdl.push(`<line x1="${cx(i)}" y1="${yb}" x2="${cx(i)}" y2="${f(yv(s.lo))}" stroke="${col}"/>`);
  const bx = cx(i) - Math.floor(bw / 2);
  cdl.push(`<rect x="${bx}" y="${yt}" width="${bw - 1}" height="${Math.max(1, yb - yt)}" fill="${up ? C.bg : C.red}" stroke="${col}"/>`);
});
out.push(`<clipPath id="reveal"><rect class="wipe" style="animation-delay:${drawStart}s;animation-duration:${drawDur}s" x="${pl.x0 - 2}" y="${pl.y0 - 10}" width="${pw + 6}" height="${ph + 16}"/></clipPath>`);
out.push(`<g clip-path="url(#reveal)">${cdl.join('')}</g>`);

// ---------- 2) positions ----------
const Q = { x: 452, y: 110, w: 416, h: 198 };
panel(Q.x, Q.y, Q.w, Q.h, '2', 'PORT  POSITIONS', '5 holdings');
out.push(t(Q.x + 8, Q.y + 37, 'TKR', { fill: C.label, size: 12 }));
out.push(t(Q.x + 56, Q.y + 37, 'NAME', { fill: C.label, size: 12 }));
out.push(t(Q.x + Q.w - 8, Q.y + 37, 'STATUS', { fill: C.label, size: 12, anchor: 'end' }));
out.push(hline(Q.x + 8, Q.x + Q.w - 8, Q.y + 43));
const rows = [
  ['ZMND', 'ZeroMind', 'one agent, every frontier model', 'BUILDING', C.cyan],
  ['PRMS', 'UNC PRIMES', 'ML research on images', 'ACTIVE', C.cyan],
  ['APEX', 'MeridianAlgo / Apex Analysis', 'open-source stock analysis', 'ACTIVE', C.cyan],
  ['NTA', 'Nexus Tensor Alpha', 'MoE forecasting + multi-LLM agents · solo', 'CLOSED 06/2026', C.red],
  ['EQVC', 'EqualVoice', 'accent-bias benchmark for speech-to-text', 'DUKE SCAI FINALIST', C.white],
];
rows.forEach(([tk, name, sub, st, sc], i) => {
  const y = Q.y + 60 + i * 29;
  out.push(t(Q.x + 8, y, tk, { fill: C.label, size: 12.5 }));
  out.push(t(Q.x + 56, y, name, { fill: C.white, size: 12.5 }));
  out.push(t(Q.x + 56, y + 14, sub, { fill: C.grey, size: 12 }));
  out.push(t(Q.x + Q.w - 8, y, st, { fill: sc, size: 12, anchor: 'end' }));
});

// ---------- 3) news ----------
const Nn = { x: 12, y: 316, w: W - 24, h: 58 };
panel(Nn.x, Nn.y, Nn.w, Nn.h, '3', 'TOP  NEWS');
[
  ['ZeroMind in build: one agent on every frontier model, one memory of your whole life', 'NOW'],
  ['Nexus Tensor Alpha closed 06/2026: MoE forecasting + multi-LLM agent layer, built solo', '06/26'],
].forEach(([h, tag], i) => {
  const y = Nn.y + 36 + i * 15;
  out.push(t(Nn.x + 8, y, `${21 + i})`, { fill: C.label, size: 12 }));
  out.push(t(Nn.x + 40, y, h, { fill: C.white, size: 12.5 }));
  out.push(t(Nn.x + Nn.w - 8, y, tag, { fill: C.grey, size: 12, anchor: 'end' }));
});

// ---------- ticker tape ----------
const TY = 384;
out.push(hline(12, W - 12, TY));
const tape = [
  ['ZMND', 'BUILDING', true], ['PRMS', 'ACTIVE', true], ['APEX', 'ACTIVE', true],
  ['NTA', 'CLOSED 06/26', 'down'], ['EQVC', 'SCAI FINALIST', false],
  ['PPNO', 'LIVE', true], ['DMEX', 'LIVE', true], ['GYM', 'LIVE', true], ['DAILY', 'LIVE', true],
  ['STARSEA', '72s FILM', false], ['POV', '5 FILMS', false], ['NRAIN', 'AGENTIC FILM', false],
];
let tx = 0;
const items = tape.map(([sym, st, up]) => {
  const it = { x: tx, sym, st, up };
  tx += sym.length * CH + 8 + (up ? 14 : 0) + st.length * CH + 30;
  return it;
});
const tapeW = Math.round(tx);
const tapeSVG = off => items.map(it => {
  const x = it.x + off;
  let s = t(x, 0, it.sym, { fill: C.orange, size: 12.5 });
  let sx = x + it.sym.length * CH + 8;
  if (it.up === 'down') { s += t(sx, -0.5, '▼', { fill: C.red, size: 10 }); sx += 14; }
  else if (it.up) { s += t(sx, -0.5, '▲', { fill: C.cyan, size: 10 }); sx += 14; }
  return s + t(sx, 0, it.st, { fill: C.white, size: 12.5 });
}).join('');
out.push(`<clipPath id="tc"><rect x="12" y="${TY + 2}" width="${W - 24}" height="20"/></clipPath>`);
out.push(`<g clip-path="url(#tc)"><g transform="translate(14 ${TY + 16})"><g class="tape">${tapeSVG(0)}${tapeSVG(tapeW)}</g></g></g>`);

css.push(`
text{font-family:${MONO}}
.wipe{transform-box:fill-box;transform-origin:0 0;animation:wipe linear backwards}
@keyframes wipe{from{transform:scaleX(0)}to{transform:scaleX(1)}}
.cursor{animation:blink 1.1s steps(1) infinite;animation-delay:0s}
@keyframes blink{0%{opacity:1}50%{opacity:0}}
.tape{animation:tape ${Math.round(tapeW / 22)}s linear infinite;animation-delay:0s}
@keyframes tape{from{transform:translateX(0)}to{transform:translateX(-${tapeW}px)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
`);
const PT = process.env.PREVIEW_T;
if (PT) css.push(`*{animation-play-state:paused!important}`);

const aria = 'Richard (Zelin) Zhu, a high school senior working on ML and quant, shown as a market terminal: he is building ZeroMind, one agent that runs on every frontier model with a single memory, does ML research at UNC PRIMES and quant development on Apex Analysis at MeridianAlgo, and has shipped Nexus Tensor Alpha and EqualVoice.';
let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(aria)}">
<title>${esc('Richard (Zelin) Zhu · ML + Quant')}</title>
<style>${css.join('\n')}</style>
${out.join('\n')}
</svg>
`;
if (PT) svg = svg.replace(/animation-delay:(-?[\d.]+)s/g, (_, a) => `animation-delay:${(+a - +PT).toFixed(3)}s`);
const here = dirname(fileURLToPath(import.meta.url));
writeFileSync(process.env.OUT || join(here, '../../assets/quant-desk.svg'), svg);
console.log(`header.svg ${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB, ${W}x${H}`);
