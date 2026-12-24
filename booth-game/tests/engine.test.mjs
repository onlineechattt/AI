import test from 'node:test';
import assert from 'node:assert/strict';
import {geometry, createGame, tick, tap, bugPosition, stars, ROUND} from '../js/engine.js';

const LAND = [1280, 800], PORT = [800, 1280];
const run = (game, seconds, each = () => {}) => {
  const events = [];
  for (let t = 0; t < seconds; t += 1 / 60) { events.push(...tick(game, 1 / 60)); each(); }
  return events;
};

test('every round earns at least one star, with steps at 10 and 18', () => {
  assert.deepEqual([0, 9, 10, 17, 18, 40].map(stars), [1, 1, 2, 2, 3, 3]);
});

test('a full round offers enough mosquitoes to reach three stars', () => {
  const game = createGame();
  run(game, ROUND);
  assert.ok(game.spawned >= 22 && game.spawned <= 32, `spawned ${game.spawned}`);
});

test('mosquitoes start outside the screen and end at the baby', () => {
  for (const [w, h] of [LAND, PORT]) {
    const geo = geometry(w, h);
    for (let a = 0; a <= 1; a += 0.1) {
      const game = createGame(() => a);
      tick(game, 0.01);
      const bug = game.bugs[0];
      bug.progress = 0;
      const start = bugPosition(bug, geo);
      const out = start.x < 0 || start.x > w || start.y < 0;
      assert.ok(out, `random ${a} visible at start: ${JSON.stringify(start)}`);
      bug.progress = 1;
      const end = bugPosition(bug, geo);
      const d = Math.hypot(end.x - geo.cx, end.y - geo.cy);
      assert.ok(d <= geo.babyR * 1.2, `ends ${d} from baby`);
    }
  }
});

test('later mosquitoes fly faster', () => {
  const game = createGame();
  tick(game, 0.01);
  const first = game.bugs[0].travel;
  run(game, 18);
  assert.ok(game.bugs.at(-1).travel < first * 0.65);
});

test('tapping a mosquito scores one and removes it', () => {
  const geo = geometry(...LAND), game = createGame();
  run(game, 2);
  const bug = game.bugs[0], p = bugPosition(bug, geo);
  assert.equal(tap(game, p.x, p.y, geo).id, bug.id);
  assert.equal(game.score, 1);
  assert.ok(!game.bugs.some(b => b.id === bug.id));
});

test('one tap on overlapping mosquitoes takes only the nearest', () => {
  const geo = geometry(...LAND), game = createGame();
  run(game, 2);
  const a = game.bugs[0];
  game.bugs = [a, {...a, id: 99}];
  const p = bugPosition(a, geo);
  tap(game, p.x, p.y, geo);
  assert.equal(game.score, 1);
  assert.equal(game.bugs.length, 1);
});

test('tapping empty space changes nothing', () => {
  const game = createGame();
  tick(game, 0.01);
  assert.equal(tap(game, 5, 795, geometry(...LAND)), null);
  assert.equal(game.score, 0);
});

test('a mosquito that reaches the baby is reported and costs no points', () => {
  const game = createGame();
  game.score = 5;
  const events = run(game, 6);
  assert.ok(events.some(e => e.type === 'reached'));
  assert.equal(game.score, 5);
});

test('touch target is finger sized on small and large screens', () => {
  for (const [w, h] of [[375, 667], [768, 1024], [1920, 1080]])
    assert.ok(geometry(w, h).hitR >= 44);
});

test('a short round has the full change of pace squeezed in', () => {
  const game = createGame(Math.random, 10);
  run(game, 10);
  assert.ok(game.spawned >= 11 && game.spawned <= 16, `spawned ${game.spawned}`);
  assert.ok(game.bugs.at(-1).travel < 2.6);
});

test('docked child leaves the promised half of the screen free', () => {
  const land = geometry(...LAND, true), port = geometry(...PORT, true);
  assert.ok(land.cx + land.baby / 2 <= LAND[0] * 0.48);
  assert.ok(port.top >= PORT[1] * 0.58);
  assert.equal(port.cx, PORT[0] / 2);
});
