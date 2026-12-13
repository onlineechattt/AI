// EP.3 ป้ายระเบียบ ฉบับที่ 8 — Liminal Found Footage, vertical 1080×1920
// three.js scene (720×540, 4:3) → GTAO + physical depth of field + bloom → VHS camcorder shader into a 4:3 box
// The render/post/handheld structure follows the Lemo-Opuscar Liminal Found Footage demo (MIT); story, space and timing are this film's.
import * as THREE from 'three';
import { makePost } from '/core/three/post.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { clamp, seg, ss, lerp, hash, vnoise, env } from '/core/lib.js';
import { DUR, T, POS, YAW, PITCH, CAMH, FOV, FOCUS, APER, FEAR, clock, DATE, DIE_Z, LAST_Z, herZ } from './story.js';
import { buildWorld, buildProps, updateLights, U, door, DOORS } from './world.js';
import { makeLegs, makeThing } from './figures.js';
import { VHS } from './vhs.js';
import { drawOSD } from './osd.js';
import { buildCaps, drawCaps, drawHead, headBoxes, BOX } from './subs.js';
import { RULE6, RULE7 } from './tex.js';

const Q = new URLSearchParams(location.search);
const NOSUB = Q.has('nosub');
for (const f of ["400 30px 'Plex Thai'", "600 30px 'Plex Thai'", "700 30px 'Plex Thai'", "400 30px 'Sarabun'", "600 30px 'Sarabun'", "700 30px 'Sarabun'"]) await document.fonts.load(f, 'กขค0');

const W = 1080, H = 1920, SW = 720, SH = 540;
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 0.85;
document.getElementById('stage').appendChild(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color(0, 0, 0);
const camera = new THREE.PerspectiveCamera(40, 4 / 3, .02, 120); camera.rotation.order = 'YXZ';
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
const thing = makeThing(scene); thing.visible = false;
const legs = makeLegs(scene);
const ov = document.getElementById('ov'), ox = ov.getContext('2d');
const CAPS = buildCaps();

// —— gait ——
const DT = 1 / 240, NS = Math.ceil(DUR / DT) + 2, DIST = new Float32Array(NS);
for (let k = 1; k < NS; k++) { const a = POS((k - 1) * DT), b = POS(k * DT); DIST[k] = DIST[k - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]); }
const distAt = t => { const f = clamp(t / DT, 0, NS - 1.001), i = Math.floor(f); return lerp(DIST[i], DIST[i + 1], f - i); };
const speedAt = t => (distAt(t + .15) - distAt(t - .15)) / .3;
const STRIDE = .55;

// —— lights: each blink adds a rule; later the tubes die from the far end toward him ——
function gLight(t) {
  let g = 1;
  T.flick.forEach(f => {
    if (t > f - .03 && t < f + .12) g = .025;
    else if (t >= f + .12 && t < f + .3) g = Math.min(g, .5 + .5 * seg(t, f + .12, f + .3));
  });
  return g;
}
// the last tube in front of him: on, off, stutter, out
function lastTube(t) {
  if (t < T.last[0]) return 1;
  if (t >= T.last[1]) return 0;
  const k = Math.floor(t * 18), h = hash(k * 1.37);
  return h < .45 + .5 * seg(t, T.last[0], T.last[1]) ? 0 : (h > .9 ? .5 : 1);
}
function lightExtra(L, t) {
  if (Math.abs(L.z - 0.4) < .3) return 0;                       // dead since EP.1
  let k = 1;
  T.die.forEach((d, i) => { if (t > d && L.z < DIE_Z[i] + .1) k = t < d + .1 ? .5 : 0; });
  if (Math.abs(L.z - LAST_Z) < .3) k *= lastTube(t);
  return k;
}
function darkMem(t) { let s = 0, w = 0; for (let k = 0; k < 40; k++) { const d = k * .03, e = Math.exp(-d / .45); s += (1 - gLight(t - d)) * e; w += e; } return s / w; }

// —— handheld camera ——
const nz = (t, f, s) => vnoise(t * f + s * 17.3) - .5;
function camPose(t) {
  const [x, z] = POS(t); let yaw = YAW(t), pitch = PITCH(t), roll = 0;
  const sp = speedAt(t), amp = clamp(sp / 1.0), ph = distAt(t) / STRIDE * Math.PI, fear = FEAR(t);
  // pressed against the door the camera barely moves
  const hold = 1;
  let y = 1.56 + CAMH(t);
  y += .025 * amp * (Math.abs(Math.sin(ph)) - .6);
  const sway = .015 * amp * Math.sin(ph);
  const br = Math.sin(t * Math.PI * 2 * (.27 + .2 * fear));
  pitch += (nz(t, 1.1, 1) * .014 + nz(t, 3.7, 2) * .004 * (1 + 2 * fear) + nz(t, 9.5, 3) * .002 * fear + br * .005) * hold;
  yaw += (nz(t, .9, 4) * .016 + nz(t, 3.3, 5) * .004 * (1 + 2 * fear) + .009 * amp * Math.sin(ph)) * hold;
  roll = (nz(t, .6, 6) * .03 + .012 * amp * Math.sin(ph) + nz(t, 7, 7) * .003 * fear) * hold + .01;
  y += br * .005 * hold;
  const rx = Math.cos(yaw), rz = -Math.sin(yaw);
  return { x: x + rx * sway * hold, y, z: z + rz * sway * hold, yaw, pitch, roll, amp, ph, bx: x, bz: z };
}

const TITLE = [{ text: 'EP.3', y: .33, px: 16, scale: 3 }, { text: 'ป้ายระเบียบ ฉบับที่ 8', y: .47, px: 19, scale: 3 }];

function render(t) {
  const tv = Math.min(t, T.recOff);
  const cp = camPose(tv);
  camera.position.set(cp.x, cp.y, cp.z); camera.rotation.set(cp.pitch, cp.yaw, cp.roll);
  const hf = FOV(tv) * Math.PI / 180; camera.fov = 2 * Math.atan(Math.tan(hf / 2) / (4 / 3)) * 180 / Math.PI;
  camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  legs.pose({ x: cp.bx, z: cp.bz, yaw: YAW(tv), phase: cp.ph, amp: cp.amp, stance: .02 });
  // the notice: one more rule after each blink
  const st = T.stage.filter(s => tv >= s).length;
  props.noticeSheet.material.uniforms.map.value = props.noticeMaps[st];
  // she stands under the next live tube; only exists once he has turned round
  thing.visible = tv > T.turn[0] + 1.0 && tv < T.recOff;
  if (thing.visible) {
    thing.position.set(0.05, 0, herZ(tv));
    thing.pose(Math.sin(tv * 2 * Math.PI / 6.5) * .6, .3 + .05 * Math.sin(tv * .7));
    thing.rotation.y = Math.atan2(cp.x - thing.position.x, cp.z - thing.position.z);
  }
  // doors: every other door still stands open (EP.2); 308 is shut, its light on
  for (const d of DOORS) { const pv = props.doors[d.n]; pv.rotation.y = d.n === 308 ? 0 : d.side * 1.0 * (.85 + .3 * hash(d.n)); }
  // corridor lights
  const g = gLight(tv);
  updateLights(tv, g, lightExtra);
  U.uRedI.value = .3 * (g > .5 ? 1 : .7);
  U.uFogG.value = .35 + .65 * g;
  scene.background.copy(U.uFogCol.value).multiplyScalar(U.uFogG.value * .15);
  U.uDoorI.value = 3.2; U.uShadowZ.value = -99;
  // focus / depth of field
  post.dof.focus = FOCUS(tv); post.dof.aper = APER(tv);
  // VHS
  const u = vhs.uniforms, dm = darkMem(tv);
  u.frame.value = Math.floor(t * 30);
  const awb = ss(seg(t, T.rollIn, T.rollIn + 1.4));
  u.tint.value = [lerp(.8, .97, awb), lerp(.93, 1.0, awb), lerp(1.4, 1.03, awb) * (1 + .04 * Math.sin(t * .31))];
  u.expo.value = (1 + .45 * dm) * (0.97 + .03 * Math.sin(t * .47));
  const zoomed = seg(FOV(tv), 52, 20);
  u.gain.value = .045 + .08 * dm + .02 * zoomed + .012 * FEAR(tv);
  let track = 0, roll = 0;
  if (t < T.rollIn + .5) { const k = 1 - seg(t, T.rollIn, T.rollIn + .5); track = k; roll = k * k * .4; }
  if (t > T.recOff) track = Math.max(track, seg(t, T.recOff, T.recOff + .15));
  u.track.value = track; u.roll.value = roll;
  u.off.value = t < T.rollIn ? 1 : t > T.recOff + .25 ? 1 : 0;
  const rec = t >= T.rollIn && t < T.recOff;
  drawOSD(osdCv, {
    hide: t < T.rollIn || t > T.recOff + .25, t, rec,
    clock: clock(tv), date: DATE, bat: 0, batBlink: true,
    thai: t >= T.title[0] && t < T.title[1] ? TITLE : null, titleN: Math.floor((t - T.title[0]) * 9),
  });
  osdTex.needsUpdate = true;
  U.uTime.value = t;
  post.composer.render();
  ox.clearRect(0, 0, W, H);
  drawHead(ox, ss(seg(t, 0, .4)));
  if (!NOSUB) drawCaps(ox, CAPS, t);
  if (t >= T.endCard[0]) endCard(t);
}
const END = [
  { id: 'e1', text: 'EP.4', font: "600 44px 'Plex Thai'", col: '#9d9a90', y: BOX.y + 290 },
  { id: 'e2', text: 'ผู้หญิงปลายทางเดิน', font: "700 80px 'Plex Thai'", col: '#f2f2ec', y: BOX.y + 390 },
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
  if (t >= T.title[0] && t < T.title[1]) out.push({ id: 'osdtitle', text: 'EP.3 ป้ายระเบียบ ฉบับที่ 8', x0: 200, y0: BOX.y + 200, x1: 880, y1: BOX.y + 440 });
  if (t >= T.stage[0] && t < T.turn[0]) out.push({ id: 'rule6', text: RULE6, x0: 60, y0: BOX.y + 250, x1: 1020, y1: BOX.y + 700 });
  if (t >= T.stage[1] && t < T.turn[0]) out.push({ id: 'rule7', text: RULE7, x0: 60, y0: BOX.y + 250, x1: 1020, y1: BOX.y + 760 });
  if (t >= T.endCard[0] + .25) for (const e of END) { ox.font = e.font; const w = ox.measureText(e.text).width; out.push({ id: e.id, text: e.text, x0: 540 - w / 2, y0: e.y - 45, x1: 540 + w / 2, y1: e.y + 45 }); }
  return out;
}

// —— events for the mix ——
const EV = [];
EV.push({ t: T.rollIn - .25, type: 'recOn' }, { t: T.recOff, type: 'recOff' }, { t: T.endCard[0], type: 'end' });
T.flick.forEach(f => EV.push({ t: f - .03, type: 'flick' }));
EV.push({ t: T.zoom[0], type: 'zoom', d: T.zoom[1] - T.zoom[0] }, { t: T.unzoom[0], type: 'zoom', d: T.unzoom[1] - T.unzoom[0] });
for (const a of [1.4, 28.9, 29.3, 29.7]) EV.push({ t: a, type: 'af' });
{ let last = 0; for (let t = 0; t < T.recOff; t += 1 / 120) { const n = Math.floor(distAt(t) / STRIDE); if (n > last) { last = n; EV.push({ t, type: 'step', v: clamp(speedAt(t) / 1.0, .35, 1) }); } } }
for (const [t, v] of [[T.turn[0], .9], [T.turn[0] + 1.2, .6], [31.0, .4]]) EV.push({ t, type: 'rustle', v });
EV.push({ t: T.pen1[0], type: 'pen', d: T.pen1[1] - T.pen1[0] }, { t: T.pen2[0], type: 'pen', d: T.pen2[1] - T.pen2[0] });
T.die.forEach((d, i) => EV.push({ t: d, type: 'lightdie', z: DIE_Z[i] }));
for (let t = T.last[0]; t < T.last[1]; t += 1 / 18) { const a = lastTube(t), b = lastTube(t - 1 / 18); if (a !== b) EV.push({ t, type: a > b ? 'tubeon' : 'tubeoff' }); }
for (const c of CAPS) if (c.it || c.room) EV.push({ t: c.t0 + .1, type: 'whisper', d: Math.min(2.4, c.t1 - c.t0 - .3), text: c.text, room: !!c.room });
CAPS.forEach(c => EV.push({ t: c.t0, type: 'cap', t1: c.t1, text: c.text }));
EV.sort((a, b) => a.t - b.t);

window.DUR = DUR; window.EV = EV; window.render = render; window.TEXTS = TEXTS; window.CAPS = CAPS;
window.dbg = { camera, scene, post, vhs, U, thing, props, camPose };
render(0);
window.READY = true;
