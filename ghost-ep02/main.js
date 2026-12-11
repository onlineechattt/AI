// EP.2 ใครอยู่ในห้อง 308? — Liminal Found Footage, vertical 1080×1920
// three.js scene (720×540, 4:3) → GTAO + physical depth of field + bloom → door-viewer fisheye → VHS camcorder shader into a 4:3 box
// The render/post/handheld structure follows the Lemo-Opuscar Liminal Found Footage demo (MIT); story, space and timing are this film's.
import * as THREE from 'three';
import { makePost } from '/core/three/post.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { clamp, seg, ss, lerp, hash, vnoise, env } from '/core/lib.js';
import { DUR, T, KNOCKS, RAPS, POS, YAW, PITCH, CAMH, FOV, FOCUS, PEEP_FOCUS, APER, FEAR, clock, DATE, DOOR_OPEN, HELD } from './story.js';
import { buildWorld, buildProps, updateLights, U, door, DOORS } from './world.js';
import { buildRoom, RU, DESKCAM } from './room.js';
import { makeLegs } from './figures.js';
import { VHS } from './vhs.js';
import { PEEP } from './peep.js';
import { drawOSD } from './osd.js';
import { buildCaps, drawCaps, drawHead, headBoxes, BOX } from './subs.js';
import { RULE5 } from './tex.js';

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
const peep = new ShaderPass(PEEP); post.composer.addPass(peep);
const vhs = new ShaderPass(VHS);
vhs.uniforms.tOSD.value = osdTex; vhs.uniforms.res.value = [W, H]; vhs.uniforms.src.value = [SW, SH];
vhs.uniforms.box.value = [BOX.x, H - BOX.y - BOX.h, BOX.w, BOX.h];
post.composer.addPass(vhs);

buildWorld(scene);
const props = buildProps(scene);
const room = buildRoom(scene);
const legs = makeLegs(scene);
const ov = document.getElementById('ov'), ox = ov.getContext('2d');
const CAPS = buildCaps();
const D308 = door(308);

// —— gait ——
const DT = 1 / 240, NS = Math.ceil(DUR / DT) + 2, DIST = new Float32Array(NS);
for (let k = 1; k < NS; k++) { const a = POS((k - 1) * DT), b = POS(k * DT); DIST[k] = DIST[k - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]); }
const distAt = t => { const f = clamp(t / DT, 0, NS - 1.001), i = Math.floor(f); return lerp(DIST[i], DIST[i + 1], f - i); };
const speedAt = t => (distAt(t + .15) - distAt(t - .15)) / .3;
const STRIDE = .55;

// —— lights: one double blink while he looks up the corridor ——
function gLight(t) {
  let g = 1;
  T.flick.forEach(f => {
    if (t > f - .03 && t < f + .1) g = .025;
    else if (t >= f + .1 && t < f + .25) g = Math.min(g, .5 + .5 * seg(t, f + .1, f + .25));
  });
  return g;
}
const lightExtra = (L) => Math.abs(L.z - 0.4) < .3 ? 0 : 1;      // the light above him has been dead since the tape jump
function darkMem(t) { let s = 0, w = 0; for (let k = 0; k < 40; k++) { const d = k * .03, e = Math.exp(-d / .45); s += (1 - gLight(t - d)) * e; w += e; } return s / w; }

function shudder(room_, t) {
  let a = 0;
  for (const k of KNOCKS) if (k.room === room_) for (const r of RAPS(k)) { const d = t - (k.t + r); if (d > 0 && d < .25) a += Math.sin(d * 95) * Math.exp(-d / .05) * .006; }
  return a;
}
// 308: opens inward a little, later shuts again (unseen); every other door stands open a crack once he has looked away
function open308(t) {
  if (t < T.open[0]) return 0;
  if (t < T.shut) return DOOR_OPEN * ss(seg(t, T.open[0], T.open[1])) ** .8;
  return DOOR_OPEN * (1 - ss(seg(t, T.shut - .35, T.shut)));
}
const openOthers = t => t > T.doorsOpen ? 1 : 0;

// —— handheld camera ——
const nz = (t, f, s) => vnoise(t * f + s * 17.3) - .5;
function camPose(t) {
  const [x, z] = POS(t); let yaw = YAW(t), pitch = PITCH(t), roll = 0;
  const sp = speedAt(t), amp = clamp(sp / 1.0), ph = distAt(t) / STRIDE * Math.PI, fear = FEAR(t);
  // pressed against the door the camera barely moves
  const hold = 1 - .8 * env(t, T.push[1] - .4, T.pull[0] + .4, .3, .3);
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
const inPeep = t => t >= T.peep[0] && t < T.peep[1];

const TITLE = [{ text: 'EP.2', y: .33, px: 16, scale: 3 }, { text: 'ใครอยู่ในห้อง 308?', y: .47, px: 19, scale: 3 }];

function render(t) {
  const tv = Math.min(t, T.recOff);
  const cp = camPose(tv);
  const pe = inPeep(tv);
  if (pe) {
    // the camcorder's lens to the viewer: we see what the viewer sees — the room, wide, from just inside the door
    camera.position.set(1.1, 1.52, D308.z - .01);
    camera.rotation.set(cp.pitch * .5 - .03, -Math.PI / 2 + (cp.yaw + Math.PI / 2) * .5, cp.roll * .5);
    camera.fov = 84; camera.aspect = 4 / 3;
  } else {
    camera.position.set(cp.x, cp.y, cp.z); camera.rotation.set(cp.pitch, cp.yaw, cp.roll);
    const hf = FOV(tv) * Math.PI / 180; camera.fov = 2 * Math.atan(Math.tan(hf / 2) / (4 / 3)) * 180 / Math.PI;
  }
  camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  legs.pose({ x: cp.bx, z: cp.bz, yaw: YAW(tv), phase: cp.ph, amp: cp.amp, stance: .02 });
  legs.visible = !pe;
  // the room
  const lampOn = tv < T.lampOff ? 1 : 0;
  RU.uLampI.value = lampOn; room.bulb.material.uniforms.emit.value = 6 * lampOn;
  room.sitter.visible = tv < T.lampOff + .05;
  room.sitter.pose(ss(seg(tv, T.turnHead[0], T.turnHead[1])));
  // the desk camcorder: lifted in the dark and carried to the door; later held just inside the gap
  const lift = ss(seg(tv, T.lift[0], T.lift[1])), come = ss(seg(tv, T.come[0], T.come[1]));
  room.cam.position.set(lerp(DESKCAM.x, 2.75, lift) + (1.75 - 2.75) * come, lerp(DESKCAM.y, 1.42, lift) + .06 * come, lerp(DESKCAM.z, 1.5, lift) + (1.62 - 1.5) * come);
  room.cam.visible = tv < T.come[1] + .5;
  room.held.visible = tv >= T.recDot && tv < T.shut - .4;
  room.held.position.set(HELD[0] + .01 * Math.sin(tv * 1.3), HELD[1] + .008 * Math.sin(tv * .9 + 1), HELD[2]);
  // doors
  for (const d of DOORS) {
    const pv = props.doors[d.n];
    if (d.n === 308) pv.rotation.y = open308(tv) + shudder(308, tv);
    else pv.rotation.y = d.side * 1.0 * openOthers(tv) * (.85 + .3 * hash(d.n));
  }
  props.lever308.rotation.x = -.55 * ss(seg(tv, T.handle[0], T.handle[0] + .5)) * (1 - ss(seg(tv, T.handle[1], T.latch + .1)));
  // corridor lights
  const g = gLight(tv);
  updateLights(tv, g, lightExtra);
  U.uRedI.value = .3 * (g > .5 ? 1 : .7);
  U.uFogG.value = .35 + .65 * g;
  scene.background.copy(U.uFogCol.value).multiplyScalar(U.uFogG.value * .15);
  // glow under 308 while the lamp is on; again after the door has shut
  U.uDoorI.value = (lampOn || tv > T.shut + .2) ? 3.2 : 0; U.uShadowZ.value = -99;
  // focus / depth of field
  post.dof.focus = pe ? PEEP_FOCUS(tv) : FOCUS(tv); post.dof.aper = pe ? 2.0 : APER(tv);
  // the viewer
  const pu = peep.uniforms;
  pu.on.value = pe && !Q.has('raw') ? 1 : 0;
  pu.rad.value = Q.has('raw') ? 9 : pe ? .47 * ss(seg(tv, T.iris[0], T.iris[1])) * (1 - ss(seg(tv, T.irisOut[0], T.irisOut[1]))) + .001 : 9;
  pu.dark.value = pe ? 0 : Math.max(ss(seg(tv, T.black[0], T.black[1])) * (tv < T.peep[0] ? 1 : 0), tv >= T.peep[1] ? 1 - ss(seg(tv, T.peep[1], T.peep[1] + .5)) : 0);
  // VHS
  const u = vhs.uniforms, dm = darkMem(tv);
  u.frame.value = Math.floor(t * 30);
  const awb = ss(seg(t, T.rollIn, T.rollIn + 1.4));
  u.tint.value = [lerp(.8, .97, awb), lerp(.93, 1.0, awb), lerp(1.4, 1.03, awb) * (1 + .04 * Math.sin(t * .31))];
  u.expo.value = (1 + .45 * dm + (pe ? .35 : 0)) * (0.97 + .03 * Math.sin(t * .47));
  const zoomed = seg(FOV(tv), 52, 20);
  u.gain.value = .045 + .08 * dm + .02 * zoomed + .012 * FEAR(tv) + (pe ? .03 : 0);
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
  { id: 'e1', text: 'EP.3', font: "600 44px 'Plex Thai'", col: '#9d9a90', y: BOX.y + 290 },
  { id: 'e2', text: 'ป้ายระเบียบ ฉบับที่ 8', font: "700 80px 'Plex Thai'", col: '#f2f2ec', y: BOX.y + 390 },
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
  if (t >= T.title[0] && t < T.title[1]) out.push({ id: 'osdtitle', text: 'EP.2 ใครอยู่ในห้อง 308?', x0: 200, y0: BOX.y + 200, x1: 880, y1: BOX.y + 440 });
  if (t >= T.rule5[0] && t < T.tiltUp[0]) out.push({ id: 'rule5', text: RULE5, x0: 60, y0: BOX.y + 250, x1: 1020, y1: BOX.y + 560 });
  if (t >= T.header[0] && t < T.recOff) out.push({ id: 'issue8', text: 'ฉบับที่ 8', x0: 60, y0: BOX.y + 250, x1: 1020, y1: BOX.y + 560 });
  if (t >= T.endCard[0] + .25) for (const e of END) { ox.font = e.font; const w = ox.measureText(e.text).width; out.push({ id: e.id, text: e.text, x0: 540 - w / 2, y0: e.y - 45, x1: 540 + w / 2, y1: e.y + 45 }); }
  return out;
}

// —— events for the mix ——
const EV = [];
EV.push({ t: T.rollIn - .25, type: 'recOn' }, { t: T.recOff, type: 'recOff' }, { t: T.endCard[0], type: 'end' });
T.flick.forEach(f => EV.push({ t: f - .03, type: 'flick' }));
KNOCKS.forEach(k => RAPS(k).forEach((r, i) => EV.push({ t: k.t + r, type: 'knock', room: k.room, dist: k.dist, inside: k.inside, close: !!k.close, i })));
EV.push({ t: T.zoom[0], type: 'zoom', d: T.zoom[1] - T.zoom[0] }, { t: T.unzoom[0], type: 'zoom', d: T.unzoom[1] - T.unzoom[0] });
for (const a of [1.4, 1.9, 6.4, 8.4, 8.8, 9.2, 24.6, 25.2, 25.6, 33.9, 35.8, 36.2]) EV.push({ t: a, type: 'af' });
{ let last = 0; for (let t = 0; t < T.recOff; t += 1 / 120) { const n = Math.floor(distAt(t) / STRIDE); if (n > last) { last = n; EV.push({ t, type: 'step', v: clamp(speedAt(t) / 1.0, .35, 1) }); } } }
for (const [t, v] of [[T.push[0], .5], [T.pull[0], .8], [T.back[0], .9], [T.lookN[0], .7], [T.turnBack[0], .9], [T.toNotice[0], .7], [T.rule5[1], .4]]) EV.push({ t, type: 'rustle', v });
EV.push({ t: T.push[1] - .1, type: 'bump' }, { t: T.lampOff, type: 'switch' }, { t: T.lift[0], type: 'pickup' });
EV.push({ t: T.handle[0], type: 'handle', d: T.latch - T.handle[0] }, { t: T.latch, type: 'latch' });
EV.push({ t: T.open[0], type: 'creak', d: T.open[1] - T.open[0] }, { t: T.shut, type: 'shut' });
for (const c of CAPS) if (c.it) EV.push({ t: c.t0 + .1, type: 'whisper', d: Math.min(2.4, c.t1 - c.t0 - .3), text: c.text });
CAPS.forEach(c => EV.push({ t: c.t0, type: 'cap', t1: c.t1, text: c.text }));
EV.sort((a, b) => a.t - b.t);

window.DUR = DUR; window.EV = EV; window.render = render; window.TEXTS = TEXTS; window.CAPS = CAPS;
window.dbg = { camera, scene, post, vhs, peep, U, RU, room, props, camPose };
render(0);
window.READY = true;
