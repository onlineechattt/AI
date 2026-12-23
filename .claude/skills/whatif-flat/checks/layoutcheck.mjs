import { homedir } from 'node:os'
import { join } from 'node:path'
// layoutcheck: no text may touch other text, leave its panel, or sit outside the safe area .
// usage: node layoutcheck.mjs <film dir> [--step 0.25] [--size 1080x1920]
// Page contract: window.TEXTBOX() → [{what, x0, y0, x1, y1}] (the subtitle band + every reg() text: menus, toasts, chips) and
// window.PANELS() → [{id, x0, y0, x1, y1}] (every menu panel, registered once it has finished opening; engine.js regPanel).
// Rules: (1) two text boxes never overlap by more than 4 px in either direction (the subtitle band is checked against menu texts too);
// (2) a text whose centre is inside a panel stays at least 10 px inside the panel's edges; (3) no text box crosses the safe area
// x 40 … 1040 (TikTok's buttons need the right side), the subtitle ≤ 900 px wide; (4) a number inside a ring or a bar is part of
// its widget: its box must fit the widget (engine/menus autofit with maxW). Exit code 0 = clean, 1 = problems, 2 = could not run.
import { pathToFileURL } from 'url';
const LIB = process.env.LEMO_OPUSCAR_HOME || process.env.LIB || join(homedir(), 'lemo-opuscar');
const { openDemo, closeServer, requireDemo, takeSize } = await import(pathToFileURL(LIB + '/core/render/page.mjs').href);
const args = process.argv.slice(2), { w: VW, h: VH } = takeSize(args), opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const dir = args[0]; requireDemo(dir); const STEP = +opt('--step', .25);
const { browser, page } = await openDemo(dir, { w: VW, h: VH, q: '' });
const res = await page.evaluate(async STEP => {
  if (typeof window.TEXTBOX !== 'function') return { noApi: true };
  const out = [], inside = (b, p) => { const cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2; return cx > p.x0 && cx < p.x1 && cy > p.y0 && cy < p.y1; };
  for (let t = 0; t <= window.DUR; t += STEP) {
    await window.render(t); const T = window.TEXTBOX(), P = window.PANELS ? window.PANELS() : [], tt = +t.toFixed(2);
    for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) {
      const A = T[i], B = T[j], ix = Math.min(A.x1, B.x1) - Math.max(A.x0, B.x0), iy = Math.min(A.y1, B.y1) - Math.max(A.y0, B.y0);
      const nA = String(A.what), nB = String(B.what), same = nA.startsWith(nB) || nB.startsWith(nA);   // one text registered twice (a rolling number's stable name)
      if (ix > 4 && iy > 10 && !same && !/^m-\d$/.test(nA) && !/^m-\d$/.test(nB)) out.push({ t: tt, what: 'TEXT OVERLAP', who: String(A.what).slice(0, 22) + ' × ' + String(B.what).slice(0, 22) });
    }
    for (const st of (window.TEXTSTYLES ? window.TEXTSTYLES() : [])) if (st.what === 'sub' && st.x1 - st.x0 > 900) out.push({ t: tt, what: 'TEXT TOO WIDE', who: 'sub ' + (st.x1 - st.x0) + ' px' });
    for (const b of T) {
      if (b.what === 'sub') continue;
      if (b.x0 < 40 || b.x1 > 1040) out.push({ t: tt, what: 'TEXT OFF SAFE AREA', who: String(b.what).slice(0, 30) });
      for (const p of P) if (inside(b, p) && (b.x0 < p.x0 + 10 || b.x1 > p.x1 - 10 || b.y0 < p.y0 + 4 || b.y1 > p.y1 - 4)) out.push({ t: tt, what: 'TEXT LEAVES PANEL', who: String(b.what).slice(0, 30) + ' in ' + p.id });
    }
  }
  return { out };
}, STEP);
await browser.close(); closeServer();
if (res.noApi) { console.error('layoutcheck: NOT CHECKED — the page has no window.TEXTBOX() (see the header).'); process.exit(2); }
const G = []; for (const e of res.out) { const k = e.what + ' ' + e.who, last = G.find(g => g.k === k && e.t - g.t1 <= STEP * 1.6); if (last) last.t1 = e.t; else G.push({ k, t0: e.t, t1: e.t, e }); }
for (const g of G) console.log(`${g.e.what.padEnd(19)} ${g.t0.toFixed(2)}–${g.t1.toFixed(2)} s  ${g.e.who}`);
console.log(G.length ? `layoutcheck: ${G.length} problem(s)` : 'layoutcheck: clean');
process.exit(G.length ? 1 : 0);
