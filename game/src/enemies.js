// enemies.js — the hollow wolves: they prowl at night, chase the player,
// and shy away from campfire light and wooden walls.

export function createWolfPack() {
  return [];
}

export function spawnNightWolves(wolves, world, player, nightNumber, random) {
  const count = Math.min(2 + nightNumber, 6);
  for (let i = 0; i < count; i++) {
    const angle = random() * Math.PI * 2;
    const dist = 520 + random() * 260;
    wolves.push({
      x: player.x + Math.cos(angle) * dist,
      y: player.y + Math.sin(angle) * dist,
      radius: 15,
      speed: 118 + random() * 26 + nightNumber * 6,
      health: 3,
      biteCooldown: 0,
      state: 'hunt',
      phase: random() * Math.PI * 2,
      flashTimer: 0,
      growlTimer: random() * 2,
    });
  }
  // Keep wolves inside the hollow.
  for (const wolf of wolves) {
    wolf.x = Math.max(40, Math.min(2160, wolf.x));
    wolf.y = Math.max(40, Math.min(1560, wolf.y));
  }
}

export function nearestCampfireDistance(structures, x, y) {
  let best = Infinity;
  for (const fire of structures.campfires) {
    const dx = x - fire.x;
    const dy = y - fire.y;
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d < best) best = d;
  }
  return best;
}

export function updateWolves(wolves, player, world, structures, dt, time) {
  const fireRange = 190;
  for (const wolf of wolves) {
    if (wolf.flashTimer > 0) wolf.flashTimer -= dt;
    if (wolf.biteCooldown > 0) wolf.biteCooldown -= dt;
    if (wolf.growlTimer > 0) wolf.growlTimer -= dt;
    wolf.phase += dt * 9;

    const dx = player.x - wolf.x;
    const dy = player.y - wolf.y;
    const distToPlayer = Math.sqrt(dx * dx + dy * dy) || 1;
    const fireDist = nearestCampfireDistance(structures, wolf.x, wolf.y);

    // A lit campfire holds wolves at bay: they circle just outside its glow.
    if (fireDist < fireRange && distToPlayer > 120) {
      wolf.state = 'wary';
      const awayX = wolf.x - player.x;
      const awayY = wolf.y - player.y;
      const awayLen = Math.sqrt(awayX * awayX + awayY * awayY) || 1;
      wolf.x += (awayX / awayLen) * wolf.speed * 0.55 * dt;
      wolf.y += (awayY / awayLen) * wolf.speed * 0.55 * dt;
      continue;
    }

    wolf.state = 'hunt';
    const step = wolf.speed * dt;
    let nextX = wolf.x + (dx / distToPlayer) * step;
    let nextY = wolf.y + (dy / distToPlayer) * step;
    // Walls block wolves: they slide along instead of passing through.
    if (!isWolfBlocked(world, structures, nextX, wolf.y)) wolf.x = nextX;
    if (!isWolfBlocked(world, structures, wolf.x, nextY)) wolf.y = nextY;
    wolf.x = Math.max(40, Math.min(2160, wolf.x));
    wolf.y = Math.max(40, Math.min(1560, wolf.y));
  }
  return wolves.filter((w) => w.health > 0);
}

function isWolfBlocked(world, structures, x, y) {
  for (const tree of world.trees) {
    if (tree.health > 0) {
      const dx = x - tree.x;
      const dy = y - tree.y;
      if (dx * dx + dy * dy < 225 * tree.size * tree.size) return true;
    }
  }
  for (const rock of world.rocks) {
    if (rock.health > 0) {
      const dx = x - rock.x;
      const dy = y - rock.y;
      if (dx * dx + dy * dy < 361 * rock.size * rock.size) return true;
    }
  }
  for (const wall of structures.walls) {
    if (x > wall.x - 24 && x < wall.x + 24 && y > wall.y - 10 && y < wall.y + 10) return true;
  }
  return false;
}

// Wolves bite when they reach the player. Returns damage dealt this tick.
export function wolfBites(wolves, player, dt) {
  let damage = 0;
  for (const wolf of wolves) {
    const dx = player.x - wolf.x;
    const dy = player.y - wolf.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < player.radius + wolf.radius + 4 && wolf.biteCooldown <= 0) {
      wolf.biteCooldown = 1.1;
      damage += 9;
    }
  }
  return damage;
}

export function hurtWolf(wolf, damage) {
  wolf.health -= damage;
  wolf.flashTimer = 0.18;
}

export function wolvesRemaining(wolves) {
  return wolves.length;
}
