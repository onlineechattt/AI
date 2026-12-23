import { homedir } from 'node:os'
import { join } from 'node:path'
// contrastcheck: every on-scene text must be legible on ANY background . usage: node contrastcheck.mjs <film dir> [--step 0.5] [--size 1080x1920]
// Page contract (film.js / engine.js): window.TEXTSTYLES() → [{what, fill, outline, lw, x0, y0, x1, y1}] for the last rendered frame
// (engine.js registers `sub` and every `bigText` automatically through regStyle; register any other on-scene text the same way).
// Rules: (1) a text with an outline needs outline luminance ≤ 0.12 (near-black), fill ÷ outline contrast ≥ 7:1 and an outline width
// ≥ 0.14 × the font size (a white outline around a white fill, or a thin one, is the bug); (2) a text without an outline needs fill ÷
// the clean background (rendered with ?clean=1, no text) contrast ≥ 4.5:1 over the whole box. Exit 0 = clean, 1 = problems, 2 = could not run.
import { pathToFileURL } from 'url';
const LIB = process.env.LEMO_OPUSCAR_HOME || process.env.LIB || join(homedir(), 'lemo-opuscar');
const { openDemo, closeServer, requireDemo, takeSize } = await import(pathToFileURL(LIB + '/core/render/page.mjs').href);
const args = process.argv.slice(2), { w: VW, h: VH } = takeSize(args), opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const dir = args[0]; requireDemo(dir); const STEP = +opt('--step', .5);
const lum = hex => { const m = String(hex).match(/#?([0-9a-f]{6})/i); if (!m) return null; const n = parseInt(m[1], 16), f = c => { c /= 255; return c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; }; return .2126 * f(n >> 16) + .7152 * f(n >> 8 & 255) + .0722 * f(n & 255); };
const ratio = (a, b) => (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
const A = await openDemo(dir, { w: VW, h: VH, q: '' });
const seen = await A.page.evaluate(async STEP => {
  if (typeof window.TEXTSTYLES !== 'function') return { noApi: true };
  const out = []; for (let t = 0; t <= window.DUR; t += STEP) { await window.render(t); for (const s of window.TEXTSTYLES()) out.push({ t: +t.toFixed(2), ...s }); } return { out };
}, STEP);
await A.browser.close();
if (seen.noApi) { console.error('contrastcheck: NOT CHECKED — the page has no window.TEXTSTYLES() (see the header).'); closeServer(); process.exit(2); }
const bad = [], need = seen.out.filter(s => !s.outline && !s.halo);
// (3) a subtitle with no stroke carries a dark soft halo (engine.js): the halo must be near-black and dense
const haloRGB = h => { const m = String(h).match(/[\d.]+/g) || []; return { c: m.length >= 3 ? '#' + m.slice(0, 3).map(v => Math.round(+v).toString(16).padStart(2, '0')).join('') : h, a: m.length >= 4 ? +m[3] : 1 }; };
for (const s of seen.out) if (s.halo && !s.outline) { const { c, a } = haloRGB(s.halo), lf = lum(s.fill), lh = lum(c), r = ratio(lf, lh);
  if (lh > .12 || a < .8) bad.push({ t: s.t, what: s.what, why: `the halo ${s.halo} is not a dense near-black` }); else if (r < 7) bad.push({ t: s.t, what: s.what, why: `fill ${s.fill} against its halo is only ${r.toFixed(1)}:1 (needs 7:1)` }); }
if (need.length) {   // texts without an outline: measure the clean background behind them
  const B = await openDemo(dir, { w: VW, h: VH, q: 'clean=1' });
  const L = await B.page.evaluate(async list => { const cv = document.getElementById('c'), g = cv.getContext('2d'), out = []; for (const s of list) { await window.render(s.t); const d = g.getImageData(Math.max(0, s.x0), Math.max(0, s.y0), Math.max(1, Math.min(1080, s.x1) - Math.max(0, s.x0)), Math.max(1, Math.min(1920, s.y1) - Math.max(0, s.y0))).data; let hi = 0, lo = 1;
    const f = c => { c /= 255; return c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; };
    for (let i = 0; i < d.length; i += 16) { const y = .2126 * f(d[i]) + .7152 * f(d[i + 1]) + .0722 * f(d[i + 2]); hi = Math.max(hi, y); lo = Math.min(lo, y); } out.push({ hi, lo }); } return out; }, need);
  await B.browser.close(); need.forEach((s, i) => { const f = lum(s.fill), r = Math.min(ratio(f, L[i].hi), ratio(f, L[i].lo)); if (r < 4.5) bad.push({ t: s.t, what: s.what, why: `no outline and the fill is ${r.toFixed(1)}:1 against the background (needs 4.5:1)` }); });
}
closeServer();
for (const s of seen.out) if (s.outline) {
  const lf = lum(s.fill), lo = lum(s.outline), r = ratio(lf, lo);
  if (lo > .12) bad.push({ t: s.t, what: s.what, why: `the outline ${s.outline} is not near-black` });
  else if (r < 7) bad.push({ t: s.t, what: s.what, why: `fill ${s.fill} against outline ${s.outline} is only ${r.toFixed(1)}:1 (needs 7:1)` });
  else if (s.lw < .14) bad.push({ t: s.t, what: s.what, why: `the outline is too thin (${s.lw} × size, needs ≥ 0.14)` });
}
const G = []; for (const b of bad) { const k = b.what + ' ' + b.why, last = G.find(g => g.k === k && b.t - g.t1 <= 1.01); if (last) last.t1 = b.t; else G.push({ k, t0: b.t, t1: b.t, b }); }
for (const g of G) console.log(`CONTRAST ${g.t0.toFixed(1)}–${g.t1.toFixed(1)} s  ${g.b.what}: ${g.b.why}`);
console.log(G.length ? `contrastcheck: ${G.length} problem(s)` : `contrastcheck: clean (${seen.out.length} text samples)`);
process.exit(G.length ? 1 : 0);
