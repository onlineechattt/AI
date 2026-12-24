import {geometry, createGame, tick, tap, bugPosition, stars, ROUND} from './engine.js';
import {createFlow, COUNTDOWN} from './flow.js';
import {createStore} from './stats.js';
import {play} from './sound.js';

const $ = id => document.getElementById(id);
const stage = $('stage'), baby = $('baby'), layer = $('bugs'), pupils = $('pupils');
let storage = null;
try { storage = window.localStorage; } catch { /* blocked: counts last for this session */ }
const store = createStore(storage);

let geo, game = createGame(), clock = 0, moodUntil = 0, lastCount = 0;
const sprites = new Map();
// Three mosquitoes circle the baby while nobody is playing.
// Each keeps to its own part of the sky so they never pile up.
const visitors = [0.05, 0.3, 0.88].map((home, i) => ({id: `visitor-${i}`, home, phase: i * 2.1}));

const flow = createFlow(screen => {
  document.body.dataset.screen = screen;
  setMood(screen === 'result' ? 'happy' : 'calm');
  if (screen === 'countdown') { store.bump('started'); lastCount = 0; }
  if (screen === 'play') { game = createGame(); showScore(); }
  if (screen === 'result') finish();
  if (screen === 'staff') showStaff();
});

function resize() {
  geo = geometry(innerWidth, innerHeight);
  Object.assign(baby.style, {width: `${geo.baby}px`, height: `${geo.baby}px`, left: `${geo.cx - geo.baby / 2}px`, top: `${geo.top}px`});
}

function setMood(mood, seconds = Infinity) {
  document.body.dataset.mood = mood;
  moodUntil = clock + seconds;
}

function showScore() { $('score').textContent = game.score; }

function finish() {
  const earned = stars(game.score);
  store.bump('finished');
  $('total').textContent = game.score;
  $('stars').setAttribute('aria-label', `ได้ ${earned} จาก 3 ดาว`);
  [...$('stars').children].forEach((star, i) => star.classList.toggle('on', i < earned));
  play('finish', store.sound);
}

/* ---------- drawing ---------- */

function svgUse(id, box) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
  svg.setAttribute('viewBox', box);
  use.setAttribute('href', `#${id}`);
  svg.append(use);
  return svg;
}

function drawBugs(list) {
  const seen = new Set();
  for (const {id, x, y} of list) {
    seen.add(id);
    let el = sprites.get(id);
    if (!el) {
      el = document.createElement('div');
      el.className = 'bug';
      el.append(svgUse('bug', '0 0 120 120'));
      layer.append(el);
      sprites.set(id, el);
    }
    const flutter = Math.sin(clock * 34 + x * 0.02) * 4, half = geo.bug / 2;
    el.style.width = el.style.height = `${geo.bug}px`;
    // The artwork faces left, so flip it when the baby is on the right.
    el.style.transform = `translate(${x - half}px,${y - half + flutter}px) scaleX(${x < geo.cx ? -1 : 1}) rotate(${flutter}deg)`;
  }
  for (const [id, el] of sprites) if (!seen.has(id)) { el.remove(); sprites.delete(id); }
}

function look(list) {
  let nearest = null, best = Infinity;
  for (const p of list) {
    const d = Math.hypot(p.x - geo.cx, p.y - geo.cy);
    if (d < best) { best = d; nearest = p; }
  }
  const dx = nearest ? (nearest.x - geo.cx) / best * 10 : 0, dy = nearest ? (nearest.y - geo.cy) / best * 12 : 0;
  pupils.style.transform = `translate(${dx}px,${dy}px)`;
}

function puff(x, y) {
  const el = document.createElement('div'), size = geo.bug * 1.3;
  el.className = 'puff';
  el.style.width = `${size}px`;
  el.style.transform = `translate(${x - size / 2}px,${y - size / 4}px)`;
  el.append(svgUse('cloud', '0 0 200 100'));
  el.addEventListener('animationend', () => el.remove());
  layer.append(el);
}

function visitorPosition(v) {
  const angle = Math.PI * (v.home + 0.05 * Math.sin(clock * 1.1 + v.phase));
  const reach = Math.min(geo.w * 0.42, geo.babyR * (1.45 + 0.2 * Math.sin(clock * 1.3 + v.phase)));
  return {id: v.id, x: geo.cx + Math.cos(angle) * reach, y: geo.cy - Math.sin(angle) * Math.min(reach, geo.babyR * 1.35)};
}

/* ---------- loop ---------- */

function step(dt) {
  clock += dt;
  flow.tick(dt);
  let list = [];
  if (flow.screen === 'attract') list = visitors.map(visitorPosition);
  if (flow.screen === 'countdown') {
    const n = Math.max(1, Math.ceil(COUNTDOWN - flow.elapsed));
    if (n !== lastCount) { $('count').textContent = lastCount = n; play('count', store.sound); }
  }
  if (flow.screen === 'play') {
    for (const e of tick(game, dt)) if (e.type === 'reached') { setMood('sad', 0.9); play('reached', store.sound); }
    list = game.bugs.map(bug => ({id: bug.id, ...bugPosition(bug, geo)}));
    $('left').textContent = Math.max(0, Math.ceil(ROUND - flow.elapsed));
  }
  if (clock > moodUntil) setMood('calm');
  drawBugs(list);
  look(list);
}

let last = performance.now();
function frame(now) {
  // A hidden or stalled page resumes where it stopped instead of jumping ahead.
  const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
  last = now;
  step(dt);
  requestAnimationFrame(frame);
}

/* ---------- touch ---------- */

stage.addEventListener('pointerdown', event => {
  if (event.target.closest('button, #corner')) return;
  keepAwake();
  if (flow.screen === 'play') {
    const hit = tap(game, event.clientX, event.clientY, geo);
    if (hit) {
      const p = bugPosition(hit, geo);
      puff(p.x, p.y);
      setMood('happy', 0.45);
      showScore();
      play('hit', store.sound);
    }
  }
  flow.tap();
});
$('again').addEventListener('click', () => flow.replay());
addEventListener('contextmenu', event => event.preventDefault());
addEventListener('resize', resize);

/* ---------- staff page ---------- */

const corner = $('corner');
let holding;
corner.addEventListener('pointerdown', () => { clearTimeout(holding); holding = setTimeout(() => flow.openStaff(), 3000); });
for (const type of ['pointerup', 'pointercancel', 'pointerleave']) corner.addEventListener(type, () => clearTimeout(holding));

function showStaff() {
  const days = store.days(), body = $('days');
  body.replaceChildren(...days.map(d => row([
    new Date(`${d.date}T00:00`).toLocaleDateString('th-TH', {day: 'numeric', month: 'short', year: 'numeric'}), d.started, d.finished])));
  if (!days.length) {
    const tr = row(['ยังไม่มีคนเล่น']);
    tr.firstChild.colSpan = 3;
    tr.firstChild.className = 'none';
    body.append(tr);
  }
  $('sound').textContent = store.sound ? 'ปิดเสียง' : 'เปิดเสียง';
  $('sound').setAttribute('aria-pressed', store.sound);
  $('clear').textContent = 'ล้างตัวเลข';
  $('clear').classList.remove('sure');
}
function row(cells) {
  const tr = document.createElement('tr');
  tr.append(...cells.map(c => Object.assign(document.createElement('td'), {textContent: c})));
  return tr;
}
$('sound').addEventListener('click', () => { flow.tap(); store.sound = !store.sound; showStaff(); play('hit', store.sound); });
$('clear').addEventListener('click', event => {
  flow.tap();
  const button = event.currentTarget;
  if (button.classList.contains('sure')) { store.clear(); showStaff(); return; }
  button.classList.add('sure');
  button.textContent = 'แตะอีกครั้งเพื่อล้างทั้งหมด';
});
$('close').addEventListener('click', () => flow.home());

/* ---------- device ---------- */

let wakeLock;
async function keepAwake() {
  if (wakeLock && !wakeLock.released) return;
  try { wakeLock = await navigator.wakeLock?.request('screen'); } catch { /* not supported or refused */ }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) keepAwake(); });

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready)
    .then(() => { $('offline').textContent = 'พร้อมเล่นตอนไม่มีเน็ตแล้ว'; })
    .catch(() => { $('offline').textContent = 'ยังเล่นตอนไม่มีเน็ตไม่ได้ ต่อเน็ตแล้วเปิดหน้านี้ใหม่'; });
} else $('offline').textContent = 'เครื่องนี้ต้องต่อเน็ตเพื่อเปิดเกม';

resize();
requestAnimationFrame(frame);
