// player.js — the survivor: movement, health, hunger, axe swings and eating.
// The player is Wren, a forager who woke in Emberfall Hollow with an axe,
// an empty pack and three nights to survive.

export function createPlayer(x, y) {
  return {
    x, y,
    radius: 16,
    speed: 205,
    facingX: 0,
    facingY: 1,
    health: 100,
    maxHealth: 100,
    hunger: 100,
    maxHunger: 100,
    swingTimer: 0,
    swingCooldown: 0,
    hurtTimer: 0,
    walkPhase: 0,
    moving: false,
    daysSurvived: 0,
  };
}

export function movePlayer(player, input, world, structures, dt) {
  let dx = 0;
  let dy = 0;
  if (input.isDown('left')) dx -= 1;
  if (input.isDown('right')) dx += 1;
  if (input.isDown('up')) dy -= 1;
  if (input.isDown('down')) dy += 1;
  if (dx === 0 && dy === 0) {
    player.moving = false;
    return;
  }
  const len = Math.sqrt(dx * dx + dy * dy);
  dx /= len;
  dy /= len;
  player.facingX = dx;
  player.facingY = dy;
  player.moving = true;
  player.walkPhase += dt * 11;

  const step = player.speed * dt;
  const nextX = player.x + dx * step;
  const nextY = player.y + dy * step;
  // Slide along obstacles: try each axis separately.
  if (!isPlayerBlocked(world, structures, nextX, player.y, player.radius)) player.x = nextX;
  if (!isPlayerBlocked(world, structures, player.x, nextY, player.radius)) player.y = nextY;
  player.x = Math.max(30, Math.min(2170, player.x));
  player.y = Math.max(30, Math.min(1570, player.y));
}

function isPlayerBlocked(world, structures, x, y, radius) {
  if (isInPondLocal(world, x, y)) return true;
  const probe = [
    [x - radius, y], [x + radius, y], [x, y - radius], [x, y + radius],
    [x - radius * 0.7, y - radius * 0.7], [x + radius * 0.7, y + radius * 0.7],
  ];
  for (const [px, py] of probe) {
    if (isBlockedLocal(world, structures, px, py)) return true;
  }
  return false;
}

function isInPondLocal(world, x, y) {
  const dx = (x - world.pond.x) / world.pond.rx;
  const dy = (y - world.pond.y) / world.pond.ry;
  return dx * dx + dy * dy < 1;
}

function isBlockedLocal(world, structures, x, y) {
  for (const tree of world.trees) {
    if (tree.health > 0) {
      const dx = x - tree.x;
      const dy = y - tree.y;
      if (dx * dx + dy * dy < 256 * tree.size * tree.size) return true;
    }
  }
  for (const rock of world.rocks) {
    if (rock.health > 0) {
      const dx = x - rock.x;
      const dy = y - rock.y;
      if (dx * dx + dy * dy < 400 * rock.size * rock.size) return true;
    }
  }
  for (const wall of structures.walls) {
    if (x > wall.x - 26 && x < wall.x + 26 && y > wall.y - 12 && y < wall.y + 12) return true;
  }
  for (const fire of structures.campfires) {
    const dx = x - fire.x;
    const dy = y - fire.y;
    if (dx * dx + dy * dy < 484) return true;
  }
  return false;
}

export function startSwing(player) {
  if (player.swingCooldown > 0) return false;
  player.swingTimer = 0.28;
  player.swingCooldown = 0.42;
  return true;
}

export function updatePlayerTimers(player, dt) {
  if (player.swingTimer > 0) player.swingTimer -= dt;
  if (player.swingCooldown > 0) player.swingCooldown -= dt;
  if (player.hurtTimer > 0) player.hurtTimer -= dt;
}

export function drainHunger(player, dt, isNight) {
  // Hunger drains slowly by day and faster at night; starving hurts.
  const rate = isNight ? 1.15 : 0.7;
  player.hunger -= rate * dt;
  if (player.hunger <= 0) {
    player.hunger = 0;
    player.health -= 2.2 * dt;
  }
  if (player.hunger > player.maxHunger) player.hunger = player.maxHunger;
  if (player.health < 0) player.health = 0;
  if (player.health > player.maxHealth) player.health = player.maxHealth;
}

export function hurtPlayer(player, damage) {
  player.health -= damage;
  player.hurtTimer = 0.5;
  if (player.health < 0) player.health = 0;
}

export function healPlayer(player, amount) {
  player.health = Math.min(player.maxHealth, player.health + amount);
}

export function eatBerry(player, inventory) {
  if (inventory.berries <= 0) return false;
  inventory.berries -= 1;
  player.hunger = Math.min(player.maxHunger, player.hunger + 26);
  healPlayer(player, 4);
  return true;
}

export function isPlayerDead(player) {
  return player.health <= 0;
}
