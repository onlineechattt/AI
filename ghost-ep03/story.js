// EP.3 ป้ายระเบียบ ฉบับที่ 8 — the tape starts again at the notice. While the lights blink, new rules appear in red pen.
// Then he breaks rule 7: he turns round. The woman from EP.1 stands up the corridor, and comes one light closer each time a light dies.
// Coordinates: metres; x east, z south. yaw 0 = facing north (−z), +π/2 = facing west.
import { track, monotone } from '/core/lib.js';
const PI = Math.PI;
export const DUR = 45.0;
export const W = t => t;

export const T = {
  rollIn: 0.5,
  title: [1.0, 4.9],
  pen1: [2.4, 4.2],          // a pen scratching, very close, nobody in frame
  flick: [5.4, 19.0],        // each blink adds a rule
  stage: [5.45, 19.05],      // the notice texture changes inside the blink
  call: [11.0, 13.4],        // from inside 308, his own voice
  pen2: [16.8, 18.6],
  turn: [24.8, 27.4],        // he turns round anyway (rule 7), stands up, steps back
  zoom: [28.4, 29.4], unzoom: [30.6, 31.2],
  die: [31.6, 33.4, 35.2],      // lights die from the far end toward him; each time she is one light closer
  last: [38.4, 41.0],        // the last tube in front of him flickers out
  recOff: 41.6,
  endCard: [42.1, 45.2],
};
export const KNOCKS = [];
export const RAPS = () => [];
// the lights that die (fitting z) and where she stands after each step (under the next live tube)
export const DIE_Z = [-11.6, -9.2, -6.8];
export const HER_Z = [-11.6, -9.2, -6.8, -4.4];
export const LAST_Z = -4.4;    // the tube above her last place
export const herZ = t => { let k = 0; for (const d of T.die) if (t >= d) k++; return HER_Z[k]; };

export const NOTICE_POS = [-0.5, 0.55];
const STAND = [-0.15, 0.75];
export const POS = track([[0, NOTICE_POS], [24.8, NOTICE_POS], [27.4, STAND], [45, STAND]]);
export const YAW = monotone([[0, PI / 2], [24.8, PI / 2], [27.4, 0.0], [45, 0.0]]);
export const PITCH = monotone([[0, 0.0], [24.8, 0.0], [27.4, -0.03], [45, -0.03]]);
// crouched at the lower half of the notice (rules 4–7), then up to standing height as he turns
export const CAMH = monotone([[0, -0.222], [24.8, -0.222], [26.6, 0.0], [45, 0.0]]);
export const FOV = monotone([[0, 34], [24.8, 34], [26.4, 52], [28.4, 52], [29.4, 26], [30.6, 26], [31.2, 52], [45, 52]]);
export const FOCUS = monotone([
  [0, 0.3], [0.9, 0.5], [1.4, 0.42], [24.8, 0.42], [26.4, 3], [27.4, 8], [28.4, 12.4], [28.9, 6], [29.3, 13], [29.7, 12.4],
  [31.2, 8], [35.2, 5.2], [45, 5.2],
]);
export const APER = monotone([[0, 6], [24.8, 6], [26.4, 3.0], [28.4, 3.0], [29.4, 12], [30.6, 12], [31.2, 3.0], [45, 3.0]]);
export const FEAR = monotone([
  [0, 0.6], [5.4, 0.75], [11.0, 0.9], [19.0, 0.95], [24.8, 1.0], [28, 0.8], [31.6, 0.95], [35.2, 1.0], [45, 1.0],
]);

// OSD clock: a new recording on the same tape, a little after EP.2 stopped (3:33:55)
export function clock(t) {
  const s = 34 * 60 + 6 + t;
  const m = Math.floor(s / 60), sec = Math.floor(s % 60);
  return `AM  3:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}
export const DATE = 'DEC.12.1998';
