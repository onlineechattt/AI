// The figure at the far end: a silhouette that is almost a person (wrong by 15–40 %): a long nightdress, hair to the waist,
// a neck too long and tilted, narrow high shoulders, arms hanging past the knees. Drawn as organic curves (Canvas2D) on a
// camera-facing billboard. The limb() helper is from the Lemo-Opuscar Liminal Found Footage demo (MIT); the design is new.
// Units: metres; origin = the ground between the feet. o = { sway: −1..1 slow body sway, tilt: head tilt (rad) }
const lerp = (a, b, t) => a + (b - a) * t;
const P = (x, y) => ({ x, y });
const mixP = (a, b, t) => P(lerp(a.x, b.x, t), lerp(a.y, b.y, t));
function limb(x, pts, widths, S) {
  x.lineCap = 'round'; x.lineJoin = 'round';
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], n = 10;
    for (let k = 0; k < n; k++) {
      const t0 = k / n, t1 = (k + 1) / n, p0 = mixP(a, b, t0), p1 = mixP(a, b, t1);
      x.lineWidth = lerp(widths[i], widths[i + 1], (t0 + t1) / 2) * S;
      x.beginPath(); x.moveTo(p0.x * S, -p0.y * S); x.lineTo(p1.x * S, -p1.y * S); x.stroke();
    }
  }
}
export function drawThing(x, S, o = {}) {
  const sw = (o.sway ?? 0) * .03, tilt = o.tilt ?? .28;
  x.save(); x.fillStyle = x.strokeStyle = o.color || '#0b0a09';
  const T = (px, py) => [(px + sw * py / 2.3) * S, -py * S];
  // bare feet / ankles under the hem
  for (const sd of [-1, 1]) limb(x, [P(sd * .07 + sw * .05, .2), P(sd * .075, .02)], [.06, .05], S);
  // nightdress: narrow at the shoulders, falling straight, hem slightly flared and uneven
  x.beginPath();
  x.moveTo(...T(-.14, 1.98));
  x.bezierCurveTo(...T(-.16, 1.6), ...T(-.17, .9), ...T(-.21, .2));
  x.lineTo(...T(-.12, .17)); x.lineTo(...T(-.02, .21)); x.lineTo(...T(.09, .16)); x.lineTo(...T(.2, .19));
  x.bezierCurveTo(...T(.17, .9), ...T(.16, 1.6), ...T(.14, 1.98));
  x.bezierCurveTo(...T(.1, 2.02), ...T(.05, 2.03), ...T(0, 2.03));
  x.bezierCurveTo(...T(-.05, 2.03), ...T(-.1, 2.02), ...T(-.14, 1.98));
  x.closePath(); x.fill();
  // neck: too long, leaning
  const nb = P(sw * .9, 2.0), nt = P(sw + Math.sin(tilt) * .12, 2.27);
  limb(x, [nb, mixP(nb, nt, .5), nt], [.07, .058, .055], S);
  // head (small), tilted further than the neck
  const hc = P(nt.x + Math.sin(tilt) * .07, nt.y + .08);
  x.save(); x.translate(hc.x * S, -hc.y * S); x.rotate(tilt * 1.1);
  x.beginPath(); x.ellipse(0, 0, .068 * S, .092 * S, 0, 0, 7); x.fill();
  x.restore();
  // hair: from the crown down over the face and both shoulders to the waist, strands at the ends
  x.beginPath();
  x.moveTo(...T(hc.x - .08, hc.y + .07));
  x.bezierCurveTo(...T(hc.x - .14, hc.y - .1), ...T(-.2, 1.8), ...T(-.19, 1.2));
  for (let k = 0; k <= 8; k++) { const u = k / 8; x.lineTo(...T(lerp(-.19, .19, u), 1.2 - .07 * Math.sin(u * 9.4) ** 2 - .05 * (k % 2))); }
  x.bezierCurveTo(...T(.2, 1.8), ...T(hc.x + .16, hc.y - .1), ...T(hc.x + .08, hc.y + .07));
  x.closePath(); x.fill();
  // arms: hanging past the knees, very thin, slightly forward of the dress
  for (const sd of [-1, 1]) {
    const sh = P(sd * .15 + sw, 1.95), el = P(sd * .2 + sw * .6, 1.36), wr = P(sd * .215 + sw * .3, .78);
    limb(x, [sh, el, wr], [.075, .05, .038], S);
    // long fingers, slightly curled
    for (const f of [-.018, -.006, .006, .018]) limb(x, [P(wr.x + f, wr.y - .02), P(wr.x + f * 1.4, wr.y - .17), P(wr.x + f * 1.2 + sd * .01, wr.y - .25)], [.016, .012, .008], S);
  }
  x.restore();
}
