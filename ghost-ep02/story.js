// EP.2 ใครอยู่ในห้อง 308? — the tape runs on from where EP.1 stopped: the operator in front of his own door, a knock from inside.
// Timeline: the single source of truth for camera, focus, the room, the doors, knocks, captions and the OSD clock.
// Coordinates: metres; x east, z south. yaw 0 = facing north (−z), +π/2 = facing west, −π/2 = facing east.
import { track, monotone } from '/core/lib.js';
const PI = Math.PI;
export const DUR = 45.0;
export const W = t => t;           // no time warp in this episode (kept for the shared caption/mix code)
const K = arr => arr;

export const T = {
  rollIn: 0.5,
  title: [1.0, 4.9],
  knock1: 2.0,              // from inside 308, slow
  push: [5.0, 7.3],         // up to the door viewer
  black: [7.1, 7.8],        // the lens against the door: dark
  peep: [7.8, 17.0],        // the room through the viewer
  iris: [7.8, 8.7],         // the viewer's circle opens
  turnHead: [12.9, 14.0],   // the one at the desk turns his head toward the door
  lampOff: 14.6,
  lift: [15.0, 15.6],       // in the dark the red REC lamp rises off the desk…
  come: [15.6, 16.7],       // …and comes toward the door
  irisOut: [16.6, 17.0],
  pull: [17.0, 18.4],       // back from the door
  handle: [19.4, 20.2], latch: 20.35,
  open: [21.0, 23.6],       // the door swings inward a little: a dark gap
  back: [21.3, 24.0],       // backing away across the corridor
  recDot: 24.4,             // a REC lamp in the gap at eye height
  zoom: [25.0, 26.0], unzoom: [29.0, 29.6],
  doorsOpen: 26.2,          // (unseen) every other door on the floor opens a crack
  lookN: [29.6, 30.8],      // turn to look up the corridor
  flick: [31.9],
  shut: 32.3,               // behind him, 308 shuts
  turnBack: [33.4, 34.5],
  toNotice: [35.0, 36.6],   // across to the notice on the west wall
  rule5: [36.6, 39.7],
  tiltUp: [39.7, 40.3],
  header: [40.3, 41.9],
  knock2: 40.5,             // from inside 308, close behind him
  recOff: 41.9,
  endCard: [42.4, 45.2],
};
export const KNOCKS = [
  { t: T.knock1, room: 308, dist: 1.0, inside: true, close: true, slow: true },
  { t: T.knock2, room: 308, dist: 1.9, inside: true, close: true },
];
export const RAPS = k => k.slow ? [0, .62, 1.24] : [0, .38, .76];

// the door gap and the REC lamp somebody holds just inside it
export const DOOR_OPEN = 0.42;                 // rad
export const HELD = [1.6, 1.48, 2.2];
const GAPSTAND = [-0.45, 1.25];
const yawTo = (p, q) => Math.atan2(-(q[0] - p[0]), -(q[1] - p[1]));
const YGAP = yawTo(GAPSTAND, [HELD[0], HELD[2]]);    // ≈ −2.0 (south-east)
export const NOTICE_POS = [-0.5, 0.55];

const D0 = [0.36, 1.62], VIEW = [0.84, 1.59];
export const POS = track([
  [0, D0], [5.0, D0], [7.3, VIEW], [17.0, VIEW], [18.4, [0.12, 1.5]], [21.3, [0.12, 1.5]], [24.0, GAPSTAND],
  [35.0, GAPSTAND], [36.6, NOTICE_POS], [45, NOTICE_POS],
]);
export const YAW = monotone([
  [0, -PI / 2], [17.0, -PI / 2], [18.4, -PI / 2 - 0.32], [21.3, -PI / 2 - 0.3], [24.0, YGAP], [29.6, YGAP], [30.8, 0.06], [33.4, 0.06], [34.5, YGAP], [35.0, YGAP],
  [36.6, -1.5 * PI], [45, -1.5 * PI],
]);
export const PITCH = monotone([
  [0, -0.02], [5.0, -0.02], [7.3, 0.0], [17.0, 0.0], [18.4, -0.3], [19.0, -0.42], [20.8, -0.4], [21.5, -0.2], [24.0, -0.02], [29.6, -0.02], [30.8, -0.04],
  [33.4, -0.04], [34.5, -0.02], [35.0, -0.02], [36.6, 0.0], [45, 0.0],
]);
// the lens height: the viewer is at 1.52 m; at the notice he crouches to rule 5, then rises to the header
export const CAMH = monotone([
  [0, -0.04], [36.0, -0.04], [36.6, -0.19], [39.7, -0.19], [40.3, 0.012], [45, 0.012],
]);
export const FOV = monotone([
  [0, 52], [25.0, 52], [26.0, 30], [29.0, 30], [29.6, 52], [36.0, 52], [36.6, 34], [45, 34],
]);
export const FOCUS = monotone([
  [0, 0.4], [0.9, 0.6], [1.4, 1.6], [1.9, 0.9], [5.0, 0.9], [6.4, 0.35], [7.3, 0.12],
  [17.0, 0.12], [18.4, 0.8], [21.3, 0.85], [24.0, 1.2], [24.6, 2.6], [25.2, 1.4], [25.6, 2.3], [29.6, 2.3],
  [30.8, 6], [33.4, 6], [34.5, 1.6], [36.6, 0.42], [37.0, 0.3], [37.4, 0.42], [45, 0.42],
]);
// inside the viewer the room is in focus; AF hunts as the circle opens
export const PEEP_FOCUS = monotone([[7.8, 0.6], [8.4, 5], [8.8, 1.6], [9.2, 2.45], [17, 2.45]]);
export const APER = monotone([[0, 3.0], [25.0, 3.0], [26.0, 9], [29.0, 9], [29.6, 3.0], [36.0, 3.0], [36.6, 6], [45, 6]]);
export const FEAR = monotone([
  [0, 0.55], [7, 0.45], [12.9, 0.6], [14.6, 0.85], [16.6, 1.0], [18.4, 0.8], [20.4, 0.9], [24.4, 1.0], [29.6, 0.9], [31, 1.0],
  [33.4, 0.95], [36.6, 0.7], [40.5, 1.0], [45, 1.0],
]);
export const HOLD = () => 1;

// OSD clock: the tape runs on from EP.1 (3:33:13 at its last frame)
export function clock(t) {
  const s = 33 * 60 + 14 + t;
  const m = Math.floor(s / 60), sec = Math.floor(s % 60);
  return `AM  3:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}
export const DATE = 'DEC.12.1998';
export const battery = t => 0;
export const batBlinkAt = 0;
