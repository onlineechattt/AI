// What-If Flat buildings, 2D: a Thai stilt house (เรือนไทย) in front elevation, drawn in the style's flat language with the real
// proportions of the 3D set in demo/detail/blender/sample_village.py (6 x 4.2 m, floor 2.3 m up, a steep gable with curled finials):
// clay-tile roof (rows and columns of tiles), teak walls with vertical boards, two windows with open shutters and a door, a porch
// with a railing, posts on stone footings, stairs, a water jar and a hammock under the house. Flat fills, one shadow plane per form
// (right side, away from the light), no outlines. thaiHouse(c, x, y, s, o): (x, y) = the ground at the centre; s = 1 is ~420 px wide.
// o = { lamp 0..1 (windows glow), night 0..1 (cool tint over the whole house) }
import { rr, poly, shade, glow, lerp } from './engine.js';

const K = { roof: '#b8553a', roofD: '#8e3d2a', roofL: '#cd6c4c', wood: '#a56a3f', woodL: '#c18a55', woodD: '#6b4328', plank: '#8a5632', post: '#7a4c2e', stone: '#9a948a', glass: '#2a2230', jar: '#b5653b', jarD: '#8a4a2a' };

export function thaiHouse(c, x, y, s = 1, o = {}) {
  const lamp = o.lamp ?? 0, night = o.night ?? 0;
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(30,25,35,.2)'; c.beginPath(); c.ellipse(0, 2, 270, 20, 0, 0, 7); c.fill();                       // ground shadow
  // under the house: a dark gap with the jar, the hammock, firewood
  c.fillStyle = 'rgba(40,26,20,.55)'; c.fillRect(-182, -150, 364, 146);
  c.fillStyle = K.jar; c.beginPath(); c.ellipse(-100, -34, 24, 32, 0, 0, 7); c.fill(); shade(c, K.jarD, () => { c.beginPath(); c.ellipse(-90, -30, 22, 32, 0, 0, 7); }); c.fillStyle = K.jarD; c.beginPath(); c.ellipse(-100, -66, 15, 5, 0, 0, 7); c.fill();
  c.strokeStyle = K.woodL; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(50, -110); c.quadraticCurveTo(100, -60, 150, -110); c.stroke();
  for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? K.woodD : K.plank; rr(c, -170 + (i % 3) * 26, -8 - Math.floor(i / 3) * 14, 28, 12, 6); c.fill(); }
  for (const px of [-170, -56, 56, 170]) { c.fillStyle = K.stone; c.beginPath(); c.ellipse(px, -4, 17, 9, 0, 0, 7); c.fill(); c.fillStyle = K.post; c.fillRect(px - 7, -152, 14, 150); shade(c, K.woodD, () => { c.beginPath(); c.rect(px + 1, -152, 8, 150); }); }
  // floor, porch beam
  c.fillStyle = K.plank; c.fillRect(-196, -166, 392, 18); shade(c, K.woodD, () => { c.beginPath(); c.rect(-196, -156, 392, 8); });
  // the wall: vertical boards, two windows with open shutters, a door
  c.fillStyle = K.wood; c.fillRect(-168, -300, 336, 134); c.fillStyle = K.woodD; for (let i = 0; i < 24; i++) c.fillRect(-168 + i * 14 + 6, -300, 1.6, 134);
  shade(c, 'rgba(60,35,20,.28)', () => { c.beginPath(); c.rect(110, -300, 60, 134); });
  for (const wx of [-100, 100]) {
    c.fillStyle = K.glass; c.fillRect(wx - 36, -268, 72, 64); if (lamp) { c.fillStyle = `rgba(255,196,110,${.85 * lamp})`; c.fillRect(wx - 36, -268, 72, 64); glow(c, wx, -236, 90, '255,190,100', .5 * lamp); }
    c.fillStyle = K.woodL; c.fillRect(wx - 44, -272, 88, 6); c.fillRect(wx - 44, -204, 88, 6); rr(c, wx - 66, -270, 24, 68, 3); c.fill(); rr(c, wx + 42, -270, 24, 68, 3); c.fill();
    c.fillStyle = K.woodD; c.fillRect(wx - 2, -268, 4, 64); for (const sx of [-66, 42]) for (let i = 1; i < 4; i++) c.fillRect(wx + sx, -270 + i * 17, 24, 1.6);
  }
  c.fillStyle = K.glass; c.fillRect(-26, -296, 52, 130); if (lamp) { c.fillStyle = `rgba(255,196,110,${.7 * lamp})`; c.fillRect(-26, -296, 52, 130); }
  c.fillStyle = K.woodL; c.fillRect(-32, -302, 64, 8); c.fillRect(-32, -296, 6, 130); c.fillRect(26, -296, 6, 130);
  // the porch: a deck, a railing with balusters
  c.fillStyle = K.plank; c.fillRect(-190, -178, 380, 14); c.fillStyle = K.woodD; c.fillRect(-190, -192, 380, 9); for (let i = 0; i < 20; i++) c.fillRect(-184 + i * 19, -184, 6, 7); c.fillRect(-190, -232, 380, 7); for (let i = 0; i < 20; i++) c.fillRect(-184 + i * 19, -225, 5, 34);
  // stairs: a stringer and treads running down to the right
  c.fillStyle = K.woodD; poly(c, [[196, -166], [212, -166], [292, -4], [272, -4]]); c.fill(); c.fillStyle = K.woodL; for (let i = 1; i < 8; i++) { const k = i / 8; c.fillRect(lerp(200, 280, k) - 6, lerp(-166, -4, k) - 4, 30, 6); }
  // the roof: a trapezoid of clay tiles (clipped rows and columns), a shadow plane on the right, a ridge cap, barge boards, curled finials
  const R = [[-236, -296], [236, -296], [212, -418], [-212, -418]];
  poly(c, R); c.fillStyle = K.roof; c.fill(); shade(c, K.roofD, () => { c.beginPath(); c.rect(110, -430, 140, 140); });
  c.save(); poly(c, R); c.clip(); c.strokeStyle = K.roofD; c.lineWidth = 2; for (let i = 1; i < 9; i++) { const yy = -296 - i * 13.6; c.beginPath(); c.moveTo(-250, yy); c.lineTo(250, yy); c.stroke(); }
  c.strokeStyle = K.roofL; c.lineWidth = 2.4; for (let i = -12; i <= 12; i++) { c.beginPath(); c.moveTo(i * 20 - 2, -296); c.lineTo(i * 18 - 1, -420); c.stroke(); } c.restore();
  c.fillStyle = K.roofD; c.fillRect(-244, -302, 488, 10); c.fillStyle = K.woodD; c.fillRect(-214, -424, 428, 14);
  for (const sx of [-1, 1]) {
    c.fillStyle = K.woodD; c.beginPath(); c.moveTo(sx * 206, -420); c.bezierCurveTo(sx * 232, -444, sx * 238, -470, sx * 218, -498); c.bezierCurveTo(sx * 226, -468, sx * 214, -446, sx * 192, -424); c.closePath(); c.fill();
    c.strokeStyle = K.woodD; c.lineWidth = 6; c.beginPath(); c.moveTo(sx * 240, -292); c.lineTo(sx * 212, -420); c.stroke();
  }
  if (night) { c.fillStyle = `rgba(26,36,80,${.42 * night})`; poly(c, R); c.fill(); c.fillRect(-190, -300, 380, 296); }
  c.restore();
}
