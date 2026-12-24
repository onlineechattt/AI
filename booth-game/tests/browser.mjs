// Plays the real page in Chromium with a controlled clock. Needs Playwright.
import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname} from 'node:path';
import assert from 'node:assert/strict';

const {chromium} = createRequire(import.meta.url)('playwright');
const root = new URL('../', import.meta.url);
const types = {'.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2',
  '.png': 'image/png', '.webp': 'image/webp', '.webmanifest': 'application/manifest+json'};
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

async function open(width = 1280, height = 800, {clock = true, mode = 'care'} = {}) {
  const context = await browser.newContext({viewport: {width, height}, hasTouch: true});
  if (mode === 'mosquito') await context.addInitScript(() => {
    if (!localStorage.length) localStorage.setItem('lilbulle-booth-game', '{"mode":"mosquito"}');
  });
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
const pick = (t, product) => t.page.locator(`[data-product=${product}]`).click();
// Where the spots still to clean are on screen.
const spots = t => t.page.evaluate(() => [...document.querySelectorAll('#spots g:not(.done)')].map(g => {
  const m = g.getScreenCTM();
  return {x: m.e, y: m.f};
}));
async function scrub(t) {
  for (const {x, y} of await spots(t)) {
    if (await t.screen() !== 'care') return;
    await t.page.mouse.move(x - 25, y); await t.page.mouse.down();
    for (let i = 0; i < 6; i++) { await t.page.mouse.move(x + (i % 2 ? -30 : 30), y, {steps: 2}); }
    await t.page.mouse.up();
  }
}
const inside = async (t, label) => assert.deepEqual(await t.page.evaluate(() =>
  [...document.querySelectorAll('.screen, #cards, #kit')].filter(s => getComputedStyle(s).display !== 'none')
    .flatMap(s => [...s.children]).filter(e => getComputedStyle(e).display !== 'none')
    .map(e => [e.id || e.className || e.dataset.product || e.tagName, e.getBoundingClientRect()])
    .filter(([, r]) => r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1).map(([n]) => n)), [], label);
const clearOfChild = (t, selector) => t.page.evaluate(q => {
  const a = document.querySelector(q).getBoundingClientRect(), b = document.getElementById('head').getBoundingClientRect();
  return a.bottom <= b.top || a.left >= b.right;
}, selector);
async function staff(t) {
  await t.page.mouse.move(40, 40); await t.page.mouse.down();
  await t.pass(3.1); await t.page.mouse.up();
}

const checks = {
  async 'mosquito game: full round, frantic taps, idle return, counts and clearing'() {
    const t = await open(1280, 800, {mode: 'mosquito'});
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
    assert.match(await t.page.locator('#days').innerText(), /ยุงอย่างเดียว\s+1\s+1$/);
    await t.page.locator('#sound').click();
    await t.shot('land-staff');
    await t.page.locator('#clear').click();
    assert.match(await t.page.locator('#days').innerText(), /ยุงอย่างเดียว\s+1\s+1$/, 'first tap only asks');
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
    const t = await open(1280, 800, {mode: 'mosquito'});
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
  async 'care game: wrong pick, all three stages, result, count'() {
    const t = await open();
    await t.page.mouse.click(640, 400);
    assert.equal(await t.screen(), 'choose');
    await t.pass(1); await pick(t, 'lotion');
    assert.equal(await t.screen(), 'choose');
    assert.match(await t.page.locator('#again-hint').innerText(), /ยังไม่ใช่/);
    await t.shot('land-1-choose');
    for (const [n, product] of [[2, 'foam'], [4, 'lotion']]) {
      if (product !== 'foam') await t.pass(2.5);
      assert.equal(await t.screen(), 'choose');
      assert.equal((await spots(t)).length, 5);
      await t.shot(`land-${n}-choose-${product}`);
      await pick(t, product); await t.pass(0.5);
      const [first] = await spots(t);
      await t.page.mouse.click(first.x, first.y); await t.page.mouse.click(first.x, first.y);
      const next = (await spots(t))[1];
      for (let i = 0; i < 4; i++) await t.page.mouse.click(next.x, next.y);
      await t.pass(0.1); await t.page.waitForTimeout(150); await t.shot(`land-${n + 1}-${product}`);
      await scrub(t);
      assert.equal(await t.screen(), 'cheer', product);
    }
    await t.pass(2.5); assert.equal(await t.screen(), 'choose');
    await pick(t, 'mozzie');
    for (let i = 0; i < 5; i++) { await t.pass(0.8); const [b] = await t.bugs(); if (b) await t.page.mouse.click(b.x, b.y); }
    await t.pass(0.05); await t.shot('land-6-spray');
    while (await t.screen() === 'care') await t.pass(0.5);
    assert.equal(await t.screen(), 'cheer'); await t.shot('land-7-cheer');
    await t.pass(2.5);
    assert.equal(await t.screen(), 'result');
    await staff(t);
    assert.match(await t.page.locator('#days').innerText(), /3 ด่าน\s+1\s+1$/);
    await t.page.locator('#mode').click(); await t.page.locator('#close').click();
    await t.page.mouse.click(640, 400);
    assert.equal(await t.screen(), 'countdown');
    return t;
  },
  async 'text, cards and buttons fit on common screens'() {
    const sizes = [[1280, 800], [1024, 768], [800, 1280], [768, 1024], [1920, 1080], [1080, 1920], [375, 667], [667, 375]];
    const pages = await Promise.all(sizes.flatMap(size => [[size, 'care'], [size, 'mosquito']]).map(async ([[w, h], mode]) => {
      const t = await open(w, h, {mode}), at = `${w}x${h}-${mode}`;
      await inside(t, at); if (mode === 'care') await t.shot(`${at}-attract`);
      await t.page.mouse.click(w / 2, h / 2);
      if (mode === 'care') for (const product of ['foam', 'lotion', 'mozzie']) {
        await t.pass(1); await t.page.waitForTimeout(350); await inside(t, `${at} choose ${product}`);
        assert.ok(await clearOfChild(t, '#cards'), `${at}: cards cover the child`);
        await t.shot(`${at}-choose-${product}`);
        await pick(t, product); await t.pass(0.6); await t.page.waitForTimeout(350); await inside(t, `${at} ${product}`);
        if (product === 'mozzie') await t.pass(9.6); else { await t.shot(`${at}-${product}`); await scrub(t); }
        assert.equal(await t.screen(), 'cheer', `${at} ${product}`);
        await inside(t, `${at} cheer`); await t.pass(1.5);
      } else await t.pass(24);
      await t.pass(1); await t.page.waitForTimeout(350);
      assert.equal(await t.screen(), 'result', at);
      await inside(t, `${at} result`); await t.shot(`${at}-result`);
      assert.ok(await clearOfChild(t, '#again'), `${at}: the replay button covers the child`);
      return t;
    }));
    return {errors: pages.flatMap(t => t.errors)};
  },
  async 'left running, sprites do not pile up'() {
    const t = await open(1280, 800, {mode: 'mosquito'});
    for (let i = 0; i < 4; i++) { await start(t); await t.pass(44); assert.equal(await t.screen(), 'attract'); }
    assert.equal(await t.page.locator('#bugs > *').count(), 3);
    return t;
  },
  async 'plays offline after the first visit'() {
    const t = await open(1280, 800, {clock: false});
    await t.page.waitForFunction(() => document.getElementById('offline').textContent.startsWith('พร้อม'));
    await t.context.setOffline(true);
    await t.page.reload();
    await t.page.mouse.click(640, 400);
    assert.equal(await t.screen(), 'choose');
    assert.ok(await t.page.evaluate(() => [...document.querySelectorAll('#cards img')].every(i => i.complete && i.naturalWidth)), 'product photos load offline');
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
