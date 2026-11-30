// world.js — seeded terrain generation for Emberfall Hollow.
// Builds the hollow: a forest clearing with a pond, trees, rocks,
// berry bushes and fiber grass, all placed deterministically from a seed.

export function makeSeededRandom(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pickFrom(random, list) {
  return list[Math.floor(random() * list.length)];
}

export function distanceBetween(ax, ay, bx, by) {
  const dx = ax - bx;
  const dy = ay - by;
  return Math.sqrt(dx * dx + dy * dy);
}

export function clampValue(value, min, max) {
  return value < min ? min : value > max ? max : value;
}

// The hollow is a fixed-size clearing. Everything in the game lives in it.
export const WORLD_WIDTH = 2200;
export const WORLD_HEIGHT = 1600;

export function generateWorld(seed) {
  const random = makeSeededRandom(seed);
  const world = {
    seed,
    pond: { x: 1650, y: 420, rx: 230, ry: 150 },
    clearing: { x: 1100, y: 800, r: 420 },
    trees: [],
    rocks: [],
    bushes: [],
    grassTufts: [],
    flowers: [],
    stumps: [],
  };

  // Pond-side reeds and lily pads are decorative only.
  for (let i = 0; i < 26; i++) {
    const angle = random() * Math.PI * 2;
    const r = 0.85 + random() * 0.2;
    world.flowers.push({
      x: world.pond.x + Math.cos(angle) * world.pond.rx * r,
      y: world.pond.y + Math.sin(angle) * world.pond.ry * r,
      kind: random() < 0.5 ? 'reed' : 'lily',
      phase: random() * Math.PI * 2,
    });
  }

  // Scatter trees, keeping the central clearing and the pond open.
  let guard = 0;
  while (world.trees.length < 90 && guard < 3000) {
    guard++;
    const x = 60 + random() * (WORLD_WIDTH - 120);
    const y = 60 + random() * (WORLD_HEIGHT - 120);
    if (distanceBetween(x, y, world.clearing.x, world.clearing.y) < 300) continue;
    const pondDx = (x - world.pond.x) / (world.pond.rx + 70);
    const pondDy = (y - world.pond.y) / (world.pond.ry + 70);
    if (pondDx * pondDx + pondDy * pondDy < 1) continue;
    if (world.trees.some((t) => distanceBetween(x, y, t.x, t.y) < 64)) continue;
    world.trees.push({
      x, y,
      kind: pickFrom(random, ['pine', 'pine', 'oak', 'birch']),
      size: 0.85 + random() * 0.5,
      sway: random() * Math.PI * 2,
      health: 3,
    });
  }

  // Rocks cluster near the pond and the north edge.
  for (let i = 0; i < 22; i++) {
    const nearPond = i < 10;
    const x = nearPond
      ? world.pond.x + (random() - 0.5) * 700
      : 80 + random() * (WORLD_WIDTH - 160);
    const y = nearPond
      ? world.pond.y + 260 + random() * 420
      : 80 + random() * 420;
    if (distanceBetween(x, y, world.clearing.x, world.clearing.y) < 260) continue;
    world.rocks.push({ x, y, size: 0.7 + random() * 0.8, health: 3, kind: random() < 0.3 ? 'ore' : 'stone' });
  }

  // Berry bushes ring the clearing so food is never far from camp.
  for (let i = 0; i < 18; i++) {
    const angle = (i / 18) * Math.PI * 2 + random() * 0.4;
    const r = 380 + random() * 320;
    const x = clampValue(world.clearing.x + Math.cos(angle) * r, 80, WORLD_WIDTH - 80);
    const y = clampValue(world.clearing.y + Math.sin(angle) * r, 80, WORLD_HEIGHT - 80);
    world.bushes.push({ x, y, size: 0.9 + random() * 0.4, health: 2, berries: 3 });
  }

  // Fiber grass grows in sunny patches.
  for (let i = 0; i < 40; i++) {
    const x = 60 + random() * (WORLD_WIDTH - 120);
    const y = 60 + random() * (WORLD_HEIGHT - 120);
    if (distanceBetween(x, y, world.clearing.x, world.clearing.y) < 200) continue;
    world.grassTufts.push({ x, y, size: 0.7 + random() * 0.6, health: 1 });
  }

  // A few old stumps tell the hollow's story.
  for (let i = 0; i < 6; i++) {
    world.stumps.push({
      x: world.clearing.x + (random() - 0.5) * 500,
      y: world.clearing.y + (random() - 0.5) * 400,
      size: 0.8 + random() * 0.4,
    });
  }

  return world;
}

// True when a point is inside the pond (no walking, no building there).
export function isInPond(world, x, y) {
  const dx = (x - world.pond.x) / world.pond.rx;
  const dy = (y - world.pond.y) / world.pond.ry;
  return dx * dx + dy * dy < 1;
}

// True when a point is blocked by a solid obstacle (tree trunk, rock, wall).
export function isBlocked(world, structures, x, y) {
  for (const tree of world.trees) {
    if (tree.health > 0 && distanceBetween(x, y, tree.x, tree.y) < 16 * tree.size) return true;
  }
  for (const rock of world.rocks) {
    if (rock.health > 0 && distanceBetween(x, y, rock.x, rock.y) < 20 * rock.size) return true;
  }
  for (const wall of structures.walls) {
    if (x > wall.x - 26 && x < wall.x + 26 && y > wall.y - 12 && y < wall.y + 12) return true;
  }
  for (const fire of structures.campfires) {
    if (distanceBetween(x, y, fire.x, fire.y) < 22) return true;
  }
  return false;
}
