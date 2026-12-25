// ลิฟต์ชั้น 13 — the building, as the four CCTV cameras see it. Every place is built far apart in one scene:
// lobby (x≈0), guard room (x≈50), 12th-floor corridor (x≈100), the lift car (x≈150) with "floor 13" outside its doors.
// Plain Lambert surfaces and point lights: the CCTV pass (grey, soft, noisy) does the rest.
import * as THREE from 'three';
import { mulberry } from '/core/lib.js';
import { drawThing } from './thing2d.js';

const R = mulberry(13);
function canvasTex(w, h, draw, rep = [1, 1]) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  if (rep[0] !== 1 || rep[1] !== 1) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
  return t;
}
const lam = (o = {}) => new THREE.MeshLambertMaterial({ color: o.color ?? '#ffffff', map: o.map ?? null, emissive: o.emissive ?? '#000000', emissiveMap: o.emissiveMap ?? null, side: o.side ?? THREE.FrontSide });
function box(g, mat, x0, y0, z0, x1, y1, z1) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), mat);
  m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); g.add(m); return m;
}
function plane(g, mat, w, h, x, y, z, ry = 0, rx = 0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0, 'YXZ'); g.add(m); return m;
}
// an inside-out room: floor, ceiling, four walls facing in
function room(g, x0, x1, z0, z1, h, wallM, floorM, ceilM) {
  const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  plane(g, floorM, w, d, cx, 0, cz, 0, -Math.PI / 2);
  plane(g, ceilM, w, d, cx, h, cz, 0, Math.PI / 2);
  plane(g, wallM, w, h, cx, h / 2, z0, 0);                 // north wall, facing south
  plane(g, wallM, w, h, cx, h / 2, z1, Math.PI);           // south
  plane(g, wallM, d, h, x0, h / 2, cz, Math.PI / 2);       // west, facing east
  plane(g, wallM, d, h, x1, h / 2, cz, -Math.PI / 2);      // east
}
const tiles = (a, b, n = 8) => canvasTex(512, 512, (x, w, h) => {
  x.fillStyle = a; x.fillRect(0, 0, w, h); const s = w / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = (i + j) % 2 ? a : b; x.globalAlpha = .55 + R() * .1; x.fillRect(i * s + 1, j * s + 1, s - 2, s - 2); }
  x.globalAlpha = 1;
}, [3, 3]);
const brushed = canvasTex(256, 256, (x, w, h) => {
  x.fillStyle = '#9a9c9e'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${R() < .5 ? 255 : 0},${R() < .5 ? 255 : 0},${R() < .5 ? 255 : 0},.05)`; x.fillRect(0, R() * h, w, 1); }
});
const stain = (base) => canvasTex(512, 512, (x, w, h) => {
  x.fillStyle = base; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) { const r = 20 + R() * 120; const gr = x.createRadialGradient(R() * w, R() * h, 0, R() * w, R() * h, r); gr.addColorStop(0, 'rgba(20,15,10,.35)'); gr.addColorStop(1, 'rgba(20,15,10,0)'); x.fillStyle = gr; x.fillRect(0, 0, w, h); }
  for (let i = 0; i < 25; i++) { x.fillStyle = 'rgba(30,20,10,.25)'; x.fillRect(R() * w, R() * h * .3, 2 + R() * 3, 40 + R() * 200); }
}, [2, 1]);

// LED floor indicator: a small black panel with red digits, redrawn when the floor changes
export function makeIndicator(g, x, y, z, ry, w = .36, h = .2) {
  const c = document.createElement('canvas'); c.width = 180; c.height = 100;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = plane(g, new THREE.MeshBasicMaterial({ map: t }), w, h, x, y, z, ry);
  let last = null;
  m.set = (n, arrow = 0) => {
    const key = n + ':' + arrow; if (key === last) return; last = key;
    const k = c.getContext('2d'); k.fillStyle = '#080605'; k.fillRect(0, 0, c.width, c.height);
    k.fillStyle = '#ff3a22'; k.font = "700 76px 'Plex Thai'"; k.textAlign = 'center'; k.textBaseline = 'middle';
    k.fillText(String(n), 108, 56);
    if (arrow) { k.beginPath(); const ay = arrow > 0 ? 30 : 70, d = arrow > 0 ? 1 : -1; k.moveTo(22, ay + 18 * d); k.lineTo(42, ay - 6 * d); k.lineTo(62, ay + 18 * d); k.fill(); }
    t.needsUpdate = true;
  };
  m.set(1);
  return m;
}
// a pair of brushed-steel lift doors in a wall plane; open(f) slides them apart (0 shut … 1 open)
function liftDoors(g, cx, cz, ry, w = 1.0, h = 2.15) {
  const grp = new THREE.Group(); grp.position.set(cx, 0, cz); grp.rotation.y = ry; g.add(grp);
  const steel = lam({ color: '#c8cacc', map: brushed });
  const L = box(grp, steel, -w / 2, 0, -.02, 0, h, .02), Rr = box(grp, steel, 0, 0, -.02, w / 2, h, .02);
  const frame = lam({ color: '#6f7174' });
  box(grp, frame, -w / 2 - .08, 0, -.03, -w / 2, h + .08, .05); box(grp, frame, w / 2, 0, -.03, w / 2 + .08, h + .08, .05); box(grp, frame, -w / 2 - .08, h, -.03, w / 2 + .08, h + .08, .05);
  grp.open = f => { L.position.x = -w / 4 - f * w / 2 * .98; Rr.position.x = w / 4 + f * w / 2 * .98; };
  grp.open(0);
  return grp;
}

export function buildBuilding(scene) {
  const out = {};
  scene.add(new THREE.AmbientLight('#ffffff', .12));

  // ———— LOBBY (x≈0): lift on the north wall, mailboxes, a sofa, a plant ————
  const lob = new THREE.Group(); scene.add(lob);
  room(lob, -4, 4, -3.5, 3.5, 3.2, lam({ color: '#d8d2c2' }), lam({ map: tiles('#b9b4a8', '#8f8a80') }), lam({ color: '#e8e6e0' }));
  out.lobDoors = liftDoors(lob, 0, -3.48, 0);
  out.lobInd = makeIndicator(lob, 0, 2.55, -3.45, 0);
  const mail = canvasTex(512, 256, (x, w, h) => { x.fillStyle = '#7d7a72'; x.fillRect(0, 0, w, h); x.strokeStyle = '#3b3934'; x.lineWidth = 4; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * w / 8, 0); x.lineTo(i * w / 8, h); x.stroke(); } for (let j = 0; j <= 4; j++) { x.beginPath(); x.moveTo(0, j * h / 4); x.lineTo(w, j * h / 4); x.stroke(); } });
  plane(lob, lam({ map: mail }), 2.4, 1.2, -3.98, 1.3, -1.0, Math.PI / 2);
  box(lob, lam({ color: '#4a4440' }), 1.8, 0, 1.6, 3.8, .45, 2.5); box(lob, lam({ color: '#4a4440' }), 1.8, .45, 2.3, 3.8, .9, 2.5);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(.22, .18, .45, 16), lam({ color: '#5a4636' })); pot.position.set(1.5, .22, -3.0); lob.add(pot);
  const leaf = new THREE.Mesh(new THREE.SphereGeometry(.45, 12, 10), lam({ color: '#3d5a3a' })); leaf.position.set(1.5, .95, -3.0); lob.add(leaf);
  box(lob, lam({ color: '#cfc9b8' }), -1.6, 0, -3.5, -1.0, 1.0, -3.2);   // a bin / ledge
  for (const [x, z] of [[-1.5, -1.5], [1.5, 1.5]]) { const L = new THREE.PointLight('#fff4e0', 7, 9, 2); L.position.set(x, 3.0, z); lob.add(L); }
  plane(lob, new THREE.MeshBasicMaterial({ color: '#fffaf0' }), 1.2, .3, 0, 3.19, -1.5, 0, Math.PI / 2);
  plane(lob, new THREE.MeshBasicMaterial({ color: '#fffaf0' }), 1.2, .3, 0, 3.19, 1.5, 0, Math.PI / 2);
  out.cam1 = { pos: [-3.6, 2.95, 3.2], look: [0.4, 1.1, -3.5], fov: 62 };

  // ———— GUARD ROOM (x≈50): the desk, two monitors, the guard seen from behind ————
  const gr = new THREE.Group(); gr.position.set(50, 0, 0); scene.add(gr);
  room(gr, -1.6, 1.6, -1.5, 1.5, 2.6, lam({ color: '#c9c7bd' }), lam({ map: tiles('#9a978e', '#85827a', 6) }), lam({ color: '#dcdad2' }));
  box(gr, lam({ color: '#6b5a46' }), -1.5, .72, -1.5, 1.5, .76, -.85);
  for (const [lx] of [[-1.45], [1.45]]) box(gr, lam({ color: '#4d4033' }), lx - .03, 0, -1.4, lx + .03, .72, -.9);
  const screen = canvasTex(256, 192, (x, w, h) => { x.fillStyle = '#1a1c1c'; x.fillRect(0, 0, w, h); x.fillStyle = '#5c625f'; for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) x.fillRect(4 + a * w / 2, 4 + b * h / 2, w / 2 - 8, h / 2 - 8); });
  for (const mx of [-.45, .45]) {
    box(gr, lam({ color: '#202022' }), mx - .32, .76, -1.38, mx + .32, 1.26, -1.3);
    plane(gr, new THREE.MeshBasicMaterial({ map: screen, color: '#cfd8d4' }), .6, .45, mx, 1.01, -1.295);
  }
  box(gr, lam({ color: '#2a2a2a' }), .95, .76, -1.2, 1.05, .98, -1.12);   // the radio
  // the guard: chair, legs under the desk, torso, head, cap
  const guard = new THREE.Group(); guard.position.set(0, 0, -.25); gr.add(guard);
  box(guard, lam({ color: '#222' }), -.25, .42, -.2, .25, .48, .25); box(guard, lam({ color: '#222' }), -.25, .48, .2, .25, 1.05, .26);
  const shirt = lam({ color: '#3c4552' }), skin = lam({ color: '#8a6e5c' }), cap = lam({ color: '#1e2430' });
  const torso = new THREE.Group(); torso.position.set(0, .5, 0); guard.add(torso);
  const tb = new THREE.Mesh(new THREE.CapsuleGeometry(.2, .42, 4, 10), shirt); tb.position.set(0, .38, 0); tb.scale.set(1.15, 1, .75); torso.add(tb);
  for (const s of [-1, 1]) { const a = new THREE.Mesh(new THREE.CapsuleGeometry(.06, .4, 4, 8), shirt); a.position.set(s * .27, .35, -.15); a.rotation.x = .9; torso.add(a); }
  const head = new THREE.Group(); head.position.set(0, .82, 0); torso.add(head);
  const hd = new THREE.Mesh(new THREE.SphereGeometry(.11, 14, 12), skin); head.add(hd);
  const cp = new THREE.Mesh(new THREE.CylinderGeometry(.115, .115, .07, 16), cap); cp.position.y = .07; head.add(cp);
  box(head, cap, -.09, .04, -.2, .09, .055, -.08);
  out.guardTorso = torso; out.guardHead = head;
  { const L = new THREE.PointLight('#f4f8ff', 5, 6, 2); L.position.set(0, 2.5, .3); gr.add(L); }
  { const L = new THREE.PointLight('#cfe0ff', 1.2, 3, 2); L.position.set(0, 1.0, -1.0); gr.add(L); }
  plane(gr, new THREE.MeshBasicMaterial({ color: '#fbfdff' }), 1.0, .25, 0, 2.59, .3, 0, Math.PI / 2);
  out.cam2 = { pos: [51.45, 2.45, 1.35], look: [49.8, .9, -1.2], fov: 64 };

  // ———— 12th FLOOR (x≈100): a corridor running north, the lift on its west wall near the camera ————
  const f12 = new THREE.Group(); f12.position.set(100, 0, 0); scene.add(f12);
  room(f12, -1.1, 1.1, -14, 2.2, 2.6, lam({ color: '#d4cfc0' }), lam({ map: tiles('#a39d90', '#8c877c', 8) }), lam({ color: '#e2dfd6' }));
  out.f12Doors = liftDoors(f12, -1.08, 0, Math.PI / 2);
  out.f12Ind = makeIndicator(f12, -1.06, 2.42, 0, Math.PI / 2, .3, .17);
  const doorTex = (n) => canvasTex(128, 256, (x, w, h) => { x.fillStyle = '#5e4630'; x.fillRect(0, 0, w, h); x.fillStyle = '#d9d2bf'; x.fillRect(w / 2 - 22, 40, 44, 22); x.fillStyle = '#222'; x.font = "600 18px 'Plex Thai'"; x.textAlign = 'center'; x.fillText(String(n), w / 2, 57); x.fillStyle = '#c9bf9e'; x.fillRect(w - 26, 128, 14, 6); });
  for (const [z, s, n] of [[-3.5, 1, 1201], [-7.5, 1, 1203], [-11.5, 1, 1205], [-5.5, -1, 1202], [-9.5, -1, 1204]]) plane(f12, lam({ map: doorTex(n) }), .9, 2.05, s * 1.095, 1.025, z, -s * Math.PI / 2);
  for (const z of [-1, -5.5, -10]) { const L = new THREE.PointLight('#fff2dc', 3.5, 6, 2); L.position.set(0, 2.45, z); f12.add(L); plane(f12, new THREE.MeshBasicMaterial({ color: '#fff8ea' }), .3, .3, 0, 2.59, z, 0, Math.PI / 2); }
  out.cam3 = { pos: [100.95, 2.4, 2.0], look: [99.6, 1.0, -6], fov: 60 };

  // ———— THE LIFT CAR (x≈150): steel walls, handrail, buttons; doors at z = −0.8 open onto "floor 13" ————
  const car = new THREE.Group(); car.position.set(150, 0, 0); scene.add(car);
  const steel = lam({ color: '#b9bbbd', map: brushed });
  plane(car, lam({ color: '#3a3836' }), 1.6, 1.6, 0, 0.001, 0, 0, -Math.PI / 2);
  plane(car, lam({ color: '#d9d9d6' }), 1.6, 1.6, 0, 2.4, 0, 0, Math.PI / 2);
  plane(car, steel, 1.6, 2.4, 0, 1.2, .8, Math.PI);                // back wall
  plane(car, steel, 1.6, 2.4, -.8, 1.2, 0, Math.PI / 2); plane(car, steel, 1.6, 2.4, .8, 1.2, 0, -Math.PI / 2);
  // front wall, around a 0.9 m opening
  box(car, steel, -.8, 0, -.82, -.45, 2.4, -.8); box(car, steel, .45, 0, -.82, .8, 2.4, -.8); box(car, steel, -.45, 2.15, -.82, .45, 2.4, -.8);
  out.carDoors = liftDoors(car, 0, -.83, 0, .9, 2.15);
  out.carInd = makeIndicator(car, 0, 2.27, -.79, 0, .22, .11);
  const panel = canvasTex(128, 320, (x, w, h) => { x.fillStyle = '#8d8f91'; x.fillRect(0, 0, w, h); x.fillStyle = '#e8e4d8'; x.font = "600 22px 'Plex Thai'"; x.textAlign = 'center'; x.textBaseline = 'middle';
    for (let i = 0; i < 12; i++) { const c = i % 2, r = Math.floor(i / 2); x.beginPath(); x.arc(40 + c * 48, 40 + r * 44, 17, 0, 7); x.fillStyle = '#d6d2c6'; x.fill(); x.fillStyle = '#222'; x.fillText(String(12 - i - (i % 2 ? -1 : 1) + (i % 2 ? -1 : 1)), 40 + c * 48, 41 + r * 44); } });
  plane(car, lam({ map: panel }), .14, .35, .62, 1.15, -.795, 0);
  box(car, lam({ color: '#8a8c8e' }), -.78, .9, -.6, -.74, .94, .6); box(car, lam({ color: '#8a8c8e' }), -.6, .9, .74, .6, .94, .78);
  plane(car, new THREE.MeshBasicMaterial({ color: '#fffef8' }), .9, .5, 0, 2.395, .1, 0, Math.PI / 2);
  out.carLight = new THREE.PointLight('#fff8ee', 3.2, 4, 2); out.carLight.position.set(0, 2.25, .1); car.add(out.carLight);
  out.carLightPanel = car.children[car.children.length - 2];
  // floor 13, beyond the doors: an old, unfinished corridor; one weak bulb far away
  const f13 = new THREE.Group(); f13.position.set(150, 0, 0); scene.add(f13);
  room(f13, -1.1, 1.1, -12, -.84, 2.6, lam({ map: stain('#8a8478') }), lam({ map: stain('#5a554c') }), lam({ map: stain('#6e695f') }));
  out.f13Bulb = new THREE.PointLight('#ffcf8a', 14, 14, 1.4); out.f13Bulb.position.set(.2, 2.2, -8.5); f13.add(out.f13Bulb);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffe2b0' })); bulb.position.set(.2, 2.2, -8.5); f13.add(bulb);
  out.f13BulbMesh = bulb;
  { const L = new THREE.PointLight('#d8d0c0', 6, 7, 1.6); L.position.set(-.5, 2.3, -3.4); f13.add(L); }   // a second, weaker lamp nearer the doors, so her outline reads against the walls
  for (const [z, s] of [[-3.2, 1], [-6.0, -1], [-9.0, 1]]) plane(f13, lam({ color: '#3b2f25' }), .9, 2.05, s * 1.095, 1.025, z, -s * Math.PI / 2);
  out.f13 = f13;
  out.cam4 = { pos: [149.35, 2.3, .68], look: [150.1, 1.05, -1.6], fov: 76 };

  // the woman (silhouette billboard, the same drawing as the dormitory series)
  const PX = 300, Wm = 1.4, Hm = 2.4;
  const cv = document.createElement('canvas'); cv.width = Wm * PX; cv.height = Hm * PX;
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const her = new THREE.Mesh(new THREE.PlaneGeometry(Wm, Hm), new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: .5, color: '#0a0909' }));
  her.geometry.translate(0, Hm / 2, 0); scene.add(her);
  const ctx = cv.getContext('2d');
  her.pose = (sway = 0, tilt = .28) => { ctx.clearRect(0, 0, cv.width, cv.height); ctx.save(); ctx.translate(cv.width / 2, cv.height - 4); drawThing(ctx, PX * .92, { sway, tilt, color: '#000' }); ctx.restore(); tex.needsUpdate = true; };
  her.pose(0); her.visible = false;
  out.her = her;
  return out;
}
