// EP.5 เทปม้วนสุดท้าย — the last tape. 308 stands open after EP.4; he goes in. The door shuts behind him, the desk lamp
// comes on by itself: nobody. On the desk, a camcorder pointed at the door and a stack of tapes, every label in his own hand:
// "ตีสาม 12 ธ.ค. 41". Then the knock comes from outside, her voice says "don't answer", and his own voice asks to be let in.
// The one outside is him. The battery dies; the tape starts again at 3:00 in the corridor, where EP.1 began.
// Coordinates: metres; x east, z south. yaw 0 = facing north (−z), −π/2 = facing east, −3π/2 = facing west.
import { track, monotone } from '/core/lib.js';
const PI = Math.PI;
export const DUR = 45.0;
export const W = t => t;

export const T = {
  rollIn: 0.5,
  title: [1.0, 4.9],
  flick: [],
  push: [4.6, 6.2],          // he pushes 308 fully open (creak)
  walkIn: [5.8, 10.8],
  shut: 12.0,                // behind him, the door shuts by itself
  lamp: 13.4,                // the desk lamp switches on by itself
  toDesk: [16.6, 19.4],
  zoom: [20.2, 21.0], unzoom: [25.0, 25.6],
  knock: 26.2,               // from outside, in the corridor
  panDoor: [27.2, 28.9],     // he turns to the door
  die: 37.4,                 // the battery dies
  restart: 38.2,             // the tape starts again: 3:00, the corridor, EP.1's first frame
  recOff: 41.3,
  endCard: [41.8, 45.2],
};
export const KNOCKS = [
  { t: T.knock, room: 308, dist: 2.4, inside: true, slow: true },     // heard through the door, from the other side
  { t: 39.4, room: 0, dist: 30, inside: false },                       // after the restart: the first knock of EP.1, far away
];
export const RAPS = k => k.slow ? [0, .62, 1.24] : [0, .38, .76];

export const LIVE_Z = -2.0;              // the only tube still alight before the restart
const DOOR = [0.2, 1.75], IN = [1.9, 1.75], DESK = [2.62, 1.6];
export const POS = track([[0, DOOR], [T.walkIn[0], DOOR], [T.walkIn[1], IN], [T.toDesk[0], IN], [T.toDesk[1], DESK], [45, DESK]]);
const E = -PI / 2, Wst = -3 * PI / 2;
export const YAW = monotone([[0, E], [T.panDoor[0], E], [T.panDoor[1], Wst], [45, Wst]]);
export const PITCH = monotone([
  [0, -0.04], [T.toDesk[0], -0.04], [T.toDesk[1], -0.62], [T.zoom[0], -0.78], [T.unzoom[1], -0.6], [T.panDoor[0], -0.3], [T.panDoor[1], 0.0], [45, 0.0],
]);
export const CAMH = monotone([[0, 0.0], [T.toDesk[1], 0.0], [T.zoom[0], -0.12], [T.unzoom[1], -0.05], [T.panDoor[1], 0.0], [45, 0.0]]);
export const FOV = monotone([[0, 52], [T.zoom[0], 52], [T.zoom[1], 26], [T.unzoom[0], 26], [T.unzoom[1], 52], [45, 52]]);
export const FOCUS = monotone([
  [0, 0.3], [0.9, 0.5], [1.6, 2.2], [T.walkIn[1], 1.6], [T.toDesk[1], 0.9], [T.zoom[1], 0.8], [T.unzoom[1], 0.9], [T.panDoor[1], 1.6], [45, 1.6],
]);
export const APER = monotone([[0, 3.0], [T.zoom[0], 3.0], [T.zoom[1], 8], [T.unzoom[0], 8], [T.unzoom[1], 3.0], [45, 3.0]]);
export const FEAR = monotone([[0, 0.8], [T.shut, 1.0], [16, 0.8], [T.knock, 1.0], [45, 1.0]]);

// the corridor shot after the restart: standing at the door of 308 looking north, like EP.1's opening
export const RESTART_POSE = { x: 0.1, z: 1.4, yaw: 0.0, pitch: -0.02 };

// OSD clock: EP.4 stopped at 3:35:33; after the restart the tape reads 3:00 again
export function clock(t) {
  const s = t >= T.restart ? (t - T.restart) : 35 * 60 + 38 + t;
  const m = Math.floor(s / 60), sec = Math.floor(s % 60);
  return `AM  3:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}
export const DATE = 'DEC.12.1998';
