// EP.4 ผู้หญิงปลายทางเดิน — the tape runs on from EP.3. One tube is left alight; she stands at the edge of its light.
// The knocking comes back, door by door toward him, and she never moves: it is not her. When it reaches 308, right behind him,
// she speaks: "don't answer". Then his own voice asks to be let in, the last tube dies, and in the dark 308 opens by itself.
// Coordinates: metres; x east, z south. yaw 0 = facing north (−z), −π/2 = facing east.
import { track, monotone } from '/core/lib.js';
const PI = Math.PI;
export const DUR = 45.0;
export const W = t => t;

export const T = {
  rollIn: 0.5,
  title: [1.0, 4.9],
  flick: [],
  knockA: 9.6,               // 312, far up the corridor, in the dark
  knockB: 12.0,              // 310, right beside her
  knockC: 17.2,              // 308, right behind him
  panR: [18.4, 19.8],        // he turns to 308
  knockD: 20.6,              // 308 again, slow; he is watching the door shake
  move: 21.5,                // while he is not looking, she comes to the door of 310
  speak: 22.7,               // her voice, from up the corridor
  panL: [25.0, 26.3],        // back to her
  zoom: [27.0, 28.0],
  call: 29.0,                // his own voice from inside 308
  last: [33.0, 34.2],        // the last tube stutters and dies
  latch: 35.6, creak: [36.0, 38.2],
  back: [38.4, 38.9],        // the tube catches again: she is gone
  unzoom: [38.6, 39.2],
  panR2: [39.4, 40.6],       // 308 stands open, dark inside
  recOff: 41.3,
  endCard: [41.8, 45.2],
};
export const KNOCKS = [
  { t: T.knockA, room: 312, dist: 7.5, inside: true, slow: true },
  { t: T.knockB, room: 310, dist: 3.6, inside: true, slow: true },
  { t: T.knockC, room: 308, dist: 1.4, inside: true, close: true },
  { t: T.knockD, room: 308, dist: 1.3, inside: true, close: true, slow: true },
];
export const RAPS = k => k.slow ? [0, .62, 1.24] : [0, .38, .76];

export const HER_A = [0.05, -4.4];       // where EP.3 left her, at the edge of the light
export const HER_B = [0.2, -3.3];        // come forward toward the door of 310
export const LIVE_Z = -2.0;              // the only tube still alight

const STAND = [-0.15, 0.75];
export const POS = track([[0, STAND], [45, STAND]]);
const Y308 = -2.15;                      // facing back over his right shoulder to the door of 308
export const YAW = monotone([
  [0, 0.0], [T.panR[0], 0.0], [T.panR[1], Y308], [T.panL[0], Y308], [T.panL[1], 0.02], [T.panR2[0], 0.02], [T.panR2[1], Y308], [45, Y308],
]);
export const PITCH = monotone([[0, -0.02], [T.panR[0], -0.02], [T.panR[1], -0.06], [T.panL[0], -0.06], [T.panL[1], -0.02], [T.panR2[0], -0.02], [T.panR2[1], -0.07], [45, -0.07]]);
export const CAMH = monotone([[0, 0.0], [45, 0.0]]);
export const FOV = monotone([[0, 52], [T.zoom[0], 52], [T.zoom[1], 45], [T.unzoom[0], 45], [T.unzoom[1], 52], [45, 52]]);
export const FOCUS = monotone([
  [0, 0.3], [0.9, 0.5], [1.6, 5.2], [T.panR[0], 5.2], [T.panR[1], 1.4], [T.panL[0], 1.4], [T.panL[1], 4.0], [T.panR2[0], 4.0], [T.panR2[1], 1.5], [45, 1.5],
]);
export const APER = monotone([[0, 3.0], [T.zoom[0], 3.0], [T.zoom[1], 6], [T.unzoom[0], 6], [T.unzoom[1], 3.0], [45, 3.0]]);
export const FEAR = monotone([
  [0, 0.8], [T.knockA, 0.85], [T.knockC, 1.0], [24, 1.0], [28, 0.9], [T.call, 1.0], [45, 1.0],
]);

// OSD clock: the same recording as EP.3 kept running (it stopped at 3:34:47)
export function clock(t) {
  const s = 34 * 60 + 52 + t;
  const m = Math.floor(s / 60), sec = Math.floor(s % 60);
  return `AM  3:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}
export const DATE = 'DEC.12.1998';
