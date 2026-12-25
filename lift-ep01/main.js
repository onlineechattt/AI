// ลิฟต์ชั้น 13 · EP.1 — the guard room's CCTV monitor: four cameras rendered to their own targets, composited
// by one shader (grey, soft, noisy, per-quadrant signal loss) into a square monitor on the vertical frame.
// Header, camera labels, clock, captions and cards are drawn on the 2D overlay.
import * as THREE from 'three';
import { clamp, seg, ss, lerp, hash, vnoise } from '/core/lib.js';
import { DUR, T, floorAt, dir, clock, LINES } from './story.js';
import { buildBuilding } from './scene.js';

const Q = new URLSearchParams(location.search), NOSUB = Q.has('nosub');
for (const f of ["400 30px 'Plex Thai'", "600 30px 'Plex Thai'", "700 30px 'Plex Thai'"]) await document.fonts.load(f, 'กขค0');

const W = 1080, H = 1920, MON = { x: 0, y: 470, s: 1080 }, RS = 720;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
document.getElementById('stage').appendChild(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color(0, 0, 0);
const B = buildBuilding(scene);

const cams = [B.cam1, B.cam2, B.cam3, B.cam4].map(c => {
  const cam = new THREE.PerspectiveCamera(c.fov, 1, .02, 60); cam.position.set(...c.pos); cam.lookAt(...c.look);
  cam.userData.base = cam.quaternion.clone();
  const rt = new THREE.WebGLRenderTarget(RS, RS, { type: THREE.HalfFloatType }); rt.texture.colorSpace = THREE.SRGBColorSpace;
  return { cam, rt };
});

// —— the monitor ——
const MONSH = new THREE.ShaderMaterial({
  uniforms: { t0: { value: cams[0].rt.texture }, t1: { value: cams[1].rt.texture }, t2: { value: cams[2].rt.texture }, t3: { value: cams[3].rt.texture },
    res: { value: [W, H] }, mon: { value: [MON.x, H - MON.y - MON.s, MON.s] }, full: { value: 0 }, lost: { value: [0, 0, 0, 0] }, burst: { value: 0 },
    time: { value: 0 }, frame: { value: 0 }, on: { value: 1 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`,
  fragmentShader: `
precision highp float;
uniform sampler2D t0, t1, t2, t3; uniform vec2 res; uniform vec3 mon; uniform float full, burst, time, frame, on; uniform vec4 lost;
varying vec2 vUv;
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec3 samp(int i, vec2 uv){ if (i == 0) return texture2D(t0, uv).rgb; if (i == 1) return texture2D(t1, uv).rgb; if (i == 2) return texture2D(t2, uv).rgb; return texture2D(t3, uv).rgb; }
float lum(vec3 c){ return dot(c, vec3(.299, .587, .114)); }
// one CCTV feed: soft (3-tap blur), grey with a faint green, crushed blacks, noise, a rolling bright band
float feed(int i, vec2 uv, float px){
  float l = 0.;
  for (int k = -1; k <= 1; k++) for (int j = -1; j <= 1; j++) l += lum(samp(i, uv + vec2(float(k), float(j)) * px * 1.2));
  l /= 9.;
  l = pow(clamp(l, 0., 1.), .9) * 1.08 - .02;
  float row = floor(uv.y * 480.);
  l += (h21(vec2(floor(uv.x * 640.), row) + frame * .73) - .5) * .085;
  l += (h21(vec2(row, frame)) - .5) * .02;
  l += .035 * smoothstep(.0, .06, .06 - abs(fract(uv.y * .5 - time * .07) - .5));
  return l;
}
void main(){
  vec2 p = vUv * res;
  vec2 m = (p - mon.xy) / mon.z;
  if (m.x < 0. || m.y < 0. || m.x > 1. || m.y > 1.) { gl_FragColor = vec4(0., 0., 0., 1.); return; }
  m.y = 1. - m.y;                                   // top-left origin
  int i; vec2 uv; float px;
  if (full > .5) { i = 3; uv = m; px = 1. / 900.; }
  else {
    float c = step(.5, m.x), r = step(.5, m.y);
    i = int(c + r * 2.); uv = fract(m * 2.); px = 1. / 720.;
    float edge = min(min(uv.x, 1. - uv.x), min(uv.y, 1. - uv.y));
    if (edge < .004) { gl_FragColor = vec4(vec3(.02), 1.); return; }
  }
  // the tiny line jitter of a cheap DVR
  float row = floor(uv.y * 480.);
  uv.x += (h21(vec2(row, frame * 1.7)) - .5) * .0015 + burst * (h21(vec2(row * .1, frame)) - .5) * .08;
  float l = feed(i, vec2(uv.x, 1. - uv.y), px);
  float lo = i == 0 ? lost.x : i == 1 ? lost.y : i == 2 ? lost.z : lost.w;
  float snow = h21(p * .5 + frame * 3.1);
  l = mix(l, snow * .55 + .05, max(lo, burst * .7));
  if (lo > .99) l = .07 + snow * .05;
  vec2 q = uv - .5; l *= 1. - dot(q, q) * .55;
  vec3 col = vec3(l * .92, l, l * .9);
  gl_FragColor = vec4(col * on, 1.);
}`,
  depthTest: false, depthWrite: false,
});
const quadScene = new THREE.Scene(), quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
quadScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), MONSH));

const ov = document.getElementById('ov'), ox = ov.getContext('2d');

// —— animation ——
const her = B.her;
function lightAt(t) {                     // the car light: dies twice, comes back with a stutter
  for (const [a, b] of [T.flick1, T.flick2]) {
    if (t >= a && t < b) return .0;
    if (t >= b && t < b + .25) return .4 + .6 * hash(Math.floor(t * 40));
  }
  if (t >= T.open[1] && t < T.flick1[0]) return 1 - .12 * (vnoise(t * 9) > .8 ? 1 : 0);
  return 1;
}
function update(t) {
  const f = floorAt(t), d = dir(t);
  B.lobInd.set(f, d); B.f12Ind.set(f, d); B.carInd.set(f, d);
  // doors: only the car's doors open (on 13)
  const op = t < T.open[0] ? 0 : t < T.open[1] ? ss(seg(t, ...T.open)) : t < T.close[0] ? 1 : 1 - ss(seg(t, ...T.close));
  B.carDoors.open(op); B.lobDoors.open(0); B.f12Doors.open(0);
  B.f13.visible = op > 0;
  const L = lightAt(t);
  B.carLight.intensity = 3.2 * L; B.carLightPanel.material.color.setScalar(.15 + .85 * L);
  // the far bulb on 13
  let bl = 1; if (t >= T.bulb[0] && t < T.bulb[1]) bl = hash(Math.floor(t * 14)) > .45 ? 1 : .05;
  B.f13Bulb.intensity = 14 * bl; B.f13BulbMesh.visible = bl > .5;
  // her: outside the doors after the first blackout, inside after the second
  her.visible = false;
  if (t >= T.flick1[1] && t < T.flick2[0] + .02) { her.visible = true; her.position.set(150.05, 0, -2.0); }
  else if (t >= T.flick2[1] && t < T.lost) { her.visible = true; her.position.set(150.02, 0, -.3); }
  if (her.visible) { const c = cams[3].cam.position; her.rotation.set(0, Math.atan2(c.x - her.position.x, c.z - her.position.z), 0); her.pose(Math.sin(t * .7) * .3, .28 + .04 * Math.sin(t * .5)); }
  // the guard: dozing (head down), sits up, leans to the screens, then gets up
  const wake = ss(seg(t, ...T.wake)), up = ss(seg(t, ...T.stand)), breathe = Math.sin(t * 1.6) * .015;
  B.guardHead.rotation.x = lerp(-.55, .08, wake) + breathe;
  B.guardHead.rotation.y = lerp(.15, 0, wake);
  B.guardTorso.rotation.x = lerp(.12, -.16, wake) + breathe * .5;
  B.guardTorso.position.y = .5 + up * .38; B.guardTorso.position.z = up * .12;
  // the car shakes a little while it runs
  const run = d !== 0 ? 1 : 0, c4 = cams[3].cam;
  c4.quaternion.copy(c4.userData.base);
  if (run) c4.rotateZ((vnoise(t * 23) - .5) * .004);
}
// —— 2D overlay: header, labels, clock, title, captions, end card ——
const LABEL = ['CAM1 ล็อบบี้', 'CAM2 ห้องรปภ.', 'CAM3 ชั้น 12', 'CAM4 ลิฟต์'];
const HEAD = [
  { id: 'ep', text: 'EP.1', font: "600 40px 'Plex Thai'", col: '#9d9a90', y: 255 },
  { id: 'series', text: 'ลิฟต์ชั้น 13', font: "700 84px 'Plex Thai'", col: '#f2f2ec', y: 340 },
];
const CAPY = MON.y + MON.s + 120;
function drawText(x, s, X, Y, font, col, align = 'left', shadow = true) {
  x.font = font; x.textAlign = align; x.textBaseline = 'middle';
  if (shadow) { x.fillStyle = 'rgba(0,0,0,.85)'; x.fillText(s, X + 2, Y + 2); }
  x.fillStyle = col; x.fillText(s, X, Y);
}
function overlay(t, full, lost) {
  ox.clearRect(0, 0, W, H);
  for (const h of HEAD) drawText(ox, h.text, 540, h.y, h.font, h.col, 'center', false);
  const osd = "600 26px 'Plex Thai'", col = '#e9ece6';
  if (t < T.lost) {
    if (full) {
      drawText(ox, LABEL[3], MON.x + 30, MON.y + 40, "600 34px 'Plex Thai'", col);
      drawText(ox, clock(t), MON.x + MON.s - 30, MON.y + MON.s - 36, "600 30px 'Plex Thai'", col, 'right');
    } else {
      for (let i = 0; i < 4; i++) {
        const X = MON.x + (i % 2) * MON.s / 2, Y = MON.y + Math.floor(i / 2) * MON.s / 2;
        drawText(ox, LABEL[i], X + 20, Y + 30, osd, col);
        if (lost[i] > .99) drawText(ox, 'NO SIGNAL', X + MON.s / 4, Y + MON.s / 4, "700 40px 'Plex Thai'", col, 'center');
      }
      drawText(ox, clock(t), MON.x + MON.s - 24, MON.y + MON.s - 28, osd, col, 'right');
    }
    if (Math.floor(t * 1.25) % 2 === 0) { ox.fillStyle = '#e23b2e'; ox.beginPath(); ox.arc(MON.x + MON.s - 44, MON.y + 34, 11, 0, 7); ox.fill(); drawText(ox, 'REC', MON.x + MON.s - 64, MON.y + 35, osd, col, 'right'); }
  }
  // title card over the picture
  if (t >= T.title[0] && t < T.title[1]) {
    const a = Math.min(ss(seg(t, T.title[0], T.title[0] + .4)), 1 - ss(seg(t, T.title[1] - .4, T.title[1])));
    ox.save(); ox.globalAlpha = a; ox.fillStyle = 'rgba(0,0,0,.78)'; ox.fillRect(MON.x + 90, MON.y + 380, MON.s - 180, 320);
    drawText(ox, 'EP.1', 540, MON.y + 460, "600 44px 'Plex Thai'", '#b9b6ac', 'center', false);
    drawText(ox, 'ชั้นที่ไม่มีอยู่จริง', 540, MON.y + 570, "700 80px 'Plex Thai'", '#f2f2ec', 'center', false);
    ox.restore();
  }
  // captions
  if (!NOSUB) for (const c of LINES) if (t >= c.t0 && t < c.t1) {
    ox.font = "600 50px 'Plex Thai'"; const w = ox.measureText(c.text).width + 60;
    ox.fillStyle = '#000'; ox.fillRect(540 - w / 2, CAPY - 40, w, 80); drawText(ox, c.text, 540, CAPY + 3, "600 50px 'Plex Thai'", '#f2f2f2', 'center', false);
  }
  if (t >= T.endCard[0]) endCard(t);
}
const END = [
  { id: 'e1', text: 'ตอนต่อไป', font: "600 44px 'Plex Thai'", col: '#9d9a90', y: MON.y + 380 },
  { id: 'e2', text: 'EP.2 คนที่ลงมาจากชั้น 13', font: "700 66px 'Plex Thai'", col: '#f2f2ec', y: MON.y + 500 },
  { id: 'e3', text: 'ติดตามตอนต่อไป', font: "400 42px 'Plex Thai'", col: '#8f8c82', y: MON.y + 620 },
];
function endCard(t) {
  const a = ss(seg(t, T.endCard[0], T.endCard[0] + .5));
  ox.save(); ox.globalAlpha = a; ox.fillStyle = '#000'; ox.fillRect(MON.x, MON.y, MON.s, MON.s);
  for (const e of END) drawText(ox, e.text, 540, e.y, e.font, e.col, 'center', false);
  ox.restore();
}

// —— frame ——
function render(t) {
  update(t);
  const full = t >= T.full && t < T.quad;
  const lost = [0, 0, 0, 0];
  if (t >= T.lost) { const k = seg(t, T.lost, T.lost + .5); for (let i = 0; i < 4; i++) lost[i] = clamp(k * 1.6 - i * .2); }
  let burst = 0;
  for (const b of [T.full, T.quad]) if (t >= b - .05 && t < b + .3) burst = 1 - seg(t, b, b + .3);
  for (const [a, b] of [T.flick1, T.flick2]) if (t >= a && t < a + .12) burst = Math.max(burst, .35);
  const idx = full ? [3] : [0, 1, 2, 3];
  for (const i of idx) { renderer.setRenderTarget(cams[i].rt); renderer.render(scene, cams[i].cam); }
  renderer.setRenderTarget(null);
  const u = MONSH.uniforms;
  u.full.value = full ? 1 : 0; u.lost.value = lost; u.burst.value = burst; u.time.value = t; u.frame.value = Math.floor(t * 30) % 997;
  u.on.value = ss(seg(t, 0, .4));
  renderer.render(quadScene, quadCam);
  overlay(t, full, lost);
}

// —— every readable text on screen, for readcheck ——
function box(id, text, font, y, x = 540) { ox.font = font; const w = ox.measureText(text).width; return { id, text, x0: x - w / 2, y0: y - 48, x1: x + w / 2, y1: y + 48 }; }
function TEXTS(t) {
  const out = HEAD.map(h => box(h.id, h.text, h.font, h.y));
  if (t >= T.title[0] + .4 && t < T.title[1] - .4) out.push(box('title', 'ชั้นที่ไม่มีอยู่จริง', "700 80px 'Plex Thai'", MON.y + 570));
  if (t >= T.endCard[0] + .25) for (const e of END) out.push(box(e.id, e.text, e.font, e.y));
  return out;
}
const CAPS = LINES.map(c => ({ t0: c.t0, t1: c.t1, text: c.text }));

// —— events for the mix ——
const EV = [];
EV.push({ t: T.move[0], type: 'motor', d: T.move[1] - T.move[0] }, { t: T.down, type: 'motor', d: T.lost - T.down });
for (let k = 1; k <= 12; k++) EV.push({ t: T.move[0] + k, type: 'pass' });
for (let k = 1; k <= 7; k++) EV.push({ t: T.down + k, type: 'pass' });
EV.push({ t: T.ding, type: 'ding' }, { t: T.open[0], type: 'doors', d: T.open[1] - T.open[0] }, { t: T.close[0], type: 'doors', d: T.close[1] - T.close[0] });
EV.push({ t: T.wake[0], type: 'chair' }, { t: T.stand[0], type: 'chair', v: 1.4 });
EV.push({ t: T.full, type: 'switch' }, { t: T.quad, type: 'switch' }, { t: T.lost, type: 'lost' }, { t: T.endCard[0], type: 'end' });
EV.push({ t: T.flick1[0], type: 'flick', d: T.flick1[1] - T.flick1[0] }, { t: T.flick2[0], type: 'flick', d: T.flick2[1] - T.flick2[0] });
EV.push({ t: T.flick2[1], type: 'hit' }, { t: T.bulb[0], type: 'buzz', d: T.bulb[1] - T.bulb[0] });
LINES.forEach((c, i) => EV.push({ t: c.t0 + .15, type: 'voice', i, file: c.voice }));
CAPS.forEach(c => EV.push({ t: c.t0, type: 'cap', t1: c.t1, text: c.text }));
EV.sort((a, b) => a.t - b.t);

window.DUR = DUR; window.EV = EV; window.render = render; window.TEXTS = TEXTS; window.CAPS = CAPS;
window.dbg = { scene, cams, B };
render(0);
window.READY = true;
