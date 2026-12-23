// "ถ้าซอมบี้บุกโลก" — What-If Flat demo, 20 s, 1080×1920.
import { W, H, C, seg, eo, lerp, mulberry, rr, poly, shade, vgrad, cam, punch, shake, ss, chip, hazard, namePin, pill, sourceTag, card, subtitle, resetTexts, texts, loadFonts } from './engine.js';
import { person } from './rig.js';

const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const off = document.createElement('canvas'); off.width = W; off.height = H; const octx = off.getContext('2d');
const DUR = 20;
import { checkShots } from './shots.js';
const T = { s2: 4.0, s3: 8.2, s4: 12.2, s5: 16.4 };
const shots = [['street', 0, T.s2], ['spread', T.s2, T.s3], ['escape', T.s3, T.s4],
  ['card', T.s4, T.s5], ['mountains', T.s5, DUR]];
window.SHOTLIST = () => shots;
window.SHOTGAPS = () => checkShots(shots, DUR);

// seeded scenery
function skyline(seed, n, x0, x1, hMin, hMax) {
  const r = mulberry(seed), out = []; let x = x0;
  while (x < x1 && out.length < n) { const w = 90 + r() * 120, h = hMin + r() * (hMax - hMin); out.push({ x, w, h, lit: Array.from({ length: 60 }, () => r() < .28) }); x += w + 6 + r() * 20; }
  return out;
}
const FAR = skyline(3, 40, -100, 1300, 260, 560), NEAR = skyline(7, 30, -60, 1250, 160, 380);
const RUN_FAR = skyline(11, 80, 0, 7000, 280, 600), RUN_MID = skyline(13, 80, 0, 9000, 180, 420);

function buildings(c, list, base, col, colD, win, px = 0) {
  for (const b of list) {
    const x = b.x - px; if (x > W + 40 || x + b.w < -40) continue;
    rr(c, x, base - b.h, b.w, b.h + 4, 4); c.fillStyle = col; c.fill();
    shade(c, colD, () => c.rect(x + b.w * .7, base - b.h, b.w * .3, b.h + 4));
    if (!win) continue;
    let k = 0;
    for (let wy = base - b.h + 26; wy < base - 30; wy += 46) for (let wx = x + 16; wx < x + b.w - 26; wx += 34) {
      c.fillStyle = b.lit[k++ % 60] ? win : 'rgba(0,0,0,.18)'; c.fillRect(wx, wy, 16, 24);
    }
  }
}
function street(c, y, side, road, px = 0) {
  c.fillStyle = side; c.fillRect(0, y, W, 60); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0, y + 54, W, 8);
  c.fillStyle = road; c.fillRect(0, y + 62, W, H - y - 62);
  c.fillStyle = 'rgba(255,240,200,.55)'; for (let x = -((px * 1.0) % 240); x < W; x += 240) c.fillRect(x, y + 330, 120, 14);
  // foreground barrier with hazard stripes (parallax 1.4)
  const bx = -((px * 1.4) % 1400), by = H - 300;
  for (const x0 of [bx + 120, bx + 1520]) {
    rr(c, x0, by, 520, 90, 10); c.fillStyle = '#f1ece2'; c.fill();
    c.save(); rr(c, x0, by, 520, 90, 10); c.clip(); c.fillStyle = C.red; for (let s = -90; s < 540; s += 80) poly(c, [[x0 + s, by + 90], [x0 + s + 40, by + 90], [x0 + s + 130, by], [x0 + s + 90, by]]), c.fill();
    shade(c, 'rgba(0,0,0,.18)', () => c.rect(x0, by + 62, 520, 40)); c.restore();
    c.fillStyle = '#3a3646'; c.fillRect(x0 + 60, by + 90, 24, 210); c.fillRect(x0 + 436, by + 90, 24, 210);
  }
}

// ---------- S1: city at dusk, the "ถ้า…" hook ----------
function s1(c, t) {
  const k = lerp(1, 1.05, eo(t / 4)), p = punch(t, 1.7, 3.2), [sx, sy] = shake(t, 1.72, 18);
  c.save(); c.translate(sx, sy); cam(c, 215, 900, 1 + .55 * p, .6 * p); // punch-in on the bystander's shock
  c.translate(540, 1100); c.scale(k, k); c.translate(-540, -1100);
  c.fillStyle = vgrad(c, 0, 1200, [[0, '#5e4f80'], [.55, '#d98f7c'], [1, '#f4c79a']]); c.fillRect(-60, -60, W + 120, 1300);
  c.fillStyle = '#fbe6b8'; c.beginPath(); c.arc(760, 960, 76, 0, 7); c.fill();
  buildings(c, FAR, 1190, '#9b7f98', '#8a6f88', null);
  buildings(c, NEAR, 1190, '#6f5f7e', '#5f506d', '#f6d58e');
  street(c, 1180, '#b5a497', '#57505f');
  const zx = lerp(1180, 720, t / 4);
  person(c, zx + 190, 1215, .85, { kind: 'shamble', ph: t * 7 + 1, dir: -1, zombie: 1, shirt: '#c9b48a', pants: '#5d5145', hair: '#3b3b2e' });
  person(c, zx, 1250, 1.15, { kind: 'shamble', ph: t * 6.5, dir: -1, zombie: 1, shirt: '#e9e4d6', pants: C.navy });
  const scared = t > 1.7;
  person(c, 230 - (scared ? eo(seg(t, 1.7, 2.1)) * 30 : 0), 1240, 1.12, { kind: scared ? 'recoil' : 'idle', ph: t * (scared ? 9 : 1.6), dir: 1, emo: scared ? 'panic' : 'worry', t, seed: 2, shirt: '#e8dcc0', pants: '#6b4f3a', hair: '#3a2a22' });
  c.restore();
}

// ---------- S2: top-down city, the spread ----------
const DOTS = (() => { const r = mulberry(21), d = []; for (let i = 0; i < 700; i++) { const v = r() < .5, line = Math.floor(r() * 9), p = r() * 2300 - 300; d.push({ v, line, p, sp: (r() - .5) * 40, n: r() }); } return d; })();
function s2(c, t) {
  const u = t - T.s2, k = lerp(1.3, 1.0, eo(u / 4.2));
  c.fillStyle = '#6c6876'; c.fillRect(0, 0, W, H);
  c.save(); c.translate(540, 900); c.scale(k, k); c.translate(-540, -900);
  const cell = 260, ox = -170, oy = -190;
  for (let i = 0; i < 6; i++) for (let j = 0; j < 9; j++) {
    const x = ox + i * cell + 30, y = oy + j * cell + 30, s = cell - 60;
    rr(c, x, y, s, s, 16); c.fillStyle = '#d8ccb2'; c.fill();
    shade(c, '#c3b598', () => c.rect(x, y + s * .78, s, s));
    const h = (i * 7 + j * 3) % 5;
    if (h < 3) { rr(c, x + 28, y + 28, s - 56 - h * 10, s - 70, 8); c.fillStyle = h ? '#b8a68a' : '#a99ab0'; c.fill(); shade(c, 'rgba(0,0,0,.12)', () => c.rect(x + s * .62, y, s, s)); }
    else { c.fillStyle = '#8ea877'; for (let q = 0; q < 4; q++) { c.beginPath(); c.arc(x + 50 + (q % 2) * 100, y + 50 + (q >> 1) * 100, 34, 0, 7); c.fill(); } }
  }
  // the spread front
  const R = 40 + 1500 * eo(seg(u, .2, 4.2)) ** 1.2, O = [300, 620];
  const g = c.createRadialGradient(O[0], O[1], 0, O[0], O[1], Math.max(1, R)); g.addColorStop(0, 'rgba(155,176,138,.35)'); g.addColorStop(1, 'rgba(155,176,138,0)');
  c.fillStyle = g; c.fillRect(-400, -400, W + 800, H + 800);
  for (const d of DOTS) {
    const along = d.p + d.sp * u, cross = (d.v ? ox : oy) + d.line * cell + 15 + (d.n - .5) * 16;
    const x = d.v ? cross : along, y = d.v ? along : cross;
    const inf = Math.hypot(x - O[0], y - O[1]) < R + (d.n - .5) * 160;
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.arc(x + 3, y + 4, inf ? 11 : 9, 0, 7); c.fill();
    c.fillStyle = inf ? C.zomb : '#f4f1ea'; c.beginPath(); c.arc(x, y, inf ? 11 : 9, 0, 7); c.fill();
    if (inf) { c.fillStyle = C.zombD; c.beginPath(); c.arc(x - 2, y + 2, 5, 0, 7); c.fill(); }
  }
  c.restore();
}

// ---------- S3/S4: the run ----------
// close-up insert: you glance back, panicking
function closeup(c, t, u) {
  const px = u * 900;
  c.fillStyle = vgrad(c, 0, 1400, [[0, '#463f6a'], [.6, '#b77a78'], [1, '#d99c82']]); c.fillRect(0, 0, W, H);
  c.filter = 'blur(7px)'; buildings(c, RUN_MID, 1500, '#584e6b', '#4b425d', '#f2cf87', px); c.fillStyle = '#a3958c'; c.fillRect(0, 1500, W, H); c.filter = 'none';
  c.fillStyle = 'rgba(255,245,230,.5)'; for (let i = 0; i < 9; i++) { const y = 260 + i * 150, x = W - ((u * 2600 + i * 377) % (W + 500)); c.fillRect(x, y, 260, 5); }
  person(c, 600, 830 + 300 * 3.3, 3.3, { kind: 'run', ph: u * 15.5, dir: 1, look: 1, emo: 'panic', t, seed: 1, shirt: '#f4f1ea', pants: C.navy, hair: '#1f1a1c' });
}
function s3(c, t) {
  const u = t - T.s3, px = u * 520;
  if (c === ctx && u > 1.8 && u < 2.7) { const [sx, sy] = shake(t, 10.0, 22); c.save(); c.translate(sx, sy); closeup(c, t, u); c.restore(); return; }
  const p = c === ctx ? punch(t, 9.15, 9.85, .2, .15) : 0, [sx, sy] = shake(t, 9.17, 10);
  c.save(); c.translate(sx, sy); cam(c, 650, 880, 1 + .4 * p, .5 * p); // push in as you glance back
  c.fillStyle = vgrad(c, 0, 1200, [[0, '#463f6a'], [.6, '#b77a78'], [1, '#d99c82']]); c.fillRect(0, 0, W, 1200);
  buildings(c, RUN_FAR, 1190, '#6e5f80', '#625474', null, px * .15);
  buildings(c, RUN_MID, 1190, '#584e6b', '#4b425d', '#f2cf87', px * .5);
  street(c, 1180, '#a3958c', '#4b4656', px);
  for (let x = -(px % 560) + 80; x < W + 100; x += 560) {
    const gl = c.createRadialGradient(x + 40, 790, 0, x + 40, 790, 220); gl.addColorStop(0, 'rgba(255,214,140,.45)'); gl.addColorStop(1, 'rgba(255,214,140,0)');
    c.fillStyle = gl; c.fillRect(x - 200, 560, 480, 480);
    c.fillStyle = '#34303f'; c.fillRect(x - 7, 770, 14, 420); c.fillRect(x - 7, 770, 60, 12); c.fillStyle = '#ffe2a6'; rr(c, x + 30, 782, 24, 14, 5); c.fill();
  }
  const drift = Math.min(u, 4) * 14;
  person(c, 60 - drift, 1235, 1.0, { kind: 'shamble', ph: u * 6 + 2, dir: 1, zombie: 1, shirt: '#c9b48a', pants: '#5d5145', hair: '#3b3b2e' });
  person(c, 250 - drift, 1255, 1.15, { kind: 'shamble', ph: u * 6.4, dir: 1, zombie: 1, shirt: '#e9e4d6', pants: C.navy });
  const back = u > 1.0 && u < 1.7;
  person(c, 640, 1245, 1.2, { kind: 'run', ph: u * 15.5, dir: 1, look: back, emo: back ? 'panic' : 'fear', t, seed: 1, shirt: '#f4f1ea', pants: C.navy, hair: '#1f1a1c' });
  c.restore();
}

// ---------- S5: the ridge at night ----------
const STARS = (() => { const r = mulberry(5); return Array.from({ length: 120 }, () => [r() * W, r() * 900, r() * 2 + 1, r() * 6]); })();
function s5(c, t) {
  const u = t - T.s5, k = lerp(1, 1.03, u / 3.6), z = ss(seg(u, 1.6, 3.6));
  c.save(); cam(c, 700, 790, 1 + .2 * z, .35 * z); // slow push to the face as relief lands
  c.translate(540, 1000); c.scale(k, k); c.translate(-540, -1000);
  c.fillStyle = vgrad(c, 0, 1100, [[0, '#171c36'], [.7, '#33375f'], [1, '#55517a']]); c.fillRect(-60, -60, W + 120, 1200);
  for (const [x, y, s, p] of STARS) { c.fillStyle = `rgba(255,248,225,${.45 + .4 * Math.sin(t * 2.2 + p)})`; c.fillRect(x, y, s, s); }
  c.beginPath(); c.arc(810, 320, 62, 0, 7); c.fillStyle = '#f2ead2'; c.fill(); shade(c, '#d9cfb2', () => c.arc(832, 306, 58, 0, 7));
  // the lost city on the horizon, sick green glow
  const gl = c.createRadialGradient(250, 1010, 0, 250, 1010, 360); gl.addColorStop(0, `rgba(155,190,120,${.42 + .06 * Math.sin(t * 3)})`); gl.addColorStop(1, 'rgba(155,190,120,0)');
  poly(c, [[-60, 1020], [60, 960], [140, 1000], [430, 990], [600, 860], [860, 960], [1140, 880], [1140, 1300], [-60, 1300]]); c.fillStyle = '#3c4168'; c.fill();
  c.fillStyle = gl; c.fillRect(-150, 650, 800, 520);
  const r = mulberry(9); for (let x = 110; x < 400; x += 22 + r() * 12) { const h = 30 + r() * 80; c.fillStyle = '#2a2d4a'; c.fillRect(x, 1035 - h, 18, h + 10); }
  poly(c, [[-60, 1100], [240, 1040], [520, 1090], [780, 1010], [1140, 1080], [1140, 1400], [-60, 1400]]); c.fillStyle = '#2e3355'; c.fill();
  c.fillStyle = '#262a48'; for (let i = 0; i < 9; i++) { const x = 40 + i * 120 + (i % 3) * 20, y = 1080 + (i % 2) * 20; poly(c, [[x, y - 110], [x + 34, y], [x - 34, y]]); c.fill(); }
  poly(c, [[-60, 1260], [380, 1215], [720, 1195], [1140, 1240], [1140, H + 60], [-60, H + 60]]); c.fillStyle = '#1e2240'; c.fill();
  person(c, 700, 1215, 1.45, { kind: 'idle', ph: t * 1.6, dir: -1, emo: u < 1.8 ? 'worry' : 'calm', t, seed: 3, tilt: u < 1.8 ? .06 : -.04, shirt: '#f4f1ea', pants: C.navy, hair: '#1f1a1c' });
  c.restore();
  const v = c.createRadialGradient(540, 960, 500, 540, 960, 1250); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.45)'); c.fillStyle = v; c.fillRect(0, 0, W, H);
}

// ---------- overlays ----------
function ui(c, t) {
  // S1
  chip(c, t, .5, T.s2 - .05, 'กรุงเทพฯ · 18:40');
  hazard(c, t, 1.0, T.s4 - .05, 'ซอมบี้ระบาด');
  subtitle(c, t, .35, 3.97, [['ถ้า'], ['ซอมบี้', 2, 1.37], ['บุกโลก']], 'What if zombies took over?', 's1');
  // S2
  pill(c, t, 5.4, 8.12, 'ช้าไม่ได้', 470);
  sourceTag(c, t, 4.6, 8.12, 'แบบจำลอง · Munz et al., 2009', 540, 1490);
  subtitle(c, t, 4.2, 8.12, [['เชื้อ'], ['ลามเร็ว', 2, .6], ['ทั้งเมือง']], 'It spreads through the city fast.', 's2');
  // S3
  if (t >= T.s3 && t < 10.0) namePin(c, t, 8.3, 10.0, 'คุณ', 650, 1245 - 1.2 * 330);
  pill(c, t, 10.0, 12.15, 'มันตามมา!', 430);
  subtitle(c, t, 8.4, 12.12, [['คุณต้องหนี'], ['ออกจากเมือง', 1]], 'You have to get out of the city.', 's3');
  // S4 card
  card(c, t, 12.3, 16.3, {
    title: 'ที่หลบภัยที่ดีที่สุด', en: 'SAFEST PLACE TO HIDE', icon: 'mount',
    items: [{ text: 'อยู่ห่างจากเมืองใหญ่', t: 12.7 }, { text: 'ไปที่ที่คนอยู่น้อย', t: 13.0 }, { text: 'ภูเขา · พื้นที่ห่างไกล', t: 13.3 }],
    source: 'Alemi et al., 2015 · Cornell University',
  });
  // S5
  chip(c, t, 16.6, DUR, 'ภูเขาห่างไกล · 02:10');
  subtitle(c, t, 16.7, DUR, [['ยิ่งไกลเมือง '], ['ยิ่งรอด', 1]], 'Farther from cities, safer.', 's5');
}

function render(t) {
  resetTexts();
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = 'none'; ctx.globalAlpha = 1;
  if (t < T.s2) s1(ctx, t);
  else if (t < T.s3) s2(ctx, t);
  else if (t < T.s4) s3(ctx, t);
  else if (t < T.s5) {
    octx.setTransform(1, 0, 0, 1, 0, 0); s3(octx, t);
    const a = eo(seg(t, T.s4, T.s4 + .35));
    ctx.drawImage(off, 0, 0); ctx.save(); ctx.globalAlpha = a; ctx.filter = 'blur(14px)'; ctx.drawImage(off, 0, 0); ctx.restore();
    ctx.fillStyle = `rgba(15,15,25,${.28 * a})`; ctx.fillRect(0, 0, W, H);
  } else s5(ctx, t);
  ui(ctx, t);
}

const EV = [
  { t: .5, type: 'pop' }, { t: 1.0, type: 'thump' }, { t: 1.3, type: 'growl' },
  { t: 3.95, type: 'whoosh' }, { t: 4.6, type: 'pop' }, { t: 5.4, type: 'thump' }, { t: 6.4, type: 'growl' },
  { t: 8.15, type: 'whoosh' }, { t: 8.3, type: 'pop' }, { t: 9.6, type: 'growl' }, { t: 10.0, type: 'whoosh' }, { t: 10.9, type: 'whoosh' },
  { t: 1.72, type: 'stinger' }, { t: 4.8, type: 'stinger', v: .6 }, { t: 9.17, type: 'stinger', v: .7 }, { t: 10.0, type: 'stinger' },
  ...Array.from({ length: 8 }, (_, i) => ({ t: 8.3 + i * .48, type: 'heart' })),
  { t: 11.6, type: 'riser', d: .7 }, { t: 12.3, type: 'pop' }, { t: 12.82, type: 'tick' }, { t: 13.12, type: 'tick' }, { t: 13.42, type: 'tick' },
  { t: 16.15, type: 'silence', d: .45 }, { t: 16.6, type: 'pop' }, { t: 16.6, type: 'wind' },
];

window.DUR = DUR; window.EV = EV; window.render = render;
window.TEXTS = t => { render(t); return texts().slice(); };
loadFonts().then(() => { render(0); window.READY = true; });
