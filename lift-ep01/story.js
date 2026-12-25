// ลิฟต์ชั้น 13 · EP.1 ชั้นที่ไม่มีอยู่จริง — seen only on the guard room's CCTV monitor (four cameras, 2×2).
// 02:00: the empty lift leaves the lobby by itself and climbs past the top floor, 12, to a 13th that the building
// does not have. Its doors open onto a dark corridor. The car light dies twice: first she stands outside the doors,
// then she is inside. The doors close and the lift starts down, toward the lobby and the guard.
export const DUR = 45.0;

export const T = {
  title: [0.5, 3.9],
  move: [5.0, 17.0],         // floor 1 → 13, 1 s a floor
  wake: [5.6, 6.6],          // the dozing guard sits up
  full: 17.6,                // the monitor switches CAM4 to full screen
  ding: 18.0,
  open: [18.2, 19.4],
  bulb: [24.4, 25.6],        // the far bulb on 13 stutters
  flick1: [28.4, 28.9],      // the car light dies; when it comes back she stands outside the doors
  flick2: [30.8, 31.2],      // again: now she is inside, facing the doors
  close: [32.0, 33.2],
  down: 33.2,                // the car starts down, 1 s a floor
  quad: 34.0,                // back to all four cameras
  stand: [35.4, 36.4],       // the guard gets up
  lost: 40.0,                // every feed drops
  endCard: [40.6, 45.0],
};
export const SPF = 1.0;      // seconds a floor
export function floorAt(t) {
  if (t < T.move[0]) return 1;
  if (t < T.move[1]) return 1 + Math.min(12, Math.floor((t - T.move[0]) / SPF + 1e-6));
  if (t < T.down + SPF) return 13;
  return Math.max(1, 13 - Math.floor((t - T.down) / SPF));
}
export const dir = t => (t >= T.move[0] && t < T.move[1]) ? 1 : (t >= T.down ? -1 : 0);

// the CCTV clock: 02:00:00 when the lift starts
export function clock(t) {
  const s = 2 * 3600 + (t - T.move[0]);
  const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), sec = Math.floor(s % 60);
  return `2024-11-08  ${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}
// spoken lines (the guard, alone in his room) and their caption windows
export const LINES = [
  { t0: 7.0, t1: 10.0, text: 'ใครกดลิฟต์ตอนตีสอง', voice: 'line1.mp3' },
  { t0: 20.2, t1: 23.6, text: 'ตึกเรามีแค่สิบสองชั้นนี่', voice: 'line2.mp3' },
];
