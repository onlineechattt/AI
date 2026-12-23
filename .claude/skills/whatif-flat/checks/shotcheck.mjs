import { homedir } from 'node:os'
import { join } from 'node:path'
// shotcheck: every moment of the film belongs to a shot, and shots meet (anime EP.3: a 0.02 s gap showed the LAST shot for one frame at 1:41; caught in review).
// usage: node shotcheck.mjs <film dir> [--size 1080x1920]
// Page contract (film.js): window.SHOTGAPS() -> [{at, gap, shot}] (gaps or overlaps over 0.06 s found before they were healed), window.SHOTLIST() -> [[name, t0, t1]].
import { pathToFileURL } from 'url';
const LIB = process.env.LEMO_OPUSCAR_HOME || process.env.LIB || join(homedir(), 'lemo-opuscar');
const { openDemo, closeServer, requireDemo, takeSize } = await import(pathToFileURL(LIB + '/core/render/page.mjs').href);
const args = process.argv.slice(2), { w: VW, h: VH } = takeSize(args), dir = args[0]; requireDemo(dir);
const { browser, page } = await openDemo(dir, { w: VW, h: VH });
const r = await page.evaluate(() => ({ gaps: window.SHOTGAPS ? window.SHOTGAPS() : null, list: window.SHOTLIST ? window.SHOTLIST() : null, dur: window.DUR }));
await browser.close(); closeServer();
if (!r.gaps) { console.error('shotcheck: NOT CHECKED, the page has no window.SHOTGAPS()'); process.exit(2); }
for (const g of r.gaps) console.log(`${g.gap > 0 ? 'GAP    ' : 'OVERLAP'} at ${g.at} s (${g.gap > 0 ? 'nothing plays for ' + g.gap : 'two shots at once, ' + -g.gap} s) after ${g.shot}`);
const last = r.list[r.list.length - 1]; if (last[2] < r.dur) console.log(`END     the last shot ends at ${last[2]} s, the film at ${r.dur} s`);
console.log(r.gaps.length ? `shotcheck: ${r.gaps.length} problem(s)` : 'shotcheck: clean'); process.exit(r.gaps.length ? 1 : 0);
