// Builds assets/rotation.svg: one header that cycles through several of the header SVGs,
// crossfading between them. Each source keeps its own animations; its ids, keyframe names
// and CSS are namespaced so the four documents can live in one file.
// Run: node build.mjs   (rebuild the source SVGs first if you changed them)
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const ASSETS = join(here, '../../assets');
const SLIDES = ['quant-desk', 'travel-poster', 'constellation', 'trail-map'];
const HOLD = 9;            // seconds each slide is on screen
const FADE = 0.9;          // crossfade length
const W = 880;
const BAR_ROW = 20;        // space under the tallest slide for the progress bars

// ---- minimal CSS scoper: prefix selectors, rename keyframes ----
function splitBlocks(css) {
  // returns [{prelude, body}] for top-level blocks; body is the text inside the braces
  const out = [];
  let i = 0;
  while (i < css.length) {
    const open = css.indexOf('{', i);
    if (open < 0) break;
    let depth = 1, j = open + 1;
    while (j < css.length && depth) { if (css[j] === '{') depth++; else if (css[j] === '}') depth--; j++; }
    out.push({ prelude: css.slice(i, open).trim(), body: css.slice(open + 1, j - 1) });
    i = j;
  }
  return out;
}
function renameAnimations(decls, kf, p) {
  return decls.replace(/(animation(?:-name)?\s*:\s*)([^;}"]+)/g, (_, k, v) =>
    k + v.replace(/[A-Za-z_][\w-]*/g, w => (kf.has(w) ? `${p}${w}` : w)));
}
// Class and id selectors are renamed (prefixed) rather than scoped by an ancestor, because
// elements cloned by <use> are matched without their document ancestors. Selectors with
// neither (text, circle, *) are scoped to the slide.
function scopeCss(css, scope, p, kf, classes) {
  return splitBlocks(css).map(({ prelude, body }) => {
    if (prelude.startsWith('@keyframes')) {
      const name = prelude.split(/\s+/)[1];
      return `@keyframes ${p}${name}{${body}}`;
    }
    if (prelude.startsWith('@media') || prelude.startsWith('@supports')) {
      return `${prelude}{${scopeCss(body, scope, p, kf, classes)}}`;
    }
    const sel = prelude.split(',').map(s => {
      let named = false;
      s = s.trim()
        .replace(/#([A-Za-z_][\w-]*)/g, (_, id) => { named = true; return `#${p}${id}`; })
        .replace(/\.([A-Za-z_][\w-]*)/g, (m, c) => (classes.has(c) ? (named = true, `.${p}${c}`) : m));
      if (/^(svg|:root)$/.test(s)) return scope;
      return named ? s : `${scope} ${s}`;
    }).join(',');
    return `${sel}{${renameAnimations(body, kf, p).replace(/url\(#([\w-]+)\)/g, `url(#${p}$1)`)}}`;
  }).join('');
}

function prepare(name, idx) {
  const src = readFileSync(join(ASSETS, `${name}.svg`), 'utf8');
  const root = src.match(/<svg\b[^>]*>/)[0];
  const vb = root.match(/viewBox="([^"]+)"/)[1].split(/[\s,]+/).map(Number);
  let inner = src.slice(src.indexOf(root) + root.length, src.lastIndexOf('</svg>'));
  const p = `r${idx}_`, scope = `.slide${idx}`;
  const kf = new Set([...inner.matchAll(/@keyframes\s+([A-Za-z_][\w-]*)/g)].map(m => m[1]));
  const ids = [...inner.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  const classes = new Set([...inner.matchAll(/\sclass="([^"]+)"/g)].flatMap(m => m[1].split(/\s+/)).filter(Boolean));
  // styles: pull out, scope, put back
  const styles = [];
  inner = inner.replace(/<style[^>]*>([\s\S]*?)<\/style>/g, (_, css) => { styles.push(scopeCss(css, scope, p, kf, classes)); return ''; });
  inner = inner.replace(/(\sclass=")([^"]+)"/g, (_, a, v) => `${a}${v.split(/\s+/).map(c => (c ? p + c : c)).join(' ')}"`);
  // ids and references to them
  for (const id of ids) {
    const e = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    inner = inner
      .replace(new RegExp(`(\\sid=")${e}"`, 'g'), `$1${p}${id}"`)
      .replace(new RegExp(`url\\(#${e}\\)`, 'g'), `url(#${p}${id})`)
      .replace(new RegExp(`((?:xlink:)?href=")#${e}"`, 'g'), `$1#${p}${id}"`)
      .replace(new RegExp(`(begin|end)="${e}\\.`, 'g'), `$1="${p}${id}.`);
  }
  // inline style attributes that name keyframes
  inner = inner.replace(/style="([^"]*)"/g, (_, s) => `style="${renameAnimations(s, kf, p)}"`);
  const label = (root.match(/aria-label="([^"]*)"/) || [])[1] || name;
  return { name, w: vb[2], h: vb[3], inner, css: styles.join(''), label };
}

const slides = SLIDES.map(prepare);
const maxH = Math.max(...slides.map(s => s.h));
const H = maxH + BAR_ROW;
const N = slides.length, T = N * HOLD;
const pc = s => +(100 * s / T).toFixed(3);

let css = slides.map(s => s.css).join('\n');
// each slide: fade in over FADE, hold, fade out while the next fades in
css += `
.slide{opacity:0;animation:rot ${T}s linear infinite}
.slide0{opacity:1}
@keyframes rot{0%{opacity:0}${pc(FADE)}%{opacity:1}${pc(HOLD)}%{opacity:1}${pc(HOLD + FADE)}%{opacity:0}100%{opacity:0}}
.bar{animation:bar ${T}s linear infinite;opacity:.25}
@keyframes bar{0%{opacity:.25}${pc(FADE)}%{opacity:1}${pc(HOLD)}%{opacity:1}${pc(HOLD + FADE)}%{opacity:.25}100%{opacity:.25}}
@media (prefers-reduced-motion:reduce){.slide,.bar{animation:none!important}}`;

const body = slides.map((s, i) => {
  const y = Math.round((maxH - s.h) / 2);
  const delay = i ? `animation-delay:${i * HOLD}s` : '';
  return `<g class="slide slide${i}"${delay ? ` style="${delay}"` : ''}><svg x="0" y="${y}" width="${W}" height="${s.h}" viewBox="0 0 ${s.w} ${s.h}">${s.inner}</svg></g>`;
}).join('\n');

const bw = 28, gap = 8, bx0 = (W - (N * bw + (N - 1) * gap)) / 2, by = maxH + 9;
const bars = slides.map((_, i) =>
  `<rect class="bar"${i ? ` style="animation-delay:${i * HOLD}s"` : ''} x="${bx0 + i * (bw + gap)}" y="${by}" width="${bw}" height="3" rx="1.5" fill="#8b949e"/>`).join('');

const aria = `Rotating header for Richard (Zelin) Zhu, four designs in turn. ${slides.map((s, i) => `${i + 1}: ${s.label}`).join(' ')}`;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${aria.replace(/"/g, '&quot;')}">
<style>${css}</style>
${body}
${bars}
</svg>
`;
writeFileSync(join(ASSETS, 'rotation.svg'), svg);
console.log(`rotation.svg ${(Buffer.byteLength(svg) / 1024).toFixed(1)} KB, ${W}x${H}, ${N} slides x ${HOLD}s`);
