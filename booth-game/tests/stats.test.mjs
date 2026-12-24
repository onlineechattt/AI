import test from 'node:test';
import assert from 'node:assert/strict';
import {createStore} from '../js/stats.js';

const memory = (init = {}) => ({data: {...init},
  getItem(k) { return this.data[k] ?? null; }, setItem(k, v) { this.data[k] = String(v); }});
const day = (d, h = 12) => () => new Date(2026, 11, d, h);

test('counts started and finished rounds per local day, newest first', () => {
  const m = memory();
  const a = createStore(m, day(24, 1));
  a.bump('started'); a.bump('started'); a.bump('finished');
  const b = createStore(m, day(25));
  b.bump('started');
  assert.deepEqual(b.days(), [
    {date: '2026-12-25', started: 1, finished: 0},
    {date: '2026-12-24', started: 2, finished: 1}]);
});

test('clear removes counts but keeps the sound setting', () => {
  const s = createStore(memory(), day(24));
  s.sound = true; s.bump('started'); s.clear();
  assert.deepEqual(s.days(), []);
  assert.equal(s.sound, true);
});

test('sound is off by default and is remembered', () => {
  const m = memory();
  assert.equal(createStore(m).sound, false);
  createStore(m).sound = true;
  assert.equal(createStore(m).sound, true);
});

test('damaged saved data starts fresh', () => {
  for (const bad of ['{oops', 'null', '[]', '{"days":7}', '{"days":{"2026-12-24":null}}']) {
    const s = createStore(memory({'lilbulle-booth-game': bad}), day(24));
    s.bump('started');
    assert.deepEqual(s.days(), [{date: '2026-12-24', started: 1, finished: 0}]);
  }
});

test('blocked storage still counts for this session', () => {
  const blocked = {getItem() { throw Error('no'); }, setItem() { throw Error('no'); }};
  const s = createStore(blocked, day(24));
  s.bump('started');
  assert.equal(s.days()[0].started, 1);
});
