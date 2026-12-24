// The rubbing stages: spots on the child, in the artwork's 400 x 400 units.
const PLACES = [[108, 214], [292, 214], [200, 122], [92, 350], [308, 350]];
const REACH = 58;           // how near a finger must pass
const TRAVEL = 160;         // how far it must rub to finish a spot

export const createSpots = () => PLACES.map(([x, y], id) => ({id, x, y, left: 1}));
export const remaining = spots => spots.filter(s => s.left > 0).length;

function distanceToPath(s, x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1, length2 = dx * dx + dy * dy;
  const t = length2 ? Math.max(0, Math.min(1, ((s.x - x1) * dx + (s.y - y1) * dy) / length2)) : 0;
  return Math.hypot(s.x - x1 - t * dx, s.y - y1 - t * dy);
}

function clean(spots, amount, ...path) {
  let hit = null, best = REACH;
  for (const s of spots) {
    if (s.left <= 0) continue;
    const d = distanceToPath(s, ...path);
    if (d <= best) { hit = s; best = d; }
  }
  if (!hit || amount <= 0) return null;
  hit.left = hit.left - amount < 0.001 ? 0 : hit.left - amount;
  return hit;
}

// Both return the spot that got cleaner, or null.
export const rub = (spots, x1, y1, x2, y2) =>
  clean(spots, Math.min(Math.hypot(x2 - x1, y2 - y1), REACH) / TRAVEL, x1, y1, x2, y2);
export const press = (spots, x, y) => clean(spots, 0.25, x, y, x, y);
