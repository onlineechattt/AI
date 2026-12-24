import test from 'node:test';
import assert from 'node:assert/strict';
import {createFlow} from '../js/flow.js';

const pass = (flow, s) => { for (let i = 0; i < Math.round(s * 20); i++) flow.tick(0.05); };
const atResult = () => { const f = createFlow(); f.tap(); pass(f, 3.1); pass(f, 20.1); return f; };

test('goes attract, countdown, play, result', () => {
  const f = createFlow();
  assert.equal(f.screen, 'attract');
  f.tap(); assert.equal(f.screen, 'countdown');
  pass(f, 2.8); assert.equal(f.screen, 'countdown');
  pass(f, 0.3); assert.equal(f.screen, 'play');
  pass(f, 19.7); assert.equal(f.screen, 'play');
  pass(f, 0.4); assert.equal(f.screen, 'result');
});

test('result returns to attract after 20 idle seconds', () => {
  const f = atResult();
  pass(f, 19); assert.equal(f.screen, 'result');
  pass(f, 1.2); assert.equal(f.screen, 'attract');
});

test('touching the result keeps it open longer', () => {
  const f = atResult();
  pass(f, 15); f.tap(); pass(f, 15);
  assert.equal(f.screen, 'result');
});

test('replay ignores taps left over from the round, then works', () => {
  const f = atResult();
  f.replay(); assert.equal(f.screen, 'result');
  pass(f, 1.3); f.replay();
  assert.equal(f.screen, 'countdown');
});

test('staff page cannot open mid-round and closes itself after 60 s', () => {
  const f = createFlow();
  f.openStaff(); assert.equal(f.screen, 'staff');
  f.tap(); assert.equal(f.screen, 'staff');
  pass(f, 61); assert.equal(f.screen, 'attract');
  f.tap(); pass(f, 5);
  f.openStaff(); assert.equal(f.screen, 'play');
});

test('reports every screen change once', () => {
  const seen = [];
  const f = createFlow(s => seen.push(s));
  f.tap(); pass(f, 45);
  assert.deepEqual(seen, ['countdown', 'play', 'result', 'attract']);
});
