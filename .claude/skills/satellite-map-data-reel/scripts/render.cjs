#!/usr/bin/env node
'use strict';
/**
 * 11. satellite-map-data-reel
 * REAL ESRI Satellite Basemap + REAL 77-Province Thailand GeoJSON + Animated Camera Zoom + Glowing Radar + Real Wikimedia Photo Pop-In
 */
const fs = require('fs');
const path = require('path');
const kit = require(path.resolve(__dirname, 'canvas_kit.cjs'));
kit.registerFonts([path.resolve(__dirname, '../assets')]);

let SAT_IMG = null;
let SAT_META = null;
let GEO = null;
const PHOTOS = {};

// Web Mercator projection matching exact ESRI tile coordinates in thailand_satellite_meta.json!
function latLonToSatPx(lat, lon) {
  const n = Math.pow(2, SAT_META.z);
  const xTile = ((lon + 180) / 360) * n;
  const latRad = (lat * Math.PI) / 180;
  const yTile = ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n;
  return {
    x: (xTile - SAT_META.x0) * 256,
    y: (yTile - SAT_META.y0) * 256,
  };
}

function getFeatureRings(feat) {
  const g = feat.geometry;
  if (g.type === 'Polygon') return [g.coordinates];
  if (g.type === 'MultiPolygon') return g.coordinates;
  return [];
}

function getFeatureCenter(feat) {
  let sx = 0, sy = 0, cnt = 0;
  for (const poly of getFeatureRings(feat)) {
    for (const pt of poly[0]) {
      const p = latLonToSatPx(pt[1], pt[0]);
      sx += p.x; sy += p.y; cnt++;
    }
  }
  return cnt ? { x: sx / cnt, y: sy / cnt } : { x: 512, y: 640 };
}

function findProvince(name) {
  if (!GEO) return null;
  const low = name.toLowerCase();
  return GEO.features.find((f) => {
    const p = f.properties || {};
    return Object.values(p).some((v) => typeof v === 'string' && v.toLowerCase().includes(low));
  });
}

function drawGooglyEyes(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  const lookX = Math.sin(t * 2.5) * 4;
  for (const ox of [-18, 18]) {
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.ellipse(ox, 0, 15, 19, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.arc(ox + lookX, 2, 7.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(ox + lookX - 2.5, -1, 2.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawScene(ctx, W, H, idx, u, localT, t, env, plan) {
  const sc = plan.scenes[idx];
  const cap = kit.getActiveCaption(plan, idx, t);

  // Determine smooth camera focus (center + zoom) on Thailand satellite map
  const defaultCam = { x: 525, y: 605, zoom: 1.05 };
  const targetCam = (() => {
    if (!sc.focus || sc.focus === 'all') return { x: 525, y: 605, zoom: 1.08 };
    const feat = findProvince(sc.focus);
    if (!feat) return defaultCam;
    const c = getFeatureCenter(feat);
    const z = sc.focus === 'Samut Songkhram' || sc.focus === 'Phuket' ? 2.45 : 1.75;
    return { x: c.x, y: c.y + 55, zoom: z };
  })();

  const prevFocus = idx > 0 ? plan.scenes[idx - 1].focus : 'all';
  const prevCam = (() => {
    if (!prevFocus || prevFocus === 'all') return defaultCam;
    const feat = findProvince(prevFocus);
    if (!feat) return defaultCam;
    const c = getFeatureCenter(feat);
    const z = prevFocus === 'Samut Songkhram' || prevFocus === 'Phuket' ? 2.45 : 1.75;
    return { x: c.x, y: c.y + 55, zoom: z };
  })();

  const cm = kit.easeInOutCubic(kit.clamp01(localT / 0.95));
  const camX = kit.lerp(prevCam.x, targetCam.x, cm);
  const camY = kit.lerp(prevCam.y, targetCam.y, cm);
  const camZ = kit.lerp(prevCam.zoom, targetCam.zoom, cm) + u * 0.05;

  // Draw Satellite Map + GeoJSON Borders in Camera Space
  ctx.save();
  ctx.fillStyle = '#07141d';
  ctx.fillRect(0, 0, W, H);
  ctx.translate(W / 2, H * 0.43);
  ctx.scale(camZ, camZ);
  ctx.translate(-camX, -camY);

  if (SAT_IMG) {
    ctx.drawImage(SAT_IMG, 0, 0);
  }
  // Subtle dark cinematic teal grading over satellite tiles so neon borders pop!
  ctx.fillStyle = 'rgba(6, 22, 32, 0.36)';
  ctx.fillRect(0, 0, SAT_META.width, SAT_META.height);

  // Draw all 77 Thailand provinces from real GeoJSON
  const hlNames = (sc.provinces || []).map((s) => s.toLowerCase());
  const hlCenters = [];
  for (const feat of GEO.features) {
    const pvals = Object.values(feat.properties || {}).filter((v) => typeof v === 'string').map((v) => v.toLowerCase());
    const isHl = hlNames.some((hn) => pvals.some((pv) => pv.includes(hn)));
    ctx.beginPath();
    for (const poly of getFeatureRings(feat)) {
      const ring = poly[0];
      ring.forEach((pt, pi) => {
        const px = latLonToSatPx(pt[1], pt[0]);
        if (pi === 0) ctx.moveTo(px.x, px.y); else ctx.lineTo(px.x, px.y);
      });
      ctx.closePath();
    }
    if (isHl) {
      ctx.fillStyle = 'rgba(249, 115, 22, 0.72)';
      ctx.fill();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.6 / camZ;
      ctx.stroke();
      hlCenters.push(getFeatureCenter(feat));
    } else {
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.42)';
      ctx.lineWidth = 1.1 / camZ;
      ctx.stroke();
    }
  }

  // Pulsing golden dashed radar circle + cute map eyes on primary province
  if (hlCenters.length) {
    const hc = hlCenters[0];
    const rad = (58 + Math.sin(t * 4) * 6) / camZ;
    ctx.save();
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 3 / camZ;
    ctx.setLineDash([10 / camZ, 7 / camZ]);
    ctx.beginPath(); ctx.arc(hc.x, hc.y, rad, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Cute animated map eyes flanking the highlighted province
    ctx.save();
    ctx.translate(hc.x - 42 / camZ, hc.y + 8 / camZ);
    ctx.scale(1 / camZ, 1 / camZ);
    drawGooglyEyes(ctx, 0, 0, t);
    ctx.restore();
  }
  ctx.restore();

  // Top & Bottom Dark Cinema Vignettes for crisp text legibility
  const topV = ctx.createLinearGradient(0, 0, 0, 290);
  topV.addColorStop(0, 'rgba(4,10,16,0.92)');
  topV.addColorStop(1, 'rgba(4,10,16,0)');
  ctx.fillStyle = topV; ctx.fillRect(0, 0, W, 290);

  const botV = ctx.createLinearGradient(0, H - 560, 0, H);
  botV.addColorStop(0, 'rgba(4,10,16,0)');
  botV.addColorStop(0.55, 'rgba(4,10,16,0.88)');
  botV.addColorStop(1, 'rgba(4,10,16,0.98)');
  ctx.fillStyle = botV; ctx.fillRect(0, H - 560, W, 560);

  // Top Glowing Category Pill + Bold Headline (Signature ref_11!)
  ctx.save();
  ctx.font = '700 22px Prompt, sans-serif';
  const pw = Math.min(W - 96, ctx.measureText(sc.topPill || '').width + 44);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
  kit.rrect(ctx, (W - pw) / 2, 76, pw, 42, 21); ctx.fill();
  ctx.strokeStyle = '#34d399'; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.fillStyle = '#fde047'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(sc.topPill || '', W / 2, 97);

  ctx.font = '800 34px Prompt, Kanit, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#020617'; ctx.lineWidth = 6; ctx.lineJoin = 'round';
  ctx.strokeText(sc.topTitle || '', W / 2, 152);
  ctx.fillText(sc.topTitle || '', W / 2, 152);
  ctx.restore();

  // Data Callout Pill floating in upper-middle right
  if (sc.callout) {
    ctx.save();
    ctx.font = '700 21px Prompt, sans-serif';
    const cw = Math.min(360, ctx.measureText(sc.callout).width + 38);
    ctx.fillStyle = 'rgba(15,23,42,0.9)';
    kit.rrect(ctx, W - cw - 36, 214, cw, 44, 12); ctx.fill();
    ctx.strokeStyle = '#fb923c'; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.fillStyle = '#fed7aa'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(sc.callout, W - cw / 2 - 36, 236);
    ctx.restore();
  }

  // Real Wikimedia Commons Photo Pop-In Card at Lower Center (Signature ref_11!)
  const pImg = PHOTOS[sc.photo];
  if (pImg) {
    const pop = kit.easeOutBack(kit.clamp01(localT / 0.45));
    ctx.save();
    ctx.translate(W / 2, 810);
    ctx.scale(0.88 + 0.12 * pop, 0.88 + 0.12 * pop);
    const pw2 = 380, ph2 = 230;
    ctx.shadowColor = 'rgba(0,0,0,0.65)'; ctx.shadowBlur = 26;
    ctx.fillStyle = '#0f172a';
    kit.rrect(ctx, -pw2 / 2 - 6, -ph2 / 2 - 6, pw2 + 12, ph2 + 12, 22); ctx.fill();
    ctx.shadowBlur = 0;
    kit.drawPhotoCover(ctx, pImg, -pw2 / 2, -ph2 / 2, pw2, ph2, 16, 1.02 + u * 0.06);
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
    kit.rrect(ctx, -pw2 / 2, -ph2 / 2, pw2, ph2, 16); ctx.stroke();
    ctx.restore();

    // Small photo caption pill right under image
    ctx.save();
    ctx.font = '600 18px Prompt, sans-serif';
    const capW = Math.min(W - 84, ctx.measureText(sc.photoCaption || '').width + 36);
    ctx.fillStyle = 'rgba(15,23,42,0.92)';
    kit.rrect(ctx, (W - capW) / 2, 938, capW, 34, 17); ctx.fill();
    ctx.strokeStyle = 'rgba(250,204,21,0.5)'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = '#fef08a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(sc.photoCaption || '', W / 2, 955);
    ctx.restore();
  }

  // Chunky Bold White/Yellow Kinetic Subtitles at Bottom (Signature ref_11!)
  if (cap) {
    ctx.save();
    const font = '800 33px Kanit, Prompt, sans-serif';
    ctx.font = font;
    const lines = kit.wrapThai(ctx, cap.text, W - 56);
    lines.forEach((ln, li) => {
      kit.drawHighlightedText(ctx, ln, cap.highlight, W / 2, 1042 + li * 46, font, '#ffffff', '#facc15', '#020617', 8);
    });
    ctx.restore();
  }
}

async function main() {
  const plan = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  const photoDir = path.resolve(__dirname, '../photos');
  SAT_IMG = await kit.loadImage(path.join(photoDir, 'thailand_satellite.jpg'));
  SAT_META = JSON.parse(fs.readFileSync(path.join(photoDir, 'thailand_satellite_meta.json'), 'utf8'));
  const geoPath = path.resolve(__dirname, '../../../ai-hub-studio/data/thailand/thailand_provinces.geojson');
  GEO = JSON.parse(fs.readFileSync(geoPath, 'utf8'));
  for (const k of ['bangkok', 'chiangmai', 'korat', 'samutsongkhram', 'phuket']) {
    const fp = path.join(photoDir, `${k}.jpg`);
    if (fs.existsSync(fp)) PHOTOS[k] = await kit.loadImage(fp);
  }
  await kit.renderToMp4({ plan, outMp4: process.argv[3], drawScene, previewPath: process.argv[4] || null, previewSceneIdx: 1, lightWatermark: false });
  console.log('RENDERED:', process.argv[3]);
}
main().catch((e) => { console.error(e); process.exit(1); });
