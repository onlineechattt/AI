// Which screen is showing, and when it changes.
import {ROUND} from './engine.js';

export const COUNTDOWN = 3;
export const SPRAY_ROUND = 10;
export const STAGES = ['foam', 'lotion', 'mozzie'];   // each stage is named after the product that solves it
const REPLAY_LOCK = 1.2, CARD_LOCK = 0.5, CHEER = 1.4, IDLE = 20;

export function createFlow({mode, onChange = () => {}}) {
  const flow = {
    screen: 'attract',
    stage: 0,
    elapsed: 0,      // since the screen opened
    idle: 0,         // since the last touch
    tick(dt) {
      flow.elapsed += dt;
      flow.idle += dt;
      const {screen, elapsed, idle} = flow, spraying = STAGES[flow.stage] === 'mozzie';
      if (screen === 'countdown' && elapsed >= COUNTDOWN) go('play');
      else if (screen === 'play' && elapsed >= ROUND) go('result');
      else if (screen === 'care' && spraying && elapsed >= SPRAY_ROUND) go('cheer');
      else if (screen === 'cheer' && elapsed >= CHEER) {
        if (flow.stage + 1 < STAGES.length) { flow.stage++; go('choose'); } else go('result');
      } else if (['choose', 'result'].includes(screen) && idle >= IDLE) go('attract');
      else if (screen === 'care' && !spraying && idle >= IDLE) go('attract');
      else if (screen === 'staff' && idle >= 60) go('attract');
    },
    tap() {
      flow.idle = 0;
      if (flow.screen === 'attract') begin();
    },
    pick(product) {
      if (flow.screen !== 'choose' || flow.elapsed < CARD_LOCK) return null;
      flow.idle = 0;
      if (product !== STAGES[flow.stage]) return 'wrong';
      go('care');
      return 'right';
    },
    complete() {
      if (flow.screen === 'care' && STAGES[flow.stage] !== 'mozzie') go('cheer');
    },
    replay() {
      if (flow.screen === 'result' && flow.elapsed >= REPLAY_LOCK) begin();
    },
    openStaff() {
      if (flow.screen === 'attract' || flow.screen === 'result') go('staff');
    },
    home() { go('attract'); },
  };
  function begin() {
    flow.stage = 0;
    go(mode() === 'mosquito' ? 'countdown' : 'choose');
  }
  function go(screen) {
    flow.screen = screen;
    flow.elapsed = flow.idle = 0;
    onChange(screen);
  }
  return flow;
}
