// What-If Flat puppet rig v3 (anime-1, 2026-11-04; STYLE.md §16). The same flat puppet family as rig_cast2.js, rebuilt so that
// no two characters look alike: faces from traits (head shape, eyes, brows, nose, mouth, extras), bodies (thin / normal / fat /
// muscular), ages (kid / teen / adult / elder), heights; more emotions; many acting poses; and act(), an eased pose timeline with
// anticipation, overshoot, follow-through and non-repeating idle life. person(ctx, x, y, sc, o) keeps the old options.
import { C, rr, poly, shade, groundShadow } from './engine.js';
import { lerp, clamp } from '/core/lib.js';

const rgb = h => { if (h[0] !== '#') return h.match(/\d+/g).slice(0, 3).map(Number); const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
export const dk = (h, f = .78) => { const [r, g, b] = rgb(h); return `rgb(${r * f | 0},${g * f | 0},${b * f | 0})`; };
export const lt = (h, f = .25) => { const [r, g, b] = rgb(h); return `rgb(${r + (255 - r) * f | 0},${g + (255 - g) * f | 0},${b + (255 - b) * f | 0})`; };

// ---------------------------------------------------------------- body plans
export const AGE = {
  kid: { leg: .62, torso: .72, arm: .7, head: 35, neck: .55, stoop: 0 },
  teen: { leg: .97, torso: .95, arm: .96, head: 31.5, neck: 1, stoop: 0 },
  adult: { leg: 1, torso: 1, arm: 1, head: 31, neck: 1, stoop: 0 },
  elder: { leg: .94, torso: .96, arm: .96, head: 31, neck: .85, stoop: .1 },
};
export const BUILD = {
  thin: { tw: .8, lw: .8, belly: 0 },
  normal: { tw: 1, lw: 1, belly: 0 },
  fat: { tw: 1.46, lw: 1.36, belly: 1 },
  muscular: { tw: 1.22, lw: 1.3, belly: 0, chest: 1 },
};

// angle 0 = limb straight down; + = forward (toward facing). Ground at y = 0, ~340 tall at s = 1 for an adult.
function limb(ctx, x, y, a1, l1, a2, l2, w, c1, c2, endR, endC, kind, pocket) {
  const kx = x + Math.sin(a1) * l1, ky = y + Math.cos(a1) * l1, ex = kx + Math.sin(a2) * l2, ey = ky + Math.cos(a2) * l2;
  ctx.lineCap = 'round'; ctx.lineWidth = w;
  ctx.strokeStyle = c2; ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(ex, ey); ctx.stroke();
  ctx.strokeStyle = c1; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(kx, ky); ctx.stroke();
  if (kind === 'arm' && !pocket) {   // cuff, palm, three fingers and a thumb
    ctx.strokeStyle = dk(c1, .85); ctx.lineWidth = w + 2; ctx.beginPath(); ctx.moveTo(lerp(kx, ex, .08), lerp(ky, ey, .08)); ctx.lineTo(lerp(kx, ex, .02), lerp(ky, ey, .02)); ctx.stroke();
    const ux = Math.sin(a2), uy = Math.cos(a2), vx = -uy, vy = ux;
    ctx.fillStyle = endC; ctx.beginPath(); ctx.ellipse(ex + ux * endR * .2, ey + uy * endR * .2, endR * .95, endR * .8, Math.atan2(uy, ux), 0, 7); ctx.fill();
    ctx.strokeStyle = endC; ctx.lineCap = 'round'; ctx.lineWidth = endR * .52;
    for (const k of [-.55, 0, .55]) { const bx = ex + ux * endR * .7 + vx * k * endR, by = ey + uy * endR * .7 + vy * k * endR; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + ux * endR * .75, by + uy * endR * .75); ctx.stroke(); }
    ctx.lineWidth = endR * .5; ctx.beginPath(); ctx.moveTo(ex + vx * endR * .7, ey + vy * endR * .7); ctx.lineTo(ex + vx * endR * 1.15 + ux * endR * .45, ey + vy * endR * 1.15 + uy * endR * .45); ctx.stroke();
  } else if (kind === 'arm' && pocket) {   // the hand is in the pocket: the sleeve ends at the pocket slit
    ctx.strokeStyle = dk(c1, .8); ctx.lineWidth = w + 2; ctx.beginPath(); ctx.moveTo(lerp(kx, ex, .9), lerp(ky, ey, .9)); ctx.lineTo(ex, ey); ctx.stroke();
  } else if (kind === 'leg') {
    ctx.fillStyle = endC; ctx.beginPath(); ctx.ellipse(ex + endR * .5, ey, endR * 1.05, endR * .62, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#d8d2c4'; ctx.fillRect(ex - endR * .55, ey + endR * .3, endR * 2.1, endR * .3);
  }
  return [ex, ey, a2];
}

// ---------------------------------------------------------------- poses
// P: l / k legs (near, far), ar / el arms, bob (px down), lean (rad), head (rad), pocket [near, far] 0..1, sit 0..1
export function pose(kind, ph = 0) {
  const s = Math.sin(ph), c = Math.cos(ph), s2 = Math.sin(ph * 2);
  const P = (o) => Object.assign({ l: [.05, -.07], k: [.06, .1], ar: [.1, -.12], el: [.18, .25], ar2: [.3, -.25], el2: [.35, .4], bob: 0, lean: 0, head: -.05, pocket: [0, 0], sit: 0, fs: [1, 1] }, o);
  const SIT = { l: [1.5, 1.42], k: [1.5, 1.42], bob: 62, sit: 1 };
  switch (kind) {
    case 'run': return P({ l: [.95 * s, -.95 * s], k: [.25 + 1.3 * Math.max(0, -c), .25 + 1.3 * Math.max(0, c)], ar: [-1.0 * s, 1.0 * s], el: [1.5, 1.5], bob: -Math.abs(c) * 14, lean: .2 + .03 * s2, head: -.08 + .04 * Math.sin(ph * 2 - .6) });
    case 'jog': return P({ l: [.48 * s, -.48 * s], k: [.3 + .7 * Math.max(0, -c), .3 + .7 * Math.max(0, c)], ar: [-.9 * s, .9 * s], el: [1.4, 1.4], lean: .12, head: -.04 + .02 * s2 });   // a run whose feet stay under the body (planted: no 20 % bounce)
    case 'walk': return P({ l: [.45 * s, -.45 * s], k: [.15 + .45 * Math.max(0, -c), .15 + .45 * Math.max(0, c)], ar: [-.4 * s, .4 * s], el: [.3, .3], bob: -Math.abs(c) * 7, lean: .04 + .015 * s2, head: .02 * s2 });
    case 'recoil': return P({ l: [.18, -.32], k: [.12, .28], ar: [2.0, 2.3], el: [1.25, 1.05], lean: -.16, head: -.18 });
    case 'point': return P({ l: [.18, -.14], k: [.05, .1], ar: [1.5, .2], el: [-.1, .4], lean: .04, head: 0 });
    case 'finger': return P({ l: [.1, -.1], k: [.05, .08], ar: [.1, 3.45], el: [.2, .25], lean: -.02, head: -.04 });
    case 'raise': return P({ ar: [.1, 3.5], el: [.2, .1], lean: -.03, head: -.12 });
    case 'cheer': return P({ l: [.12, -.14], k: [.05, .08], ar: [2.6 + .25 * s, 2.4 - .25 * s], el: [.3 + .2 * c, .3 - .2 * c], bob: -Math.abs(s) * 16, lean: -.04, head: -.15 });
    case 'read': return P({ ar: [.9, .7], el: [1.2, 1.3], lean: .04, head: .28 });
    case 'hold': return P({ ar: [.75, .6], el: [1.05, 1.1], lean: .02, head: .18 });                  // holds a paper or a phone in front
    case 'crouch': return P({ l: [1.2, .9], k: [2.0, 1.8], ar: [.9, .6], el: [.9, 1.0], bob: 70, lean: .32, head: .2 });
    case 'shrug': return P({ ar: [.5, -.4], el: [1.6, 1.4], head: .1 });
    case 'think': return P({ ar: [1.5, -.05], el: [1.9, .5], fs: [.8, 1], lean: -.02, head: .12 });               // hand on the chin
    case 'pocket': return P({ ar: [-.15, -.22], el: [.55, .5], pocket: [1, 1], lean: -.01, head: -.02 });   // both hands in the pockets
    case 'chess': return P({ ar: [.85, -.22], el: [1.75, .5], pocket: [0, 1], head: .02 });            // one hand up holding a piece, one in the pocket
    case 'pray': return P({ ar: [.2, .3], el: [2.7, 2.6], fs: [.9, .9], lean: .05, head: .22 });
    case 'armsCross': return P({ ar: [.3, .4], el: [1.35, 1.3], fs: [.45, .45], lean: -.03, head: -.06 });
    case 'scratch': return P({ ar: [.1, 3.3], el: [.2, .5], fs: [1, .7], head: .12 });                            // scratches the back of the head
    case 'facepalm': return P({ ar: [1.15, -.1], el: [2.05, .3], lean: .1, head: .3 });
    case 'gasp': return P({ ar: [1.45, 1.35], el: [1.95, 2.0], fs: [.8, .8], lean: -.08, head: -.12 });
    case 'whisper': return P({ ar: [1.5, -.1], el: [1.9, .3], fs: [.75, 1], lean: .16, head: .12 });
    case 'catch': return P({ ar: [1.45, -.15], el: [.15, .3], lean: .06, head: .05 });                 // snaps a hand forward
    case 'slump': return P({ ar: [.25, .2], el: [.3, .3], bob: 6, lean: .22, head: .34 });
    case 'stretch': return P({ ar: [2.95, 2.85], el: [.05, .1], lean: -.06, head: -.25 });
    case 'fist': return P({ ar: [.9, -.1], el: [1.9, .3], lean: .05, head: -.05 });                    // a fist raised in resolve
    case 'sit': return P(Object.assign({}, SIT, { ar: [.35, .25], el: [.6, .5], head: .02 }));
    case 'sitWrite': return P(Object.assign({}, SIT, { ar: [.55, .5], el: [1.0 + .05 * Math.sin(ph * 7), 1.0], lean: .18, head: .4 }));
    case 'sitThink': return P(Object.assign({}, SIT, { ar: [.55, .5], el: [2.35, 1.0], lean: .12, head: .2 }));
    case 'sitPanic': return P(Object.assign({}, SIT, { ar: [2.4, 2.3], el: [1.6, 1.7], lean: .1, head: .25 }));   // hands on the head
    case 'sitSlump': return P(Object.assign({}, SIT, { ar: [1.25, 1.2], el: [.6, .6], lean: .62, head: .55 }));    // head down on the desk
    case 'sitBlank': return P(Object.assign({}, SIT, { ar: [.5, .45], el: [1.0, 1.0], lean: .04, head: .02 }));    // upright, hands on the desk
    case 'sitWhisper': return P(Object.assign({}, SIT, { ar: [.75, .5], el: [2.25, 1.0], lean: .26, head: .14 }));
    case 'sitCatch': return P(Object.assign({}, SIT, { ar: [1.0, .5], el: [.05, 1.0], lean: .1, head: .3 }));
    case 'sitChess': return P(Object.assign({}, SIT, { ar: [1.05, .5], el: [1.6, 1.0], lean: .02, head: .02 }));             // seated, a chess piece raised
    case 'sitErase': return P(Object.assign({}, SIT, { ar: [.6 + .06 * Math.sin(ph * 9), .5], el: [.95, 1.0], lean: .2, head: .42 }));   // rubbing out answers
    case 'type': return P(Object.assign({}, SIT, { ar: [.45, .5], el: [1.1 + .04 * Math.sin(ph * 9), 1.05 + .04 * Math.cos(ph * 8)], lean: .1, head: .15 }));
    // ---- the fight (EP.2): Extra arm channels ar2 and el2 enable four-armed poses.
    case 'stance': return P({ l: [.38, -.32], k: [.32, .46], ar: [1.15, .85], el: [1.0, 1.25], ar2: [.75, .55], el2: [1.2, 1.3], bob: 16, lean: .1, head: -.02 });
    case 'palm': return P({ l: [.22, -.18], k: [.1, .16], ar: [1.55, .15], el: [-.05, .45], lean: -.03, head: -.04 });          // open-palm block
    case 'blue': return P({ l: [.3, -.25], k: [.18, .3], ar: [1.62, .35], el: [.02, .7], bob: 6, lean: .06, head: -.02 });      // a hand thrust forward, the orb at the fingertips
    case 'red': return P({ l: [.34, -.3], k: [.2, .34], ar: [1.5, 1.05], el: [.05, 1.45], fs: [1, .7], bob: 8, lean: .08, head: -.04 });   // two fingers forward, the other hand at the chest
    case 'purple': return P({ l: [.3, -.36], k: [.4, .5], ar: [1.65, 1.5], el: [.0, .12], bob: 12, lean: .12, head: -.02 });    // both arms forward: the release
    case 'leap': return P({ l: [.75, -.15], k: [1.5, .55], ar: [2.75, 2.2], el: [.15, .35], bob: -8, lean: -.05, head: -.2 });  // the jump up after the Blue orb
    case 'float': return P({ l: [.18, -.28], k: [.45, .7], ar: [2.9, .5], el: [.1, .4], lean: -.02, head: -.1 });              // in the sky, one arm up at the Blue orb
    case 'sign': return P({ l: [.15, -.12], k: [.06, .1], ar: [1.05, 1.0], el: [1.65, 1.6], fs: [.62, .62], ar2: [.65, .5], el2: [1.3, 1.25], lean: .02, head: .06 });   // the domain's hand sign
    case 'slash': return P({ l: [.42, -.38], k: [.2, .5], ar: [2.5, .5], el: [.2, 1.1], ar2: [1.7, .1], el2: [.35, .6], bob: 10, lean: .16, head: .02 });             // a sweeping cut, all arms out
    case 'slash2': return P({ l: [.42, -.38], k: [.2, .5], ar: [.4, 1.9], el: [.9, .2], ar2: [.5, 1.6], el2: [.8, .3], bob: 10, lean: .2, head: .06 });                // the follow-through
    case 'laugh': return P({ l: [.18, -.16], k: [.06, .1], ar: [1.1, -.6], el: [.5, .3], ar2: [.75, -.45], el2: [.4, .35], lean: -.14, head: -.38 });   // head back, arms spread
    case 'loom': return P({ l: [.12, -.1], k: [.06, .1], ar: [.5, -.3], el: [.6, .4], ar2: [.3, -.15], el2: [.9, .7], lean: .06, head: .12 });             // standing over someone, arms loose
    case 'hurt': return P({ l: [.3, -.45], k: [.5, .2], ar: [.2, -.6], el: [1.2, .6], ar2: [.0, -.4], el2: [.9, .5], bob: 14, lean: -.22, head: -.25 });   // blown back
    case 'fuga': return P({ l: [.36, -.3], k: [.25, .42], ar: [1.62, 1.0], el: [.0, 1.6], ar2: [.9, .6], el2: [1.1, 1.2], bob: 8, lean: .06, head: -.02 });   // ฟูกะ: drawing a bow of fire
    case 'kneel': return P({ l: [1.45, 1.35], k: [2.85, 2.75], ar: [.55, .35], el: [.5, .55], bob: 116, lean: .26, head: .22 });                          // on his knees on the ground
    case 'kneelPray': return P({ l: [1.5, 1.4], k: [2.9, 2.8], ar: [.2, .3], el: [2.7, 2.6], fs: [.9, .9], bob: 118, lean: .05, head: -.3 });   // kneeling, face up to the sky
    // ---- Additional combat gestures
    case 'still': return P({ l: [.06, -.06], k: [.03, .05], ar: [.06, -.06], el: [.1, .12], lean: .01, head: .02 });                                   // cold: arms down, nothing moves
    case 'walkCold': return P({ l: [.3 * s, -.3 * s], k: [.1 + .3 * Math.max(0, -c), .1 + .3 * Math.max(0, c)], ar: [.06, -.06], el: [.1, .12], bob: -Math.abs(c) * 4, lean: .02, head: .03 });   // a slow walk, the arms not swinging
    case 'dismantle': return P({ l: [.08, -.08], k: [.03, .05], ar: [1.0, -.06], el: [1.75, .12], fs: [.86, 1], lean: .02, head: .02 });                // one hand up at the chest, a finger raised
    case 'grab': return P({ l: [.75, -.55], k: [.25, .8], ar: [1.5, -.3], el: [.0, .6], bob: 18, lean: .42, head: .08 });                              // lunging, the near arm straight out at the other's face
    case 'dragRun': return P({ l: [.95 * s, -.95 * s], k: [.25 + 1.3 * Math.max(0, -c), .25 + 1.3 * Math.max(0, c)], ar: [-1.02, .7], el: [-.08, 1.1], bob: 10 - Math.abs(c) * 12, lean: .44, head: -.12 });   // running bent forward, the near arm straight back and down, hauling the head along the ground behind him
    case 'dragged': return P({ l: [-.14 + .1 * s, .2 - .1 * s], k: [.12, .22], ar: [-.4 + .15 * s, .45], el: [.3, .25], ar2: [-.2, .6], el2: [.3, .2], lean: 0, head: -.05 });   // lying along the ground, limbs trailing (rotated by the film)
    case 'throwOut': return P({ l: [.5, -.55], k: [.2, .5], ar: [2.05, -.5], el: [.1, .5], bob: 12, lean: .3, head: .02 });                            // the arm thrown forward and up: letting go
    case 'punch0': return P({ l: [.5, -.5], k: [.42, .62], ar: [.55, .9], el: [1.75, 1.3], fs: [.8, .8], bob: 24, lean: .02, head: .06 });           // the fist chambered at the ribs
    case 'punch1': return P({ l: [.82, -.72], k: [.18, .5], ar: [1.57, -.5], el: [.0, 1.1], bob: 14, lean: .34, head: .02 });                          // the straight, the whole body behind it
    case 'upper0': return P({ l: [.45, -.3], k: [.4, .5], ar: [1.5, -.4], el: [1.35, 1.2], bob: 10, lean: .02, head: -.2 });                               // ready to rise
    case 'upper': return P({ l: [.55, -.35], k: [.3, .45], ar: [2.55, -.4], el: [.25, 1.2], bob: 2, lean: -.12, head: -.3 });                           // the rising punch
    case 'hurtAir': return P({ l: [.45, -.5], k: [.9, .4], ar: [.5, -.9], el: [.9, .5], ar2: [.2, -.7], el2: [.8, .6], lean: -.2, head: -.34 });         // blown through the air
    case 'cross4': return P({ l: [.36, -.3], k: [.32, .44], ar: [1.5, 1.3], el: [1.1, 1.3], ar2: [1.2, 1.0], el2: [1.2, 1.4], bob: 12, lean: .04, head: .0 });   // four arms crossed in front: a block
    case 'bloodHands': return P({ l: [.26, -.22], k: [.14, .22], ar: [1.1, 1.15], el: [1.05, .95], fs: [.72, .72], bob: 6, lean: .04, head: .16 });     // palms pressed together at the chest
    case 'bloodAim': return P({ l: [.42, -.36], k: [.2, .36], ar: [1.56, 1.18], el: [.0, .62], fs: [1, .9], bob: 10, lean: .1, head: .0 });              // two hands forward along one line: the shot
    case 'cutFire': return P({ l: [.32, -.28], k: [.12, .22], ar: [2.3, -.2], el: [.2, .35], lean: .02, head: -.04 });                                  // one arm thrown up across the fire
    case 'fallArm': return P({ l: [.3, -.42], k: [.6, .35], ar: [1.2, -.6], el: [.4, .7], lean: -.12, head: -.08 });                                    // falling, one arm gone
    case 'land': return P({ l: [.9, -.6], k: [1.6, 1.1], ar: [.5, -.8], el: [.7, .5], bob: 64, lean: .34, head: .04 });                                 // a three-point landing, knees bent
    case 'diveFist': return P({ l: [-.1, .14], k: [.2, .3], ar: [.0, .35], el: [.0, .4], lean: 0, head: .1 });                                           // straight as an arrow, the near fist leading (rotated by the film)
    case 'diveSide': return P({ l: [-.35, .4], k: [.95, .6], ar: [1.57, .9], el: [.0, .9], lean: .05, head: -.04 });                                // a flying punch seen from the side: the arm straight ahead, the legs trailing (the film leans the whole figure along the dive)
    case 'fallen': return P({ l: [.14, -.08], k: [.1, .2], ar: [.5, -.5], el: [.3, .3], ar2: [.3, -.3], el2: [.3, .3], lean: 0, head: .1 });              // lying where he fell (rotated by the film)
    // ---- the Gossip Hat (invent-1)
    case 'slapBack': return P({ l: [.2, -.18], k: [.08, .14], ar: [2.35, -.1], el: [.95, .35], lean: -.12, head: -.02 });   // the wind-up: the hand back behind the ear
    case 'slapHit': return P({ l: [.26, -.24], k: [.1, .2], ar: [1.45, -.25], el: [.22, .35], lean: .12, head: .02 });       // the follow-through: arm straight at the other mouth
    case 'slapped': return P({ l: [.14, -.26], k: [.05, .3], ar: [.45, .35], el: [.5, .4], bob: 5, lean: -.2, head: -.42 });   // the head snapped back
    case 'dizzy': return P({ l: [.1, -.12], k: [.06, .1], ar: [.3, .22], el: [.3, .3], bob: 4, lean: -.06 + .05 * Math.sin(ph * 3), head: -.1 + .1 * Math.sin(ph * 3 + 1) });   // swaying where she stands
    case 'bow': return P({ l: [1.5, 1.4], k: [2.9, 2.8], ar: [1.1, 1.0], el: [.75, .8], fs: [.9, .9], bob: 118, lean: .62, head: .55 });   // กราบ: on the knees, bent forward, the hands together
    case 'pat': return P({ l: [.14, -.12], k: [.05, .08], ar: [1.2, -.08], el: [.34, .28], lean: .05, head: .05 });           // a hand on the other one's shoulder
    case 'ear': return P({ l: [.55, .35], k: [1.0, .8], ar: [1.2, .3], el: [1.5, .5], bob: 40, lean: .34, head: .14 });        // crouched with an ear to the door
    case 'write': return P({ l: [.12, -.1], k: [.05, .08], ar: [1.85, -.1], el: [.25 + .05 * Math.sin(ph * 7), .3], lean: .02, head: -.04 });   // the arm up at the board
    case 'throw0': return P({ l: [.28, -.2], k: [.1, .22], ar: [2.75, -.2], el: [1.1, .4], lean: -.18, head: -.06 });         // the pestle back over the head
    case 'throw1': return P({ l: [.4, -.26], k: [.14, .3], ar: [1.25, -.3], el: [.15, .4], lean: .22, head: .04 });            // and thrown
    case 'cup': return P({ ar: [.9, -.05], el: [1.55, .3], lean: 0, head: 0 });                                               // a cup held at the chest
    case 'stir': return P({ ar: [.62 + .07 * Math.sin(ph * 5), -.08], el: [1.0, .3], lean: .1, head: .24 });                  // stirring a pot
    case 'lookup': return P({ ar: [.18, -.14], el: [.2, .24], lean: -.04, head: -.42 });                                      // the whole crowd, staring up at the roof
    default: return P({ ar: [.1, -.12], el: [.18, .25] });   // idle
  }
}
export function blend(a, b, k) {
  const L = (p, q) => Array.isArray(p) ? p.map((v, i) => lerp(v, q[i], k)) : lerp(p, q, k);
  const o = {}; for (const key in a) o[key] = key in b ? L(a[key], b[key]) : a[key]; return o;
}
// in-out with a small anticipation dip and overshoot (s ≈ 1.2: subtle; 0: plain ease)
export function backIO(u, s = 1.2) { const c = s * 1.525; return u < .5 ? (2 * u) ** 2 * ((c + 1) * 2 * u - c) / 2 : ((2 * u - 2) ** 2 * ((c + 1) * (u * 2 - 2) + c) + 2) / 2; }

// act: a keyed pose timeline. keys = [[t0, kind, {dur, ph (rate for cyclic kinds), over, P}], ...] in time order.
// Each key blends from the previous one over `dur` with backIO; the head lags 0.07 s and the arms 0.035 s (follow-through);
// idle life (breath, weight shift, small head and hand moves on incommensurate sines) is added on top unless idle = 0.
export function poseDelta(a, b) { let m = 0; for (const k of ['l', 'k', 'ar', 'el']) for (let i = 0; i < 2; i++) m = Math.max(m, Math.abs(a[k][i] - b[k][i])); return Math.max(m, Math.abs(a.lean - b.lean), Math.abs(a.head - b.head), Math.abs(a.bob - b.bob) / 60); }
export function act(t, keys, { seed = 0, idle = 1 } = {}) {
  const at = tt => {
    let j = 0; while (j + 1 < keys.length && keys[j + 1][0] <= tt) j++;
    const [t1, k1, o1 = {}] = keys[j], cur = o1.P || pose(k1, (o1.ph || 0) * tt);
    if (j === 0) return cur;
    const [, k0, o0 = {}] = keys[j - 1], P0 = o0.P || pose(k0, (o0.ph || 0) * tt);
    // a bigger move takes longer (so no joint jumps between frames): at least 0.3 s + 0.4 s per radian of the largest change
    const d = o1.snap || o1.lin ? (o1.dur ?? .28) : Math.max(o1.dur ?? .45, .3 + .4 * poseDelta(P0, cur)), u = clamp((tt - t1) / d, 0, 1);
    if (u >= 1) return cur;
    return blend(P0, cur, o1.lin ? u : backIO(u, o1.snap ? 0 : (o1.over ?? .7)));   // lin: an even move, for the fast hits of a fight (no overshoot, the joints never jump)
  };
  // copy: at() hands back the key's own P object when a key is held, and the idle life below adds to it: on a shared object it piled up frame after
  // frame
  const own = q => Object.assign({}, q, Object.fromEntries(Object.entries(q).filter(([, v]) => Array.isArray(v)).map(([k, v]) => [k, v.slice()])));
  const P = own(at(t)), Ph = at(t - .07), Pa = at(t - .035);
  P.head = Ph.head; P.ar = Pa.ar.slice(); P.el = Pa.el.slice();
  if (idle) {
    const n = (a, b, o = 0) => .6 * Math.sin(t * a + seed * 1.37 + o) + .4 * Math.sin(t * b + seed * 2.11 + o);
    P.bob += 1.4 * Math.sin(t * 1.85 + seed);                  // breath
    P.lean += .007 * n(.41, .67);                               // weight shift
    P.head += .028 * n(.73, 1.17, 1);                          // small head moves
    P.ar = P.ar.map((v, i) => v + .018 * n(.53 + i * .11, .97, i));
  }
  return P;
}
// which key is playing at t (for the motion check: cyclic gestures held too long)
export function actKind(t, keys) { let j = 0; while (j + 1 < keys.length && keys[j + 1][0] <= t) j++; return keys[j][1]; }

// ---------------------------------------------------------------- faces
// brows: [inner y, outer y]; lid: upper lid down 0..1; slant: angry lids; pupil radius; marks
const EMO = {
  neutral: { br: [-17, -17], lid: .1, pupil: 3.0 },
  calm: { br: [-18, -20], lid: .25, pupil: 3.0, blush: 1 },
  happy: { br: [-21, -19], lid: 0, squint: 1, pupil: 3.0, blush: 1 },
  smile: { br: [-19, -19], lid: .12, pupil: 3.0 },
  determined: { br: [-14, -20], lid: .15, pupil: 3.2, sparkle: 1 },
  worry: { br: [-21, -15], lid: .1, pupil: 2.8, sweat: 1 },
  nervous: { br: [-22, -16], lid: .05, pupil: 2.4, sweat: 2 },
  fear: { br: [-23, -15], lid: 0, pupil: 2.2, sweat: 1, wide: 1 },
  panic: { br: [-24, -14], lid: 0, pupil: 1.7, sweat: 2, wide: 1 },
  shock: { br: [-25, -21], lid: 0, pupil: 1.4, wide: 1, gloom: 1 },
  awe: { br: [-24, -22], lid: 0, pupil: 3.4, sparkle: 1, wide: 1 },
  angry: { br: [-12, -22], lid: .25, slant: 1, pupil: 2.6, vein: 1 },
  stern: { br: [-13, -19], lid: .35, slant: .5, pupil: 2.8 },
  sly: { br: [-15, -21], lid: .38, pupil: 3.0 },
  smug: { br: [-16, -22], lid: .42, pupil: 2.8 },
  blank: { br: [-18, -18], lid: .28, pupil: 2.6 },                // the expressionless genius: half lids, still, no marks
  focus: { br: [-14, -18], lid: .3, pupil: 2.4 },
  deadpan: { br: [-16, -16], lid: .5, pupil: 2.8, sweat: 1 },
  tired: { br: [-19, -15], lid: .55, pupil: 2.8, bags: 1 },
  cry: { br: [-22, -15], lid: .2, pupil: 3.0, tears: 1, blush: 1 },
  dizzy: { br: [-20, -16], lid: 0, pupil: 0, dizzy: 1 },
  excited: { br: [-24, -21], lid: 0, pupil: 3.3, sparkle: 1, wide: 1, blush: 1 },
  confused: { br: [-23, -13], lid: .15, pupil: 2.8, q: 1 },
  shy: { br: [-20, -17], lid: .4, pupil: 2.6, blush: 1, sweat: 1 },
  proud: { br: [-21, -22], lid: 0, squint: 1, pupil: 3, sparkle: 1 },
  pray: { br: [-21, -17], lid: 1, pupil: 3.0 },
  sleep: { br: [-17, -18], lid: 1, pupil: 3.0 },
  squeeze: { br: [-24, -13], lid: 1, pupil: 3.0, sweat: 2 },
};
const MOUTH = { neutral: 'line', calm: 'smile', happy: 'grin', smile: 'smile', determined: 'grit', worry: 'frown', nervous: 'wave', fear: 'o', panic: 'shout', shock: 'o', awe: 'o',
  angry: 'grit', stern: 'tight', sly: 'smirk', smug: 'smirk', blank: 'flat', focus: 'flat', deadpan: 'line', tired: 'frown', cry: 'wail', dizzy: 'wave', excited: 'grin',
  confused: 'wave', shy: 'smile', proud: 'grin', pray: 'line', sleep: 'line', squeeze: 'grit' };
// eye types: half-width, half-height, a lid that always sits a little down, the tilt of the outer corner (STYLE §16).
// Natural cartoon eyes: an almond outline, a large iris tucked under the upper lid, a thick upper lash line with a small tail,
// a faint lower lid, two highlights. The near eye (front of the 3/4 face) is a little narrower.
const EYES = {
  round: { rx: 8.2, ry: 8.8, lid: 0, tilt: 0 }, big: { rx: 9.0, ry: 10, lid: 0, tilt: 0 }, almond: { rx: 8.8, ry: 7.4, lid: .04, tilt: .1 },
  narrow: { rx: 8.8, ry: 6.0, lid: .08, tilt: .05 }, droopy: { rx: 8.4, ry: 7.8, lid: .12, tilt: -.16 }, sleepy: { rx: 8.4, ry: 8.2, lid: .2, tilt: -.05 },
  sharp: { rx: 9.0, ry: 6.8, lid: .08, tilt: .12 },
};
const BROW = { thin: 1.5, normal: 2.3, thick: 3.4 };
export const FACE0 = { shape: 'round', eyes: 'round', brow: 'normal', browArch: 0, browLen: 1, nose: 'line', mouth: 1, lip: 0, iris: '#5a3a28', lashes: 0,
  glasses: null, freckles: 0, mole: null, beard: null, earring: 0, cheeks: 0, wrinkles: 0, bangs: 0 };

// the head in 3/4 view (radius ≈ 31, facing +x): cranium, forehead, cheek and a soft rounded chin in ONE outline, so no chin
// sticks out of a circle . The shape changes the jaw, not where the eyes sit.
const JAW = { round: [29, 17, 26, 27, 13, 29], oval: [29, 15, 25, 28, 13, 31], long: [28, 16, 24, 31, 12, 34], square: [31, 19, 28, 27, 15, 29], heart: [30, 12, 23, 27, 11, 31] };
function headPath(ctx, shape, fat) {
  const [cx, cy, jx, jy, chx, chy] = JAW[shape] || JAW.round, f = fat ? 2.5 : 0;
  ctx.beginPath(); ctx.moveTo(-21, 22 + f * .4);
  ctx.bezierCurveTo(-35 - f, 10, -35 - f, -24, -14, -32);                                 // back of the head up to the crown
  ctx.bezierCurveTo(2, -38, 26, -32, 30 + f * .3, -12);                                    // crown over to the forehead
  ctx.bezierCurveTo(32 + f, -2, cx + f, cy - 6, cx + f * .6, cy);                          // brow down to the cheek
  ctx.bezierCurveTo(jx + 3 + f * .5, jy - 4, chx + 8, chy + f * .5, chx, chy + f * .5);    // cheek down to a soft chin
  ctx.bezierCurveTo(4, chy + 1 + f * .5, -10, 30 + f * .6, -21, 22 + f * .4);              // the jaw back to under the ear
  ctx.closePath();
}
function face(ctx, emo, t, seed, skin, mouthOpen, F, ageK) {
  const E = EMO[emo] || EMO.neutral, ET = EYES[F.eyes] || EYES.round, blink = ((t + seed * 1.7) % (3.3 + seed % 3 * .4)) < .1 && !E.dizzy;
  const big = ageK === 'kid' ? 1.1 : 1, ink = '#1d1517', lidBase = ET.lid;
  // where the eyes look: small saccades on noise (not a loop), toward +x by default
  const lookX = 1.5 + 1.0 * Math.sin(t * .9 + seed) * Math.sin(t * .37 + seed * 2), lookY = .4 * Math.sin(t * .61 + seed * 3);
  const almond = (rx, ry) => { ctx.beginPath(); ctx.moveTo(-rx, .5); ctx.bezierCurveTo(-rx * .55, -ry * 1.28, rx * .6, -ry * 1.25, rx, -.8); ctx.bezierCurveTo(rx * .55, ry * 1.0, -rx * .6, ry * 1.0, -rx, .5); ctx.closePath(); };
  for (const [ex, side] of [[6, 0], [24, 1]]) {
    const ry = (E.wide ? ET.ry * 1.16 : ET.ry) * big, rx = ET.rx * big * (side ? .9 : 1), tilt = ET.tilt * (side ? -1 : 1);
    if (blink || E.squint) {
      ctx.strokeStyle = ink; ctx.lineWidth = 2.8; ctx.lineCap = 'round'; ctx.beginPath();
      if (E.squint) { ctx.moveTo(ex - 7, 1); ctx.quadraticCurveTo(ex, -7, ex + 7, 1); } else { ctx.moveTo(ex - 7, -1); ctx.quadraticCurveTo(ex, 3, ex + 7, -1); }
      ctx.stroke(); continue;
    }
    const lid = clamp(E.lid + lidBase, 0, 1), sl = (E.slant || 0) * (side ? -1 : 1) * 3;
    ctx.save(); ctx.translate(ex, -2); ctx.rotate(tilt);
    almond(rx, ry); ctx.fillStyle = '#fdfbf7'; ctx.fill(); ctx.save(); ctx.clip();
    ctx.fillStyle = 'rgba(120,110,130,.18)'; ctx.fillRect(-rx - 2, -ry * 1.4, 2 * rx + 4, ry * .7);       // the lid's soft shadow on the white
    if (E.dizzy) { ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.beginPath(); for (let a = 0; a < 14; a += .3) { const r = a * .5; ctx.lineTo(Math.cos(a + t * 8) * r, Math.sin(a + t * 8) * r); } ctx.stroke(); }
    else {
      const ir = Math.min(ry * 1.02, rx * .7), px = lookX, py = lookY - ry * .12, pr = Math.max(1.4, E.pupil * .78);
      ctx.fillStyle = F.iris; ctx.beginPath(); ctx.arc(px, py, ir, 0, 7); ctx.fill();
      ctx.fillStyle = dk(F.iris, .55); ctx.beginPath(); ctx.ellipse(px, py - ir * .5, ir * 1.02, ir * .62, 0, 0, 7); ctx.fill();      // darker top under the lid
      ctx.fillStyle = lt(F.iris, .38); ctx.beginPath(); ctx.ellipse(px, py + ir * .55, ir * .62, ir * .32, 0, 0, 7); ctx.fill();     // light crescent at the bottom
      ctx.fillStyle = ink; ctx.beginPath(); ctx.arc(px, py, pr, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(px + ir * .34, py - ir * .38, ir * .3, ir * .24, -.4, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(px - ir * .35, py + ir * .35, ir * .12, 0, 7); ctx.fill();
      if (E.sparkle) { ctx.beginPath(); ctx.arc(px - ir * .1, py - ir * .55, ir * .14, 0, 7); ctx.fill(); }
    }
    if (lid > 0) { const d = ry * 1.6 * lid; ctx.fillStyle = skin; ctx.beginPath(); ctx.moveTo(-rx - 2, -ry * 1.4); ctx.lineTo(rx + 2, -ry * 1.4); ctx.lineTo(rx + 2, -ry * 1.15 + d - sl); ctx.quadraticCurveTo(0, -ry * 1.1 + d * 1.08, -rx - 2, -ry * 1.15 + d + sl); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    // the upper lash line (follows the lid) with a small tail at the outer corner, and a faint lower lid
    ctx.strokeStyle = ink; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (lid > .05) { const d = ry * 1.6 * lid; ctx.lineWidth = 2.8; ctx.beginPath(); ctx.moveTo(-rx - .5, -ry * 1.15 + d + sl + .4); ctx.quadraticCurveTo(0, -ry * 1.1 + d * 1.08, rx + .5, -ry * 1.15 + d - sl); ctx.stroke(); }
    else { ctx.lineWidth = 2.8; ctx.beginPath(); ctx.moveTo(-rx, .5); ctx.bezierCurveTo(-rx * .55, -ry * 1.28, rx * .6, -ry * 1.25, rx, -.8); ctx.stroke(); }
    ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(rx - .5, -1); ctx.lineTo(rx + 2.6, -2.6); ctx.stroke();
    ctx.strokeStyle = 'rgba(60,40,40,.35)'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(-rx * .5, ry * .8); ctx.quadraticCurveTo(rx * .2, ry * 1.0, rx * .8, ry * .45); ctx.stroke();
    if (F.lashes) { ctx.strokeStyle = ink; ctx.lineWidth = 1.5; for (const k of [.35, .7]) { const x = k * rx; ctx.beginPath(); ctx.moveTo(x, -ry * .95); ctx.lineTo(x + 2.2, -ry * 1.35); ctx.stroke(); } }
    if (E.bags || ageK === 'elder') { ctx.strokeStyle = 'rgba(120,70,60,.32)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(0, ry * .7, rx * .75, ry * .5, 0, .35, Math.PI - .35); ctx.stroke(); }
    ctx.restore();
  }
  // brows: thickness, arch and length from the face, height and angle from the emotion
  const bw = BROW[F.brow] || 2.4;
  for (const [ex, side] of [[6, 0], [24, 1]]) {
    const yi = E.br[0] - 3.5, yo = E.br[1] - 3.5, L = 8.5 * F.browLen, xi = side ? ex - L + .5 : ex + L - .5, xo = side ? ex + L + 1 : ex - L - 1, mx = (xi + xo) / 2, my = (yi + yo) / 2 - 2.5 * F.browArch;
    ctx.fillStyle = '#231a1c'; ctx.beginPath(); ctx.moveTo(xi, yi - bw); ctx.quadraticCurveTo(mx, my - bw * 1.1, xo, yo - bw * .6); ctx.lineTo(xo, yo + bw * .3); ctx.quadraticCurveTo(mx, my + bw * .7, xi, yi + bw); ctx.closePath(); ctx.fill();
  }
  // nose
  ctx.strokeStyle = 'rgba(120,60,45,.55)'; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.beginPath();
  if (F.nose === 'button') { ctx.arc(18, 6, 3, -.6, 2.4); }
  else if (F.nose === 'long') { ctx.moveTo(17, -4); ctx.quadraticCurveTo(23, 8, 16, 11); }
  else if (F.nose === 'wide') { ctx.moveTo(13, 9); ctx.quadraticCurveTo(18, 12, 23, 8); ctx.moveTo(19, 1); ctx.lineTo(21, 6); }
  else { ctx.moveTo(17, 2); ctx.quadraticCurveTo(21, 8, 16, 9); }
  ctx.stroke();
  // cheeks, freckles, mole, wrinkles
  if (F.cheeks || ageK === 'kid') { ctx.fillStyle = 'rgba(230,120,120,.22)'; ctx.beginPath(); ctx.ellipse(1, 10, 6, 3.5, 0, 0, 7); ctx.ellipse(28, 10, 5, 3.5, 0, 0, 7); ctx.fill(); }
  if (F.freckles) { ctx.fillStyle = 'rgba(150,80,50,.55)'; for (const [x, y] of [[0, 6], [3, 9], [-2, 10], [25, 6], [28, 9], [22, 10]]) { ctx.beginPath(); ctx.arc(x, y, 1.1, 0, 7); ctx.fill(); } }
  if (F.mole) { ctx.fillStyle = '#3a2422'; ctx.beginPath(); ctx.arc(F.mole[0], F.mole[1], 1.6, 0, 7); ctx.fill(); }
  if (F.wrinkles || ageK === 'elder') { ctx.strokeStyle = 'rgba(120,70,60,.4)'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(33, -6); ctx.lineTo(36, -3); ctx.moveTo(33, -1); ctx.lineTo(36, 0); ctx.moveTo(10, 12); ctx.quadraticCurveTo(8, 18, 10, 22); ctx.moveTo(-4, -26); ctx.lineTo(14, -27); ctx.stroke(); }
  // mouth (width from the face; the narrator's quoted lines open it through mouthOpen)
  const mw = F.mouth, mx = 15, my = 17, m = MOUTH[emo] || 'line', op = mouthOpen || 0;
  ctx.save(); ctx.translate(mx, my); ctx.scale(mw, 1); ctx.translate(-mx, -my);
  const open = (w, h) => { ctx.fillStyle = '#4a1f24'; ctx.beginPath(); ctx.ellipse(mx, my + h * .2, w, h, 0, 0, 7); ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = '#fff'; ctx.fillRect(mx - w, my - h * .8 - 2, w * 2, h * .45); ctx.fillStyle = '#d9787a'; ctx.beginPath(); ctx.ellipse(mx, my + h * .9, w * .7, h * .5, 0, 0, 7); ctx.fill(); ctx.restore(); };
  if (op > .2) open(4 + 5 * op, 3 + 6 * op);
  else if (m === 'shout') open(9, 10);
  else if (m === 'o') open(5.5, 6.5);
  else if (m === 'wail') open(8, 7);
  else if (m === 'grin') { ctx.fillStyle = '#4a1f24'; ctx.beginPath(); ctx.moveTo(mx - 10, my - 3); ctx.quadraticCurveTo(mx, my + 14, mx + 10, my - 3); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(mx - 8, my - 3, 16, 3.5); }
  else if (m === 'grit') { rr(ctx, mx - 9, my - 4, 18, 9, 3); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = '#4a1f24'; ctx.lineWidth = 1.6; ctx.stroke(); ctx.beginPath(); ctx.moveTo(mx - 9, my + .5); ctx.lineTo(mx + 9, my + .5); for (const x of [-4, 0, 4]) { ctx.moveTo(mx + x, my - 4); ctx.lineTo(mx + x, my + 5); } ctx.stroke(); }
  else {
    ctx.strokeStyle = '#7a3b3b'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath();
    if (m === 'smile') { ctx.moveTo(mx - 7, my - 1); ctx.quadraticCurveTo(mx, my + 6, mx + 7, my - 1); }
    else if (m === 'frown') { ctx.moveTo(mx - 7, my + 2); ctx.quadraticCurveTo(mx, my - 5, mx + 7, my + 2); }
    else if (m === 'smirk') { ctx.moveTo(mx - 7, my + 1); ctx.quadraticCurveTo(mx + 2, my + 5, mx + 9, my - 4); }
    else if (m === 'tight') { ctx.moveTo(mx - 7, my + 1); ctx.lineTo(mx + 7, my + 2); }
    else if (m === 'flat') { ctx.lineWidth = 2.4; ctx.moveTo(mx - 5, my + 1); ctx.lineTo(mx + 5, my + 1); }
    else if (m === 'wave') { ctx.moveTo(mx - 8, my); for (let i = 0; i < 4; i++) ctx.quadraticCurveTo(mx - 6 + i * 4, my + (i % 2 ? 3 : -3), mx - 4 + i * 4, my); }
    else { ctx.moveTo(mx - 6, my + 1); ctx.lineTo(mx + 6, my + 1); }
    ctx.stroke();
    if (F.lip) { ctx.strokeStyle = 'rgba(200,90,90,.45)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(mx - 4, my + 4); ctx.quadraticCurveTo(mx, my + 6, mx + 4, my + 4); ctx.stroke(); }
  }
  ctx.restore();
  // beard, glasses, earring
  if (F.beard === 'stubble') { ctx.fillStyle = 'rgba(60,45,40,.35)'; for (let i = 0; i < 40; i++) { const a = .1 + i * .07, r = 22 + (i * 13 % 7); ctx.fillRect(10 + Math.cos(a) * r * .7, 8 + Math.sin(a) * r * .6, 1.3, 1.3); } }
  if (F.beard === 'full') { ctx.fillStyle = F.beardC || '#4a3a34'; ctx.beginPath(); ctx.moveTo(-6, 6); ctx.quadraticCurveTo(0, 30, 16, 33); ctx.quadraticCurveTo(30, 30, 32, 12); ctx.quadraticCurveTo(24, 22, 15, 22); ctx.quadraticCurveTo(4, 22, -6, 6); ctx.fill(); }
  if (F.beard === 'mustache') { ctx.fillStyle = F.beardC || '#4a3a34'; ctx.beginPath(); ctx.ellipse(15, 12.5, 8, 2.8, 0, 0, 7); ctx.fill(); }
  if (F.glasses) {
    ctx.strokeStyle = F.glassesC || '#2b2a33'; ctx.lineWidth = 2.2;
    for (const ex of [6, 24]) { ctx.beginPath(); if (F.glasses === 'square') ctx.roundRect(ex - 9.5, -10, 19, 15, 3); else ctx.ellipse(ex, -2, 10, 9, 0, 0, 7); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(15.5, -3); ctx.lineTo(14.5, -3); ctx.moveTo(-3.5, -3); ctx.lineTo(-20, -5); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.25)'; for (const ex of [6, 24]) { ctx.beginPath(); ctx.ellipse(ex + 3, -6, 3, 1.6, -.5, 0, 7); ctx.fill(); }
  }
  if (F.earring) { ctx.fillStyle = '#e2c27a'; ctx.beginPath(); ctx.arc(-20, 13, 2.4, 0, 7); ctx.fill(); }
  // emotion marks
  if (E.blush) { ctx.fillStyle = 'rgba(230,120,120,.35)'; ctx.beginPath(); ctx.ellipse(0, 9, 6, 3.5, 0, 0, 7); ctx.ellipse(28, 9, 5, 3.5, 0, 0, 7); ctx.fill(); }
  if (E.sweat) for (let i = 0; i < E.sweat; i++) { const x = -24 + i * 7, y = -26 + i * 10; ctx.fillStyle = '#9fd3f0'; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 8, y + 14, x, y + 18); ctx.quadraticCurveTo(x - 8, y + 14, x, y); ctx.fill(); }
  if (E.tears) { ctx.fillStyle = 'rgba(159,211,240,.9)'; for (const ex of [6, 24]) { const k = (t * 2 + ex * .1) % 1; rr(ctx, ex - 2, 6, 4, 10 + 14 * k, 2); ctx.fill(); } }
  if (E.vein) { ctx.strokeStyle = C.red; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; const vx = -8, vy = -26; for (const [a, b, c2, d] of [[-6, -2, -1, -1], [1, -1, 6, -2], [-6, 2, -1, 1], [1, 1, 6, 2]]) { ctx.beginPath(); ctx.moveTo(vx + a, vy + b * 3); ctx.quadraticCurveTo(vx + (a + c2) / 2, vy, vx + c2, vy + d * 3); ctx.stroke(); } }
  if (E.gloom) { ctx.strokeStyle = 'rgba(80,90,150,.55)'; ctx.lineWidth = 2; for (let i = 0; i < 7; i++) { const x = -18 + i * 6; ctx.beginPath(); ctx.moveTo(x, -28); ctx.lineTo(x, -14 + (i % 3) * 3); ctx.stroke(); } }
  if (E.q) { ctx.save(); ctx.fillStyle = '#4f78b0'; ctx.font = '700 30px Kanit'; ctx.rotate(.15); ctx.fillText('?', 34, -34); ctx.restore(); }
}

// ---------------------------------------------------------------- hair (drawn over the back / top of the head)
function hair(ctx, style, col, front) {
  ctx.fillStyle = col;
  if (style === 'bald') { ctx.beginPath(); ctx.arc(0, -2, 32, Math.PI * .85, Math.PI * 1.05); ctx.arc(0, -2, 27, Math.PI * 1.05, Math.PI * .85, true); ctx.fill(); return; }
  if (!front) { ctx.beginPath(); ctx.arc(0, -2, 32.5, Math.PI * .8, Math.PI * 1.93); ctx.quadraticCurveTo(14, -20, 3, -13); ctx.lineTo(-6, -19); ctx.lineTo(-19, 3); ctx.closePath(); ctx.fill(); }
  if (style === 'spike') { poly(ctx, [[-24, -18], [-17, -44], [-8, -29], [0, -48], [8, -31], [19, -42], [24, -22], [12, -16], [0, -15]]); ctx.fill(); poly(ctx, [[18, -24], [30, -26], [22, -14]]); ctx.fill(); }
  if (style === 'messy') {   // the otaku: shaggy, a fringe over the brows, a tuft sticking up
    poly(ctx, [[-30, -10], [-36, -26], [-24, -36], [-12, -44], [0, -40], [10, -46], [22, -38], [30, -30], [34, -18], [26, -20], [30, -8], [20, -16], [14, -6], [8, -16], [2, -8], [-4, -18], [-12, -10]]); ctx.fill();
    poly(ctx, [[-2, -42], [4, -58], [8, -42]]); ctx.fill(); poly(ctx, [[-32, -6], [-38, 6], [-26, 2]]); ctx.fill();
  }
  if (style === 'side') {    // neat side part, the fringe swept across the forehead and over one eye corner, short at the back
    ctx.beginPath(); ctx.moveTo(-30, -6); ctx.quadraticCurveTo(-34, -34, -4, -38); ctx.quadraticCurveTo(26, -40, 34, -18); ctx.quadraticCurveTo(36, -6, 31, 2);
    ctx.quadraticCurveTo(28, -10, 25, -9); ctx.lineTo(19, -17); ctx.quadraticCurveTo(14, -12, 10, -11); ctx.lineTo(8, -19); ctx.quadraticCurveTo(0, -15, -6, -14); ctx.lineTo(-10, -21); ctx.quadraticCurveTo(-20, -12, -30, -6); ctx.fill();
    poly(ctx, [[-30, -6], [-38, 2], [-27, 4]]); ctx.fill(); poly(ctx, [[-24, -30], [-40, -30], [-30, -18]]); ctx.fill();
  }
  if (style === 'buzz') { ctx.beginPath(); ctx.arc(0, -2, 32.5, Math.PI * 1.02, Math.PI * 1.9); ctx.closePath(); ctx.fill(); }
  if (style === 'cowlick') { poly(ctx, [[-10, -30], [-2, -54], [5, -33]]); ctx.fill(); poly(ctx, [[2, -32], [16, -48], [14, -27]]); ctx.fill(); poly(ctx, [[12, -24], [30, -20], [24, -8], [20, -16], [16, -6], [12, -16]]); ctx.fill(); }
  if (style === 'curly') { for (const [x, y, r] of [[-26, -18, 10], [-16, -32, 11], [0, -38, 12], [16, -33, 11], [27, -20, 9], [-30, -2, 8], [22, -12, 7]]) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); } }
  if (style === 'bob') { ctx.beginPath(); ctx.moveTo(-34, 18); ctx.quadraticCurveTo(-40, -36, 0, -38); ctx.quadraticCurveTo(36, -38, 36, -12); ctx.lineTo(30, -12); ctx.quadraticCurveTo(20, -24, 8, -18); ctx.lineTo(-18, -16); ctx.quadraticCurveTo(-24, 0, -22, 18); ctx.closePath(); ctx.fill(); }
  if (style === 'ponytail') { ctx.beginPath(); ctx.moveTo(-28, -16); ctx.quadraticCurveTo(-58, -6, -50, 40); ctx.quadraticCurveTo(-40, 10, -26, 0); ctx.fill(); poly(ctx, [[12, -24], [30, -18], [22, -8], [12, -14]]); ctx.fill(); }
  if (style === 'bun') { ctx.beginPath(); ctx.arc(-27, -22, 14, 0, 7); ctx.fill(); }
  if (style === 'long') { ctx.beginPath(); ctx.moveTo(-30, -10); ctx.quadraticCurveTo(-44, 40, -30, 90); ctx.lineTo(-6, 88); ctx.quadraticCurveTo(-18, 40, -14, 0); ctx.closePath(); ctx.fill(); poly(ctx, [[10, -26], [30, -20], [26, -6], [14, -12]]); ctx.fill(); }
  if (style === 'swept') { poly(ctx, [[-28, -14], [-20, -40], [4, -46], [26, -38], [36, -24], [24, -22], [10, -26], [-6, -24]]); ctx.fill(); }   // slicked back (adults)
  // highlight and strands
  ctx.fillStyle = lt(col, .3); ctx.beginPath(); ctx.ellipse(-6, -26, 12, 3.6, -.3, 0, 7); ctx.fill();
  ctx.strokeStyle = dk(col, .7); ctx.lineWidth = 1.3; for (const [a, b] of [[-14, -6], [-4, -2], [6, 2]]) { ctx.beginPath(); ctx.moveTo(a, -30); ctx.quadraticCurveTo(a + 4, -22, b, -16); ctx.stroke(); }
}

// ---------------------------------------------------------------- props (held at the hand; fingers drawn over them)
export const along = (ctx, hx, hy, a) => { ctx.save(); ctx.translate(hx, hy); ctx.rotate(-a); };
export const PROPS = {
  cup(ctx, hx, hy) { ctx.save(); ctx.translate(hx + 8, hy - 8); ctx.fillStyle = '#f6f2e8'; poly(ctx, [[-10, -16], [10, -16], [7, 14], [-7, 14]]); ctx.fill(); ctx.fillStyle = '#3a2a22'; ctx.fillRect(-12, -20, 24, 5); ctx.fillStyle = '#c9a877'; ctx.fillRect(-8.6, -6, 17, 8); ctx.restore(); },
  pestle(ctx, hx, hy, a) { along(ctx, hx, hy, a); ctx.rotate(1.1); ctx.fillStyle = '#8a6442'; rr(ctx, -6, -46, 12, 62, 6); ctx.fill(); ctx.beginPath(); ctx.ellipse(0, -44, 10, 11, 0, 0, 7); ctx.fill(); ctx.restore(); },
  marker(ctx, hx, hy, a) { along(ctx, hx, hy, a); ctx.rotate(1.2); ctx.fillStyle = '#2f5fa0'; ctx.fillRect(-3.5, -24, 7, 34); ctx.fillStyle = '#1d1b22'; ctx.fillRect(-2, -30, 4, 7); ctx.restore(); },
  letter(ctx, hx, hy) { ctx.save(); ctx.translate(hx + 8, hy - 20); ctx.rotate(-.1); ctx.fillStyle = '#fbf8ee'; ctx.fillRect(-20, -14, 40, 28); ctx.strokeStyle = '#bdb6a6'; ctx.lineWidth = 1.4; ctx.strokeRect(-20, -14, 40, 28); ctx.beginPath(); ctx.moveTo(-20, -14); ctx.lineTo(0, 2); ctx.lineTo(20, -14); ctx.stroke(); ctx.restore(); },
  chess(ctx, hx, hy) {   // a black king, held between finger and thumb
    ctx.save(); ctx.translate(hx + 4, hy - 30); ctx.fillStyle = '#1f1d24';
    poly(ctx, [[-9, 26], [9, 26], [6, 18], [4, 4], [7, 0], [5, -4], [-5, -4], [-7, 0], [-4, 4], [-6, 18]]); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, -8, 6, 5, 0, 0, 7); ctx.fill(); ctx.fillRect(-1.5, -20, 3, 10); ctx.fillRect(-4.5, -17, 9, 3);
    ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.fillRect(-3, 6, 2, 16); ctx.restore();
  },
  pencil(ctx, hx, hy, a) { along(ctx, hx, hy, a); ctx.rotate(.9); ctx.fillStyle = '#f2c14e'; ctx.fillRect(-2.5, -18, 5, 40); ctx.fillStyle = '#e9d5b0'; poly(ctx, [[-2.5, 22], [2.5, 22], [0, 30]]); ctx.fill(); ctx.fillStyle = '#e07a8a'; ctx.fillRect(-2.5, -22, 5, 5); ctx.restore(); },
  paper(ctx, hx, hy) { ctx.save(); ctx.translate(hx + 6, hy - 30); ctx.rotate(-.08); ctx.fillStyle = '#f7f5ef'; ctx.fillRect(-22, -28, 44, 58); ctx.fillStyle = '#bdb6a6'; for (let i = 0; i < 6; i++) ctx.fillRect(-16, -20 + i * 8, i % 3 === 2 ? 20 : 32, 2.5); ctx.restore(); },
  phone(ctx, hx, hy, a, t) { ctx.save(); ctx.translate(hx + 2, hy - 14); ctx.rotate(-.1); rr(ctx, -10, -18, 20, 36, 4); ctx.fillStyle = '#1d1b22'; ctx.fill(); rr(ctx, -8, -15, 16, 28, 2); ctx.fillStyle = `rgba(190,220,255,${.8 + .2 * Math.sin(t * 3)})`; ctx.fill(); ctx.restore(); },
  book(ctx, hx, hy) { ctx.save(); ctx.translate(hx + 8, hy - 18); ctx.rotate(-.2); ctx.fillStyle = '#3f6fae'; ctx.fillRect(-20, -26, 36, 46); ctx.fillStyle = '#f3ead8'; ctx.fillRect(-17, -24, 30, 42); ctx.fillStyle = '#c8c0ae'; for (let i = 0; i < 5; i++) ctx.fillRect(-13, -18 + i * 7, 22, 2); ctx.restore(); },
};

// ---------------------------------------------------------------- Optional hood and cloak
// The face stays ONE flat skin colour; the hood is a dark shape round it, never a shadow painted on it. o.hoodDark (0..1) is the whole face gone black with only the eyes showing (the "DISMANTLE" panel): the entire face together, never half of it.
const tatter = (seed, i) => { const v = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453; return v - Math.floor(v); };
function cloakBack(ctx, o, P, cx, shY, hipY, hwT, hwB) {
  const c = dk(o.cloak, .72), t = o.t || 0, flow = o.flow || 0, n = 7, top = shY + 2, botY = hipY + 104 - 46 * flow, x0 = cx + hwT * .5 - 8 * flow, x1 = cx - hwT - 16 - 118 * flow;
  ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(cx + hwT * .3, top); ctx.lineTo(cx - hwT + 2, top);
  ctx.quadraticCurveTo(lerp(cx - hwT, x1, .5) - 6, hipY - 20 - 20 * flow, x1, botY - 10 - 36 * flow);
  for (let i = 1; i <= n; i++) { const u = i / n, w = Math.sin(t * (4 + 6 * flow) + i * 1.3) * (3 + 7 * flow), x = lerp(x1, x0, u), y = lerp(botY - 10 - 36 * flow, botY, u) + (i % 2 ? 11 + tatter(3, i) * 13 : -3) + w; ctx.lineTo(x, y); }
  ctx.closePath(); ctx.fill();
}
function cloakFront(ctx, o, P, cx, shY, hipY, hwT, hwB) {
  const c = o.cloak, t = o.t || 0, flow = o.flow || 0, cuts = o.cuts || 0, x1 = cx + hwB + 10, x0 = cx - hwB - 10 - 34 * flow, hem = hipY + 88 - 26 * flow, n = 8;
  const path = () => { ctx.beginPath(); ctx.moveTo(cx - hwT + 1, shY + 2); ctx.lineTo(cx + hwT - 1, shY + 2); ctx.quadraticCurveTo(cx + hwT + 5, hipY - 50, x1, hipY + 8);
    for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(x1, x0, u), w = Math.sin(t * (3 + 5 * flow) + i) * (1.6 + 4 * flow), y = hem - (i * 3 % 7) + (i % 2 ? 9 + tatter(7, i) * 9 : -2) + w; ctx.lineTo(x, y); }
    ctx.quadraticCurveTo(cx - hwT - 3, hipY - 40, cx - hwT + 1, shY + 2); ctx.closePath(); };
  path(); ctx.fillStyle = c; ctx.fill();
  ctx.save(); path(); ctx.clip();
  ctx.fillStyle = dk(c, .86); ctx.fillRect(cx - hwT - 40, shY - 4, 19 * 1.1, hem - shY + 30);                                 // the far side of the cloth
  ctx.strokeStyle = dk(c, .68); ctx.lineWidth = 1.7; ctx.lineCap = 'round';
  for (const [a, b, e] of [[2, 30, -6], [14, 58, 8], [-10, 70, -14], [20, 100, 16]]) { ctx.beginPath(); ctx.moveTo(cx + a, shY + b); ctx.quadraticCurveTo(cx + a + 3, shY + b + 30, cx + e, shY + b + 62); ctx.stroke(); }   // folds
  // the rips the fight leaves: thin dark slashes, more of them as o.cuts grows (the skin heals, the cloth does not)
  ctx.strokeStyle = 'rgba(60,54,66,.8)'; ctx.lineWidth = 1.2; const N = Math.floor(cuts * 13);
  for (let i = 0; i < N; i++) { const x = cx - hwT + tatter(11, i) * 2 * hwT, y = shY + 8 + tatter(13, i) * (hem - shY - 14), an = -1 + tatter(17, i) * 2, l = 6 + tatter(19, i) * 12; ctx.beginPath(); ctx.moveTo(x - Math.cos(an) * l, y - Math.sin(an) * l); ctx.lineTo(x + Math.cos(an) * l, y + Math.sin(an) * l); ctx.stroke(); }
  ctx.restore();
  ctx.strokeStyle = dk(c, .62); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - 12, shY + 3); ctx.quadraticCurveTo(cx + 4, shY + 24, cx + 16, shY + 3); ctx.stroke();   // the neck of the cloak
}
function hoodBack(ctx, o) {
  const c = o.cloak || '#d8d5cc';
  ctx.fillStyle = dk(c, .74); ctx.beginPath(); ctx.moveTo(30, 40); ctx.bezierCurveTo(10, 50, -30, 54, -50, 40); ctx.bezierCurveTo(-62, 8, -58, -36, -34, -60); ctx.bezierCurveTo(-8, -56, 30, -48, 47, -17); ctx.bezierCurveTo(47, 8, 42, 28, 30, 40); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#17141c'; ctx.beginPath(); ctx.moveTo(30, 33); ctx.bezierCurveTo(10, 40, -14, 38, -24, 26); ctx.bezierCurveTo(-36, 6, -30, -28, -8, -36); ctx.bezierCurveTo(12, -42, 36, -32, 39, -12); ctx.bezierCurveTo(41, 6, 38, 22, 30, 33); ctx.closePath(); ctx.fill();   // inside the hood, behind the face
}
function faceScars(ctx) {   // thin scars across the nose, the cheek and the lip : fine lines, not a second skin tone, never over an eye
  ctx.strokeStyle = 'rgba(150,92,82,.8)'; ctx.lineWidth = 1; ctx.lineCap = 'round';
  for (const [a, b, c, d] of [[12, 6, 25, 9], [2, 8, 8, 13], [20, 11, 24, 15], [13, 13, 16, 22]]) { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.stroke(); }
}
function hoodFront(ctx, o, hairC, F, headP, fat) {
  const c = o.cloak || '#d8d5cc', dark = o.hoodDark || 0;
  if (dark > 0) {   // the whole face in the hood's dark, only the eyes left (the "DISMANTLE" panel)
    ctx.save(); headP(ctx, F.shape, fat); ctx.clip(); ctx.fillStyle = `rgba(13,11,17,${dark})`; ctx.fillRect(-60, -60, 120, 120); ctx.restore();
    if (dark > .55) { const a = (dark - .55) / .45; for (const [ex, rx] of [[6, 7], [24, 6.2]]) { ctx.save(); ctx.translate(ex, -2); ctx.fillStyle = `rgba(240,238,228,${a})`; ctx.beginPath(); ctx.ellipse(0, 0, rx, 4.3, 0, 0, 7); ctx.fill(); ctx.fillStyle = `rgba(20,16,22,${a})`; ctx.beginPath(); ctx.arc(1.2, 0, 1.9, 0, 7); ctx.fill(); ctx.restore(); } }
  }
  ctx.fillStyle = hairC; poly(ctx, [[-4, -30], [6, -13], [11, -27], [18, -12], [24, -28], [31, -16], [34, -30]]); ctx.fill();                                   // a little of the pink fringe under the hood
  ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(46, -17); ctx.bezierCurveTo(30, -48, -8, -56, -34, -60); ctx.bezierCurveTo(-58, -36, -62, 8, -50, 40); ctx.bezierCurveTo(-30, 54, 0, 50, 22, 42);
  ctx.bezierCurveTo(4, 38, -10, 30, -15, 20); ctx.bezierCurveTo(-22, 2, -14, -20, 2, -26); ctx.bezierCurveTo(18, -31, 34, -27, 46, -17); ctx.closePath(); ctx.fill();   // the cloth over the crown and the back of the head
  ctx.strokeStyle = dk(c, .6); ctx.lineWidth = 1.8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(46, -17); ctx.bezierCurveTo(34, -27, 18, -31, 2, -26); ctx.bezierCurveTo(-14, -20, -22, 2, -15, 20); ctx.bezierCurveTo(-10, 30, 4, 38, 22, 42); ctx.stroke();   // the rim's edge
  ctx.strokeStyle = dk(c, .72); ctx.lineWidth = 1.4; for (const [a, b, e, f] of [[-30, -52, -44, -8], [-14, -44, -28, -6], [12, -40, -2, -32], [-40, 12, -28, 40], [-24, 30, -6, 46]]) { ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo((a + e) / 2 - 3, (b + f) / 2, e, f); ctx.stroke(); }   // folds and small rips
}

// ---------------------------------------------------------------- the puppet
// o: {kind, ph, P, dir, shirt, pants, hair, skin, emo, t, seed, look, tilt, prop, hairStyle, mouth, onHead, noShadow, hand, head,
//     age, build, height, face: {…FACE0}, blazer, tie, trim, over, belly, shoe}
// o.head (an object) receives {x, y, r} of the head in the caller's coordinates (for headcheck and labels).
const GAIT = new Set(['run', 'dragRun']);   // runs bounce: the body may rise off the stance foot, never sink below it
const AIR = new Set(['leap', 'float', 'fallen', 'dragged', 'hurtAir', 'diveFist', 'diveSide', 'fallArm', 'throwOut', 'slapped', 'dragRun']);   // poses that leave the ground
export function person(ctx, x, y, sc, o) {
  const A = AGE[o.age] || AGE.adult, B = BUILD[o.build] || BUILD.normal, F = Object.assign({}, FACE0, o.face);
  let P = o.P || pose(o.kind, o.ph);
  // anatomy : an elbow only folds forward (el 0..2.7), a knee only back (k 0..2.6), on every pose and blend.
  // raise / finger / scratch lift the FAR (upstage) arm, up and a little back (about 3.5, positive): never across the face, never swung out behind the back.
  const J = (v, hi) => v && [Math.min(hi, Math.max(0, v[0])), Math.min(hi, Math.max(0, v[1]))];
  P = Object.assign({}, P, { el: J(P.el, 2.7), el2: J(P.el2, 2.7), k: J(P.k, 2.6) }); const skin = o.skin || C.skin, skinD = dk(skin, .86);
  const shirt = o.shirt || '#f4f1ea', pants = o.pants || C.navy, hairC = o.hair || '#2a2224', s = sc * (o.height || 1);
  const L1 = 74 * A.leg, L2 = 72 * A.leg, hipY = -150 * A.leg, TH = 112 * A.torso, shY = hipY - TH, armY = shY + 18 * A.torso;
  const U1 = 58 * A.arm, U2 = 54 * A.arm, tw = B.tw, lw = B.lw, cx = 2, hwT = 25 * tw, hwB = 23 * tw * (B.belly ? 1.1 : 1);
  const headR = A.head, headY = shY - 9 * A.neck - headR + (A.stoop ? 6 : 0);
  if (!o.noShadow) groundShadow(ctx, x, y, 58 * s * (.8 + .2 * tw));
  const M0 = ctx.getTransform();
  // Planted feet : the body turns about the hips by lean + stoop, which used to swing the legs
  // with it and lift the feet off the floor. Now the legs are turned back by the same angle (they keep their pose angles in the world), and the whole
  // figure is moved so its lowest foot or knee rests on the ground line (y). Poses in the air (o.air, o.rot, AIR kinds) keep the old bob.
  const R0 = P.lean + A.stoop, air = o.air || o.rot || o.noPlant || AIR.has(o.kind), gait = !air && GAIT.has(o.kind);
  let lift = P.bob * A.leg;
  if (!air) {
    P = Object.assign({}, P, { l: [P.l[0] + R0, P.l[1] + R0] });
    let low = -1e9;
    for (let i = 0; i < 2; i++) { const a = P.l[i] - R0, b = a - P.k[i], ky = hipY + L1 * Math.cos(a), fy = ky + L2 * (P.fs && i === 1 ? 1 : 1) * Math.cos(b); low = Math.max(low, ky + 9 * A.leg, fy); }
    lift = gait ? Math.max(lift, (-4 * A.leg) - low - 18 * A.leg) : (-4 * A.leg) - low;   // a run keeps its bounce (airborne steps), but no foot ever goes under the floor
    lift = gait ? Math.min(lift, (-4 * A.leg) - low) : lift;
  }
  if (o.feet) { const dr = o.dir ?? 1, fx = i => { const a = P.l[i] - (air ? 0 : R0), b = a - P.k[i]; return x + dr * s * ((i ? -7 : 2) + L1 * Math.sin(a) + L2 * Math.sin(b)); }; o.feet.ground = y; o.feet.lift = lift * s; o.feet.planted = !air; o.feet.gait = gait; o.feet.xs = [fx(0), fx(1)]; }
  ctx.save(); ctx.translate(x, y + lift * s); ctx.scale(s * (o.dir ?? 1 ? (o.dir ?? 1) : .001), s);
  ctx.translate(0, hipY); ctx.rotate(R0); ctx.translate(0, -hipY);
  const armC = o.cloak || o.blazer || o.over || shirt, shinC = pants, shoeC = o.shoe || '#1d1b22';
  if (o.cloak) cloakBack(ctx, o, P, cx, shY, hipY, hwT, hwB);
  // far limbs
  const hand2 = limb(ctx, cx - 4 * tw, armY, P.ar[1], U1, P.ar[1] + P.el[1], U2 * (P.fs ? P.fs[1] : 1), 14 * lw, dk(armC), dk(o.sleeve || o.blazer || skin), 8, dk(skin), 'arm', P.pocket && P.pocket[1] > .5);
  if (o.arms2) limb(ctx, cx - 6 * tw, armY + 30 * A.torso, P.ar2[1], U1 * .95, P.ar2[1] + P.el2[1], U2 * .95, 13 * lw, dk(armC), dk(skin), 7.5, dk(skin), 'arm');   // the far lower arm (four arms)
  limb(ctx, cx - 7 * tw, hipY, P.l[1], L1, P.l[1] - P.k[1], L2, 20 * lw * (o.wide || 1), dk(pants), dk(shinC), 13, dk(shoeC), 'leg');
  // torso: shoulders, a front that bulges for a belly, the back
  const tpath = () => { ctx.beginPath(); ctx.moveTo(cx - hwT + 3, shY); ctx.lineTo(cx + hwT - 3, shY); ctx.quadraticCurveTo(cx + hwT + 2, shY, cx + hwT + 1, shY + 12);
    if (B.belly) ctx.quadraticCurveTo(cx + hwB + 30 * tw * .45, hipY - TH * .32, cx + hwB, hipY); else ctx.lineTo(cx + hwB, hipY);
    ctx.lineTo(cx - hwB, hipY); ctx.quadraticCurveTo(cx - hwT - 2, shY + TH * .5, cx - hwT, shY + 12); ctx.quadraticCurveTo(cx - hwT - 1, shY, cx - hwT + 3, shY); ctx.closePath(); };
  tpath(); ctx.fillStyle = shirt; ctx.fill(); shade(ctx, dk(shirt, .86), () => ctx.rect(cx - hwT - 6, shY - 6, 18 * tw, TH + 12));
  if (o.tie) { ctx.fillStyle = o.tie; poly(ctx, [[cx + 6, shY + 4], [cx + 12, shY + 4], [cx + 13, shY + 14], [cx + 15, hipY - 22], [cx + 9, hipY - 14], [cx + 5, hipY - 22], [cx + 6, shY + 14]]); ctx.fill(); ctx.fillStyle = dk(o.tie, .75); poly(ctx, [[cx + 6, shY + 3], [cx + 12, shY + 3], [cx + 11, shY + 12], [cx + 7, shY + 12]]); ctx.fill(); }
  if (o.blazer) {   // an open blazer: two front panels with lapels, trim and buttons (school uniform)
    const bz = o.blazer, trim = o.trim || '#e2b04a';
    ctx.save(); tpath(); ctx.clip();
    ctx.fillStyle = bz; ctx.fillRect(cx - hwT - 8, shY - 4, hwT + 8, TH + 10); poly(ctx, [[cx + 19, shY - 4], [cx + hwT + 30, shY - 4], [cx + hwB + 30, hipY + 8], [cx + 23, hipY + 8]]); ctx.fill();
    shade(ctx, dk(bz, .82), () => ctx.rect(cx - hwT - 8, shY - 6, 16 * tw, TH + 12));
    ctx.strokeStyle = trim; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(cx, shY); ctx.lineTo(cx + 2, hipY + 6); ctx.moveTo(cx + 19, shY); ctx.lineTo(cx + 23, hipY + 6); ctx.stroke();
    ctx.fillStyle = dk(bz, .72); poly(ctx, [[cx + 2, shY], [cx - 6, shY + 26], [cx + 4, shY + 40]]); ctx.fill(); poly(ctx, [[cx + 17, shY], [cx + 26, shY + 24], [cx + 19, shY + 40]]); ctx.fill();
    ctx.strokeStyle = trim; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(cx + 2, shY); ctx.lineTo(cx - 6, shY + 26); ctx.lineTo(cx + 4, shY + 40); ctx.moveTo(cx + 17, shY); ctx.lineTo(cx + 26, shY + 24); ctx.lineTo(cx + 19, shY + 40); ctx.stroke();
    ctx.fillStyle = '#2f3c5c'; ctx.fillRect(cx - 14, shY + 36, 12, 3);    // a breast-pocket welt
    ctx.restore();
  } else if (o.over) {
    ctx.save(); tpath(); ctx.clip(); ctx.fillStyle = o.over; ctx.fillRect(cx - hwT - 8, shY - 4, hwT + 8, TH + 10); poly(ctx, [[cx + 17, shY - 4], [cx + hwT + 30, shY - 4], [cx + hwB + 30, hipY + 8], [cx + 21, hipY + 8]]); ctx.fill(); ctx.restore();
    if (o.print) { ctx.fillStyle = o.print; ctx.beginPath(); ctx.arc(cx + 9, shY + 48, 5.5, 0, 7); ctx.fill(); }
  }
  ctx.strokeStyle = dk(shirt, .8); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(cx + 6, shY + 30); ctx.quadraticCurveTo(cx + 12, shY + 60, cx + 4, shY + 88); ctx.stroke();   // a fold
  if (B.belly) { ctx.save(); tpath(); ctx.clip(); ctx.strokeStyle = 'rgba(0,0,0,.12)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx + hwB - 14, hipY - TH * .3, 22 * tw * .6, -1, 1); ctx.stroke(); ctx.restore(); }
  if (B.chest) { ctx.strokeStyle = 'rgba(0,0,0,.12)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - 6, shY + 34); ctx.quadraticCurveTo(cx + 8, shY + 40, cx + 22, shY + 30); ctx.stroke(); }
  rr(ctx, cx - hwB, hipY - 12, 2 * hwB, 15, 6); ctx.fillStyle = pants; ctx.fill();
  if (o.belt) { rr(ctx, cx - hwB - 2, hipY - 16, 2 * hwB + 4, 19, 7); ctx.fillStyle = o.belt; ctx.fill(); ctx.fillStyle = dk(o.belt, .7); poly(ctx, [[cx - 8, hipY], [cx - 16, hipY + 34], [cx - 6, hipY + 30], [cx - 2, hipY + 2]]); ctx.fill(); }
  else { rr(ctx, cx + 2, hipY - 11, 11, 12, 3); ctx.fillStyle = '#c9a95e'; ctx.fill(); }
  if (o.tattoo) { ctx.save(); tpath(); ctx.clip(); ctx.strokeStyle = '#1c1418'; ctx.lineCap = 'round'; ctx.lineWidth = 3.4;
    for (const k of [0, 1]) { const y = shY + 26 + k * 14; ctx.beginPath(); ctx.moveTo(cx - hwT, y); ctx.quadraticCurveTo(cx + 2, y + 7, cx + hwT + 2, y - 2); ctx.stroke(); }   // the two chest bands
    ctx.lineWidth = 2.6; for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + 4 + k * 13, hipY - 6); ctx.lineTo(cx + 6 + k * 9, hipY - 30); ctx.stroke(); }
    const my = hipY - 44, mo = .35 + .65 * (o.belly2 || 0);   // the mouth on the belly: dark lips, two rows of teeth; it opens when he laughs
    ctx.fillStyle = '#3a1418'; ctx.beginPath(); ctx.ellipse(cx + 6, my, 15, 3 + 6 * mo, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#f4efe6'; for (let i = -3; i <= 3; i++) { ctx.fillRect(cx + 6 + i * 3.6 - 1.4, my - 3 - 5 * mo, 2.8, 3.4); ctx.fillRect(cx + 6 + i * 3.6 - 1.4, my + 6 * mo - .4, 2.8, 3.4); }
    ctx.strokeStyle = '#7a2a2e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(cx + 6, my, 16, 3.6 + 6 * mo, 0, 0, 7); ctx.stroke(); ctx.restore(); }
  const cc = o.blazer ? shirt : (o.over || shirt); ctx.fillStyle = dk(cc, .78); poly(ctx, [[cx - 10, shY], [cx + 1, shY + 18], [cx + 12, shY]]); ctx.fill();   // collar
  ctx.fillStyle = lt(cc, .2); poly(ctx, [[cx - 12, shY], [cx, shY + 14], [cx - 4, shY]]); ctx.fill(); poly(ctx, [[cx + 12, shY], [cx + 2, shY + 14], [cx + 6, shY]]); ctx.fill();
  // near leg
  limb(ctx, cx + 2, hipY, P.l[0], L1, P.l[0] - P.k[0], L2, 21 * lw * (o.wide || 1), pants, shinC, 13, shoeC, 'leg');
  if (o.wide) { ctx.strokeStyle = dk(pants, .86); ctx.lineWidth = 2.2; ctx.lineCap = 'round'; const kx = cx + 2 + Math.sin(P.l[0]) * L1, ky = hipY + Math.cos(P.l[0]) * L1; for (const d of [-6, 5]) { ctx.beginPath(); ctx.moveTo(cx + 2 + d, hipY + 8); ctx.lineTo(kx + d * .8, ky); ctx.stroke(); } }   // hakama pleats
  if (o.arms2) limb(ctx, cx + 4 * tw, armY + 30 * A.torso, P.ar2[0], U1 * .95, P.ar2[0] + P.el2[0], U2 * .95, 14 * lw, armC, skin, 8, skin, 'arm');   // the near lower arm
  if (o.cloak) cloakFront(ctx, o, P, cx, shY, hipY, hwT, hwB);
  // neck + head (scaled by the age's head size, drawn in the 31-radius face space)
  ctx.fillStyle = o.hood ? dk(o.cloak, .74) : skin; ctx.fillRect(cx - 4, shY - 16 * A.neck - 4, 13 * (B.belly ? 1.25 : 1), 20 * A.neck + 4);
  ctx.save(); ctx.translate(cx + 2 + (A.stoop ? 8 : 0), headY); if (o.feet) o.feet.headRot = P.head + (o.tilt || 0); ctx.rotate(P.head + (o.tilt || 0)); if (o.look) ctx.scale(-1, 1); ctx.scale(headR / 31, headR / 31);
  if (o.head) { const p = M0.inverse().multiply(ctx.getTransform()).transformPoint(new DOMPoint(0, 0)); o.head.x = p.x; o.head.y = p.y; o.head.r = headR * s; }
  if (o.hairBack) { ctx.fillStyle = hairC; ctx.beginPath(); ctx.ellipse(-12, 20, 26, 44, .1, 0, 7); ctx.fill(); }
  if (o.hood) hoodBack(ctx, o);
  headPath(ctx, F.shape, B.belly); ctx.fillStyle = skin; ctx.fill();
  if (B.belly) { ctx.strokeStyle = 'rgba(0,0,0,.1)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(10, 22, 12, .5, 2.4); ctx.stroke(); }   // a soft double-chin line inside the jaw
  // the face is ONE flat skin colour : never a second tone on it. checks/facecheck.mjs fails the film otherwise
  ctx.fillStyle = skin; ctx.beginPath(); ctx.ellipse(-20, 3, 6, 8, 0, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(120,60,45,.45)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(-20, 3, 3, -1.2, 1.4); ctx.stroke();   // ear
  if (!o.hood) hair(ctx, o.hairStyle, hairC, false);
  face(ctx, o.emo || 'neutral', o.t || 0, o.seed || 0, skin, o.mouth, F, o.age);
  if (F.scars) faceScars(ctx);
  if (o.onHead) o.onHead(ctx);
  if (o.hood) hoodFront(ctx, o, hairC, F, headPath, B.belly);
  ctx.restore();
  // near arm (+ held prop)
  const ak = 1 - (o.armCut || 0);   // a torn-off near arm (regeneration): a shorter stump with no hand while it grows back
  const hand = limb(ctx, cx + 3 * tw, armY, P.ar[0], U1 * Math.min(1, ak * 1.6), P.ar[0] + P.el[0], U2 * (P.fs ? P.fs[0] : 1) * Math.max(0, ak * 1.6 - .6), 15 * lw, armC, o.sleeve || o.blazer || skin, 8.5, skin, ak < 1 ? 'stump' : 'arm', P.pocket && P.pocket[0] > .5);
  if (o.blazer) { // the blazer sleeve's cuff buttons
    const ux = Math.sin(hand[2]), uy = Math.cos(hand[2]); ctx.fillStyle = o.trim || '#e2b04a'; for (const k of [10, 16]) { ctx.beginPath(); ctx.arc(hand[0] - ux * k + uy * 4, hand[1] - uy * k - ux * 4, 1.8, 0, 7); ctx.fill(); }
    if (!(P.pocket && P.pocket[0] > .5)) { ctx.strokeStyle = '#f4f1ea'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(hand[0] - ux * 6, hand[1] - uy * 6); ctx.lineTo(hand[0] - ux * 2, hand[1] - uy * 2); ctx.stroke(); }   // shirt cuff
  }
  if (o.prop && PROPS[o.prop]) PROPS[o.prop](ctx, hand[0], hand[1], hand[2], o.t || 0);
  if (o.prop) { ctx.fillStyle = skin; ctx.beginPath(); ctx.ellipse(hand[0] + 3, hand[1], 7.5, 6.5, 0, 0, 7); ctx.fill(); ctx.fillStyle = skinD; ctx.beginPath(); ctx.ellipse(hand[0] + 6, hand[1] + 2, 3.5, 4, 0, 0, 7); ctx.fill(); }
  if (o.hand) { const Mi = M0.inverse().multiply(ctx.getTransform()), p = Mi.transformPoint(new DOMPoint(hand[0], hand[1])), q = Mi.transformPoint(new DOMPoint(hand2[0], hand2[1])); o.hand.x = p.x; o.hand.y = p.y; o.hand.x2 = q.x; o.hand.y2 = q.y; }
  ctx.restore();
  return [x, y + (P.bob - 340) * s];
}
