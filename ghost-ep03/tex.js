// Procedural textures (Canvas2D), all deterministic. Thai dormitory corridor, 1998.
// ceiling() and troffer() are adapted from the Lemo-Opuscar Liminal Found Footage demo (MIT); the rest is new for this film.
import * as THREE from 'three';
import { mulberry } from '/core/lib.js';

const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function tex(c, { srgb = true, repeat = true, aniso = 8 } = {}) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = aniso; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
}
function grain(x, w, h, n, a, R, cols) {
  for (let i = 0; i < n; i++) {
    x.fillStyle = cols[Math.floor(R() * cols.length)]; x.globalAlpha = a * (0.3 + R() * 0.7);
    const s = 1 + R() * 2; x.fillRect(R() * w, R() * h, s, s);
  }
  x.globalAlpha = 1;
}

// Painted plaster: a tile of brush texture / roller stipple (greyscale, multiplied in the shader by the paint colour)
export function plaster() {
  const S = 512, c = cv(S, S), x = c.getContext('2d'), R = mulberry(12);
  x.fillStyle = '#d8d8d8'; x.fillRect(0, 0, S, S);
  grain(x, S, S, 60000, 0.07, R, ['#9a9a9a', '#ffffff', '#b8b8b8']);
  for (let i = 0; i < 140; i++) {           // roller laps: faint vertical streaks
    x.fillStyle = `rgba(${R() < .5 ? '255,255,255' : '120,120,120'},${0.02 + R() * 0.03})`;
    x.fillRect(R() * S, 0, 6 + R() * 30, S);
  }
  return tex(c);
}

// Terrazzo (หินขัด): cement ground with chips of marble, black and rust; 0.8 m tile, faint divider strips
export function terrazzo() {
  const S = 1024, c = cv(S, S), x = c.getContext('2d'), R = mulberry(23);
  x.fillStyle = '#a89a7d'; x.fillRect(0, 0, S, S);
  grain(x, S, S, 120000, 0.18, R, ['#8f8266', '#bcae91', '#9d8f72']);
  const chips = ['#e8e1d0', '#f1ece0', '#2b2724', '#4a423a', '#8a5b3c', '#c7b9a0', '#6d6a63', '#d9cdb4'];
  for (let i = 0; i < 9000; i++) {
    const r = 1.5 + R() ** 2.5 * 9, cx = R() * S, cy = R() * S;
    x.fillStyle = chips[Math.floor(R() * chips.length)]; x.globalAlpha = .75 + R() * .25;
    x.beginPath();
    const n = 5 + Math.floor(R() * 3);
    for (let k = 0; k < n; k++) { const a = k / n * 6.283 + R() * .6, rr = r * (.6 + R() * .6); k ? x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr) : x.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
    x.closePath(); x.fill();
  }
  x.globalAlpha = 1;
  // brass divider strip along the tile edge
  x.fillStyle = 'rgba(120,98,60,.75)'; x.fillRect(0, 0, S, 3); x.fillRect(0, 0, 3, S);
  return tex(c);
}

// Mineral-fibre ceiling tiles with T-bar grid (from the demo)
export function ceiling() {
  const S = 512, c = cv(S, S), x = c.getContext('2d'), R = mulberry(31);
  x.fillStyle = '#d9d6c4'; x.fillRect(0, 0, S, S);
  for (let i = 0; i < 5200; i++) { x.fillStyle = `rgba(110,100,70,${0.18 + R() * 0.3})`; x.fillRect(R() * S, R() * S, 1 + R() * 2.5, 1 + R() * 1.2); }
  grain(x, S, S, 20000, 0.1, R, ['#a79f82', '#eee8d0']);
  x.fillStyle = '#e6e3d3';
  x.fillRect(0, 0, S, 5); x.fillRect(0, S - 5, S, 5); x.fillRect(0, 0, 5, S); x.fillRect(S - 5, 0, 5, S); x.fillRect(S / 2 - 5, 0, 10, S);
  x.fillStyle = 'rgba(70,60,40,.6)';
  x.fillRect(0, 5, S, 1); x.fillRect(0, S - 6, S, 1); x.fillRect(5, 0, 1, S); x.fillRect(S - 6, 0, 1, S); x.fillRect(S / 2 - 6, 0, 1, S); x.fillRect(S / 2 + 5, 0, 1, S);
  return tex(c);
}

// Fluorescent fitting: opal diffuser 0.3 × 1.2 m (two tubes)
export function troffer() {
  const W = 64, H = 256, c = cv(W, H), x = c.getContext('2d'), R = mulberry(41);
  x.fillStyle = '#8f8c7c'; x.fillRect(0, 0, W, H);
  x.fillStyle = '#fbfaf0'; x.fillRect(5, 6, W - 10, H - 12);
  const g1 = x.createLinearGradient(5, 0, W - 5, 0);
  g1.addColorStop(0, 'rgba(255,255,255,0)'); g1.addColorStop(.3, 'rgba(255,255,255,.6)'); g1.addColorStop(.4, 'rgba(255,255,255,0)');
  g1.addColorStop(.6, 'rgba(255,255,255,0)'); g1.addColorStop(.7, 'rgba(255,255,255,.6)'); g1.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g1; x.fillRect(5, 6, W - 10, H - 12);
  for (let i = 0; i < 4; i++) { x.fillStyle = 'rgba(60,55,40,.4)'; x.beginPath(); x.ellipse(10 + R() * (W - 20), 20 + R() * (H - 40), 1.5 + R() * 2.5, 1 + R() * 1.5, R() * 3, 0, 7); x.fill(); }
  // ends of the diffuser yellowed
  const g2 = x.createLinearGradient(0, 0, 0, H); g2.addColorStop(0, 'rgba(160,130,60,.35)'); g2.addColorStop(.12, 'rgba(0,0,0,0)'); g2.addColorStop(.88, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(160,130,60,.35)');
  x.fillStyle = g2; x.fillRect(5, 6, W - 10, H - 12);
  return tex(c, { repeat: false });
}

// Door: varnished plywood (teak-look), slight shade per door; vertical grain
export function doorWood(seed = 1) {
  const W = 256, H = 600, c = cv(W, H), x = c.getContext('2d'), R = mulberry(100 + seed);
  const base = [[107, 72, 42], [96, 64, 38], [118, 80, 48], [102, 70, 44]][seed % 4];
  x.fillStyle = `rgb(${base})`; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) {
    const x0 = R() * W, w = 1 + R() * 3, dk = R() < .6;
    x.strokeStyle = dk ? `rgba(40,24,12,${.12 + R() * .2})` : `rgba(190,140,90,${.06 + R() * .1})`; x.lineWidth = w;
    x.beginPath(); x.moveTo(x0, 0);
    for (let y = 0; y <= H; y += 20) x.lineTo(x0 + Math.sin(y * .01 + i) * (2 + R() * 4), y);
    x.stroke();
  }
  grain(x, W, H, 8000, .08, R, ['#2a1a0e', '#c49a6a']);
  // scuffs near the bottom and around the handle side, a lighter worn patch at hand height
  for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(30,20,12,${R() * .18})`; x.fillRect(R() * W, H - 60 + R() * 50, 4 + R() * 30, 1 + R() * 2); }
  const g = x.createRadialGradient(W * .85, H * .5, 4, W * .85, H * .5, 60); g.addColorStop(0, 'rgba(200,160,110,.18)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  return tex(c, { repeat: false });
}

// Room number plate: engraved plastic, cream on brown, 0.16 × 0.08 m
export function numberPlate(n) {
  const W = 320, H = 160, c = cv(W, H), x = c.getContext('2d');
  x.fillStyle = '#3b2c1e'; x.fillRect(0, 0, W, H);
  x.fillStyle = '#e9e0c6'; x.fillRect(10, 10, W - 20, H - 20);
  x.fillStyle = '#2a2018'; x.font = "700 104px 'Sarabun'"; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(String(n), W / 2, H / 2 + 6);
  x.strokeStyle = 'rgba(0,0,0,.25)'; x.lineWidth = 2; x.strokeRect(10, 10, W - 20, H - 20);
  return tex(c, { repeat: false, aniso: 16 });
}

// The notice: A4 portrait 0.21 × 0.297 m, photocopied, Sarabun (the Thai office-document face)
export const RULES = [
  'ประตูหอพักปิดเวลา 24.00 น.',
  'หลังตีสาม ได้ยินเสียงเคาะ ห้ามเปิดประตู',
  'ห้ามส่งเสียงตอบ',
  'ผู้พักทุกคนอยู่ในห้องแล้ว',
];
export const PEN = '#b3201a';
export const RULE5 = '5. ห้ามมองเข้าไปในห้องตัวเอง';
export const RULE6 = '6. ห้ามขานรับเสียงตัวเอง';
export const RULE7 = '7. อย่าหันหลัง';
export const NOTICE_TEXT = RULES.map((r, i) => `${i + 1}. ${r}`).join(' ');
export function notice({ age = 0.8, seed = 5, v8 = true, stage = 0 } = {}) {
  const W = 1050, H = 1485, c = cv(W, H), x = c.getContext('2d'), R = mulberry(seed);
  x.fillStyle = '#ede5c8'; x.fillRect(0, 0, W, H);
  const eg = x.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.75);
  eg.addColorStop(0, 'rgba(0,0,0,0)'); eg.addColorStop(1, `rgba(150,120,50,${0.2 + age * 0.2})`);
  x.fillStyle = eg; x.fillRect(0, 0, W, H);
  grain(x, W, H, 30000, 0.06, R, ['#8c7c55', '#fff9e6']);
  const ink = '#1d1b17', M = 90;
  x.fillStyle = ink; x.textBaseline = 'alphabetic';
  x.font = "600 34px 'Sarabun'"; x.fillText('ประกาศหอพัก', M, 120);
  const rv = 'ฉบับที่ 7 (แก้ไข)', rvw = x.measureText(rv).width; x.fillText(rv, W - M - rvw, 120);
  if (v8) {   // overnight someone struck out the issue number in red ballpoint and wrote 8 above it
    x.save(); x.strokeStyle = PEN; x.lineWidth = 5; x.lineCap = 'round';
    x.beginPath(); x.moveTo(W - M - rvw - 8, 110); x.lineTo(W - M + 6, 104); x.moveTo(W - M - rvw - 4, 100); x.lineTo(W - M + 4, 96); x.stroke();
    x.fillStyle = PEN; x.font = "700 66px 'Sarabun'"; const h8 = 'ฉบับที่ 8', w8 = x.measureText(h8).width;
    x.translate(W - M - w8 + 10, 230); x.rotate(-.05); x.fillText(h8, 0, 0);
    x.lineWidth = 4; x.beginPath(); x.moveTo(w8 * .55, -70); x.quadraticCurveTo(w8 * .7, -110, w8 * .62, -150); x.stroke();   // an arrow up to the struck-out number
    x.beginPath(); x.moveTo(w8 * .62 - 14, -132); x.lineTo(w8 * .62, -152); x.lineTo(w8 * .62 + 16, -136); x.stroke(); x.restore();
  }
  x.fillRect(M, 142, W - 2 * M, 5);
  x.font = "700 92px 'Sarabun'"; x.fillText('ระเบียบ', M, 270); x.fillText('หลังเวลาปิดหอ', M, 380);
  x.fillRect(M, 420, W - 2 * M, 2);
  let y = 540;
  RULES.forEach((r, i) => {
    x.font = "700 60px 'Sarabun'"; x.fillText(`${i + 1}.`, M, y);
    x.font = "600 60px 'Sarabun'";
    // break the long rule at its space so it never runs past the margin
    const parts = x.measureText(r).width > W - 2 * M - 80 ? r.split(' ') : [r];
    let ln = '';
    const lines = [];
    for (const p of parts) { const t = ln ? ln + ' ' + p : p; if (x.measureText(t).width > W - 2 * M - 80 && ln) { lines.push(ln); ln = p; } else ln = t; }
    lines.push(ln);
    for (const l of lines) { x.fillText(l, M + 80, y); y += 80; }
    y += 34;
  });
  if (v8) {   // rule 5, added by hand in the same red pen, slightly crooked
    x.save(); x.fillStyle = PEN; x.translate(M - 6, y + 40); x.rotate(-.018);
    x.font = "700 58px 'Sarabun'"; x.fillText(RULE5, 0, 0); x.restore();
  }
  x.fillStyle = ink; x.fillRect(M, H - 180, W - 2 * M, 2);
  x.font = "400 36px 'Sarabun'"; x.fillStyle = '#3a362d';
  x.fillText('ขอบคุณที่ให้ความร่วมมือ', M, H - 124);
  x.fillText('ฝ่ายจัดการหอพัก', M, H - 80);
  // EP.3: rules that appear while the lights blink, in the same pen, lower and lower, over the printed footer
  const extra = [RULE6, RULE7].slice(0, stage);
  extra.forEach((r, i) => {
    x.save(); x.fillStyle = PEN; x.translate(M - 6 + i * 8, y + 135 + i * 100); x.rotate(-.02 - i * .012);
    x.font = "700 58px 'Sarabun'"; x.fillText(r, 0, 0); x.restore();
  });
  for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(30,30,30,${R() * 0.25})`; x.fillRect(R() * W, R() * H, 1 + R() * 3, 1 + R() * 2); }
  x.fillStyle = 'rgba(0,0,0,.05)'; x.fillRect(0, H * 0.5, W, 3); x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(0, H * 0.5 + 3, W, 2);
  return tex(c, { repeat: false, aniso: 16 });
}

// Glow that leaks under a door onto the floor. Canvas x = across the corridor (right edge = the gap under the door),
// canvas y = along the door. shadow = position 0..1 along the door of two feet standing behind it (−1 = none)
export function underDoorGlow() {
  const W = 128, H = 256, c = cv(W, H);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.draw = (shadow = -1, k = 1) => {
    const x = c.getContext('2d'); x.clearRect(0, 0, W, H);
    const g = x.createLinearGradient(W, 0, 0, 0);
    // right 20 % = the recess under the door leaf; the spill reaches ~35 cm into the corridor
    g.addColorStop(0, `rgba(255,244,220,${.8 * k})`); g.addColorStop(.18, `rgba(255,240,212,${.45 * k})`);
    g.addColorStop(.38, `rgba(255,236,205,${.12 * k})`); g.addColorStop(.62, 'rgba(255,236,205,0)'); g.addColorStop(1, 'rgba(255,236,205,0)');
    x.fillStyle = g; x.fillRect(0, 10, W, H - 20);
    x.globalCompositeOperation = 'destination-out';
    const e1 = x.createLinearGradient(0, 0, 0, H);
    e1.addColorStop(0, 'rgba(0,0,0,1)'); e1.addColorStop(.12, 'rgba(0,0,0,0)'); e1.addColorStop(.88, 'rgba(0,0,0,0)'); e1.addColorStop(1, 'rgba(0,0,0,1)');
    x.fillStyle = e1; x.fillRect(0, 0, W, H);
    if (shadow >= 0) for (const o of [-.1, .1]) {
      const sy = (shadow + o) * H, gs = x.createRadialGradient(W, sy, 2, W, sy, 30);
      gs.addColorStop(0, 'rgba(0,0,0,.97)'); gs.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = gs; x.fillRect(0, sy - 40, W, 80);
    }
    x.globalCompositeOperation = 'source-over';
    t.needsUpdate = true;
  };
  t.draw(-1, 0);
  return t;
}
