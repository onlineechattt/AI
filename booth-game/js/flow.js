// Which screen is showing, and when it changes.
import {ROUND} from './engine.js';

export const COUNTDOWN = 3;
const LIMITS = {countdown: [COUNTDOWN, 'play'], play: [ROUND, 'result'], result: [20, 'attract'], staff: [60, 'attract']};
const REPLAY_LOCK = 1.2;

export function createFlow(onChange = () => {}) {
  const flow = {
    screen: 'attract',
    elapsed: 0,      // since the screen opened
    idle: 0,         // since the last touch
    tick(dt) {
      flow.elapsed += dt;
      flow.idle += dt;
      const limit = LIMITS[flow.screen];
      if (!limit) return;
      const touchResets = flow.screen === 'result' || flow.screen === 'staff';
      if ((touchResets ? flow.idle : flow.elapsed) >= limit[0]) go(limit[1]);
    },
    tap() {
      flow.idle = 0;
      if (flow.screen === 'attract') go('countdown');
    },
    replay() {
      if (flow.screen === 'result' && flow.elapsed >= REPLAY_LOCK) go('countdown');
    },
    openStaff() {
      if (flow.screen === 'attract' || flow.screen === 'result') go('staff');
    },
    home() { go('attract'); },
  };
  function go(screen) {
    flow.screen = screen;
    flow.elapsed = flow.idle = 0;
    onChange(screen);
  }
  return flow;
}
