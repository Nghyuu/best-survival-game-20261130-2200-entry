// shots.js — deterministic staged screenshot scenes for Emberfall Hollow.
// ?shot=start|dusk|night&seed=1 renders a fixed, attractive scene using the
// game's own state and drawing code, so every screenshot is a real render.

import { generateWorld } from './world.js';
import { createPlayer } from './player.js';
import { createInventory, addToInventory } from './items.js';
import { createStructures } from './craft.js';

export function parseShotParams(search) {
  const params = new URLSearchParams(search);
  const shot = params.get('shot');
  const seed = Number(params.get('seed') || '1') || 1;
  if (shot === 'start' || shot === 'dusk' || shot === 'night') return { shot, seed };
  return null;
}

// Build a fully staged game state for one screenshot. The player, wolves,
// fires and walls are placed by hand so each shot reads at a glance.
export function buildShotScene(shot, seed) {
  const world = generateWorld(seed);
  const player = createPlayer(world.clearing.x, world.clearing.y + 40);
  const inventory = createInventory();
  const structures = createStructures();
  const wolves = [];
  const floaters = [];
  const game = {
    world,
    player,
    inventory,
    structures,
    wolves,
    floaters,
    selectedSlot: 0,
    day: 1,
    timeOfDay: 0.3,
    message: '',
    messageTimer: 0,
    phase: 'playing',
    won: false,
    camera: { x: 0, y: 0 },
    seed,
  };

  if (shot === 'start') {
    // Morning gathering: Wren chops a pine by the clearing, berries in reach.
    game.timeOfDay = 0.28;
    game.day = 1;
    player.x = world.clearing.x - 60;
    player.y = world.clearing.y + 90;
    player.facingX = 0.7;
    player.facingY = -0.7;
    player.swingTimer = 0.14;
    addToInventory(inventory, 'wood', 6);
    addToInventory(inventory, 'stone', 2);
    addToInventory(inventory, 'berries', 5);
    addToInventory(inventory, 'fiber', 3);
    game.selectedSlot = 0;
    game.message = 'Chop! +3 Wood — the hollow provides.';
    game.messageTimer = 99;
    floaters.push({ x: player.x + 60, y: player.y - 60, text: '+3 Wood', color: '#ffd23f', life: 1 });
    game.camera = centerCameraOn(game, player.x, player.y);
    return game;
  }

  if (shot === 'dusk') {
    // Dusk building: a lit campfire, a wall line, a stocked pack, sun low.
    game.timeOfDay = 0.5;
    game.day = 1;
    player.x = world.clearing.x + 10;
    player.y = world.clearing.y + 130;
    player.facingX = 0;
    player.facingY = -1;
    addToInventory(inventory, 'wood', 9);
    addToInventory(inventory, 'stone', 4);
    addToInventory(inventory, 'berries', 6);
    addToInventory(inventory, 'fiber', 5);
    structures.campfires.push({ x: world.clearing.x, y: world.clearing.y + 10, lit: true, flicker: 1.3 });
    for (let i = -2; i <= 2; i++) {
      structures.walls.push({ x: world.clearing.x + i * 52, y: world.clearing.y - 90, health: 3 });
    }
    game.selectedSlot = 1;
    game.message = 'Campfire lit! Its glow keeps the wolves back.';
    game.messageTimer = 99;
    game.camera = centerCameraOn(game, world.clearing.x, world.clearing.y + 20);
    return game;
  }

  // Night: wolves circle the campfire while Wren stands in its light.
  game.timeOfDay = 0.72;
  game.day = 2;
  player.x = world.clearing.x + 40;
  player.y = world.clearing.y + 60;
  player.facingX = 0.8;
  player.facingY = -0.6;
  player.health = 78;
  player.hunger = 61;
  addToInventory(inventory, 'wood', 4);
  addToInventory(inventory, 'stone', 2);
  addToInventory(inventory, 'berries', 3);
  addToInventory(inventory, 'fiber', 2);
  structures.campfires.push({ x: world.clearing.x, y: world.clearing.y + 10, lit: true, flicker: 2.1 });
  for (let i = -2; i <= 2; i++) {
    structures.walls.push({ x: world.clearing.x + i * 52, y: world.clearing.y - 90, health: 3 });
  }
  const wolfSpots = [
    [world.clearing.x - 260, world.clearing.y - 60, 'hunt'],
    [world.clearing.x + 280, world.clearing.y - 30, 'hunt'],
    [world.clearing.x - 180, world.clearing.y + 200, 'wary'],
    [world.clearing.x + 220, world.clearing.y + 190, 'wary'],
    [world.clearing.x - 40, world.clearing.y - 260, 'hunt'],
  ];
  for (const [x, y, state] of wolfSpots) {
    wolves.push({
      x, y, radius: 15, speed: 120, health: 3, biteCooldown: 0,
      state, phase: 1.2, flashTimer: 0, growlTimer: 0,
    });
  }
  game.selectedSlot = 0;
  game.message = 'Night 2 — the wolves are circling. Hold the fire!';
  game.messageTimer = 99;
  game.camera = centerCameraOn(game, world.clearing.x, world.clearing.y + 20);
  return game;
}

function centerCameraOn(game, x, y) {
  return {
    x: Math.max(0, Math.min(2200 - 1280, x - 640)),
    y: Math.max(0, Math.min(1600 - 720, y - 360)),
  };
}
