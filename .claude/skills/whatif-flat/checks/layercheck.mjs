import { homedir } from 'node:os'
import { join } from 'node:path'
// layercheck: who is in front of whom, and does a cover really cover .
// usage: node layercheck.mjs <film dir> [--size 1080x1920] [--step 0.2]      node layercheck.mjs --selftest
// Page contract (film.js): window.LAYERS_AT(t) -> { layers: [...], cover: [...] } after rendering t.
//   layers (one per drawn thing, in DRAW ORDER): { kind: 'actor'|'prop', id, d (depth m), order, x, gy (screen x, ground y), pxm (px per metre at that depth),
//     wm, hm (a prop's width and height in metres), bias, air, seated }.  Props are drawn through defer() (film.js), which sorts them with the actors and logs them;
//     a prop that is drawn straight away (fx, insert) is logged with order 9999 (after everyone).
//   cover: [{ what, gap, top }]  gap = px of the covered body above the cover's edge between its two ends (> 0: the body sticks out)
// It reports:
//   WRONG ORDER   a thing is drawn over another that is nearer to the camera (a farther bike over a man, a glass over the person in front of it).
//   FEET ON PROP  a standing person's feet are inside a prop's box: he looks as if he stands on it (prop farther) or his feet are hidden (prop nearer). Put him clear: beside it in the same row,
//                 or a row nearer by 0.3 m or more with his feet lower than the prop's wheels.
//   SAME DEPTH    two things overlap by more than 40 % and are less than 0.3 m apart in depth: nobody can tell which is in front.
//   COVER GAP     a blanket / sheet / cloth leaves the body under it showing above its edge.
//   IN WALL       a standing person half inside a pillar, wall or counter of the set (kae-5).
//   PLATE IN FRONT a 2D prop has a 3D surface of the plate in front of it (kae-4: the far bus painted over the bus stop's glass) but is drawn without occlusion.
// Riders (air: true) and sitters (seated) are exempt from the prop rules for the prop they sit on (the depth gap is within the prop's bias).
// Planned exceptions: window.LAYER_OK = [[idA, idB, t0, t1, why]].
const box = q => q.kind === 'actor' ? { x0: q.x - .32 * q.pxm, x1: q.x + .32 * q.pxm, y0: q.gy - 1.75 * q.pxm, y1: q.gy + 2 } : { x0: q.x - q.wm / 2 * q.pxm, x1: q.x + q.wm / 2 * q.pxm, y0: q.gy - q.hm * q.pxm, y1: q.gy + 2 };
const inter = (a, b) => { const w = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), h = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0); return w > 0 && h > 0 ? w * h : 0; };
const area = a => (a.x1 - a.x0) * (a.y1 - a.y0);
export function rules(L, cover, T, OK = []) {
  const hits = [];
  for (const c of cover || []) if (c.gap > 2) hits.push([c.what, 'COVER GAP', T, `${c.gap.toFixed(0)} px of the body show above the cover (top ${c.top})`]);
  for (const q of L) if (q.kind === 'prop' && !q.occ && (q.near || 0) > .08) hits.push([q.id, 'PLATE IN FRONT', T, `${Math.round(q.near * 100)} % of the ${q.id}'s box has a 3D surface in front of it, yet it is painted over the plate: draw it with occProp (depth occlusion)`]);
  // IN WALL : a standing person with a big share of the body behind a 3D surface of the plate (a pillar, a wall, a counter) looks stuck inside it.
  // Put him in the open, or in front of the surface. A planned case (behind a low fence wall, at a table) is [id, 'plate', t0, t1, why] in LAYER_OK.
  for (const q of L) if (q.kind === 'actor' && !q.seated && !q.air && (q.near || 0) > .3 && !OK.some(o => o[0] === q.id && o[1] === 'plate' && T >= o[2] && T <= o[3])) hits.push([q.id, 'IN WALL', T, `${Math.round(q.near * 100)} % of ${q.id}'s body is behind a 3D surface of the set (a pillar, wall or counter): he looks stuck in it`]);
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
    const A = L[i], B = L[j];   // A was drawn first (under), B after (over)
    if (OK.some(o => ((o[0] === A.id && o[1] === B.id) || (o[0] === B.id && o[1] === A.id)) && T >= o[2] && T <= o[3])) continue;
    const bA = box(A), bB = box(B), ov = inter(bA, bB); if (!ov) continue;
    const share = ov / Math.min(area(bA), area(bB)); if (share < .08) continue;
    const prop = A.kind === 'prop' ? A : B.kind === 'prop' ? B : null, actor = A.kind === 'actor' ? A : B.kind === 'actor' ? B : null;
    if (prop && (A.air || B.air || A.seated || B.seated)) continue;   // a rider or a sitter belongs to its prop
    if (prop && prop.hm <= .08) continue;   // a decal on the ground (a puddle, a mat): people stand in it
    const dd = B.d - A.d, bias = Math.max(A.bias || 0, B.bias || 0);
    if (Math.abs(dd) < .3 && share > .4) { hits.push([`${A.id}+${B.id}`, 'SAME DEPTH', T, `${(share * 100).toFixed(0)} % overlap, ${Math.abs(dd).toFixed(2)} m apart in depth: front and back cannot be told`]); continue; }
    if (dd > bias + .05) hits.push([`${B.id}/${A.id}`, 'WRONG ORDER', T, `${B.id} is ${dd.toFixed(2)} m farther than ${A.id} (${B.d.toFixed(2)} vs ${A.d.toFixed(2)} m) yet is drawn over it`]);
    if (prop && actor && !actor.air) {
      const bp = box(prop), fx = actor.x, fy = actor.gy;
      if (fx > bp.x0 && fx < bp.x1 && fy > bp.y0 && fy < bp.y1 - .1 * (bp.y1 - bp.y0)) hits.push([`${actor.id}@${prop.id}`, 'FEET ON PROP', T, `${actor.id}'s feet (y ${fy.toFixed(0)}) are inside the ${prop.id}'s box (y ${bp.y0.toFixed(0)}–${bp.y1.toFixed(0)}): ${prop.d < actor.d ? 'the nearer prop covers his feet' : 'he looks as if he stands on it'}`]);
    }
  }
  return hits;
}
const args = process.argv.slice(2);
if (args.includes('--selftest')) {   // the detector must catch the four bugs it exists for, and stay quiet on the fixed layout
  const man = { kind: 'actor', id: 'man', d: 2.4, x: 200, gy: 1346, pxm: 274 }, bike = { kind: 'prop', id: 'bike', d: 1.86, x: 360, gy: 1468, pxm: 355, wm: 1.9, hm: 1.12, bias: 0 };
  const cases = [
    ['the original bug: the nearer bike drawn UNDER the man', [Object.assign({ order: 0 }, bike), Object.assign({ order: 1 }, man)], [], ['WRONG ORDER', 'FEET ON PROP']],
    ['bike over the man, his feet hidden behind it', [Object.assign({ order: 0 }, man), Object.assign({ order: 1 }, bike)], [], ['FEET ON PROP']],
    ['two people at one depth overlapping', [{ kind: 'actor', id: 'a', d: 2, x: 300, gy: 1400, pxm: 300, order: 0 }, { kind: 'actor', id: 'b', d: 2.1, x: 360, gy: 1400, pxm: 300, order: 1 }], [], ['SAME DEPTH']],
    ['a blanket that leaves the shirt out', [], [{ what: 'blanket', gap: 9, top: 3.4 }], ['COVER GAP']],
    ['a far bus painted over the shelter in front of it', [{ kind: 'prop', id: 'bus', d: 12, x: 540, gy: 1150, pxm: 150, wm: 12, hm: 3.1, near: .4, order: 0 }], [], ['PLATE IN FRONT']],
    ['a man half inside a shop pillar (kae-5)', [{ kind: 'actor', id: 'winA', d: 5.7, x: 366, gy: 1197, pxm: 158, near: .5, order: 0 }], [], ['IN WALL']],
    ['the fixed layout: him in front, feet lower than the wheels', [Object.assign({ order: 0 }, { kind: 'prop', id: 'bike', d: 2.26, x: 715, gy: 1374, pxm: 292, wm: 1.9, hm: 1.12, bias: 0 }), { kind: 'actor', id: 'man', d: 1.76, x: 500, gy: 1483, pxm: 375, order: 1 }], [{ what: 'blanket', gap: -15, top: 3.4 }], []],
  ];
  let bad = 0;
  for (const [name, L, C, want] of cases) { const got = [...new Set(rules(L, C, 0).map(h => h[1]))].sort(), w = want.slice().sort(), ok = got.join() === w.join(); if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${got.join(', ') || 'clean'}`); }
  console.log(bad ? `layercheck selftest: ${bad} FAILED` : 'layercheck selftest: ok'); process.exit(bad ? 1 : 0);
}
import { pathToFileURL } from 'url';
const LIB = process.env.LEMO_OPUSCAR_HOME || process.env.LIB || join(homedir(), 'lemo-opuscar');
const { openDemo, closeServer, requireDemo, takeSize } = await import(pathToFileURL(LIB + '/core/render/page.mjs').href);
const { w: VW, h: VH } = takeSize(args), dir = args[0]; requireDemo(dir);
const si = args.indexOf('--step'), step = si >= 0 ? +args[si + 1] : .2;
const { browser, page } = await openDemo(dir, { w: VW, h: VH });
const dur = await page.evaluate(() => window.DUR);
if (!(await page.evaluate(() => !!window.LAYERS_AT))) { console.error('layercheck: NOT CHECKED, the page has no window.LAYERS_AT()'); await browser.close(); closeServer(); process.exit(2); }
const OK = await page.evaluate(() => window.LAYER_OK || []);
const hits = [];
for (let t = 0; t < dur; t += step) { const T = +t.toFixed(2), R = await page.evaluate(tt => window.LAYERS_AT(tt), T); hits.push(...rules(R.layers, R.cover, T, OK)); }
await browser.close(); closeServer();
const runs = []; hits.sort((a, b) => (a[0] + a[1]).localeCompare(b[0] + b[1]) || a[2] - b[2]);
for (const h of hits) { const r = runs[runs.length - 1]; if (r && r.who === h[0] && r.k === h[1] && h[2] - r.t1 <= step * 1.6) r.t1 = h[2]; else runs.push({ who: h[0], k: h[1], t0: h[2], t1: h[2], msg: h[3] }); }
runs.sort((a, b) => a.t0 - b.t0);
for (const r of runs) console.log(`${r.k.padEnd(13)} ${r.t0.toFixed(2)}–${r.t1.toFixed(2)} s  ${r.who}  ${r.msg}`);
console.log(runs.length ? `layercheck: ${runs.length} problem(s)` : 'layercheck: clean'); process.exit(runs.length ? 1 : 0);
