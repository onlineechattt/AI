// Timeline: the single source of truth for camera, focus, lights, knocks, tape events, captions and the OSD clock.
// Coordinates: metres; x east, z south. yaw 0 = facing north (−z), +π/2 = facing west, −π/2 = facing east.
import { track, monotone } from '/core/lib.js';
const PI = Math.PI;
export const DUR = 45.0;
// Time warp: every time below is written in "draft time" and mapped to film time through W():
// the notice is held 1.2 s longer (reading time), paid for by three slower stretches; the end card gets 0.2 s more.
const WARP = [[0, 0], [6.5, 6.5], [14.2, 15.4], [15.5, 16.7], [18.0, 18.7], [22.6, 23.3], [24.1, 24.5], [30.2, 30.6], [33.9, 33.7]];
export function W(t) {
  for (let i = 0; i < WARP.length - 1; i++) { const [a, A] = WARP[i], [b, B] = WARP[i + 1]; if (t <= b) return A + (t - a) * (B - A) / (b - a); }
  const [a, A] = WARP[WARP.length - 1]; return A + (t - a);
}
const K = arr => arr.map(([t, v]) => [W(t), v]);

const T0 = {
  rollIn: 0.5,            // tape picture rolls in
  title: [1.0, 4.9],      // camcorder title generator
  knock1: 2.3,            // far away, somewhere in the dark end
  pan1: [5.0, 6.4],       // turn left to the notice on the west wall
  notice: [6.5, 14.2],    // the notice, held still
  pan2: [14.2, 15.5],     // back to the corridor
  flick: [15.4, 15.75],   // the lights blink out twice
  knock2: 16.3,           // door 314: its leaf shudders
  zoom: [18.0, 19.2],
  figOn: [19.2, 22.55],   // the figure exists in this window (sharp only while focus locks)
  afFig: [20.4, 21.2],
  afEmpty: 22.55,         // second lock: nothing there
  unzoom: [23.0, 23.8],
  knock3: 24.2,           // door 310, close: its leaf shudders
  creep: [24.6, 25.4, 26.2, 27.0],   // lights die one by one, coming toward the camera
  back: [24.5, 27.2],     // backing away
  hush: [27.6, 29.7],     // digital silence, held breath: every motion frozen
  tear: [29.7, 30.2],     // tracking tear: 33 minutes vanish
  lookDown: [33.9, 34.5], downHold: [34.5, 36.4],
  turn: [36.4, 38.0],     // rise and turn right to door 308
  push: [38.0, 41.6],
  knock4: 38.6, knock5: 40.6,   // from inside 308
  batBlink: 39.2,
  recOff: 41.6,           // picture freezes, tape stops
  endCard: [42.1, 45.2],
};
export const T = Object.fromEntries(Object.entries(T0).map(([k, v]) => [k, Array.isArray(v) ? v.map(W) : W(v)]));
export const KNOCKS = [
  { t: T.knock1, room: 0, dist: 30, inside: false },
  { t: T.knock2, room: 314, dist: 11.5, inside: true },
  { t: T.knock3, room: 310, dist: 3.5, inside: true },
  { t: T.knock4, room: 308, dist: 1.0, inside: true, close: true },
  { t: T.knock5, room: 308, dist: 0.9, inside: true, close: true, slow: true },
];
// interval between the three raps of a knock
export const RAPS = k => k.slow ? [0, .62, 1.24] : [0, .38, .76];

const W0 = [0.0, 0.8];
export const POS = track(K([
  [0, W0], [5.0, W0], [6.4, [-0.5, 0.56]], [14.2, [-0.5, 0.56]], [15.5, W0], [24.5, W0],
  [27.2, [0.08, 1.95]], [36.4, [0.08, 1.95]], [38.0, [0.12, 1.7]], [41.6, [0.36, 1.62]], [45, [0.36, 1.62]],
]));
export const YAW = monotone(K([
  [0, 0.04], [5.0, 0.04], [6.4, PI / 2], [14.2, PI / 2], [15.5, 0.0], [33.9, 0.0], [34.5, -1.0], [36.4, -1.0],
  [38.0, -PI / 2], [45, -PI / 2],
]));
export const PITCH = monotone(K([
  [0, -0.05], [5.0, -0.05], [6.4, 0.0], [14.2, 0.0], [15.5, -0.04], [27.2, -0.03], [33.9, -0.04],
  [34.5, -1.16], [36.4, -1.14], [37.4, -0.02], [41.6, 0.01], [45, 0.01],
]));
// crouch so the lens is level with the notice (no keystone, no fake italics)
export const CAMH = monotone(K([[0, 0], [5.0, 0], [6.4, -0.11], [14.2, -0.11], [15.5, 0], [36.4, 0], [38.0, -0.04], [45, -0.04]]));
export const FOV = monotone(K([[0, 52], [18.0, 52], [19.2, 24], [23.0, 24], [23.8, 52], [45, 52]]));
export const FOCUS = monotone(K([
  [0, 0.4], [0.9, 0.5], [1.3, 6], [1.7, 3.8], [5.0, 3.8], [5.8, 0.3], [6.3, 0.9], [6.7, 0.44], [14.2, 0.44], [15.0, 5],
  [19.2, 5], [19.7, 2.2], [20.1, 9], [20.4, 31.0], [21.2, 30.6], [21.55, 80], [21.95, 5], [22.3, 14], [22.55, 30.8], [23.0, 30.8], [23.8, 6],
  [33.9, 6], [34.5, 1.0], [35.0, 1.5], [35.3, 1.35], [36.4, 1.35], [37.6, 0.5], [38.0, 1.1], [38.3, 0.86], [41.6, 0.74], [45, 0.74],
]));
export const APER = monotone(K([[0, 3.0], [18.0, 3.0], [19.2, 14], [23.0, 14], [23.8, 3.0], [45, 3.0]]));
export const FEAR = monotone(K([
  [0, 0.12], [15.0, 0.18], [15.6, 0.45], [19, 0.5], [20.6, 0.85], [24.2, 0.9], [27.2, 0.95], [30.3, 0.6], [34, 0.5], [38.6, 0.95], [41.6, 1.0], [45, 1.0],
]));
export const HOLD = t => (t > T.hush[0] - 0.1 && t < T.hush[1] + 0.25) ? 0 : 1;

// the OSD clock is evidence: 3 a.m. → 33 minutes gone after the tear
export function clock(t) {
  const s = t < T.tear[0] + 0.3 ? 7 + t : 33 * 60 + 2 + (t - T.tear[0]);
  const m = Math.floor(s / 60), sec = Math.floor(s % 60);
  return `AM  3:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}
export const DATE = 'DEC.12.1998';
export const battery = t => t < T.tear[0] + 0.3 ? 3 : t < T.batBlink ? 1 : 0;

// lights that die one after another after the third knock, coming toward the camera (z of the fittings)
export const CREEP_Z = [-11.6, -9.2, -6.8, -4.4];
