import test from 'node:test';
import assert from 'node:assert/strict';
import {createFlow, STAGES} from '../js/flow.js';

const pass = (flow, s) => { for (let i = 0; i < Math.round(s * 20); i++) flow.tick(0.05); };
const mosquito = onChange => createFlow({mode: () => 'mosquito', onChange});
const care = onChange => createFlow({mode: () => 'care', onChange});
const atResult = () => { const f = mosquito(); f.tap(); pass(f, 3.1); pass(f, 20.1); return f; };
// Plays the current care stage to its end.
const doStage = f => {
  pass(f, 0.6);
  assert.equal(f.pick(STAGES[f.stage]), 'right');
  if (STAGES[f.stage] === 'mozzie') pass(f, 10.1); else f.complete();
  assert.equal(f.screen, 'cheer');
  pass(f, 1.5);
};

test('mosquito game: attract, countdown, play, result', () => {
  const f = mosquito();
  f.tap(); assert.equal(f.screen, 'countdown');
  pass(f, 2.8); assert.equal(f.screen, 'countdown');
  pass(f, 0.3); assert.equal(f.screen, 'play');
  pass(f, 19.7); assert.equal(f.screen, 'play');
  pass(f, 0.4); assert.equal(f.screen, 'result');
});

test('care game: bath, dry skin, mosquitoes, then the result', () => {
  assert.deepEqual(STAGES, ['foam', 'lotion', 'mozzie']);
  const f = care();
  f.tap();
  for (const stage of [0, 1, 2]) {
    assert.equal(f.screen, 'choose');
    assert.equal(f.stage, stage);
    doStage(f);
  }
  assert.equal(f.screen, 'result');
});

test('a wrong product changes nothing and can be corrected', () => {
  const f = care();
  f.tap(); pass(f, 0.6);
  assert.equal(f.pick('lotion'), 'wrong');
  assert.equal(f.screen, 'choose');
  assert.equal(f.pick('foam'), 'right');
  assert.equal(f.screen, 'care');
});

test('cards ignore taps for the first moment', () => {
  const f = care();
  f.tap();
  assert.equal(f.pick('foam'), null);
  assert.equal(f.screen, 'choose');
});

test('abandoned choosing or rubbing returns to attract; touching keeps it open', () => {
  const f = care();
  f.tap(); pass(f, 15); f.tap(); pass(f, 15);
  assert.equal(f.screen, 'choose');
  pass(f, 6); assert.equal(f.screen, 'attract');
  f.tap(); doStage(f);
  pass(f, 0.6); f.pick('lotion');
  pass(f, 15); f.tap(); pass(f, 15); assert.equal(f.screen, 'care');
  pass(f, 6); assert.equal(f.screen, 'attract');
});

test('a new player always starts at the first stage', () => {
  const f = care();
  f.tap(); doStage(f);
  assert.equal(f.stage, 1);
  pass(f, 21); f.tap();
  assert.equal(f.stage, 0);
});

test('complete does nothing outside a rubbing stage', () => {
  const f = care();
  f.complete(); assert.equal(f.screen, 'attract');
  f.tap(); doStage(f); doStage(f); pass(f, 0.6); f.pick('mozzie');
  f.complete(); assert.equal(f.screen, 'care');
});

test('result returns to attract after 20 idle seconds, later if touched', () => {
  let f = atResult();
  pass(f, 19); assert.equal(f.screen, 'result');
  pass(f, 1.2); assert.equal(f.screen, 'attract');
  f = atResult();
  pass(f, 15); f.tap(); pass(f, 15);
  assert.equal(f.screen, 'result');
});

test('replay ignores taps left over from the round, then works in both games', () => {
  const f = atResult();
  f.replay(); assert.equal(f.screen, 'result');
  pass(f, 1.3); f.replay(); assert.equal(f.screen, 'countdown');
  const c = care();
  c.tap(); [0, 1, 2].forEach(() => doStage(c));
  pass(c, 1.3); c.replay();
  assert.equal(c.screen, 'choose'); assert.equal(c.stage, 0);
});

test('staff page cannot open mid-round and closes itself after 60 s', () => {
  const f = mosquito();
  f.openStaff(); f.tap(); assert.equal(f.screen, 'staff');
  pass(f, 61); assert.equal(f.screen, 'attract');
  f.tap(); pass(f, 5);
  f.openStaff(); assert.equal(f.screen, 'play');
});

test('reports every screen change once', () => {
  const seen = [];
  const f = mosquito(s => seen.push(s));
  f.tap(); pass(f, 45);
  assert.deepEqual(seen, ['countdown', 'play', 'result', 'attract']);
});
