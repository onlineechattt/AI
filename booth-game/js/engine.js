// Game rules. No DOM here, so everything can be tested in Node.
export const ROUND = 20;

// Mosquitoes are stored as an angle plus progress towards the baby,
// so rotating the tablet mid-round keeps them on course.
const FIRST_TRAVEL = 4.2, LAST_TRAVEL = 2.2;
const FIRST_GAP = 1.05, LAST_GAP = 0.55;
const lerp = (a, b, t) => a + (b - a) * t;

// Docked: the child steps aside so cards or results fit beside or above.
export function geometry(w, h, docked = false) {
  const wide = w > h;
  const baby = !docked ? Math.min(w * 0.78, h * 0.58) : wide ? Math.min(w * 0.42, h * 0.58) : Math.min(w * 0.53, h * 0.34);
  const top = h - baby * 0.97;
  const bug = Math.max(84, Math.min(170, Math.min(w, h) * 0.17));
  return {w, h, baby, top, bug, cx: docked && wide ? w * 0.25 : w / 2, cy: top + baby * 0.42, babyR: baby * 0.34, hitR: bug * 0.62};
}

export function createGame(random = Math.random, round = ROUND) {
  return {random, round, time: 0, score: 0, spawned: 0, nextSpawn: 0, bugs: []};
}

export function tick(game, dt) {
  const events = [];
  game.time += dt;
  const pace = Math.min(1, game.time / game.round);
  while (game.time >= game.nextSpawn) {
    game.bugs.push({
      id: ++game.spawned,
      angle: Math.PI * lerp(0, 1, game.random()),
      sway: game.random() * Math.PI * 2,
      travel: lerp(FIRST_TRAVEL, LAST_TRAVEL, pace),
      progress: 0,
    });
    game.nextSpawn += lerp(FIRST_GAP, LAST_GAP, pace);
  }
  for (const bug of game.bugs) {
    bug.progress += dt / bug.travel;
    if (bug.progress >= 1) events.push({type: 'reached', bug});
  }
  game.bugs = game.bugs.filter(bug => bug.progress < 1);
  return events;
}

export function bugPosition(bug, geo) {
  const dx = Math.cos(bug.angle), dy = -Math.sin(bug.angle);
  const edge = Math.min(
    (geo.w / 2 + geo.bug) / Math.max(1e-6, Math.abs(dx)),
    (geo.cy + geo.bug) / Math.max(1e-6, Math.abs(dy)));
  const distance = lerp(edge, geo.babyR, bug.progress);
  // Sideways wobble that is zero at both ends of the flight.
  const wobble = Math.sin(bug.progress * 11 + bug.sway) * Math.sin(bug.progress * Math.PI) * geo.bug * 0.45;
  return {x: geo.cx + dx * distance - dy * wobble, y: geo.cy + dy * distance + dx * wobble};
}

export function tap(game, x, y, geo) {
  let hit = null, best = geo.hitR;
  for (const bug of game.bugs) {
    const p = bugPosition(bug, geo), d = Math.hypot(p.x - x, p.y - y);
    if (d <= best) { hit = bug; best = d; }
  }
  if (!hit) return null;
  game.bugs = game.bugs.filter(bug => bug !== hit);
  game.score++;
  return hit;
}

export const stars = score => score >= 18 ? 3 : score >= 10 ? 2 : 1;
