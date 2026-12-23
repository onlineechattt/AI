import { homedir } from 'node:os'
import { join } from 'node:path'
// motioncheck: the acting must be smooth and alive .
// usage: node motioncheck.mjs <film dir> [--fps 30] [--pop 0.35] [--frozen 2.5] [--loop 4] [--size 1080x1920]
// Page contract (film.js): window.POSES_AT(t) → [{who, shot, kind, P}] for every puppet on screen at t, where P is the rig pose
// ({l, k, ar, el: [near, far], lean, head, bob}) after act() and seating; `shot` is the shot index (a cut resets the comparison).
// Optional: window.TRACKS_AT(t) → [{id, shot, x, y}] for moving props or hands drawn in 2D scenes (the exam-paper arm); a jump of more than
// --jump px between two frames inside one shot is TRACK JUMP (a sawtooth path, an arm teleporting). Each pose may carry look:true (the head
// is flipped against the body) which is reported as HEAD FLIPPED unless the film marked it lookBack.
// Reports: POP (a joint jumps more than --pop rad between two frames inside one shot: a pose switched with no in-between),
// HEAD FLIPPED (a head turned against its body), TRACK JUMP, FROZEN (a puppet on screen with no change for --frozen s: no breath, no blink, no gesture), LOOP (one cyclic gesture such as a
// cheer or writing held for more than --loop s). Exit code 0 = clean, 1 = problems, 2 = could not run.
import { pathToFileURL } from 'url';
const LIB = process.env.LEMO_OPUSCAR_HOME || process.env.LIB || join(homedir(), 'lemo-opuscar');
const { openDemo, closeServer, requireDemo, takeSize } = await import(pathToFileURL(LIB + '/core/render/page.mjs').href);
const args = process.argv.slice(2), { w: VW, h: VH } = takeSize(args), opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const dir = args[0]; requireDemo(dir);
const FPS = +opt('--fps', 30), JUMPPX = +opt('--jump', 90), POP = +opt('--pop', .35), FROZEN = +opt('--frozen', 2.5), LOOP = +opt('--loop', 4);
const { browser, page } = await openDemo(dir, { w: VW, h: VH, q: opt('--q', '') });
const res = await page.evaluate(async ({ FPS, POP, FROZEN, LOOP, JUMPPX }) => {
  if (typeof window.POSES_AT !== 'function') return { noApi: true };
  const CYCLIC = new Set(['cheer', 'sitWrite', 'type', 'sitErase', 'wave']);
  const J = P => [...P.l, ...P.k, ...P.ar, ...P.el, P.lean || 0, P.head || 0, (P.bob || 0) / 60];
  const prev = {}, still = {}, loop = {}, trk = {}, out = [];
  for (let i = 0; i * (1 / FPS) <= window.DUR; i++) {
    const t = i / FPS, list = window.POSES_AT(t) || [];
    for (const a of list) if (a.look) out.push({ t: +t.toFixed(2), who: a.who, what: 'HEAD FLIPPED' });
    for (const k of (window.TRACKS_AT ? window.TRACKS_AT(t) : [])) { const key = k.id + '@' + k.shot, p = trk[key]; if (p && Math.hypot(k.x - p[0], k.y - p[1]) > JUMPPX) out.push({ t: +t.toFixed(2), who: k.id, what: 'TRACK JUMP ' + Math.round(Math.hypot(k.x - p[0], k.y - p[1])) + ' px' }); trk[key] = [k.x, k.y]; }
    for (const a of list) {
      const key = a.who + '@' + a.shot, v = J(a.P), p = prev[key];
      if (p) { let m = 0; for (let j = 0; j < v.length; j++) m = Math.max(m, Math.abs(v[j] - p[j])); if (m > POP) out.push({ t: +t.toFixed(2), who: a.who, what: 'POP ' + m.toFixed(2) + ' rad' }); }
      prev[key] = v;
      const s = still[key] || (still[key] = { t0: t, v0: v, flagged: false }); let dev = 0; for (let j = 0; j < v.length; j++) dev = Math.max(dev, Math.abs(v[j] - s.v0[j]));
      if (dev > .012) still[key] = { t0: t, v0: v, flagged: false }; else if (!s.flagged && t - s.t0 > FROZEN) { out.push({ t: +s.t0.toFixed(2), who: a.who, what: 'FROZEN ' + FROZEN + ' s' }); s.flagged = true; }
      const L = loop[key]; if (CYCLIC.has(a.kind)) { if (!L || L.kind !== a.kind) loop[key] = { kind: a.kind, t0: t, flagged: false }; else if (!L.flagged && t - L.t0 > LOOP) { out.push({ t: +L.t0.toFixed(2), who: a.who, what: 'LOOP ' + a.kind }); L.flagged = true; } } else delete loop[key];
    }
  }
  return { out };
}, { FPS, POP, FROZEN, LOOP, JUMPPX });
await browser.close(); closeServer();
if (res.noApi) { console.error('motioncheck: NOT CHECKED — the page has no window.POSES_AT(t) (see the header).'); process.exit(2); }
const G = []; for (const e of res.out) { const k = e.who + ' × ' + e.what.replace(/[\d.]+ (rad|px)$/, ''), last = G.find(g => g.k === k && e.t - g.t1 <= .2); if (last) last.t1 = e.t; else G.push({ k, t0: e.t, t1: e.t, what: e.what }); }
for (const g of G) console.log(`${g.what.split(' ')[0].padEnd(7)} ${g.t0.toFixed(2)}–${g.t1.toFixed(2)} s  ${g.k}`);
console.log(G.length ? `motioncheck: ${G.length} problem(s)` : 'motioncheck: clean');
process.exit(G.length ? 1 : 0);
