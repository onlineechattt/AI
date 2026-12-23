// What-If Flat, detailed pass: a look sheet. Twelve emotions as busts over a detailed set, and a full-body
// cast on the ground. Renders the style frame (styleframe.jpg) and checks that the kit in this folder runs on its own.
import { W, H, C, rr, font, chip, resetTexts, texts, loadFonts } from './engine.js';
import { person, pose, chicken } from './rig.js';
import { battlefield, foreground } from './bg.js';
import { frozenFrame } from './timefx.js';

const cv = document.getElementById('c'), ctx = cv.getContext('2d');

// an everyday cast: student, office worker, auntie in an apron
const STUDENT = { shirt: '#f4f1ea', pants: C.navy, hair: '#1f1a1c', hairStyle: 'spike' };
const OFFICE = { shirt: '#5e7aa0', pants: '#2b2a33', hair: '#3a2c26', skin: '#d6a986' };
const AUNTIE = { shirt: '#7a3b3b', pants: '#5d5145', hair: '#2a2224', hairStyle: 'bun', apron: '#efe6d2' };
const CAST = [STUDENT, AUNTIE, OFFICE];
const EMOS = [['happy', 'ดีใจ'], ['determined', 'มุ่งมั่น'], ['calm', 'สบายใจ'], ['sly', 'เจ้าเล่ห์'],
  ['worry', 'กังวล'], ['fear', 'กลัว'], ['panic', 'ตกใจสุด'], ['shock', 'ช็อก'],
  ['angry', 'โกรธ'], ['stern', 'ดุ'], ['cry', 'ร้องไห้'], ['dizzy', 'ตาลาย']];
const STILL = { ...pose('idle', 0), bob: 0, lean: 0, head: 0 };

// one bust per cell: the head sits at (x + 4s, y - 302s) when the pose has no lean or bob
function bust(c, t, i, x, y, w, h) {
  const [emo, th] = EMOS[i], who = CAST[i % 3], s = 2.15;
  c.save(); rr(c, x, y, w, h, 18); c.fillStyle = C.cream; c.fill(); c.clip();
  c.fillStyle = 'rgba(212,72,59,.08)'; c.beginPath(); c.arc(x + w * .5, y + h * .45, w * .55, 0, 7); c.fill();
  person(c, x + w * .5 - 14 - 4 * s, y + 128 + 302 * s, s, { P: STILL, ...who, emo, t, seed: 0, noShadow: 1 });
  rr(c, x, y + h - 46, w, 46, 0); c.fillStyle = C.ink; c.fill();
  c.fillStyle = C.cream; c.font = font(600, 28); c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(th, x + w / 2, y + h - 22); c.textAlign = 'left';
  c.restore();
}

// ?freeze=1 renders the same sheet in stopped time (timefx.js): the world grey, the auntie alone still moving in colour
const FREEZE = /freeze/.test(location.search);
function scene(c, t, layer) {
  const show = mover => layer === 'all' || (layer === 'mover') === mover;
  if (layer !== 'mover') {
    battlefield(c, t, 0);
    const cw = 226, ch = 236, gx = 24, x0 = (W - 4 * cw - 3 * gx) / 2, y0 = 150;
    EMOS.forEach((_, i) => bust(c, t, i, x0 + (i % 4) * (cw + gx), y0 + Math.floor(i / 4) * (ch + 16), cw, ch));
    // full-body cast on the ground, each with something in hand: a skewer, the alarm clock, a slipper
    for (let i = 0; i < 4; i++) chicken(c, 380 + i * 70, 1770 + (i % 2) * 60, .9, -1, t * 3 + i, 0);
    person(c, 190, 1640, 1.5, { P: pose('walk', t * 3), dir: 1, ...STUDENT, emo: 'happy', t, seed: 1, prop: 'skewer' });
    person(c, 520, 1640, 1.5, { P: pose('recoil', t), dir: 1, ...OFFICE, emo: 'panic', t, seed: 2, prop: 'clock' });
  }
  if (show(true)) person(c, 870, 1640, 1.5, { P: pose('point', t), dir: -1, ...AUNTIE, emo: 'angry', t, seed: 3, prop: 'slipper' });
  if (layer !== 'mover') foreground(c, t, 0);
}
function render(t) {
  resetTexts();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (FREEZE) frozenFrame(ctx, 1, (c, layer) => scene(c, t, layer), { t, t0: t - 3 });
  else scene(ctx, t, 'all');
  chip(ctx, t, 0, 99, FREEZE ? 'What-If Flat · เวลาหยุด' : 'What-If Flat · ลายเส้นละเอียด', (W - 4 * 226 - 3 * 24) / 2, 64);
}

window.DUR = 3; window.EV = []; window.render = render;
window.TEXTS = t => { render(t); return texts().slice(); };
loadFonts().then(() => { render(0); window.READY = true; });
