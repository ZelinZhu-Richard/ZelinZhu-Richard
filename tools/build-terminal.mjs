// Builds assets/terminal.svg: an animated terminal window for the GitHub profile README.
// Run: node tools/build-terminal.mjs   (from the profile repo root)
// Pure SVG + CSS animation, no scripts or external fonts, so GitHub renders it as an image.
import { writeFileSync, mkdirSync } from 'node:fs';

const W = 880, H = 800;
const CW = 8.43;                 // monospace advance at 14px
const LX = 32;                   // left margin of terminal text
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const f = n => Math.round(n * 10) / 10;

// Seeded random so the scene is the same on every build.
let seed = 20261128;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);

const out = [];
const css = [];

// ---------------------------------------------------------------- name banner
const FONT = {
  R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  I: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '#####'],
  C: ['.####', '#....', '#....', '#....', '#....', '#....', '.####'],
  H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
  Z: ['#####', '....#', '...#.', '..#..', '.#...', '#....', '#####'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  ' ': ['.....', '.....', '.....', '.....', '.....', '.....', '.....'],
};
const NAME = 'RICHARD ZHU';
const PX = 7, BY = 60, GW = 6;          // bold: each glyph pixel is smeared one cell right
const bannerW = NAME.length * (GW + 2) * PX - 2 * PX;
const BX = Math.round((W - bannerW) / 2);
const shadow = [], face = [];
let col = 0;
for (const ch of NAME) {
  const g = FONT[ch];
  const on = (r, c) => (c < 5 && g[r][c] === "#") || (c > 0 && g[r][c - 1] === "#");
  for (let c = 0; c < GW; c++, col++) {
    const cells = [];
    for (let r = 0; r < 7; r++) if (on(r, c)) cells.push(r);
    if (!cells.length) continue;
    const x = BX + col * PX;
    const d = f(0.25 + col * 0.016);
    shadow.push(`<g class="pi" style="animation-delay:${d}s">${cells.map(r => `<rect x="${x + 2}" y="${BY + r * PX + 2}" width="6" height="6"/>`).join("")}</g>`);
    face.push(`<g class="pi" style="animation-delay:${d}s">${cells.map(r => `<rect x="${x}" y="${BY + r * PX}" width="6" height="6"/>`).join("")}</g>`);
  }
  col += 2; // letter gap
}
css.push(`.pi{animation:pin .4s ease backwards}@keyframes pin{from{opacity:0;transform:translateY(-6px)}}`);

// ---------------------------------------------------------------- terminal lines
let lineNo = 0;
const PROMPT_W = 12 * CW; // "richard ~ $ "
function prompt(y, t) {
  const c = `t${lineNo++}`;
  css.push(`.${c}{animation:fade .01s linear ${t}s backwards}`);
  return `<text class="${c}" x="${LX}" y="${y}" xml:space="preserve"><tspan fill="#56e0c2">richard</tspan><tspan fill="#6e7681"> ~ </tspan><tspan fill="#8b949e">$ </tspan></text>`;
}
function typed(y, cmd, t) {
  const c = `t${lineNo++}`, x = LX + PROMPT_W, w = f(cmd.length * CW);
  const dur = f(0.06 * cmd.length);
  css.push(`.${c}{animation:fade .01s linear ${t}s backwards}`);
  css.push(`.${c}k{transform:translateX(${w}px);animation:k${c} ${dur}s steps(${cmd.length}) ${f(t + 0.3)}s backwards,gone .01s linear ${f(t + 0.3 + dur + 0.25)}s forwards}@keyframes k${c}{from{transform:translateX(0)}}`);
  return `<g class="${c}"><text x="${f(x)}" y="${y}" fill="#e6edf3" xml:space="preserve">${esc(cmd)}</text>` +
    `<g class="${c}k"><rect x="${f(x)}" y="${y - 14}" width="${f(w + 12)}" height="19" fill="#0d1117"/><rect x="${f(x)}" y="${y - 13}" width="8" height="16" fill="#56e0c2" opacity=".85"/></g></g>`;
}
function line(y, t, inner) {
  const c = `t${lineNo++}`;
  css.push(`.${c}{animation:fade .3s ease ${t}s backwards}`);
  return `<text class="${c}" x="${LX}" y="${y}" xml:space="preserve">${inner}</text>`;
}
const at = (n) => f(LX + n * CW);

out.push(`<text class="tag" x="${W / 2}" y="146" text-anchor="middle" fill="#8b949e" style="font-size:12px;font-style:italic">ml + quant · building in public, one shipped thing at a time</text>`);
css.push(`.tag{animation:fade .8s ease 1.3s backwards}`);

// whoami
out.push(prompt(186, 1.9), typed(186, 'whoami', 1.9));
out.push(line(208, 2.75, `<tspan fill="#e6edf3" font-weight="700">zelin (richard) zhu.</tspan><tspan fill="#b1bac4"> high school senior. skier. 3am aurora chaser.</tspan>`));

// cat now.md
const nowRows = [
  ['building', 'zeromind', 'one agent on every frontier model, one memory of your life'],
  ['research', 'unc primes', 'machine learning on images'],
  ['quant dev', 'meridianalgo', 'apex analysis: open-source ml stock analysis'],
  ['filming', 'pov films', 'first-person night films, rendered from code'],
];
out.push(prompt(242, 3.25), typed(242, 'cat now.md', 3.25));
nowRows.forEach(([a, b, c], i) => out.push(line(264 + i * 20, f(4.35 + i * 0.12),
  `<tspan fill="#6e7681">${esc(a)}</tspan><tspan x="${at(11)}" fill="#e6edf3" font-weight="700">${esc(b)}</tspan><tspan x="${at(25)}" fill="#b1bac4">${esc(c)}</tspan>`)));

// ls ~/shipped
const shipped = [
  ['nexus-tensor-alpha/', 'ai-native quant research: moe forecasting + llm agents (2025-26)'],
  ['equalvoice/', 'accent-bias benchmark for speech-to-text · duke scai finalist'],
  ['starsea-line/', 'a 72-second anime short, rendered entirely from code'],
  ['paper-piano/', 'play chords with your hands, right in the browser'],
];
out.push(prompt(366, 5.0), typed(366, 'ls ~/shipped', 5.0));
shipped.forEach(([a, b], i) => out.push(line(388 + i * 20, f(6.15 + i * 0.12),
  `<tspan fill="#a796ff">${esc(a)}</tspan><tspan x="${at(21)}" fill="#b1bac4">${esc(b)}</tspan>`)));

// final prompt + blinking cursor
out.push(prompt(482, 6.9));
css.push(`.cur{animation:fade .01s linear 6.9s backwards,blink 1.1s steps(1) 6.9s infinite}@keyframes blink{50%{opacity:0}}`);
out.push(`<rect class="cur" x="${f(LX + PROMPT_W)}" y="469" width="8" height="16" fill="#56e0c2"/>`);

// ---------------------------------------------------------------- night scene (pixel art)
const P = 6, SY = 500, ROWS = 50, COLS = Math.ceil(W / P);
const Y = r => SY + r * P;
const LAKE0 = 40, LAKE1 = 45;          // lake rows; foreground snow from LAKE1 down
const sky = [];                         // reflected in the lake
const fg = [];                          // in front of the lake, not reflected

// stars (scene sky only, clear of the text)
for (let i = 0; i < 140; i++) {
  const x = f(rnd() * W), y = f(494 + rnd() * 160), s = rnd() < 0.18 ? 3 : 2;
  const fill = ['#ffffff', '#d6deff', '#c3b6ff', '#a8f0e0'][Math.floor(rnd() * 4)];
  const tw = rnd() < 0.35 ? ` class="tw" style="animation-delay:-${f(rnd() * 4)}s;animation-duration:${f(2.5 + rnd() * 3)}s"` : '';
  sky.push(`<rect${tw} x="${x}" y="${y}" width="${s}" height="${s}" fill="${fill}" opacity="${f(0.35 + rnd() * 0.6)}"/>`);
}
css.push(`.tw{animation:tw 3s ease-in-out infinite}@keyframes tw{50%{opacity:.08}}`);

// shooting star
sky.push(`<g class="ss"><rect x="0" y="0" width="70" height="2" fill="url(#ssg)"/></g>`);
css.push(`.ss{opacity:0;animation:ss 11s linear 3s infinite}@keyframes ss{0%{opacity:0;transform:translate(760px,500px) rotate(-160deg)}1%{opacity:1}7%{opacity:0;transform:translate(540px,580px) rotate(-160deg)}100%{opacity:0}}`);

// aurora: one pixel-wide column per rect; banded gradient gives the pixel look vertically
const layers = [
  { phase: 0.0, base: 25, amp: 4, hmax: 24, env: [[0.2, 0.16], [0.64, 0.2]], grad: 'au1', sway: 9, dur: 7 },
  { phase: 2.1, base: 21, amp: 3, hmax: 19, env: [[0.43, 0.17], [0.88, 0.13]], grad: 'au2', sway: -7, dur: 9 },
];
layers.forEach((L, li) => {
  const cols = [];
  for (let c = 0; c < COLS; c++) {
    const u = c / COLS;
    let e = 0;
    for (const [m, s] of L.env) e += Math.exp(-((u - m) ** 2) / (2 * s * s));
    e = Math.min(1, e);
    if (e < 0.12) continue;
    const bottom = Math.round(L.base + L.amp * Math.sin(c * 0.075 + L.phase) + 1.5 * Math.sin(c * 0.21 + L.phase * 2));
    const h = Math.round(L.hmax * e * (0.65 + 0.35 * Math.sin(c * 0.13 + L.phase * 3)));
    if (h < 3) continue;
    const top = Math.max(-2, bottom - h);
    cols.push(`<rect class="ac" style="animation-delay:-${f((c * 0.045) % 5)}s" x="${c * P}" y="${Y(top)}" width="${P}" height="${(bottom - top) * P}" fill="url(#${L.grad})" opacity="${f(0.45 + 0.55 * e)}"/>`);
  }
  sky.push(`<g class="al${li}">${cols.join('')}</g>`);
  css.push(`.al${li}{animation:sway${li} ${L.dur}s ease-in-out infinite alternate}@keyframes sway${li}{to{transform:translateX(${L.sway}px)}}`);
});
css.push(`.ac{transform-box:fill-box;transform-origin:50% 100%;animation:rip 5s ease-in-out infinite}@keyframes rip{0%,100%{opacity:.5;transform:scaleY(.9)}50%{opacity:1;transform:scaleY(1.06)}}`);

// far mountains: peaked range with snow caps and a shaded side
const PEAKS = [[6, 15, 1.1], [24, 21, 0.9], [43, 13, 1.0], [62, 19, 0.8], [80, 16, 1.2], [98, 22, 0.85], [118, 14, 1.0], [138, 18, 0.9]];
for (let c = 0; c < COLS; c++) {
  let best = -99, side = 0;
  for (const [pc, ph, sl] of PEAKS) {
    const v = ph - Math.abs(c - pc) * sl;
    if (v > best) { best = v; side = c > pc ? 1 : 0; }
  }
  const top = Math.min(LAKE0 - 1, Math.round(LAKE0 - 3 - Math.max(best, 2) + (rnd() < 0.3 ? 1 : 0)));
  sky.push(`<rect x="${c * P}" y="${Y(top)}" width="${P}" height="${(LAKE0 - top) * P}" fill="${side ? '#1c2148' : '#262d5e'}"/>`);
  if (top < 29) {
    const depth = Math.max(1, Math.round((29 - top) * 0.55));
    sky.push(`<rect x="${c * P}" y="${Y(top)}" width="${P}" height="${depth * P}" fill="${side ? '#8193cc' : '#c3cff5'}"/>`);
  }
}

// far shore with small pines
const shore = [];
for (let c = 0; c < COLS; c++) {
  shore[c] = LAKE0 - 1 - Math.round(1.2 + 1.2 * Math.sin(c * 0.09 + 2) + 0.8 * Math.sin(c * 0.23));
  sky.push(`<rect x="${c * P}" y="${Y(shore[c])}" width="${P}" height="${(LAKE0 - shore[c]) * P}" fill="#161b3a"/><rect x="${c * P}" y="${Y(shore[c])}" width="${P}" height="2" fill="#7d8cc4" opacity=".7"/>`);
}
function pine(c, baseR, hgt, color, snow, into) {
  const parts = [];
  for (let i = 0; i < hgt; i++) {
    const half = Math.min(Math.floor(i * 4.2 / hgt) + (i % 3 === 0 ? 0 : 1) - 1, 4);
    const w = Math.max(0, half);
    const r = baseR - hgt + i;
    parts.push(`<rect x="${(c - w) * P}" y="${Y(r)}" width="${(w * 2 + 1) * P}" height="${P}" fill="${color}"/>`);
    if (snow && w > 0 && i % 3 === 1 && rnd() < 0.7) parts.push(`<rect x="${(c - w) * P}" y="${Y(r)}" width="${(rnd() < .5 ? 1 : 2) * P}" height="3" fill="#d4ddfa" opacity=".75"/>`);
  }
  parts.push(`<rect x="${c * P}" y="${Y(baseR)}" width="${P}" height="${P}" fill="${color}"/>`);
  into.push(parts.join(''));
}
for (let c = 1; c < COLS - 1; c += 1 + Math.floor(rnd() * 3)) if (rnd() < 0.55) pine(c, shore[c], 3 + Math.floor(rnd() * 3), '#0e1330', false, sky);

// lake: water, mirrored sky, shimmer lines
const lakeY = Y(LAKE0), lakeH = (LAKE1 - LAKE0 + 1) * P;
const shimmer = [];
for (let i = 0; i < 16; i++) {
  const x = Math.floor(rnd() * COLS) * P, y = lakeY + 3 + Math.floor(rnd() * (lakeH - 6));
  shimmer.push(`<rect class="sh" style="animation-delay:-${f(rnd() * 3)}s" x="${x}" y="${y}" width="${(2 + Math.floor(rnd() * 5)) * P}" height="1" fill="#9ff5dc" opacity=".35"/>`);
}
css.push(`.sh{animation:sh 3s ease-in-out infinite}@keyframes sh{50%{transform:translateX(5px);opacity:.1}}`);

// foreground snow bank, big pines and the cabin
const ground = [];
for (let c = 0; c < COLS; c++) {
  ground[c] = LAKE1 + (Math.sin(c * 0.07 + 1) > 0.3 ? 0 : 1) - (c < 22 || c > 128 ? 1 : 0);
  fg.push(`<rect x="${c * P}" y="${Y(ground[c])}" width="${P}" height="${(ROWS - ground[c]) * P}" fill="#323d78"/><rect x="${c * P}" y="${Y(ground[c])}" width="${P}" height="${P}" fill="#a3b1e6"/>`);
}
const CAB = 112;
const big = [3, 8, 13, 19, 27, 34, 99, 104, 126, 131, 137, 143];
for (const c of big) pine(c, ground[c], 9 + Math.floor(rnd() * 6), '#0a0e22', true, fg);

const cr = ground[CAB + 3] - 5; // cabin body top row
const cx = CAB * P;
fg.push(
  `<circle class="glow" cx="${cx + 3 * P}" cy="${Y(cr + 2)}" r="40" fill="url(#warm)"/>`,
  `<rect x="${cx}" y="${Y(cr)}" width="${8 * P}" height="${5 * P}" fill="#24182a"/>`,
  ...[0, 1, 2, 3].map(i => `<rect x="${cx - P + i * P}" y="${Y(cr - 1 - i)}" width="${(10 - 2 * i) * P}" height="${P}" fill="#d7e0ff" opacity="${f(0.95 - i * 0.1)}"/>`),
  `<rect x="${cx + 6 * P}" y="${Y(cr - 4)}" width="${P}" height="${3 * P}" fill="#24182a"/>`,
  `<rect class="win" x="${cx + 2 * P}" y="${Y(cr + 1)}" width="${2 * P}" height="${2 * P}" fill="#ffb454"/>`,
  `<rect x="${cx + 5 * P}" y="${Y(cr + 2)}" width="${P}" height="${3 * P}" fill="#4a3346"/>`,
  `<rect x="${cx + P}" y="${Y(cr + 5)}" width="${4 * P}" height="${P}" fill="#ffb454" opacity=".18"/>`,
  ...[0, 1, 2].map(i => `<rect class="sm" style="animation-delay:-${f(i * 1.6)}s" x="${cx + 6 * P}" y="${Y(cr - 6)}" width="${P}" height="${P}" fill="#8f9ac4"/>`),
);
css.push(`.glow{animation:glow 4s ease-in-out infinite}@keyframes glow{50%{opacity:.6}}`);
css.push(`.win{animation:flick 3.3s steps(1) infinite}@keyframes flick{40%{fill:#ffc677}44%{fill:#ffa63d}48%{fill:#ffb454}}`);
css.push(`.sm{opacity:0;transform-box:fill-box;animation:smoke 4.8s ease-out infinite}@keyframes smoke{0%{opacity:0;transform:translate(0,0) scale(.7)}15%{opacity:.6}100%{opacity:0;transform:translate(26px,-44px) scale(2.4)}}`);

// snow sparkles
for (let i = 0; i < 22; i++) {
  const c = Math.floor(rnd() * COLS), r = ground[c] + 1 + Math.floor(rnd() * (ROWS - ground[c] - 1));
  fg.push(`<rect class="tw" style="animation-delay:-${f(rnd() * 3)}s" x="${c * P + 2}" y="${Y(r) + 2}" width="2" height="2" fill="#e6ecff" opacity=".7"/>`);
}

const scene = [
  `<g id="skyg">${sky.join('')}</g>`,
  `<rect x="0" y="${lakeY}" width="${W}" height="${lakeH}" fill="#121636"/>`,
  `<g clip-path="url(#lake)" opacity=".42"><use href="#skyg" transform="matrix(1 0 0 -1 0 ${2 * lakeY})"/></g>`,
  `<rect x="0" y="${lakeY}" width="${W}" height="${lakeH}" fill="url(#lakeg)"/>`,
  shimmer.join(''),
  fg.join(''),
];
css.push(`.scene{animation:fade 1.6s ease .2s backwards}`);

// ---------------------------------------------------------------- assemble
css.push(`@keyframes fade{from{opacity:0}}@keyframes gone{to{opacity:0}}`);
css.push(`text{font-family:ui-monospace,SFMono-Regular,'SF Mono',Menlo,Consolas,'Liberation Mono',monospace;font-size:14px}`);
css.push(`@media (prefers-reduced-motion:reduce){*{animation:none!important}}`);

const label = 'Richard (Zelin) Zhu: high school senior into ML and quant. Building ZeroMind; ML research at UNC PRIMES; quant dev at MeridianAlgo. Shipped Nexus Tensor Alpha, EqualVoice, The Starsea Line and Paper Piano.';

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(label)}">
<defs>
<linearGradient id="nm" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${W}" y2="0">
<stop offset="0" stop-color="#8b6cff"/><stop offset=".3" stop-color="#7aa2ff"/><stop offset=".5" stop-color="#5ff0c8"/><stop offset=".7" stop-color="#7aa2ff"/><stop offset="1" stop-color="#a37bff"/>
<animateTransform attributeName="gradientTransform" type="translate" values="-260 0;260 0;-260 0" dur="10s" repeatCount="indefinite"/>
</linearGradient>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#0d1117"/><stop offset=".45" stop-color="#121633"/><stop offset="1" stop-color="#1c1f4d"/>
</linearGradient>
<linearGradient id="au1" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#a37bff" stop-opacity="0"/><stop offset=".25" stop-color="#a37bff" stop-opacity="0"/>
<stop offset=".25" stop-color="#8f7dff" stop-opacity=".18"/><stop offset=".45" stop-color="#8f7dff" stop-opacity=".18"/>
<stop offset=".45" stop-color="#5aa8e8" stop-opacity=".32"/><stop offset=".65" stop-color="#5aa8e8" stop-opacity=".32"/>
<stop offset=".65" stop-color="#3fdcb4" stop-opacity=".55"/><stop offset=".88" stop-color="#3fdcb4" stop-opacity=".55"/>
<stop offset=".88" stop-color="#8dffd9" stop-opacity=".9"/><stop offset="1" stop-color="#8dffd9" stop-opacity=".9"/>
</linearGradient>
<linearGradient id="au2" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#c07bff" stop-opacity="0"/><stop offset=".3" stop-color="#c07bff" stop-opacity="0"/>
<stop offset=".3" stop-color="#b07bff" stop-opacity=".2"/><stop offset=".55" stop-color="#b07bff" stop-opacity=".2"/>
<stop offset=".55" stop-color="#7b8cff" stop-opacity=".3"/><stop offset=".8" stop-color="#7b8cff" stop-opacity=".3"/>
<stop offset=".8" stop-color="#4fe6c4" stop-opacity=".6"/><stop offset="1" stop-color="#4fe6c4" stop-opacity=".6"/>
</linearGradient>
<linearGradient id="ssg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<radialGradient id="warm"><stop offset="0" stop-color="#ffb454" stop-opacity=".45"/><stop offset="1" stop-color="#ffb454" stop-opacity="0"/></radialGradient>
<clipPath id="win"><rect width="${W}" height="${H}" rx="12"/></clipPath>
<clipPath id="lake"><rect x="0" y="${lakeY}" width="${W}" height="${lakeH}"/></clipPath>
<linearGradient id="lakeg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1130" stop-opacity=".1"/><stop offset="1" stop-color="#0d1130" stop-opacity=".55"/></linearGradient>
</defs>
<style>${css.join('')}</style>
<g clip-path="url(#win)">
<rect width="${W}" height="${H}" fill="#0d1117"/>
<rect y="430" width="${W}" height="${H - 430}" fill="url(#sky)"/>
<g class="scene">${scene.join('')}</g>
<rect width="${W}" height="36" fill="#161b22"/>
<circle cx="22" cy="18" r="6" fill="#ff5f57"/><circle cx="42" cy="18" r="6" fill="#febc2e"/><circle cx="62" cy="18" r="6" fill="#28c840"/>
<text x="${W / 2}" y="23" text-anchor="middle" fill="#8b949e" style="font-size:12px">richard@zhu: ~</text>
<g fill="#2b1d66">${shadow.join('')}</g>
<g fill="url(#nm)">${face.join('')}</g>
${out.join('\n')}
</g>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="12" fill="none" stroke="#30363d"/>
</svg>
`;

mkdirSync('assets', { recursive: true });
writeFileSync('assets/terminal.svg', svg);
console.log(`assets/terminal.svg  ${svg.length} bytes`);
