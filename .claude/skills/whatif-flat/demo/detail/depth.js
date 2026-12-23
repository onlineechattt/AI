// What-If Flat · 2.5D Depth (STYLE.md §13): a multiplane camera with depth of field, haze by depth,
// soft key/rim light and cast shadows on the 2D puppets, light shafts, bloom and motes.
// A layer is authored in screen pixels as seen from the rest camera (x = y = z = 0); its depth z (> 0) decides
// how it scales and slides when the camera trucks (x, y) or dollies (z).
import { W, H, clamp, mulberry } from './engine.js';

const POOL = [];
function canvasAt(i, m = 0) {   // m: a margin on every side, so things authored just outside the frame are not cut off
  if (!POOL[i]) { const c = document.createElement('canvas'); c.width = W + 2 * m; c.height = H + 2 * m; POOL[i] = c; }
  const c = POOL[i], g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.filter = 'none'; g.clearRect(0, 0, c.width, c.height);
  return [c, g];
}
const FM = 900;   // figure canvas margin: a car driving in from off-frame is drawn whole, it never pops into view

// cam: { x, y, z, hy (horizon / vanishing y), f (px per world unit at depth 1), focus, ap (aperture), haze: 'r,g,b', hz (haze strength), roll }
export const camera = o => Object.assign({ x: 0, y: 0, z: 0, hy: 1200, f: 1000, focus: 4, ap: .5, haze: '200,210,230', hz: 0, roll: 0 }, o);
export function project(cam, z) {
  const d = Math.max(.05, z - cam.z), k = z / d;
  return { k, ox: W / 2 - cam.x * cam.f / d, oy: cam.hy - cam.y * cam.f / d };
}
export function blurAt(cam, z) {
  const d = Math.max(.05, z - cam.z), fd = Math.max(.05, cam.focus - cam.z);
  return Math.min(9, cam.ap * Math.abs(1 / d - 1 / fd) * 40);   // depth of field stays subtle; only close-ups and rack focus blur much
}

// draw a stack of layers far → near. layer: { z, draw(g), blur?: false, haze?: number override }
export function stage(ctx, cam, layers) {
  layers = [...layers].sort((a, b) => b.z - a.z);
  for (const L of layers) {
    if (L.z - cam.z < .15) continue;
    const { k, ox, oy } = project(cam, L.z), b = L.blur === false ? 0 : blurAt(cam, L.z);
    const hz = L.haze !== undefined ? L.haze : clamp(cam.hz * (L.z - cam.z) / 40, 0, .8);
    const place = g => { g.translate(ox, oy); if (cam.roll) g.rotate(cam.roll); g.scale(k, k); g.translate(-W / 2, -cam.hy); };
    if (b < .4 && hz < .01) { ctx.save(); place(ctx); L.draw(ctx); ctx.restore(); continue; }
    const [c, g] = canvasAt(0);
    g.save(); place(g); L.draw(g); g.restore();
    if (hz > .01) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(${cam.haze},${hz})`; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
    ctx.save(); if (b >= .4) ctx.filter = `blur(${b.toFixed(1)}px)`; ctx.drawImage(c, 0, 0); ctx.restore();
  }
}

export function occlude(g, o, box, ox, oy) {
  const { D, dw, dh, sx, sy, d, m = .6, fy = 1e9 } = o, lim = d - m;   // fy: rows below it (the soles, the ground just in front of the feet) are never erased
  const x0 = Math.max(0, Math.floor(box[0])), y0 = Math.max(0, Math.floor(box[1])), x1 = Math.min(dw / sx, Math.ceil(box[2])), y1 = Math.min(dh / sy, Math.ceil(Math.min(box[3], fy)));
  if (x1 <= x0 || y1 <= y0) return 0;
  let near = false;   // a quick pass on the depth plate: nothing nearer than the figure inside its box = nothing to do
  for (let y = Math.floor(y0 * sy); y < y1 * sy && !near; y += 2) for (let x = Math.floor(x0 * sx); x < x1 * sx; x += 2) if (D[y * dw + x] < lim) { near = true; break; }
  if (!near) return 0;
  const cw = x1 - x0, ch = y1 - y0, img = g.getImageData(x0 - ox, y0 - oy, cw, ch), px = img.data; let n = 0;
  for (let j = 0; j < ch; j++) { const dy = Math.min(dh - 1, Math.floor((y0 + j) * sy)) * dw;
    for (let i = 0; i < cw; i++) { const k = (j * cw + i) * 4 + 3; if (px[k] && D[dy + Math.min(dw - 1, Math.floor((x0 + i) * sx))] < lim) { px[k] = 0; n++; } } }
  g.putImageData(img, x0 - ox, y0 - oy); OCC.n += n; return n;
}
export const OCC = { n: 0 };   // pixels hidden this frame (film.js exports it for the check)

// a lit figure: fn(g) draws one character at its final place. light: { x, y (screen position of the key light),
// warm: 'r,g,b', cool: 'r,g,b', rim: 'r,g,b' | null, shadow: 0..1, foot: [x, y], len (cast shadow length factor) }
export function figure(ctx, light, fn, box) {
  const [x0, y0, x1, y1] = box || [0, 0, W, H];
  // the canvas is centred on the figure, not on the frame: on a wide pano plate (x up to 3240) a car or a runner far from
  // x = 540 was cut by the canvas edge in mid-frame. ox/oy shift the canvas; every drawImage below puts it back.
  const sx = Math.round((x0 + x1) / 2 - W / 2), sy = Math.round((y0 + y1) / 2 - H / 2), ox = sx - FM, oy = sy - FM;
  const [c, g] = canvasAt(11, FM);
  g.translate(-ox, -oy); fn(g);
  // auto-prevention : a 2D figure never shows through a 3D surface in front of it. light.occ = { D (depth in m,
  // Float32Array dw×dh, from the shot's _depth.png), dw, dh, sx, sy (depth px per layer px), d (the figure's mark depth), m (margin) }:
  // every figure pixel whose plate surface is nearer than d − m is erased before the shading, rim and outline are made from it.
  if (light.occ) occlude(g, light.occ, box || [0, 0, W, H], ox, oy);
  // contact shadows (STYLE §13.1 "Shadows obey physics"): each one lies ON the surface it falls on, away from the key light, tight and dark
  // where the body touches, wider and fainter with height; light.shadows = [{x, y, w, a, b}] built by the caller (film.js shadowSpecs)
  if (light.shadow && (light.shadows || light.foot) && !light.silhouette) {
    const specs = light.shadows || [{ x: light.foot[0], y: light.foot[1], w: Math.max(30, (x1 - x0) * .42), a: Math.min(.35, light.shadow) }];
    for (const sp of specs) { ctx.save(); ctx.globalAlpha = sp.a ?? Math.min(.35, light.shadow); ctx.filter = `blur(${(sp.b ?? Math.max(3, sp.w * .08)).toFixed(1)}px)`; ctx.fillStyle = '#0c0a14';
      ctx.beginPath(); ctx.ellipse(sp.x, sp.y, sp.w, sp.w * .2, 0, 0, 7); ctx.fill(); ctx.restore(); }
  }
  if (light.shadow && light.foot && light.silhouette) {
    const [fx, fy] = light.foot, dx = fx - light.x, sk = clamp(dx / 900, -1.6, 1.6);
    ctx.save(); ctx.globalAlpha = light.shadow; ctx.filter = 'brightness(0) blur(4px)';
    ctx.translate(fx, fy); ctx.transform(1, 0, sk * (light.len || 1), -(light.len || 1) * .32, 0, 0); ctx.translate(-fx, -fy);
    ctx.drawImage(c, ox, oy); ctx.restore();
  }
  // rim light: the silhouette in the rim colour, nudged toward the light, behind the figure
  if (light.rim) {
    const [c2, g2] = canvasAt(12, FM); g2.drawImage(c, 0, 0); g2.globalCompositeOperation = 'source-in'; g2.fillStyle = `rgb(${light.rim})`; g2.fillRect(0, 0, c2.width, c2.height);
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, a = Math.atan2(light.y - cy, light.x - cx);
    ctx.save(); ctx.globalAlpha = light.rimA || .9; ctx.drawImage(c2, Math.cos(a) * 4 + ox, Math.sin(a) * 4 + oy); ctx.restore();
  }
  // soft key shading across the figure: lit side warmer, far side cooler and darker (clipped to the figure)
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, a = Math.atan2(light.y - cy, light.x - cx), r = Math.max(x1 - x0, y1 - y0) / 2;
  const gr = g.createLinearGradient(cx + Math.cos(a) * r, cy + Math.sin(a) * r, cx - Math.cos(a) * r, cy - Math.sin(a) * r);
  gr.addColorStop(0, `rgba(${light.warm || '255,236,200'},${light.wa ?? .16})`); gr.addColorStop(.55, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(${light.cool || '40,40,90'},${light.ca ?? .26})`);
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = gr; g.fillRect(ox, oy, W + 2 * FM, H + 2 * FM); g.globalCompositeOperation = 'source-over';
  // ink outline (STYLE §16): the silhouette in a dark warm ink, drawn at eight offsets behind the figure
  if (light.outline) {
    const [c3, g3] = canvasAt(13, FM); g3.drawImage(c, 0, 0); g3.globalCompositeOperation = 'source-in'; g3.fillStyle = light.ink || 'rgba(32,22,30,.92)'; g3.fillRect(0, 0, c3.width, c3.height);
    const d = light.outline * (light.scale || 1);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ctx.drawImage(c3, ox + Math.cos(a) * d, oy + Math.sin(a) * d); }
  }
  ctx.drawImage(c, ox, oy);
}

// additive light: a bloom sprite, shafts, motes
export function bloom(ctx, x, y, r, rgb, a) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(.35, `rgba(${rgb},${a * .35})`); g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore();
}
export function shafts(ctx, x, y, ang, spread, len, t, rgb, a, n = 6, seed = 3) {
  const R = mulberry(seed); ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < n; i++) {
    const u = ang + (R() - .5) * spread, w = .02 + R() * .05, al = a * (.5 + .5 * Math.sin(t * (.4 + R() * .5) + i * 2));
    const g = ctx.createLinearGradient(x, y, x + Math.cos(u) * len, y + Math.sin(u) * len); g.addColorStop(0, `rgba(${rgb},${al})`); g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(u - w) * len, y + Math.sin(u - w) * len); ctx.lineTo(x + Math.cos(u + w) * len, y + Math.sin(u + w) * len); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
export function motes(ctx, t, seed, n, rgb, a = .5, x0 = 0, y0 = 0, w = W, h = H, size = 3) {
  const R = mulberry(seed); ctx.save();
  for (let i = 0; i < n; i++) {
    const px = x0 + ((R() * w + t * (8 + R() * 14)) % w), py = y0 + ((R() * h - t * (4 + R() * 10)) % h + h) % h, s = size * (.5 + R());
    ctx.fillStyle = `rgba(${rgb},${a * (.4 + .6 * Math.abs(Math.sin(t * .7 + i)))})`; ctx.beginPath(); ctx.arc(px, py, s, 0, 7); ctx.fill();
  }
  ctx.restore();
}
