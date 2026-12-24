import test from 'node:test';
import assert from 'node:assert/strict';
import {createStore} from '../js/stats.js';

const memory = (init = {}) => ({data: {...init},
  getItem(k) { return this.data[k] ?? null; }, setItem(k, v) { this.data[k] = String(v); }});
const day = (d, h = 12) => () => new Date(2026, 11, d, h);

test('counts rounds per local day and per game, newest first', () => {
  const m = memory();
  const a = createStore(m, day(24, 1));
  a.bump('started', 'care'); a.bump('started', 'care'); a.bump('finished', 'care'); a.bump('started', 'mosquito');
  const b = createStore(m, day(25));
  b.bump('started', 'care');
  assert.deepEqual(b.days(), [
    {date: '2026-12-25', mode: 'care', started: 1, finished: 0},
    {date: '2026-12-24', mode: 'care', started: 2, finished: 1},
    {date: '2026-12-24', mode: 'mosquito', started: 1, finished: 0}]);
});

test('clear removes counts but keeps the settings', () => {
  const s = createStore(memory(), day(24));
  s.sound = true; s.mode = 'mosquito'; s.bump('started', 'care'); s.clear();
  assert.deepEqual(s.days(), []);
  assert.equal(s.sound, true);
  assert.equal(s.mode, 'mosquito');
});

test('care game is the default and the choice is remembered', () => {
  const m = memory();
  assert.equal(createStore(m).mode, 'care');
  createStore(m).mode = 'mosquito';
  assert.equal(createStore(m).mode, 'mosquito');
  assert.equal(createStore(memory({'lilbulle-booth-game': '{"mode":"x"}'})).mode, 'care');
});

test('sound is off by default and is remembered', () => {
  const m = memory();
  assert.equal(createStore(m).sound, false);
  createStore(m).sound = true;
  assert.equal(createStore(m).sound, true);
});

test('damaged saved data starts fresh', () => {
  for (const bad of ['{oops', 'null', '[]', '{"days":7}', '{"days":{"2026-12-24":null}}', '{"days":{"2026-12-24":{"care":3}}}']) {
    const s = createStore(memory({'lilbulle-booth-game': bad}), day(24));
    s.bump('started', 'care');
    assert.deepEqual(s.days(), [{date: '2026-12-24', mode: 'care', started: 1, finished: 0}]);
  }
});

test('blocked storage still counts for this session', () => {
  const blocked = {getItem() { throw Error('no'); }, setItem() { throw Error('no'); }};
  const s = createStore(blocked, day(24));
  s.bump('started', 'care');
  assert.equal(s.days()[0].started, 1);
});
