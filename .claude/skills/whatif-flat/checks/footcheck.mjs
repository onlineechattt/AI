import { homedir } from 'node:os'
import { join } from 'node:path'
// footcheck: nobody floats, sinks or pops up and down .
// usage: node footcheck.mjs <film dir> [--size 1080x1920] [--step 0.1]
// Page contract (film.js): window.FEET_AT(t) -> [{who, ground (screen y of the mark), lift (px the rig moved the figure to plant its lowest foot), planted,
// seated, h (px per 1.75 m), d (mark depth m), pd (the depth plate's surface depth just under the feet, m), air}]; window.DOORCHECK() -> [{t, who, shot, open}].
// It reports: NOT PLANTED (a figure on the ground drawn with its feet free: the rig's planting was skipped), FLOATING (the surface under the feet is far behind
// the mark: the mark is not on the floor, a world point given in the air), SINKING (a surface nearer than the mark covers the feet: a mark inside a bed, a car,
// a step), LIFT JUMP (the planted body jumps up or down between samples: a pose change that bends the legs in one frame), DOOR (someone crossed a door line
// while its 2D leaf was still shut).
import { pathToFileURL } from 'url';
const LIB = process.env.LEMO_OPUSCAR_HOME || process.env.LIB || join(homedir(), 'lemo-opuscar');
const { openDemo, closeServer, requireDemo, takeSize } = await import(pathToFileURL(LIB + '/core/render/page.mjs').href);
const args = process.argv.slice(2), { w: VW, h: VH } = takeSize(args), dir = args[0]; requireDemo(dir);
const si = args.indexOf('--step'), step = si >= 0 ? +args[si + 1] : .1;
const { browser, page } = await openDemo(dir, { w: VW, h: VH });
const dur = await page.evaluate(() => window.DUR);
if (!(await page.evaluate(() => !!window.FEET_AT))) { console.error('footcheck: NOT CHECKED, the page has no window.FEET_AT()'); process.exit(2); }
const out = new Map(), prev = {}; const note = (k, t, msg) => { const e = out.get(k); if (e && t - e.t1 <= step * 1.5) e.t1 = t; else out.set(k + '@' + t, { k, t0: t, t1: t, msg }); if (e && t - e.t1 > step * 1.5) out.delete(k); };
const hits = [];
for (let t = 0; t < dur; t += step) {
  const F = await page.evaluate(tt => window.FEET_AT(tt), +t.toFixed(2)), F2 = await page.evaluate(tt => window.FEET_AT(tt), +(t + 1 / 30).toFixed(3));
  for (const f of F) {
    const g2 = F2.find(q => q.who === f.who && q.shot === f.shot);   // one frame later, same shot: a planted body may not jump
    if (g2 && Math.abs(g2.lift - f.lift) > .025 * f.h) hits.push([f.who, 'LIFT JUMP', +t.toFixed(2), `${(g2.lift - f.lift).toFixed(0)} px in one frame`]);
    const T = +t.toFixed(2);
    if (!f.planted && !f.air && !f.gait) hits.push([f.who, 'NOT PLANTED', T, '']);
    if (f.pd != null && f.d != null && !f.air) { if (f.pd > f.d + 1.0) hits.push([f.who, 'FLOATING', T, `floor ${f.pd.toFixed(1)} m behind the feet at ${f.d.toFixed(1)} m`]); else if (f.pd < f.d - Math.max(.8, .2 * f.d)) hits.push([f.who, 'SINKING', T, `a surface at ${f.pd.toFixed(1)} m covers the feet at ${f.d.toFixed(1)} m (fine only behind a planned NEAR object)`]); }
  }
}
// DRIFT : a frame must not depend on the frames drawn before it. Draw t, then the next second thirty times (the same shot), then t again.
for (let t = 2; t < dur - 2; t += dur / 40) {
  const T0 = +t.toFixed(2), A = await page.evaluate(tt => window.FEET_AT(tt), T0);
  for (let i = 0; i < 30; i++) await page.evaluate(tt => window.FEET_AT(tt), +(T0 + .1 + i / 30).toFixed(3));
  const B = await page.evaluate(tt => window.FEET_AT(tt), T0);
  for (const f of A) { const g = B.find(q => q.who === f.who && q.shot === f.shot); if (g && ((f.hr != null && Math.abs(g.hr - f.hr) > .02) || Math.abs(g.lift - f.lift) > .01 * f.h)) hits.push([f.who, 'DRIFT', T0, `head ${(f.hr ?? 0).toFixed(2)} -> ${(g.hr ?? 0).toFixed(2)}, lift ${f.lift.toFixed(0)} -> ${g.lift.toFixed(0)}: a pose object is changed by drawing`]); }
}
const OK = await page.evaluate(() => window.FEET_OK || []);   // planned: [who, t0, t1, why] (a foot hidden behind a NEAR object on purpose)
for (let i = hits.length - 1; i >= 0; i--) { const [w, k, t] = hits[i]; if (k === 'SINKING' && OK.some(o => o[0] === w && t >= o[1] && t <= o[2])) hits.splice(i, 1); }
const doors = await page.evaluate(() => window.DOORCHECK ? window.DOORCHECK() : []);
await browser.close(); closeServer();
// merge runs
const runs = []; hits.sort((a, b) => (a[0] + a[1]).localeCompare(b[0] + b[1]) || a[2] - b[2]);
for (const h of hits) { const r = runs[runs.length - 1]; if (r && r.who === h[0] && r.k === h[1] && h[2] - r.t1 <= step * 1.6) { r.t1 = h[2]; } else runs.push({ who: h[0], k: h[1], t0: h[2], t1: h[2], msg: h[3] }); }
runs.sort((a, b) => a.t0 - b.t0);
for (const r of runs) console.log(`${r.k.padEnd(12)} ${r.t0.toFixed(2)}–${r.t1.toFixed(2)} s  ${r.who}  ${r.msg}`);
const dseen = new Set(); for (const d of doors) { const k = d.who + d.shot; if (dseen.has(k)) continue; dseen.add(k); console.log(`DOOR         ${d.t} s  ${d.who} crosses the door line in ${d.shot} while the leaf is open only ${d.open} rad`); }
const n = runs.length + dseen.size; console.log(n ? `footcheck: ${n} problem(s)` : 'footcheck: clean'); process.exit(n ? 1 : 0);
