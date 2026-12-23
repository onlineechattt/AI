import { homedir } from 'node:os'
import { join } from 'node:path'
// subcheck: subtitle highlights must be whole Thai words, one colour per word, never red over yellow . Reads window.SUBS (film.js: [{t0, t1, text, keys, alarm: [word, t] | null}]).
// usage: node subcheck.mjs <film dir> [--size 1080x1920]
// Rules: (1) every key found in a card starts and ends on Intl.Segmenter('th', word) boundaries (engine.js subtitle() marks by the first
// character of each segment, so a key that starts or ends inside a word lights the wrong part); (2) the alarm word obeys the same rule;
// (3) an alarm word may not overlap any key (no red over yellow, and no word that is both); (4) a key that appears in no card is unused
// (warning: a typo in lines.js). Exit 0 = clean, 1 = problems, 2 = could not run.
import { pathToFileURL } from 'url';
const LIB = process.env.LEMO_OPUSCAR_HOME || process.env.LIB || join(homedir(), 'lemo-opuscar');
const { openDemo, closeServer, requireDemo, takeSize } = await import(pathToFileURL(LIB + '/core/render/page.mjs').href);
const args = process.argv.slice(2), { w: VW, h: VH } = takeSize(args);
const dir = args[0]; requireDemo(dir);
const { browser, page } = await openDemo(dir, { w: VW, h: VH, q: '' });
const res = await page.evaluate(() => {
  if (!Array.isArray(window.SUBS)) return { noApi: true };
  const SEG = new Intl.Segmenter('th', { granularity: 'word' }), out = [], seen = new Set();
  const bounds = text => { const b = new Set([0, text.length]); for (const s of SEG.segment(text)) { b.add(s.index); b.add(s.index + s.segment.length); } return b; };
  window.SUBS.forEach((sb, ci) => {
    const text = sb.text, B = bounds(text), ranges = [];
    for (const k of (sb.keys || [])) {
      const i = text.indexOf(k); if (i < 0) continue; seen.add(k);
      if (!(B.has(i) && B.has(i + k.length))) out.push({ card: ci, t: sb.t0, what: 'KEY CUTS WORD', who: `"${k}" in "${text}"` });
      ranges.push({ a: i, b: i + k.length, name: 'key:' + k });
    }
    if (sb.alarm) {
      const [w] = sb.alarm, i = text.indexOf(w);
      if (i >= 0) {
        if (!(B.has(i) && B.has(i + w.length))) out.push({ card: ci, t: sb.t0, what: 'ALARM CUTS WORD', who: `"${w}" in "${text}"` });
        for (const r of ranges) if (r.a < i + w.length && i < r.b) out.push({ card: ci, t: sb.t0, what: 'RED ON YELLOW', who: `alarm "${w}" over ${r.name}` });
        if ((sb.keys || []).includes(w)) out.push({ card: ci, t: sb.t0, what: 'WORD IS BOTH', who: `"${w}" is key and alarm` });
      }
    }
  });
  const unused = [...new Set(window.SUBS.flatMap(s => s.keys || []))].filter(k => !seen.has(k));
  return { out, unused };
});
await browser.close(); closeServer();
if (res.noApi) { console.error('subcheck: NOT CHECKED — the page has no window.SUBS array (see the header).'); process.exit(2); }
for (const e of res.out) console.log(`${e.what.padEnd(16)} ${e.t.toFixed(2)} s  ${e.who}`);
for (const k of res.unused) console.log(`KEY UNUSED       ${k}  (in no card: check lines.js for a typo)`);
const bad = res.out.length;
console.log(bad ? `subcheck: ${bad} problem(s)` : `subcheck: clean (${res.unused.length} unused key warning(s))`);
process.exit(bad ? 1 : 0);
