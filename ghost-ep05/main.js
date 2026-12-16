// EP.5 เทปม้วนสุดท้าย — Liminal Found Footage, vertical 1080×1920
// three.js scene (720×540, 4:3) → GTAO + physical depth of field + bloom → VHS camcorder shader into a 4:3 box
// The render/post/handheld structure follows the Lemo-Opuscar Liminal Found Footage demo (MIT); story, space and timing are this film's.
import * as THREE from 'three';
import { makePost } from '/core/three/post.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { clamp, seg, ss, lerp, hash, vnoise, env } from '/core/lib.js';
import { DUR, T, KNOCKS, RAPS, POS, YAW, PITCH, CAMH, FOV, FOCUS, APER, FEAR, clock, DATE, LIVE_Z, RESTART_POSE } from './story.js';
import { buildRoom, RU } from './room.js';
import { buildWorld, buildProps, updateLights, U, door, DOORS } from './world.js';
import { makeLegs, makeThing } from './figures.js';
import { VHS } from './vhs.js';
import { drawOSD } from './osd.js';
import { buildCaps, drawCaps, drawHead, headBoxes, BOX } from './subs.js';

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
const room = buildRoom(scene);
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
// before the restart: only the tube at −2.0 (EP.4); after it, the corridor as it was at 3:00 in EP.1
function lightExtra(L, t) {
  if (Math.abs(L.z - 0.4) < .3) return 0;                       // dead since EP.1
  if (t >= T.restart) return 1;
  if (L.z < -3) return 0;                                         // died in EP.3
  return 1;
}
// a door leaf shudders while something knocks from inside
function shudder(room, t) {
  let a = 0;
  for (const k of KNOCKS) if (k.room === room) for (const r of RAPS(k)) { const d = t - (k.t + r); if (d > 0 && d < .25) a += Math.sin(d * 95) * Math.exp(-d / .05) * (k.close ? .006 : .012); }
  return a;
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

const TITLE = [{ text: 'EP.5', y: .33, px: 16, scale: 3 }, { text: 'เทปม้วนสุดท้าย', y: .47, px: 19, scale: 3 }];

function render(t) {
  const tv = Math.min(t, T.recOff);
  const after = tv >= T.restart;
  const tc = after ? tv - T.restart + 2 : tv, cp = camPose(tc);
  if (after) {   // the tape again from the top: the corridor, 3:00, the same handheld drift
    const R0 = RESTART_POSE;
    camera.position.set(R0.x, 1.56, R0.z); camera.rotation.set(R0.pitch + (cp.pitch - PITCH(tc)), R0.yaw + (cp.yaw - YAW(tc)) * .8, cp.roll);
  } else { camera.position.set(cp.x, cp.y, cp.z); camera.rotation.set(cp.pitch, cp.yaw, cp.roll); }
  const hf = (after ? 52 : FOV(tv)) * Math.PI / 180; camera.fov = 2 * Math.atan(Math.tan(hf / 2) / (4 / 3)) * 180 / Math.PI;
  camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  legs.pose({ x: cp.bx, z: cp.bz, yaw: YAW(tv), phase: cp.ph, amp: cp.amp, stance: .02 });
  legs.visible = !after;
  // the room: dark until the lamp switches itself on; the desk camcorder's REC lamp always lit
  const lampOn = tv >= T.lamp && !after ? 1 : 0;
  RU.uLampI.value = lampOn; room.bulb.material.uniforms.emit.value = 6 * lampOn;
  room.sitter.visible = false; room.held.visible = false;
  props.noticeSheet.material.uniforms.map.value = props.noticeMaps[2];   // the notice as EP.3 left it (rules 5–7)
  thing.visible = false;
  // doors: 308 pushed wide, then shut behind him; after the restart everything as in EP.1
  const o308 = after ? 0 : tv < T.shut - .4 ? lerp(1.0, 1.45, ss(seg(tv, T.push[0], T.push[1]))) : 1.45 * (1 - ss(seg(tv, T.shut - .4, T.shut)));
  for (const d of DOORS) { const pv = props.doors[d.n]; pv.rotation.y = d.side * (shudder(d.n, tv) + (d.n === 308 ? o308 : 0)); }
  // corridor lights
  const g = gLight(tv);
  updateLights(tv, g, lightExtra);
  U.uRedI.value = .3 * (g > .5 ? 1 : .7);
  U.uFogG.value = .35 + .65 * g;
  scene.background.copy(U.uFogCol.value).multiplyScalar(U.uFogG.value * .15);
  U.uDoorI.value = after ? 3.2 : 0; U.uShadowZ.value = -99;     // after the restart: light under 308 again, as in EP.1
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
  if (t > T.die - .5 && t < T.die) { const k = seg(t, T.die - .5, T.die); track = k * k; roll = k * .3; }   // the battery going
  if (t >= T.restart && t < T.restart + .7) { const k = 1 - seg(t, T.restart, T.restart + .7); track = k; roll = k * k * .5; }
  if (t > T.recOff) track = Math.max(track, seg(t, T.recOff, T.recOff + .15));
  u.track.value = track; u.roll.value = roll;
  const dead = t >= T.die && t < T.restart;
  u.off.value = t < T.rollIn || dead ? 1 : t > T.recOff + .25 ? 1 : 0;
  const rec = t >= T.rollIn && t < T.recOff && !dead;
  drawOSD(osdCv, {
    hide: t < T.rollIn || dead || t > T.recOff + .25, t, rec,
    clock: clock(tv), date: DATE, bat: after ? 3 : 0, batBlink: !after,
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
  { id: 'e1', text: 'จบซีซัน 1', font: "600 44px 'Plex Thai'", col: '#9d9a90', y: BOX.y + 290 },
  { id: 'e2', text: 'เทปบันทึกจากหอพัก ชั้น 3', font: "700 64px 'Plex Thai'", col: '#f2f2ec', y: BOX.y + 390 },
  { id: 'e3', text: 'ขอบคุณที่ดูจนจบ', font: "400 40px 'Plex Thai'", col: '#8f8c82', y: BOX.y + 500 },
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
  if (t >= T.title[0] && t < T.title[1]) out.push({ id: 'osdtitle', text: 'EP.5 เทปม้วนสุดท้าย', x0: 200, y0: BOX.y + 200, x1: 880, y1: BOX.y + 440 });
  if (t >= T.zoom[1] && t < T.unzoom[0]) out.push({ id: 'label', text: 'ตีสาม 12 ธ.ค. 41 ม้วนที่ 47 ห้ามตอบ', x0: 120, y0: BOX.y + 150, x1: 960, y1: BOX.y + 660 });
  if (t >= T.endCard[0] + .25) for (const e of END) { ox.font = e.font; const w = ox.measureText(e.text).width; out.push({ id: e.id, text: e.text, x0: 540 - w / 2, y0: e.y - 45, x1: 540 + w / 2, y1: e.y + 45 }); }
  return out;
}

// —— events for the mix ——
const EV = [];
EV.push({ t: T.rollIn - .25, type: 'recOn' }, { t: T.recOff, type: 'recOff' }, { t: T.endCard[0], type: 'end' });
EV.push({ t: T.zoom[0], type: 'zoom', d: T.zoom[1] - T.zoom[0] }, { t: T.unzoom[0], type: 'zoom', d: T.unzoom[1] - T.unzoom[0] });
for (const a of [1.4, T.walkIn[1] + .1, T.zoom[1] + .1, T.panDoor[1] + .1]) EV.push({ t: a, type: 'af' });
for (const [t, v] of [[T.toDesk[1] - .3, .5], [T.panDoor[0], .9]]) EV.push({ t, type: 'rustle', v });
{ let last = 0; for (let t = 0; t < T.die; t += 1 / 120) { const n = Math.floor(distAt(t) / STRIDE); if (n > last) { last = n; EV.push({ t, type: 'step', v: clamp(speedAt(t) / 1.0, .35, 1) }); } } }
KNOCKS.forEach(k => RAPS(k).forEach((r, i) => EV.push({ t: k.t + r, type: 'knock', room: k.room, dist: k.dist, inside: k.inside, close: !!k.close, i })));
EV.push({ t: T.push[0], type: 'creak', d: T.push[1] - T.push[0] }, { t: T.shut, type: 'shut' }, { t: T.lamp, type: 'switch' }, { t: T.die, type: 'die' }, { t: T.restart, type: 'restart' });
for (const c of CAPS) if (c.it || c.room || c.woman) EV.push({ t: c.t0 + .1, type: 'whisper', d: Math.min(2.4, c.t1 - c.t0 - .3), text: c.text, room: !!c.room, woman: !!c.woman });
CAPS.forEach(c => EV.push({ t: c.t0, type: 'cap', t1: c.t1, text: c.text }));
EV.sort((a, b) => a.t - b.t);

window.DUR = DUR; window.EV = EV; window.render = render; window.TEXTS = TEXTS; window.CAPS = CAPS;
window.dbg = { camera, scene, post, vhs, U, thing, props, room, camPose };
render(0);
window.READY = true;
