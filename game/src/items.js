// items.js — gathering and the pack: wood, stone, berries and fiber.
// Chop trees, mine rocks, pick bushes and cut grass; every node takes
// a few axe swings and pays out into the inventory bar.

export function createInventory() {
  return { wood: 0, stone: 0, berries: 2, fiber: 0 };
}

export const INVENTORY_SLOTS = [
  { key: 'wood', label: 'Wood', color: '#a9713f' },
  { key: 'stone', label: 'Stone', color: '#9aa3ad' },
  { key: 'berries', label: 'Berries', color: '#c0395a' },
  { key: 'fiber', label: 'Fiber', color: '#c9b458' },
];

export function addToInventory(inventory, key, amount) {
  inventory[key] = (inventory[key] || 0) + amount;
  if (inventory[key] > 99) inventory[key] = 99;
}

export function findNearestNode(world, x, y, maxDist) {
  let best = null;
  let bestDist = maxDist;
  const check = (node, kind) => {
    const dx = node.x - x;
    const dy = node.y - y;
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d < bestDist && node.health > 0) {
      bestDist = d;
      best = { node, kind };
    }
  };
  for (const tree of world.trees) check(tree, 'tree');
  for (const rock of world.rocks) check(rock, 'rock');
  for (const bush of world.bushes) check(bush, 'bush');
  for (const tuft of world.grassTufts) check(tuft, 'grass');
  return best;
}

// One axe swing against the node in front of the player.
// Returns a pickup report {kind, gained, broke} or null when nothing is in reach.
export function gatherSwing(world, inventory, player) {
  const reach = 78;
  const aimX = player.x + player.facingX * 46;
  const aimY = player.y + player.facingY * 46;
  const found = findNearestNode(world, aimX, aimY, reach);
  if (!found) return null;
  const { node, kind } = found;
  node.health -= 1;
  if (node.health > 0) return { kind, gained: 0, broke: false };
  if (kind === 'tree') {
    addToInventory(inventory, 'wood', 3);
    return { kind, gained: 3, broke: true, resource: 'wood' };
  }
  if (kind === 'rock') {
    addToInventory(inventory, 'stone', 3);
    return { kind, gained: 3, broke: true, resource: 'stone' };
  }
  if (kind === 'bush') {
    const count = node.berries || 3;
    addToInventory(inventory, 'berries', count);
    return { kind, gained: count, broke: true, resource: 'berries' };
  }
  addToInventory(inventory, 'fiber', 2);
  return { kind, gained: 2, broke: true, resource: 'fiber' };
}

// Berry bushes regrow a little each dawn so food never runs out forever.
export function regrowBushes(world) {
  for (const bush of world.bushes) {
    if (bush.health <= 0 && Math.random() < 0.5) {
      bush.health = 2;
      bush.berries = 3;
    }
  }
}

// A floating "+3 Wood" label that drifts up and fades.
export function createFloaters() {
  return [];
}

export function spawnFloater(floaters, x, y, text, color) {
  floaters.push({ x, y, text, color, life: 1.1 });
}

export function updateFloaters(floaters, dt) {
  for (const f of floaters) {
    f.y -= 34 * dt;
    f.life -= dt;
  }
  return floaters.filter((f) => f.life > 0);
}
