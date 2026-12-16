// Third-floor dormitory corridor, 1998 (EP.2: door levers can turn; the notice is issue 8). One straight corridor, doors both sides, a row of fluorescent fittings.
// Lighting technique (lights in a float DataTexture, no shadows, fog that follows local light) adapted from the
// Lemo-Opuscar Liminal Found Footage demo (MIT). Layout, materials and props are this film's own.
// Coordinates: metres; x east, z south (−z = north, the corridor direction).
import * as THREE from 'three';
import { mulberry, hash } from '/core/lib.js';
import * as TX from './tex.js';

export const H = 2.65;                 // ceiling height
export const LX = 2.4, LZ = 2.4;       // light grid spacing
export const LOX = 0.0, LOZ = 0.4;     // one row of lights on the corridor centre line
const WT = 0.16;
const LN = 128, LOFF = 64;
export const CW = 1.0;                 // corridor half width (walls at x = ±1.0)
export const ZS = 3.0, ZN = -48.0;     // south end wall (behind the operator), north end wall (in the dark)

// —— Doors: east side even numbers, west side odd, ascending northward ——
export const DOOR_W = 0.86, DOOR_H = 2.05;
export const DOORS = [];
for (let k = 0; k < 12; k++) DOORS.push({ n: 308 + 2 * k, side: 1, z: 1.6 - 4.0 * k });
DOORS.push({ n: 307, side: -1, z: 2.25 });
for (let k = 1; k < 12; k++) DOORS.push({ n: 307 + 2 * k, side: -1, z: -3.4 - 4.0 * (k - 1) });
export const door = n => DOORS.find(d => d.n === n);
export const NOTICE = { x: -CW + WT / 2, z: 0.55, y: 1.45, w: 0.21, h: 0.297 };
export const RED = { x: -CW + WT / 2 + 0.06, y: 2.22, z: -5.4 };     // fire-alarm lamp: the one saturated colour

// ———————————————————— Lights ————————————————————
export const lightData = new Float32Array(LN * LN * 4);
export const lightTex = new THREE.DataTexture(lightData, LN, LN, THREE.RGBAFormat, THREE.FloatType);
lightTex.magFilter = lightTex.minFilter = THREE.NearestFilter;
export const LIGHTS = [];
{
  const R = mulberry(99);
  for (let j = -LOFF; j < LOFF; j++) {
    const z = LZ * j + LOZ;
    if (z > ZS - 0.1 || z < ZN + 0.5) continue;
    const warm = (R() - .5) * 0.14, green = R() * 0.08;
    let kind = 'ok';
    if (z < -24.8 && z > -37) kind = 'dead';          // it stands at z = −30.5: dark overhead, ahead and behind
    if (z <= -37) kind = 'dim';                       // farther: a faint glow, so the silhouette is a hole in the dark
    if (Math.abs(z + 14.0) < .3) kind = 'flicker';    // one failing tube in the middle distance
    const base = kind === 'dead' ? 0 : kind === 'dim' ? 0.6 + R() * 0.12 : 0.85 + R() * 0.3;
    LIGHTS.push({ i: 0, j, x: LOX, z, base, col: [1 + warm, 1 + green, 0.86 - warm * 0.6], kind, ph: R() * 100 });
  }
}
export function updateLights(t, g = 1, extra = null) {
  lightData.fill(0);
  for (const L of LIGHTS) {
    let k = L.base;
    if (L.kind === 'flicker') {
      const s = Math.floor(t * 24 + L.ph), h1 = hash(s * 1.7 + L.ph), h2 = hash(Math.floor(t * 1.3 + L.ph));
      k *= h2 < 0.35 ? (h1 < 0.5 ? 0.15 : 0.9) : 1.0;
    }
    if (extra) k *= extra(L, t);
    const o = ((L.j + LOFF) * LN + (L.i + LOFF)) * 4;
    lightData[o] = L.col[0] * k * g; lightData[o + 1] = L.col[1] * k * g; lightData[o + 2] = L.col[2] * k * g; lightData[o + 3] = 1;
  }
  lightTex.needsUpdate = true;
}

// ———————————————————— Shaders ————————————————————
export const U = {
  uLights: { value: lightTex }, uAmb: { value: 0.16 }, uI: { value: 1.8 },
  uRedPos: { value: new THREE.Vector3(RED.x + .05, RED.y, RED.z) }, uRedI: { value: 0.0 },
  uDoorPos: { value: new THREE.Vector3(1.0, 0.01, 1.6) }, uDoorI: { value: 0.0 }, uShadowZ: { value: -99 },
  uFogCol: { value: new THREE.Color(0.11, 0.13, 0.095) }, uFogD: { value: 0.03 }, uFogG: { value: 1 },
  uTime: { value: 0 },
};
const VS = `
varying vec3 vW; varying vec3 vN; varying vec2 vUv;
void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vUv = uv;
  gl_Position = projectionMatrix * viewMatrix * w; }`;
const COMMON = `
uniform sampler2D uLights; uniform float uAmb, uI, uRedI, uDoorI, uShadowZ, uFogD, uFogG, uTime; uniform vec3 uRedPos, uDoorPos, uFogCol;
varying vec3 vW; varying vec3 vN; varying vec2 vUv;
float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for (int k = 0; k < 5; k++){ s += a * vn(p); p = p * 2.03 + 17.1; a *= .5; } return s; }
void lightAt(vec3 P, vec3 N, vec3 V, float shin, out vec3 dif, out vec3 spc, out vec3 amb){
  dif = vec3(0); spc = vec3(0); amb = vec3(0);
  float gj = floor((P.z - ${LOZ.toFixed(2)}) / ${LZ.toFixed(2)} + .5);
  for (int dj = -3; dj <= 3; dj++) {
    float i = 0., j = gj + float(dj);
    vec4 L = texture2D(uLights, (vec2(i, j) + ${LOFF}.5) / ${LN}.);
    if (L.a < .5) continue;
    vec3 lp = vec3(${LOX.toFixed(2)}, ${(H - 0.03).toFixed(2)}, j * ${LZ.toFixed(2)} + ${LOZ.toFixed(2)});
    vec3 d = lp - P; float d2 = dot(d, d); vec3 l = d * inversesqrt(d2);
    float emit = .3 + .7 * max(l.y, 0.);
    float ndl = max(dot(N, l), 0.);
    dif += L.rgb * ndl * emit / (d2 + .3);
    if (shin > 0.) { vec3 hv = normalize(l + V); spc += L.rgb * pow(max(dot(N, hv), 0.), shin) * emit / (d2 + .3); }
    vec2 dh = d.xz; amb += L.rgb / (dot(dh, dh) + 3.);
  }
  dif *= uI; spc *= uI; amb *= uAmb;
  if (uRedI > 0.) { vec3 d = uRedPos - P; float d2 = dot(d, d); vec3 l = d * inversesqrt(d2);
    dif += vec3(1., .07, .03) * uRedI * (max(dot(N, l), 0.) * .9 + .05) / (d2 + .1); }
}
vec3 fog(vec3 c, vec3 P){ float d = length(P - cameraPosition); float f = 1. - exp(-d * uFogD); return mix(c, uFogCol * uFogG, f); }
vec3 fogA(vec3 c, vec3 P, vec3 a){ float d = length(P - cameraPosition); float f = 1. - exp(-d * uFogD);
  float k = clamp(dot(a, vec3(.333)) / (.2 * uAmb / .16), .1, 1.25); return mix(c, uFogCol * uFogG * k, f); }
`;
function mat(frag, extraU = {}) { return new THREE.ShaderMaterial({ uniforms: { ...U, ...extraU }, vertexShader: VS, fragmentShader: COMMON + frag }); }

// Walls: gloss-painted dark green dado to 1.05 m, a brown trim line, pale mint above; nicotine band, scuffs, damp at the foot
const WALL_FS = `
uniform sampler2D map;
void main(){
  vec3 N = normalize(vN); vec3 V = normalize(cameraPosition - vW);
  float u = abs(N.x) > .5 ? vW.z : vW.x;
  float pl = texture2D(map, vec2(u / 1.2, vW.y / 1.2)).r;
  vec3 up = vec3(.70, .76, .58), lo = vec3(.36, .45, .37);
  bool dado = vW.y < 1.05;
  vec3 alb = (dado ? lo : up) * (.88 + .22 * pl);
  if (abs(vW.y - 1.06) < .025) alb = vec3(.30, .22, .14);                     // trim rail
  alb *= mix(vec3(1.), vec3(.88, .84, .66), smoothstep(${(H - 0.4).toFixed(2)}, ${H.toFixed(2)}, vW.y) * .7);   // nicotine under the ceiling
  float st = fbm(vec2(u * .7, vW.y * 1.2) + 5.);
  alb *= mix(vec3(1.), vec3(.84, .8, .66), smoothstep(.58, .8, st) * .7);
  float wmask = smoothstep(.5, .7, fbm(vec2(u * .21, 7.)));
  float wet = (fbm(vec2(u * .8, 3.)) * .35 + .04) * wmask;
  alb *= mix(vec3(1.), vec3(.72, .66, .5), smoothstep(wet + .04, wet - .05, vW.y) * wmask * .5);
  // scuffs on the dado at bag height
  alb *= 1. - .18 * smoothstep(.8, .9, vn(vec2(u * 6., vW.y * 14.))) * step(.55, vW.y) * step(vW.y, .95);
  if (vW.y < .1) alb = vec3(.22, .2, .17) * (.9 + .1 * vn(vec2(u * 30., 1.)));   // dark skirting
  vec3 d, s, a; lightAt(vW + N * .02, N, V, dado ? 40. : 0., d, s, a);
  vec3 c = alb * (d + a) + s * (dado ? .06 : 0.);
  gl_FragColor = vec4(fogA(c, vW, a), 1.);
}`;
const FLOOR_FS = `
uniform sampler2D map;
void main(){
  vec3 N = vec3(0, 1, 0); vec3 V = normalize(cameraPosition - vW);
  vec3 alb = texture2D(map, vW.xz / .8).rgb;
  alb *= .92 + .14 * vn(vW.xz * 1.1);
  alb *= 1. - .14 * smoothstep(.6, .75, fbm(vW.xz * .6 + 3.));                 // worn, dirtier lanes
  alb *= 1. - .25 * smoothstep(.8, .98, abs(vW.x) / ${CW.toFixed(2)});          // grime along the skirting
  vec3 d, s, a; lightAt(vW, N, V, 70., d, s, a);
  vec3 c = alb * (d + a * .7) + s * .16 * vec3(1., .98, .9);
  // light leaking from under door 308 onto the floor: strongest in the recess, gone ~35 cm out; two feet block it
  if (uDoorI > 0.) {
    float gx = exp(-max(1.03 - vW.x, 0.) / .09) * step(vW.x, 1.03);
    float gz = smoothstep(.44, .3, abs(vW.z - uDoorPos.z));
    float shd = 1.;
    if (uShadowZ > -50.) for (int f = 0; f < 2; f++) { float zf = uShadowZ + (f == 0 ? -.09 : .09);
      shd *= 1. - .92 * exp(-pow((vW.z - zf) / .055, 2.)) * smoothstep(.55, 1., vW.x + .25 * (1. - gx)); }
    c += alb * vec3(1., .95, .84) * uDoorI * gx * gz * shd;
  }
  gl_FragColor = vec4(fogA(c, vW, a), 1.);
}`;
const CEIL_FS = `
uniform sampler2D map;
void main(){
  vec3 N = vec3(0, -1, 0); vec3 V = normalize(cameraPosition - vW);
  vec2 q = vec2((vW.x + .3) / 1.2, (vW.z - 1.0) / 1.2);
  vec3 alb = texture2D(map, q).rgb;
  vec2 tile = floor(vec2((vW.x + .3) / .6, (vW.z - 1.0) / 1.2));
  float hs = h21(tile);
  alb *= .95 + .08 * hs;
  if (hs > .9) alb *= mix(vec3(1.), vec3(.78, .66, .44), .6 * smoothstep(.5, .1, length(fract(q * vec2(2., 1.)) - .5)));   // water rings
  vec3 d, s, a; lightAt(vW - vec3(0, .05, 0), N, V, 0., d, s, a);
  vec3 c = alb * (d * .55 + a * 1.05);
  gl_FragColor = vec4(fogA(c, vW, a), 1.);
}`;
const TROF_FS = `
uniform sampler2D map; uniform float uEmit;
void main(){
  float cell = floor((vW.z - ${LOZ.toFixed(2)}) / ${LZ.toFixed(2)} + .5);
  vec4 L = texture2D(uLights, (vec2(0., cell) + ${LOFF}.5) / ${LN}.);
  vec3 tx = texture2D(map, vUv).rgb;
  float glow = smoothstep(.75, .95, dot(tx, vec3(.33)));
  vec3 c = mix(tx * .25 * (L.rgb * .3 + .05), tx * L.rgb * uEmit, glow);
  gl_FragColor = vec4(fog(c, vW), 1.);
}`;
const PAINT_FS = `
uniform sampler2D map; uniform vec3 color; uniform float useMap, shin, spec, emit;
void main(){
  vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; vec3 V = normalize(cameraPosition - vW);
  vec3 alb = color; if (useMap > .5) alb *= texture2D(map, vUv).rgb;
  vec3 d, s, a; lightAt(vW + N * .02, N, V, shin, d, s, a);
  vec3 c = alb * (d + a) + s * spec + alb * emit;
  gl_FragColor = vec4(fogA(c, vW, a), 1.);
}`;
const SIL_FS = `
uniform sampler2D map;
void main(){
  vec4 tx = texture2D(map, vUv); if (tx.a < .5) discard;
  vec3 N = normalize(vN); vec3 V = normalize(cameraPosition - vW);
  vec3 d, s, a; lightAt(vW + N * .05, N, V, 0., d, s, a);
  vec3 c = vec3(.012, .011, .009) * (d + a);
  gl_FragColor = vec4(fogA(c, vW, a), 1.);
}`;
export function silhouetteMat(map) { const m = mat(SIL_FS, { map: { value: map } }); m.side = THREE.DoubleSide; return m; }
export function paint(o = {}) {
  return mat(PAINT_FS, {
    map: { value: o.map || null }, color: { value: new THREE.Color(o.color ?? '#ffffff') }, useMap: { value: o.map ? 1 : 0 },
    shin: { value: o.shin ?? 0 }, spec: { value: o.spec ?? 0 }, emit: { value: o.emit ?? 0 },
  });
}

function boxInto(pos, nor, uv, x0, y0, z0, x1, y1, z1) {
  const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  const ni = g.toNonIndexed();
  pos.push(...ni.attributes.position.array); nor.push(...ni.attributes.normal.array); uv.push(...ni.attributes.uv.array);
}
function merged(pos, nor, uv) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return g;
}

export function buildWorld(scene) {
  const T = { wall: TX.plaster(), floor: TX.terrazzo(), ceil: TX.ceiling(), trof: TX.troffer() };
  // Walls: each side is one long wall broken at every door opening (doors are set 4 cm back)
  const P = [], N = [], UV = [];
  for (const side of [-1, 1]) {
    const x = side * CW, ds = DOORS.filter(d => d.side === side).sort((a, b) => b.z - a.z);
    let z = ZS;
    for (const d of ds) {
      const z0 = d.z + DOOR_W / 2, z1 = d.z - DOOR_W / 2;
      if (z0 < z) boxInto(P, N, UV, x - WT / 2, 0, z0, x + WT / 2, H, z);
      boxInto(P, N, UV, x - WT / 2, DOOR_H, z1, x + WT / 2, H, z0);      // lintel
      z = z1;
    }
    boxInto(P, N, UV, x - WT / 2, 0, ZN, x + WT / 2, H, z);
  }
  boxInto(P, N, UV, -CW - .1, 0, ZS, CW + .1, H, ZS + WT);
  boxInto(P, N, UV, -CW - .1, 0, ZN - WT, CW + .1, H, ZN);
  const walls = new THREE.Mesh(merged(P, N, UV), mat(WALL_FS, { map: { value: T.wall } }));
  scene.add(walls);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(4, 60), mat(FLOOR_FS, { map: { value: T.floor } }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, -22); scene.add(floor);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(4, 60), mat(CEIL_FS, { map: { value: T.ceil } }));
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, H, -22); scene.add(ceil);
  const tp = [], tn = [], tu = [];
  for (const L of LIGHTS) {
    const x0 = L.x - .15, x1 = L.x + .15, z0 = L.z - .6, z1 = L.z + .6, y = H - .004;
    tp.push(x0, y, z0, x1, y, z0, x1, y, z1, x0, y, z0, x1, y, z1, x0, y, z1);
    for (let k = 0; k < 6; k++) tn.push(0, -1, 0);
    tu.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1);
  }
  const trofMat = mat(TROF_FS, { map: { value: T.trof }, uEmit: { value: 5.0 } });
  scene.add(new THREE.Mesh(merged(tp, tn, tu), trofMat));
  return { walls, floor, ceil, trofMat, T };
}

export function buildProps(scene) {
  const out = { doors: {} };
  const R = mulberry(7);
  const frameM = paint({ color: '#4a3624', shin: 30, spec: .05 }), handleM = paint({ color: '#b9ad8c', shin: 80, spec: .5 });
  for (const d of DOORS) {
    const s = d.side, xw = s * CW;
    // the door leaf, hinged on its north edge, set back 4 cm in the opening
    const pivot = new THREE.Group(); pivot.position.set(xw + s * .04, 0, d.z - DOOR_W / 2);
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(.04, DOOR_H - .015, DOOR_W - .02), paint({ map: TX.doorWood(d.n), shin: 25, spec: .07 }));
    leaf.position.set(0, (DOOR_H - .015) / 2 + .013, (DOOR_W - .02) / 2); pivot.add(leaf);
    const hx = -s * .03;
    const rose = new THREE.Mesh(new THREE.CylinderGeometry(.028, .028, .012, 16), handleM); rose.rotation.z = Math.PI / 2; rose.position.set(hx, 1.0, DOOR_W - .09); pivot.add(rose);
    // the lever turns about the rose (EP.2: somebody inside presses it down)
    const lg = new THREE.Group(); lg.position.set(hx * 1.6, 1.0, DOOR_W - .09); pivot.add(lg);
    const lever = new THREE.Mesh(new THREE.BoxGeometry(.018, .018, .12), handleM); lever.position.set(0, 0, -.05); lg.add(lever);
    if (d.n === 308) out.lever308 = lg;
    const eye = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .01, 12), handleM); eye.rotation.z = Math.PI / 2; eye.position.set(hx * .8, 1.52, DOOR_W / 2 - .01); pivot.add(eye);
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(.16, .08), paint({ map: TX.numberPlate(d.n), shin: 30, spec: .08 }));
    plate.position.set(hx * .75, 1.68, DOOR_W / 2 - .01); plate.rotation.y = -s * Math.PI / 2; pivot.add(plate);
    scene.add(pivot); out.doors[d.n] = pivot;
    // frame (architrave) on the corridor face
    for (const dz of [-DOOR_W / 2 - .03, DOOR_W / 2 + .03]) { const j = new THREE.Mesh(new THREE.BoxGeometry(.03, DOOR_H + .05, .06), frameM); j.position.set(xw - s * (WT / 2 + .015), (DOOR_H + .05) / 2, d.z + dz); scene.add(j); }
    const hd = new THREE.Mesh(new THREE.BoxGeometry(.03, .06, DOOR_W + .12), frameM); hd.position.set(xw - s * (WT / 2 + .015), DOOR_H + .03, d.z); scene.add(hd);
    // shoes left outside some doors (a Thai dormitory habit); never in front of 308
    if (d.n !== 308 && R() < .45) {
      const col = ['#2b2a33', '#6b2a24', '#3c4a5a', '#d9d2c2', '#1f1f1f'][Math.floor(R() * 5)];
      for (let k = 0; k < 2; k++) {
        const sh = new THREE.Mesh(new THREE.BoxGeometry(.1, .05, .26), paint({ color: col, shin: 20, spec: .05 }));
        sh.position.set(xw - s * (WT / 2 + .17 + R() * .05), .025, d.z + (k ? .08 : -.08) + (R() - .5) * .25); sh.rotation.y = (R() - .5) * .5; scene.add(sh);
      }
    }
  }
  // window in the north end wall: faint night sky through louvre glass (backlight for the far end)
  {
    const g = new THREE.Group(); g.position.set(0, 0, ZN + .002);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.2), paint({ color: '#6f7a86', emit: 2.2 })); glass.position.set(0, 1.55, 0); g.add(glass);
    for (let k = 0; k < 9; k++) { const l = new THREE.Mesh(new THREE.BoxGeometry(1.1, .018, .03), paint({ color: '#2a2a28' })); l.position.set(0, 1.0 + k * .135, .02); g.add(l); }
    const fr = paint({ color: '#3a3a36' });
    for (const [w, h, x, y] of [[1.2, .05, 0, .95], [1.2, .05, 0, 2.15], [.05, 1.25, -.575, 1.55], [.05, 1.25, .575, 1.55]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, .05), fr); b.position.set(x, y, .02); g.add(b); }
    scene.add(g);
  }
  // the notice, taped to the west wall at reading height
  {
    const g = new THREE.Group(); g.position.set(NOTICE.x + .002, 0, NOTICE.z); g.rotation.y = Math.PI / 2;
    const maps = [0, 1, 2].map(stage => TX.notice({ stage }));
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(NOTICE.w, NOTICE.h), paint({ map: maps[0] })); out.noticeSheet = sheet; out.noticeMaps = maps; sheet.position.set(0, NOTICE.y, .002); g.add(sheet);
    for (const [px, py, r] of [[-.09, NOTICE.y + .14, .5], [.09, NOTICE.y + .142, -.4], [-.092, NOTICE.y - .14, -.5], [.094, NOTICE.y - .143, .6]]) {
      const tape = new THREE.Mesh(new THREE.PlaneGeometry(.05, .016), paint({ color: '#d8c98a' })); tape.position.set(px, py, .004); tape.rotation.z = r; g.add(tape);
    }
    scene.add(g); out.notice = g;
  }
  // fire-alarm lamp + bell housing (the only saturated colour)
  {
    const g = new THREE.Group(); g.position.set(RED.x - .06, RED.y, RED.z); g.rotation.y = Math.PI / 2;
    const base = new THREE.Mesh(new THREE.BoxGeometry(.12, .12, .03), paint({ color: '#cfc8b4' })); base.position.z = .015;
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(.045, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), paint({ color: '#ff2414', emit: 9 }));
    lamp.rotation.x = Math.PI / 2; lamp.position.z = .03;
    g.add(base, lamp); scene.add(g); out.red = lamp;
  }
  return out;
}
