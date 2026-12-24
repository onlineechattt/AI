import test from 'node:test';
import assert from 'node:assert/strict';
import {createSpots, rub, press, remaining} from '../js/rub.js';

const scrub = (spots, s, strokes) => { let hit;
  for (let i = 0; i < strokes; i++) hit = rub(spots, s.x - 20, s.y, s.x + 20, s.y); return hit; };

test('rubbing a spot back and forth clears it', () => {
  const spots = createSpots();
  assert.equal(remaining(spots), 5);
  scrub(spots, spots[0], 5);
  assert.equal(spots[0].left, 0);
  assert.equal(remaining(spots), 4);
});

test('one quick stroke is not enough', () => {
  const spots = createSpots();
  scrub(spots, spots[0], 1);
  assert.ok(spots[0].left > 0 && spots[0].left < 1);
});

test('rubbing elsewhere does nothing', () => {
  const spots = createSpots();
  assert.equal(rub(spots, 200, 10, 240, 10), null);
  assert.ok(spots.every(s => s.left === 1));
});

test('small children who only tap can still finish', () => {
  const spots = createSpots();
  for (const s of spots) for (let i = 0; i < 4; i++) press(spots, s.x + 15, s.y - 15);
  assert.equal(remaining(spots), 0);
});

test('a fast swipe over a spot counts even when samples land on both sides', () => {
  const spots = createSpots(), s = spots[0];
  assert.equal(rub(spots, s.x - 150, s.y, s.x + 150, s.y), s);
});

test('a finger held still does not clean', () => {
  const spots = createSpots(), s = spots[0];
  for (let i = 0; i < 50; i++) rub(spots, s.x, s.y, s.x, s.y);
  assert.equal(s.left, 1);
});
