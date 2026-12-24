// Plays the real page in Chromium with a controlled clock. Needs Playwright.
import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname} from 'node:path';
import assert from 'node:assert/strict';

const {chromium} = createRequire(import.meta.url)('playwright');
const root = new URL('../', import.meta.url);
const types = {'.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2',
  '.png': 'image/png', '.webmanifest': 'application/manifest+json'};
const server = createServer(async (req, res) => {
  const path = new URL(req.url, 'http://x').pathname.slice(1) || 'index.html';
  try {
    const body = await readFile(new URL(path, root));
    res.writeHead(200, {'content-type': types[extname(path)] ?? 'text/plain'}).end(body);
  } catch { res.writeHead(404).end(); }
});
await new Promise(ok => server.listen(0, ok));
const url = `http://localhost:${server.address().port}/`;
const browser = await chromium.launch();
const shots = process.env.SHOTS;

async function open(width = 1280, height = 800, clock = true) {
  const context = await browser.newContext({viewport: {width, height}, hasTouch: true});
  const page = await context.newPage(), errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  if (clock) await page.clock.install({time: new Date('2026-12-24T10:00:00')});
  await page.goto(url);
  if (clock) await page.clock.pauseAt(new Date('2026-12-24T10:00:05'));
  return {context, page, errors, pass: s => page.clock.runFor(s * 1000),
    screen: () => page.evaluate(() => document.body.dataset.screen),
    bugs: () => page.evaluate(() => [...document.querySelectorAll('.bug')].map(e => e.getBoundingClientRect())
      .map(r => ({x: r.x + r.width / 2, y: r.y + r.height / 2})).filter(b => b.x > 0 && b.y > 0 && b.x < innerWidth)),
    score: () => page.evaluate(() => Number(document.getElementById('score').textContent)),
    shot: name => shots && page.screenshot({path: `${shots}/${name}.png`})};
}
const start = async t => { await t.page.mouse.click(640, 400); await t.pass(3.2); };
async function staff(t) {
  await t.page.mouse.move(40, 40); await t.page.mouse.down();
  await t.pass(3.1); await t.page.mouse.up();
}

const checks = {
  async 'full round, frantic taps, idle return, counts and clearing'() {
    const t = await open();
    await t.shot('land-attract');
    await start(t);
    assert.equal(await t.screen(), 'play');
    for (let i = 0; i < 24 && await t.score() < 10; i++) {
      await t.pass(0.7);
      const [bug] = await t.bugs();
      if (bug) await t.page.mouse.click(bug.x, bug.y);
    }
    assert.equal(await t.score(), 10);
    await t.shot('land-play');
    while (await t.screen() === 'play') await t.pass(0.25);
    await t.page.locator('#again').click({force: true});
    assert.equal(await t.screen(), 'result', 'leftover tap must not restart');
    assert.equal(await t.page.locator('#stars .on').count(), 2);
    await t.pass(1); await t.shot('land-result');
    await t.pass(20.5);
    assert.equal(await t.screen(), 'attract');
    await staff(t);
    assert.equal(await t.screen(), 'staff');
    assert.match(await t.page.locator('#days').innerText(), /1\s+1$/);
    await t.page.locator('#sound').click();
    await t.shot('land-staff');
    await t.page.locator('#clear').click();
    assert.match(await t.page.locator('#days').innerText(), /1\s+1$/, 'first tap only asks');
    await t.page.locator('#clear').click();
    assert.match(await t.page.locator('#days').innerText(), /ยังไม่มีคนเล่น/);
    await t.page.reload();
    await t.pass(0.2); await staff(t);
    assert.equal(await t.page.locator('#sound').getAttribute('aria-pressed'), 'true');
    return t;
  },
  async 'a short corner touch does not open the staff page or start a round'() {
    const t = await open();
    await t.page.mouse.move(40, 40); await t.page.mouse.down(); await t.pass(1.5); await t.page.mouse.up(); await t.pass(3);
    assert.equal(await t.screen(), 'attract');
    return t;
  },
  async 'rotating mid-round keeps mosquitoes tappable; two fingers score two'() {
    const t = await open();
    await start(t); await t.pass(2.2);
    await t.page.setViewportSize({width: 800, height: 1280});
    await t.pass(0.5);
    const bugs = (await t.bugs()).filter(b => b.y < 1280).slice(0, 2);
    assert.equal(bugs.length, 2);
    const cdp = await t.context.newCDPSession(t.page);
    await cdp.send('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: bugs.map((b, id) => ({...b, id}))});
    await cdp.send('Input.dispatchTouchEvent', {type: 'touchEnd', touchPoints: []});
    assert.equal(await t.score(), 2);
    await t.shot('port-play');
    return t;
  },
  async 'text and buttons fit on common screens'() {
    const sizes = [[1280, 800], [1024, 768], [800, 1280], [768, 1024], [1920, 1080], [1080, 1920], [375, 667], [667, 375]];
    const pages = await Promise.all(sizes.map(async ([w, h]) => {
      const t = await open(w, h);
      const fits = async () => assert.deepEqual(await t.page.evaluate(() =>
        [...document.querySelectorAll('.screen')].filter(s => s.offsetParent || getComputedStyle(s).display !== 'none')
          .flatMap(s => [...s.children]).map(e => [e.id || e.className || e.tagName, e.getBoundingClientRect()])
          .filter(([, r]) => r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1).map(([n]) => n)),
      [], `${w}x${h}`);
      await fits(); await t.shot(`${w}x${h}-attract`);
      await t.page.mouse.click(w / 2, h / 2); await t.pass(0.5); await fits();
      await t.pass(23.5); assert.equal(await t.screen(), 'result');
      await fits(); await t.shot(`${w}x${h}-result`);
      assert.ok(await t.page.evaluate(() => {
        const a = document.getElementById('again').getBoundingClientRect(), b = document.getElementById('head').getBoundingClientRect();
        return a.bottom <= b.top || a.left >= b.right;
      }), `${w}x${h}: the baby is behind the replay button`);
      return t;
    }));
    return {errors: pages.flatMap(t => t.errors)};
  },
  async 'left running, sprites do not pile up'() {
    const t = await open();
    for (let i = 0; i < 4; i++) { await start(t); await t.pass(44); assert.equal(await t.screen(), 'attract'); }
    assert.equal(await t.page.locator('#bugs > *').count(), 3);
    return t;
  },
  async 'plays offline after the first visit'() {
    const t = await open(1280, 800, false);
    await t.page.waitForFunction(() => document.getElementById('offline').textContent.startsWith('พร้อม'));
    await t.context.setOffline(true);
    await t.page.reload();
    await t.page.mouse.click(640, 400);
    assert.equal(await t.screen(), 'countdown');
    assert.ok(await t.page.evaluate(async () => { await document.fonts.ready; return document.fonts.check('700 20px Mali', 'ยุง'); }));
    return t;
  },
};

const results = await Promise.all(Object.entries(checks).map(async ([name, run]) => {
  try {
    const t = await run();
    assert.deepEqual(t.errors, []);
    console.log('pass', name); return true;
  } catch (e) { console.log('FAIL', name, '\n', e.message); return false; }
}));
await browser.close();
server.close();
process.exitCode = results.every(Boolean) ? 0 : 1;
