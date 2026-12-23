import { homedir } from 'node:os'
import { join } from 'node:path'
// headcheck: no text may touch a head , and no head may be cut by the frame edge.
// usage: node headcheck.mjs <film dir> [--step 0.2] [--pad 8] [--size 1080x1920]
// Page contract (film.js): window.HEADS() → [{who, x0, y0, x1, y1}] for the last rendered frame (screen px; record them where the
// puppets / ghost heads are drawn, through the canvas transform), window.TEXTBOX() → [{what, x0, y0, x1, y1}] for every piece of text
// on screen in that frame (subtitle band + the reg() registry of menus, toasts, chips). In card mode (scene blurred behind a menu)
// HEADS is emptied, since the faces are not visible. Exit code 0 = clean, 1 = overlaps found, 2 = could not run.
// Size checks (added after the EP.3 screenshots): a HEADS entry may carry closeup:true (a planned close-up, exempt from BIG) and
// win:[x, y, w, h] (the window opening it sits in, screen px). Reports BIG HEAD (a living actor's head box taller than --maxhead,
// default 200 px, i.e. a full-body person taller than ≈ 40 % of the frame), SIZE JUMP (the same person's head grows or shrinks
// more than ×2.2 between two samples: a cut or an animation that makes them suddenly huge or tiny) and GHOST > WINDOW (a head box
// taller than 85 % of its window) and HEADS STACKED (two people's head boxes overlap by more than 30 %). Also run with --step 0.1 around cuts if a jump is suspected.
import { pathToFileURL } from 'url';
const LIB = process.env.LEMO_OPUSCAR_HOME || process.env.LIB || join(homedir(), 'lemo-opuscar');
const { openDemo, closeServer, requireDemo, takeSize } = await import(pathToFileURL(LIB + '/core/render/page.mjs').href);
const args = process.argv.slice(2), { w: VW, h: VH } = takeSize(args), opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const dir = args[0]; requireDemo(dir);
const STEP = +opt('--step', 0.2), PAD = +opt('--pad', 8), MAXHEAD = +opt('--maxhead', 200), JUMP = +opt('--jump', 2.2);
const { browser, page } = await openDemo(dir, { w: VW, h: VH, q: opt('--q', '') });
const res = await page.evaluate(async ({ STEP, PAD, MAXHEAD, JUMP }) => {
  if (typeof window.HEADS !== 'function' || typeof window.TEXTBOX !== 'function') return { noApi: true };
  const W = innerWidth, H = innerHeight, hits = [], edges = [], sizes = []; let prev = {};
  for (let t = 0; t <= window.DUR; t += STEP) {
    await window.render(t);
    const Hs = window.HEADS(), Ts = window.TEXTBOX();
    const cur = {};
    for (const h of Hs) {
      const hh = h.y1 - h.y0, living = h.who !== 'ghost' && !/_lying|_top/.test(h.who);
      if (living && !h.closeup && hh > MAXHEAD) sizes.push({ t: +t.toFixed(2), who: h.who, what: 'BIG HEAD ' + Math.round(hh) + ' px' });
      if (living && !h.closeup) { if (prev[h.who] && (hh / prev[h.who] > JUMP || prev[h.who] / hh > JUMP)) sizes.push({ t: +t.toFixed(2), who: h.who, what: 'SIZE JUMP ×' + (hh / prev[h.who]).toFixed(1) }); cur[h.who] = hh; }
      if (h.win && (hh > .85 * h.win[3] || h.x1 - h.x0 > .95 * h.win[2])) sizes.push({ t: +t.toFixed(2), who: h.who, what: 'GHOST > WINDOW' });
    }
    for (let i = 0; i < Hs.length; i++) for (let j = i + 1; j < Hs.length; j++) {   // two heads stacked (an extra right behind a lead)
      const A = Hs[i], B = Hs[j]; if (A.who === B.who || A.who === 'ghost' || B.who === 'ghost') continue;
      const ix = Math.min(A.x1, B.x1) - Math.max(A.x0, B.x0), iy = Math.min(A.y1, B.y1) - Math.max(A.y0, B.y0);
      if (ix > 0 && iy > 0 && ix * iy > .3 * Math.min((A.x1 - A.x0) * (A.y1 - A.y0), (B.x1 - B.x0) * (B.y1 - B.y0))) sizes.push({ t: +t.toFixed(2), who: A.who + '+' + B.who, what: 'HEADS STACKED' });
    }
    prev = cur;
    for (const h of Hs) {
      for (const b of Ts) if (h.x0 < b.x1 + PAD && h.x1 > b.x0 - PAD && h.y0 < b.y1 + PAD && h.y1 > b.y0 - PAD) hits.push({ t: +t.toFixed(2), who: h.who, what: String(b.what).slice(0, 28) });
      if (h.who !== 'ghost' && (h.x0 < 0 || h.x1 > W || h.y0 < 0 || h.y1 > H)) edges.push({ t: +t.toFixed(2), who: h.who, what: 'frame edge' });
    }
  }
  return { hits, edges, sizes };
}, { STEP, PAD, MAXHEAD, JUMP });
await browser.close(); closeServer();
if (res.noApi) { console.error('headcheck: NOT CHECKED — the page has no window.HEADS() / window.TEXTBOX() (see the header).'); process.exit(2); }
const group = list => { const out = []; for (const h of list) { const k = h.who + ' × ' + h.what, last = out.find(o => o.k === k && h.t - o.t1 <= STEP * 1.5); if (last) last.t1 = h.t; else out.push({ k, t0: h.t, t1: h.t }); } return out; };
const H1 = group(res.hits), E1 = group(res.edges), Z1 = group(res.sizes.map(z => ({ t: z.t, who: z.who, what: z.what.replace(/[\d.]+( px)?$/, '').trim() })));
for (const g of H1) console.log(`TEXT ON HEAD  ${g.t0.toFixed(2)}–${g.t1.toFixed(2)} s  ${g.k}`);
for (const g of E1) console.log(`HEAD AT EDGE  ${g.t0.toFixed(2)}–${g.t1.toFixed(2)} s  ${g.k}`);
for (const g of Z1) console.log(`SIZE          ${g.t0.toFixed(2)}–${g.t1.toFixed(2)} s  ${g.k}`);
console.log(H1.length || E1.length || Z1.length ? `headcheck: ${H1.length} overlap(s), ${E1.length} edge cut(s), ${Z1.length} size problem(s)` : 'headcheck: clean');
process.exit(H1.length || Z1.length ? 1 : 0);
