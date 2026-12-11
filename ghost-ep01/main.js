// EP.1 เสียงเคาะตอนตี 3 — Liminal Found Footage, vertical 1080×1920
// three.js scene (720×540, 4:3) → GTAO + physical depth of field (autofocus hunting) + bloom → VHS camcorder shader into a 4:3 box
// The render/post/handheld structure follows the Lemo-Opuscar Liminal Found Footage demo (MIT); story, space and timing are this film's.
import * as THREE from 'three';
import { makePost } from '/core/three/post.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { clamp, seg, ss, lerp, hash, vnoise, env } from '/core/lib.js';
import { W as TW, DUR, T, KNOCKS, RAPS, POS, YAW, PITCH, CAMH, FOV, FOCUS, APER, FEAR, clock, DATE, battery, CREEP_Z } from './story.js';
import { buildWorld, buildProps, updateLights, U, door, CW } from './world.js';
import { makeLegs, makeThing } from './figures.js';
import { VHS } from './vhs.js';
import { drawOSD } from './osd.js';
import { buildCaps, drawCaps, drawHead, headBoxes, BOX } from './subs.js';
import { NOTICE_TEXT } from './tex.js';

const Q = new URLSearchParams(location.search);
const NOSUB = Q.has('nosub');
for (const f of ["400 30px 'Plex Thai'", "600 30px 'Plex Thai'", "700 30px 'Plex Thai'", "400 30px 'Sarabun'", "600 30px 'Sarabun'", "700 30px 'Sarabun'"]) await document.fonts.load(f, 'กขค0');

const W = 1080, H = 1920, SW = 720, SH = 540;
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 0.85;
document.getElementById('stage').appendChild(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color(0, 0, 0);
const camera = new THREE.PerspectiveCamera(40, 4 / 3, .03, 120); camera.rotation.order = 'YXZ';
const post = makePost(renderer, scene, camera, SW, SH, { ssaa: 1, ao: true, aoRadius: .5, aoThickness: 1.2, aoScale: 1.6, aoAmt: .75 });
post.bloom.strength = .5; post.bloom.radius = .55; post.bloom.threshold = 1.1;
post.vig.uniforms.amt.value = 0; post.vig.uniforms.contrast.value = 0; post.vig.uniforms.sat.value = 1;
post.dof.maxCoc = 14;
const osdCv = document.createElement('canvas'); osdCv.width = SW; osdCv.height = SH;
const osdTex = new THREE.CanvasTexture(osdCv); osdTex.minFilter = osdTex.magFilter = THREE.LinearFilter; osdTex.generateMipmaps = false;
const vhs = new ShaderPass(VHS);
vhs.uniforms.tOSD.value = osdTex; vhs.uniforms.res.value = [W, H]; vhs.uniforms.src.value = [SW, SH];
vhs.uniforms.box.value = [BOX.x, H - BOX.y - BOX.h, BOX.w, BOX.h];
post.composer.addPass(vhs);

buildWorld(scene);
const props = buildProps(scene);
const legs = makeLegs(scene);
const thing = makeThing(scene); thing.position.set(0.05, 0, -30.5); thing.visible = false;
const ov = document.getElementById('ov'), ox = ov.getContext('2d');
const CAPS = buildCaps();

// —— gait: one step per 0.55 m of movement (short shuffling steps) ——
const DT = 1 / 240, NS = Math.ceil(DUR / DT) + 2, DIST = new Float32Array(NS);
for (let k = 1; k < NS; k++) { const a = POS((k - 1) * DT), b = POS(k * DT); DIST[k] = DIST[k - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]); }
const distAt = t => { const f = clamp(t / DT, 0, NS - 1.001), i = Math.floor(f); return lerp(DIST[i], DIST[i + 1], f - i); };
const speedAt = t => (distAt(t + .15) - distAt(t - .15)) / .3;
const STRIDE = .55;

// —— lights ——
function gLight(t) {
  let g = 1;
  T.flick.forEach((f, i) => {
    if (t > f - .03 && t < f + .1) g = .025;
    else if (t >= f + .1 && t < f + .25) g = Math.min(g, .5 + .5 * seg(t, f + .1, f + .25));
  });
  return g;
}
function lightExtra(L, t) {
  let k = 1;
  CREEP_Z.forEach((z, i) => { if (Math.abs(L.z - z) < .3 && t > T.creep[i]) k = t < T.creep[i] + .12 ? .5 : 0; });
  if (t > T.tear[0] + .3 && Math.abs(L.z - 0.4) < .3) k = 0;          // after the jump the light above him is dead
  return k;
}
function darkMem(t) { let s = 0, w = 0; for (let k = 0; k < 40; k++) { const d = k * .03, e = Math.exp(-d / .45); s += (1 - gLight(t - d)) * e; w += e; } return s / w; }

// —— a door leaf shudders while something knocks from inside ——
function shudder(room, t) {
  let a = 0;
  for (const k of KNOCKS) if (k.room === room) for (const r of RAPS(k)) { const d = t - (k.t + r); if (d > 0 && d < .25) a += Math.sin(d * 95) * Math.exp(-d / .05) * (k.close ? .006 : .012); }
  return a;
}

// —— handheld camera ——
const nz = (t, f, s) => vnoise(t * f + s * 17.3) - .5;
function camPose(t) {
  const [x, z] = POS(t); let yaw = YAW(t), pitch = PITCH(t), roll = 0;
  const sp = speedAt(t), amp = clamp(sp / 1.0), ph = distAt(t) / STRIDE * Math.PI, fear = FEAR(t);
  const hold = 1 - env(t, T.hush[0] - .12, T.hush[1] + .3, .1, .35);
  let y = 1.56 + CAMH(t);
  y += .025 * amp * (Math.abs(Math.sin(ph)) - .6);
  const sway = .015 * amp * Math.sin(ph);
  const br = Math.sin(t * Math.PI * 2 * (.27 + .2 * fear));
  pitch += (nz(t, 1.1, 1) * .014 + nz(t, 3.7, 2) * .004 * (1 + 2 * fear) + nz(t, 9.5, 3) * .002 * fear + br * .005) * hold;
  yaw += (nz(t, .9, 4) * .016 + nz(t, 3.3, 5) * .004 * (1 + 2 * fear) + .009 * amp * Math.sin(ph)) * hold;
  roll = (nz(t, .6, 6) * .03 + .012 * amp * Math.sin(ph) + nz(t, 7, 7) * .003 * fear) * hold + .01;
  y += br * .005 * hold;
  const down = clamp(-pitch - .4, 0, 1);
  const rx = Math.cos(yaw), rz = -Math.sin(yaw), fx = -Math.sin(yaw), fz = -Math.cos(yaw), reach = down * .2;
  return { x: x + rx * sway * hold + fx * reach, y: y - down * .16, z: z + rz * sway * hold + fz * reach, yaw, pitch, roll, amp, ph, bx: x, bz: z };
}

const TITLE = [{ text: 'EP.1', y: .33, px: 16, scale: 3 }, { text: 'เสียงเคาะตอนตี 3', y: .47, px: 19, scale: 3 }];

function render(t) {
  const tv = Math.min(t, T.recOff);
  const cp = camPose(tv);
  camera.position.set(cp.x, cp.y, cp.z); camera.rotation.set(cp.pitch, cp.yaw, cp.roll);
  const hf = FOV(tv) * Math.PI / 180; camera.fov = 2 * Math.atan(Math.tan(hf / 2) / (4 / 3)) * 180 / Math.PI; camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  legs.pose({ x: cp.bx, z: cp.bz, yaw: YAW(tv), phase: cp.ph, amp: cp.amp, stance: .02 });
  // the figure
  thing.visible = tv >= T.figOn[0] && tv < T.figOn[1];
  if (thing.visible) { thing.pose(Math.sin(tv * 2 * Math.PI / 5.5), .3); thing.rotation.y = Math.atan2(cp.x - thing.position.x, cp.z - thing.position.z); }
  // doors that shudder
  for (const n of [314, 310, 308]) { const d = props.doors[n]; d.rotation.y = shudder(n, tv) * (door(n).side); }
  // lights
  const g = gLight(tv);
  updateLights(tv, g, lightExtra);
  U.uRedI.value = .3 * (g > .5 ? 1 : .7);
  U.uFogG.value = .35 + .65 * g;
  scene.background.copy(U.uFogCol.value).multiplyScalar(U.uFogG.value * .15);
  // glow under 308 after the tape jump; a shadow of two feet crosses it, then stands right behind the door
  const on = tv > T.tear[0] + .3 ? 1 : 0;
  let sh = -1;
  if (tv > T.downHold[0] && tv < T.turn[0] + .3) sh = lerp(.15, .62, ss(seg(tv, T.downHold[0] + .2, T.turn[0])));
  else if (tv >= T.turn[0] + .3) sh = .5;
  U.uDoorI.value = on * 3.2;
  U.uShadowZ.value = sh < 0 ? -99 : door(308).z - .43 + sh * .86;
  // focus / depth of field
  post.dof.focus = FOCUS(tv); post.dof.aper = APER(tv);
  // VHS
  const u = vhs.uniforms, dm = darkMem(tv);
  const f = Math.floor(t * 30);
  u.frame.value = f;
  const awb = ss(seg(t, T.rollIn, T.rollIn + 1.8));
  const late = ss(seg(tv, T.tear[0], T.tear[1] + .6));
  u.tint.value = [lerp(.78, 1.0, awb) * (1 - .03 * late), lerp(.92, 1.0, awb), lerp(1.45, .97, awb) * (1 + .04 * Math.sin(t * .31)) * (1 + .06 * late)];
  u.expo.value = (1 + .45 * dm) * (0.97 + .03 * Math.sin(t * .47));
  const zoomed = seg(FOV(tv), 52, 20);
  u.gain.value = .034 + .08 * dm + .02 * zoomed + .012 * FEAR(tv) + .015 * late;
  let track = 0, roll = 0;
  if (t < T.rollIn + .5) { const k = 1 - seg(t, T.rollIn, T.rollIn + .5); track = k; roll = k * k * .4; }
  track = Math.max(track, env(t, T.tear[0], T.tear[1], .08, .2));
  if (t > T.tear[0] && t < T.tear[1]) roll = (hash(Math.floor(t * 30) * .7) - .5) * .12 * (1 - seg(t, T.tear[1] - .15, T.tear[1]));
  if (t > T.recOff) track = Math.max(track, seg(t, T.recOff, T.recOff + .15));
  u.track.value = track; u.roll.value = roll;
  u.off.value = t < T.rollIn ? 1 : t > T.recOff + .25 ? 1 : 0;
  const rec = t >= T.rollIn && t < T.recOff;
  drawOSD(osdCv, {
    hide: t < T.rollIn || t > T.recOff + .25, t, rec,
    clock: clock(tv), date: DATE, bat: battery(tv), batBlink: tv >= T.batBlink,
    thai: t >= T.title[0] && t < T.title[1] ? TITLE : null, titleN: Math.floor((t - T.title[0]) * 9),
  });
  osdTex.needsUpdate = true;
  U.uTime.value = t;
  post.composer.render();
  // overlay: header band, captions, end card
  ox.clearRect(0, 0, W, H);
  drawHead(ox, ss(seg(t, 0, .4)));
  if (!NOSUB) drawCaps(ox, CAPS, t);
  if (t >= T.endCard[0]) endCard(t);
}
const END = [
  { id: 'e1', text: 'EP.2', font: "600 44px 'Plex Thai'", col: '#9d9a90', y: BOX.y + 290 },
  { id: 'e2', text: 'ใครอยู่ในห้อง 308?', font: "700 80px 'Plex Thai'", col: '#f2f2ec', y: BOX.y + 390 },
  { id: 'e3', text: 'ติดตามตอนต่อไป', font: "400 40px 'Plex Thai'", col: '#8f8c82', y: BOX.y + 500 },
];
function endCard(t) {
  const a = ss(seg(t, T.endCard[0], T.endCard[0] + .5));
  ox.save(); ox.globalAlpha = a; ox.fillStyle = '#000'; ox.fillRect(BOX.x, BOX.y, BOX.w, BOX.h);
  ox.textAlign = 'center'; ox.textBaseline = 'middle';
  for (const e of END) { ox.font = e.font; ox.fillStyle = e.col; ox.fillText(e.text, 540, e.y); }
  ox.restore();
}

// —— every readable text on screen, for readcheck ——
function TEXTS(t) {
  const out = headBoxes(ox);
  if (t >= T.title[0] && t < T.title[1]) out.push({ id: 'osdtitle', text: 'EP.1 เสียงเคาะตอนตี 3', x0: 200, y0: BOX.y + 200, x1: 880, y1: BOX.y + 440 });
  if (t >= T.notice[0] && t < T.notice[1]) out.push({ id: 'notice', text: NOTICE_TEXT, x0: 120, y0: BOX.y + 20, x1: 960, y1: BOX.y + BOX.h - 20 });
  if (t >= T.endCard[0] + .25) for (const e of END) { ox.font = e.font; const w = ox.measureText(e.text).width; out.push({ id: e.id, text: e.text, x0: 540 - w / 2, y0: e.y - 45, x1: 540 + w / 2, y1: e.y + 45 }); }
  return out;
}

// —— events for the mix ——
const EV = [];
EV.push({ t: T.rollIn - .25, type: 'recOn' }, { t: T.recOff, type: 'recOff' }, { t: T.endCard[0], type: 'end' });
T.flick.forEach(f => EV.push({ t: f - .03, type: 'flick' }));
KNOCKS.forEach(k => RAPS(k).forEach((r, i) => EV.push({ t: k.t + r, type: 'knock', room: k.room, dist: k.dist, inside: k.inside, close: !!k.close, i })));
T.creep.forEach((c, i) => EV.push({ t: c, type: 'lightdie', z: CREEP_Z[i] }));
EV.push({ t: T.tear[0], type: 'tear', d: T.tear[1] - T.tear[0] }, { t: T.hush[0], type: 'hush', d: T.hush[1] - T.hush[0] });
EV.push({ t: T.zoom[0], type: 'zoom', d: T.zoom[1] - T.zoom[0] }, { t: T.unzoom[0], type: 'zoom', d: T.unzoom[1] - T.unzoom[0] });
for (const a of [1.3, 5.8, 6.3, 19.7, 20.1, 20.4, 21.55, 22.3, 22.55, 34.5, 35.0, 37.6, 38.0].map(TW)) EV.push({ t: a, type: 'af' });
{ let last = 0; for (let t = 0; t < T.recOff; t += 1 / 120) { const n = Math.floor(distAt(t) / STRIDE); if (n > last) { last = n; EV.push({ t, type: 'step', v: clamp(speedAt(t) / 1.0, .35, 1) }); } } }
for (const [t, v] of [[T.pan1[0], .7], [T.pan1[1] - .2, .5], [T.pan2[0], .7], [T.back[0], .6], [T.lookDown[0], .8], [T.turn[0], .9], [T.hush[1] + .3, .5]]) EV.push({ t, type: 'rustle', v });
for (const c of CAPS) if (c.it) EV.push({ t: c.t0 + .1, type: 'whisper', d: Math.min(2.0, c.t1 - c.t0 - .4), text: c.text });
CAPS.forEach(c => EV.push({ t: c.t0, type: 'cap', t1: c.t1, text: c.text }));
EV.sort((a, b) => a.t - b.t);

window.DUR = DUR; window.EV = EV; window.render = render; window.TEXTS = TEXTS; window.CAPS = CAPS;
window.dbg = { camera, scene, post, vhs, U, thing, props, camPose };
render(0);
window.READY = true;
