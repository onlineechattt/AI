// Room 308 (from EP.2; EP.5 adds the tapes), behind the door: the operator's own dorm room. Lit only by its desk lamp (and a little night through the curtain).
// Seen through the door viewer (fisheye) and, later, through the gap of the opening door.
// Coordinates as world.js: metres, x east, z south. The door is in the corridor's east wall at x = 1.0, z = 1.6.
import * as THREE from 'three';
import { mulberry } from '/core/lib.js';

export const RX0 = 1.08, RX1 = 3.7, RZ0 = -0.6, RZ1 = 3.4, RH = 2.65;
export const LAMP = new THREE.Vector3(3.32, 1.06, 1.02);
export const DESKCAM = new THREE.Vector3(3.35, 0.84, 1.78);      // a camcorder on the desk, its REC lamp lit
export const RU = {
  uLampPos: { value: LAMP.clone() }, uLampI: { value: 1.0 }, uNight: { value: 0.05 },
};
const VS = `
varying vec3 vW; varying vec3 vN; varying vec2 vUv;
void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vUv = uv;
  gl_Position = projectionMatrix * viewMatrix * w; }`;
const FS = `
uniform vec3 uLampPos, color; uniform float uLampI, uNight, useMap, emit, rough; uniform sampler2D map;
varying vec3 vW; varying vec3 vN; varying vec2 vUv;
float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main(){
  vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N;
  vec3 alb = color; if (useMap > .5) alb *= texture2D(map, vUv).rgb;
  vec3 d = uLampPos - vW; float d2 = dot(d, d); vec3 l = d * inversesqrt(d2);
  // the shade throws most light down and sideways; the ceiling only gets the spill
  float cone = mix(.25, 1., smoothstep(.2, -.3, l.y));
  float ndl = max(dot(N, l), 0.);
  vec3 lamp = vec3(1., .78, .5) * uLampI * (ndl * cone * 1.6 / (d2 + .25) + .05 / (d2 + 1.));
  // night: cold light from the curtained window on the east wall, very low
  vec3 night = vec3(.35, .45, .6) * uNight * (.4 + .6 * max(dot(N, vec3(-1., .2, 0.)), 0.));
  vec3 c = alb * (lamp + night) + alb * emit;
  c *= .96 + .08 * h21(floor(vW.xz * 40.) + floor(vW.y * 40.));
  gl_FragColor = vec4(c, 1.);
}`;
export function roomMat(o = {}) {
  const m = new THREE.ShaderMaterial({
    uniforms: { ...RU, color: { value: new THREE.Color(o.color ?? '#ffffff') }, map: { value: o.map || null }, useMap: { value: o.map ? 1 : 0 },
      emit: { value: o.emit ?? 0 }, rough: { value: 1 } },
    vertexShader: VS, fragmentShader: FS,
  });
  m.side = THREE.DoubleSide;
  return m;
}
const SIL_FS = `
uniform sampler2D map; uniform float uLampI;
varying vec2 vUv;
void main(){ vec4 t = texture2D(map, vUv); if (t.a < .5) discard;
  // backlit by the lamp: a black shape with a warm rim where the canvas drew it (green channel)
  gl_FragColor = vec4(vec3(.004, .0035, .003) + vec3(.06, .04, .02) * t.g * uLampI, 1.); }`;

function box(g, mat, x0, y0, z0, x1, y1, z1) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat);
  m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); g.add(m); return m;
}
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// The person sitting at the desk, seen from behind: a hoodie, the head bowed, then turning to look over the left shoulder.
// turn: 0 = facing away … 1 = head turned toward the door (profile). Drawn on a canvas billboard facing the door.
function drawSitter(x, W, H, turn) {
  x.clearRect(0, 0, W, H);
  const S = H / 1.45, X = v => W / 2 + v * S, Y = v => H - v * S;
  const path = () => {
    x.beginPath();
    // chair seat edge hidden by the body; the torso from the seat up
    x.moveTo(X(-.22), Y(.42));
    x.bezierCurveTo(X(-.24), Y(.8), X(-.25), Y(1.0), X(-.2), Y(1.08));
    x.bezierCurveTo(X(-.14), Y(1.12), X(-.08), Y(1.12), X(-.05), Y(1.13));
    x.lineTo(X(.05), Y(1.13));
    x.bezierCurveTo(X(.08), Y(1.12), X(.14), Y(1.12), X(.2), Y(1.08));
    x.bezierCurveTo(X(.25), Y(1.0), X(.24), Y(.8), X(.22), Y(.42));
    x.closePath();
    // the head: bowed when facing away, lifted and turned toward the door
    const hx = -.02 * turn, hy = 1.24 + .04 * turn;
    x.moveTo(X(hx + .085), Y(hy));
    x.ellipse(X(hx), Y(hy), .085 * S, .1 * S, 0, 0, Math.PI * 2);
    // in profile: a nose and brow on the door side (left of the frame)
    if (turn > .3) {
      const k = (turn - .3) / .7, nx = hx - .085 - .022 * k;
      x.moveTo(X(hx - .07), Y(hy + .03)); x.lineTo(X(nx), Y(hy - .005)); x.lineTo(X(hx - .075), Y(hy - .03)); x.closePath();
    }
    // neck
    x.rect(X(-.04), Y(1.16), .08 * S, .06 * S);
  };
  path(); x.fillStyle = '#000'; x.fill();
  // warm rim: the lamp is in front of him, so the outline glows faintly (drawn into green, read as rim by the shader)
  x.save(); path(); x.clip();
  x.globalCompositeOperation = 'source-atop'; x.strokeStyle = 'rgba(0,255,0,1)'; x.lineWidth = .018 * S; path(); x.stroke();
  x.restore();
}

export function buildRoom(scene) {
  const g = new THREE.Group(); scene.add(g);
  const R = mulberry(308);
  const wall = roomMat({ color: '#cfc6a8' }), floorM = roomMat({ color: '#7a5c3e' }), ceilM = roomMat({ color: '#d9d4c0' });
  // shell (the west wall is the corridor's east wall; leave the doorway open)
  box(g, floorM, RX0, -.01, RZ0, RX1, 0, RZ1);
  box(g, ceilM, RX0, RH, RZ0, RX1, RH + .01, RZ1);
  box(g, wall, RX0, 0, RZ0 - .05, RX1, RH, RZ0);
  box(g, wall, RX0, 0, RZ1, RX1, RH, RZ1 + .05);
  box(g, wall, RX1, 0, RZ0, RX1 + .05, RH, RZ1);
  // the room side of the corridor wall, with the doorway (1.17 … 2.03)
  box(g, wall, RX0 - .01, 0, RZ0, RX0, RH, 1.13); box(g, wall, RX0 - .01, 0, 2.07, RX0, RH, RZ1); box(g, wall, RX0 - .01, 2.07, 1.13, RX0, RH, 2.07);
  // window over the desk: curtains drawn, a little night behind them
  const curtain = roomMat({ color: '#141a28', emit: .0 }); box(g, curtain, RX1 - .03, 1.0, .35, RX1 - .01, 2.3, 2.15);
  const gap = roomMat({ color: '#9fb4d8', emit: .22 }); box(g, gap, RX1 - .035, 1.02, 1.22, RX1 - .025, 2.28, 1.26); g.userData.gap = gap;
  // bed along the north wall
  const sheet = roomMat({ color: '#3f5f86' }), wood = roomMat({ color: '#5b3f27' });
  box(g, wood, 1.7, 0, RZ0, 3.6, .32, .32); box(g, sheet, 1.72, .32, RZ0, 3.58, .46, .3);
  box(g, roomMat({ color: '#e5e0cf' }), 3.0, .46, RZ0 + .05, 3.55, .58, -.05);
  box(g, sheet, 1.8, .46, -.4, 2.7, .5, .28);
  // desk against the east wall, chair, lamp, books, the camcorder
  box(g, wood, 3.12, .72, .55, RX1, .76, 2.15);
  for (const [lx, lz] of [[3.16, .6], [3.16, 2.1], [3.65, .6], [3.65, 2.1]]) box(g, wood, lx - .02, 0, lz - .02, lx + .02, .72, lz + .02);
  box(g, roomMat({ color: '#2b2622' }), 2.72, .44, 1.2, 3.12, .48, 1.6);
  box(g, roomMat({ color: '#2b2622' }), 2.68, .44, 1.2, 2.72, .95, 1.6);
  const shadeM = roomMat({ color: '#2d4a3a' });
  const shade = new THREE.Mesh(new THREE.ConeGeometry(.13, .16, 20, 1, true), shadeM); shade.position.copy(LAMP).add(new THREE.Vector3(0, .07, 0)); g.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(.035, 12, 8), roomMat({ color: '#fff3d8', emit: 6 })); bulb.position.copy(LAMP).add(new THREE.Vector3(0, .02, 0)); g.add(bulb);
  box(g, roomMat({ color: '#1e1c1a' }), 3.38, .76, .97, 3.46, 1.08, 1.03);       // the lamp's arm
  box(g, roomMat({ color: '#1e1c1a' }), 3.3, .76, .9, 3.52, .78, 1.12);
  for (let k = 0; k < 6; k++) box(g, roomMat({ color: ['#7d2a22', '#264a6b', '#c9b27a', '#3d5a3a', '#6b6b6b', '#8a5a2a'][k] }), 3.52, .76, .62 + k * .045, 3.68, .99 - R() * .08, .66 + k * .045);
  const cam = new THREE.Group(); cam.position.copy(DESKCAM); g.add(cam);
  box(cam, roomMat({ color: '#1b1b1d' }), -.14, -.06, -.05, .06, .06, .05);
  const rec = new THREE.Mesh(new THREE.SphereGeometry(.009, 10, 8), roomMat({ color: '#ff2a1a', emit: 40 })); rec.position.set(-.02, .068, 0); cam.add(rec);
  // a poster on the south wall, a shelf
  const poster = canvasTex(256, 360, (x, w, h) => {
    x.fillStyle = '#1f2a35'; x.fillRect(0, 0, w, h); x.fillStyle = '#c84a2a'; x.beginPath(); x.arc(w / 2, h * .42, w * .3, 0, 7); x.fill();
    x.fillStyle = '#e8dcc0'; x.fillRect(20, h - 70, w - 40, 14); x.fillRect(20, h - 44, w * .5, 10);
  });
  const pm = new THREE.Mesh(new THREE.PlaneGeometry(.5, .7), roomMat({ map: poster })); pm.position.set(2.3, 1.55, RZ1 - .01); pm.rotation.y = Math.PI; g.add(pm);
  box(g, wood, 1.6, 1.7, RZ1 - .25, 2.3, 1.73, RZ1);
  // the sitter (billboard facing the door)
  const cv = document.createElement('canvas'); cv.width = 400; cv.height = 580;
  const st = new THREE.CanvasTexture(cv); st.colorSpace = THREE.SRGBColorSpace;
  const sm = new THREE.ShaderMaterial({ uniforms: { map: { value: st }, uLampI: RU.uLampI }, vertexShader: VS, fragmentShader: SIL_FS }); sm.side = THREE.DoubleSide;
  const sitter = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.45), sm); sitter.geometry.translate(0, 1.45 / 2, 0);
  sitter.position.set(2.85, 0, 1.4); sitter.rotation.y = -Math.PI / 2; sitter.isPoints = true; g.add(sitter);
  sitter.pose = turn => { drawSitter(cv.getContext('2d'), cv.width, cv.height, turn); st.needsUpdate = true; };
  sitter.pose(0);
  // the camcorder somebody holds in the dark later: only its REC lamp shows
  const held = new THREE.Mesh(new THREE.SphereGeometry(.009, 10, 8), roomMat({ color: '#ff2a1a', emit: 40 })); held.visible = false; g.add(held);
  // EP.5: the tapes. A stack at the end of the desk, and one lying loose, every label in the same handwriting
  const blackM = roomMat({ color: '#141416' });
  const spine = (k) => canvasTex(512, 64, (x, w, h) => {
    x.fillStyle = '#141416'; x.fillRect(0, 0, w, h); x.fillStyle = '#e9e4d4'; x.fillRect(40, 10, w - 80, h - 20);
    x.fillStyle = '#1d2c6b'; x.font = "600 34px 'Sarabun'"; x.textBaseline = 'middle'; x.save(); x.translate(60, h / 2 + 2); x.rotate((R() - .5) * .04);
    x.fillText('ตีสาม 12 ธ.ค. 41  #' + (46 - k), 0, 0); x.restore();
  });
  for (let k = 0; k < 6; k++) {
    const y0 = .76 + k * .026, dz = (R() - .5) * .012, dx = (R() - .5) * .008;
    box(g, blackM, 3.2 + dx, y0, 1.95 + dz, 3.305 + dx, y0 + .025, 2.14 + dz);
    const sp = new THREE.Mesh(new THREE.PlaneGeometry(.19, .025), roomMat({ map: spine(k) }));
    sp.position.set(3.2 + dx - .001, y0 + .0125, 2.045 + dz); sp.rotation.y = -Math.PI / 2; g.add(sp);
  }
  box(g, blackM, 3.14, .76, 1.45, 3.245, .785, 1.64);
  const top = canvasTex(680, 340, (x, w, h) => {
    x.fillStyle = '#e9e4d4'; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(60,60,80,.25)'; x.lineWidth = 2; for (let y = 120; y < h; y += 70) { x.beginPath(); x.moveTo(20, y); x.lineTo(w - 20, y); x.stroke(); }
    x.fillStyle = '#1d2c6b'; x.textBaseline = 'alphabetic';
    x.save(); x.translate(40, 105); x.rotate(-.025); x.font = "700 78px 'Sarabun'"; x.fillText('ตีสาม 12 ธ.ค. 41', 0, 0); x.restore();
    x.save(); x.translate(44, 200); x.rotate(.015); x.font = "600 64px 'Sarabun'"; x.fillText('ม้วนที่ 47', 0, 0); x.restore();
    x.save(); x.translate(44, 290); x.rotate(-.01); x.font = "600 54px 'Sarabun'"; x.fillStyle = '#9a1c16'; x.fillText('ห้ามตอบ', 0, 0); x.restore();
  });
  const lg = new THREE.PlaneGeometry(.17, .085); lg.rotateX(-Math.PI / 2); lg.rotateY(-Math.PI / 2);
  const label = new THREE.Mesh(lg, roomMat({ map: top })); label.position.set(3.1925, .7865, 1.545); g.add(label);
  return { group: g, shade, bulb, rec, cam, sitter, held, gap, label };
}
