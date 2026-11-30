// craft.js — building: campfires and wooden walls, paid for in gathered
// resources. A campfire's light keeps wolves at bay and slowly warms the
// survivor; walls block wolves and buy room to breathe.

export function createStructures() {
  return { campfires: [], walls: [] };
}

export const RECIPES = {
  campfire: { wood: 5, stone: 3, label: 'Campfire', hint: 'B — Campfire (5 wood, 3 stone): light keeps wolves away' },
  wall: { wood: 4, stone: 0, label: 'Wooden Wall', hint: 'C — Wooden Wall (4 wood): blocks wolves' },
};

export function canAfford(inventory, recipe) {
  return inventory.wood >= (recipe.wood || 0) && inventory.stone >= (recipe.stone || 0);
}

export function payRecipe(inventory, recipe) {
  inventory.wood -= recipe.wood || 0;
  inventory.stone -= recipe.stone || 0;
}

// Place a campfire just ahead of the player. Returns a message for the HUD.
export function buildCampfire(structures, inventory, player, world) {
  const recipe = RECIPES.campfire;
  if (!canAfford(inventory, recipe)) return 'Need 5 wood and 3 stone for a campfire.';
  const x = player.x + player.facingX * 56;
  const y = player.y + player.facingY * 56;
  if (isInPondSpot(world, x, y)) return 'Too wet here — move away from the pond.';
  if (structures.campfires.length >= 6) return 'The hollow holds only six fires.';
  payRecipe(inventory, recipe);
  structures.campfires.push({ x, y, lit: true, flicker: Math.random() * 10 });
  return 'Campfire lit! Its glow keeps the wolves back.';
}

// Place a wooden wall segment just ahead of the player.
export function buildWall(structures, inventory, player, world) {
  const recipe = RECIPES.wall;
  if (!canAfford(inventory, recipe)) return 'Need 4 wood for a wall.';
  const x = player.x + player.facingX * 52;
  const y = player.y + player.facingY * 52;
  if (isInPondSpot(world, x, y)) return 'Too wet here — move away from the pond.';
  if (structures.walls.length >= 24) return 'No more walls will fit in the hollow.';
  payRecipe(inventory, recipe);
  structures.walls.push({ x, y, health: 3 });
  return 'Wooden wall raised!';
}

function isInPondSpot(world, x, y) {
  const dx = (x - world.pond.x) / world.pond.rx;
  const dy = (y - world.pond.y) / world.pond.ry;
  return dx * dx + dy * dy < 1;
}

// Standing near a lit campfire slowly restores health.
export function campfireWarmth(structures, player, dt) {
  for (const fire of structures.campfires) {
    if (!fire.lit) continue;
    const dx = player.x - fire.x;
    const dy = player.y - fire.y;
    if (dx * dx + dy * dy < 150 * 150) {
      player.health = Math.min(player.maxHealth, player.health + 1.6 * dt);
      return true;
    }
  }
  return false;
}

// At dawn the night's wolves melt back into the trees.
export function clearWolvesAtDawn(wolves) {
  wolves.length = 0;
}
