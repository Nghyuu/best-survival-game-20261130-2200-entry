// main.js — the game loop for Emberfall Hollow: Wren the forager must
// survive three nights in the hollow. Gather by day, build by dusk,
// hold the campfire when the wolves come.

import { generateWorld, WORLD_WIDTH, WORLD_HEIGHT } from './world.js';
import {
  createPlayer, movePlayer, startSwing, updatePlayerTimers,
  drainHunger, hurtPlayer, eatBerry, isPlayerDead,
} from './player.js';
import {
  createWolfPack, spawnNightWolves, updateWolves, wolfBites, hurtWolf,
} from './enemies.js';
import {
  createInventory, gatherSwing, regrowBushes,
  createFloaters, spawnFloater, updateFloaters,
} from './items.js';
import {
  createStructures, buildCampfire, buildWall, campfireWarmth, clearWolvesAtDawn,
} from './craft.js';
import { createInput, aimPlayerAtMouse } from './input.js';
import {
  ensureAudio, resumeAudio, toggleMute,
  playPickup, playChop, playHit, playCraft, playHurt, playEat, playHowl, playDawn,
} from './audio.js';
import { drawGame, isNightTime, VIEW_WIDTH, VIEW_HEIGHT } from './render.js';
import { parseShotParams, buildShotScene } from './shots.js';

const DAY_LENGTH = 150; // seconds per full day/night cycle
const WIN_DAY = 3;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function newGame(seed) {
  const world = generateWorld(seed);
  const game = {
    world,
    player: createPlayer(world.clearing.x, world.clearing.y + 40),
    inventory: createInventory(),
    structures: createStructures(),
    wolves: createWolfPack(),
    floaters: createFloaters(),
    selectedSlot: 0,
    day: 1,
    timeOfDay: 0.22, // morning of day one
    message: 'Gather wood, stone and berries before dusk.',
    messageTimer: 6,
    phase: 'title', // title | playing | over
    won: false,
    nightSpawned: false,
    wasNight: false,
    camera: { x: 0, y: 0 },
    seed,
    elapsed: 0,
  };
  centerCamera(game);
  return game;
}

function centerCamera(game) {
  const { player } = game;
  game.camera.x = Math.max(0, Math.min(WORLD_WIDTH - VIEW_WIDTH, player.x - VIEW_WIDTH / 2));
  game.camera.y = Math.max(0, Math.min(WORLD_HEIGHT - VIEW_HEIGHT, player.y - VIEW_HEIGHT / 2));
}

function setMessage(game, text, seconds) {
  game.message = text;
  game.messageTimer = seconds || 3.5;
}

function swingAxe(game) {
  const { player, world, inventory, wolves } = game;
  if (!startSwing(player)) return;
  playChop();
  // Wolves in axe range take a hit first.
  const aimX = player.x + player.facingX * 52;
  const aimY = player.y + player.facingY * 52;
  for (const wolf of wolves) {
    const dx = wolf.x - aimX;
    const dy = wolf.y - aimY;
    if (dx * dx + dy * dy < 60 * 60) {
      hurtWolf(wolf, 1);
      playHit();
      spawnFloater(game.floaters, wolf.x, wolf.y - 24, 'Hit!', '#ff9a3c');
      game.wolves = wolves.filter((w) => w.health > 0);
      return;
    }
  }
  // Otherwise the swing lands on whatever can be gathered.
  const result = gatherSwing(world, inventory, player);
  if (!result) {
    spawnFloater(game.floaters, aimX, aimY - 10, 'Whiff…', '#cfe3b0');
    return;
  }
  if (result.broke) {
    playPickup();
    const names = { wood: 'Wood', stone: 'Stone', berries: 'Berries', fiber: 'Fiber' };
    spawnFloater(game.floaters, aimX, aimY - 16, `+${result.gained} ${names[result.resource]}`, '#ffd23f');
  }
}

function handleBuildKeys(game, input) {
  if (input.wasPressed('buildFire')) {
    const text = buildCampfire(game.structures, game.inventory, game.player, game.world);
    setMessage(game, text);
    if (text.startsWith('Campfire lit')) playCraft();
  }
  if (input.wasPressed('buildWall')) {
    const text = buildWall(game.structures, game.inventory, game.player, game.world);
    setMessage(game, text);
    if (text.startsWith('Wooden wall')) playCraft();
  }
}

function handleInput(game, input, dt) {
  const { player } = game;
  if (input.wasPressed('slot1')) game.selectedSlot = 0;
  if (input.wasPressed('slot2')) game.selectedSlot = 1;
  if (input.wasPressed('slot3')) game.selectedSlot = 2;
  if (input.wasPressed('slot4')) game.selectedSlot = 3;
  if (input.wasPressed('mute')) {
    const muted = toggleMute();
    setMessage(game, muted ? 'Sound off.' : 'Sound on.');
  }
  if (input.wasPressed('eat')) {
    if (eatBerry(player, game.inventory)) {
      playEat();
      spawnFloater(game.floaters, player.x, player.y - 34, '+26 Hunger', '#ff8fb0');
      setMessage(game, 'Ate a berry. Sweet, and it buys time.');
    } else {
      setMessage(game, 'No berries left — pick a bush first.');
    }
  }
  handleBuildKeys(game, input);
  if (input.wasPressed('gather')) swingAxe(game);
  if (input.mouseClicked) {
    aimPlayerAtMouse(player, game.camera, input.mouseX, input.mouseY);
    swingAxe(game);
  } else {
    aimPlayerAtMouse(player, game.camera, input.mouseX, input.mouseY);
  }
  movePlayer(player, input, game.world, game.structures, dt);
}

function updateDayNight(game, dt) {
  const night = isNightTime(game.timeOfDay);
  if (night && !game.nightSpawned) {
    game.nightSpawned = true;
    spawnNightWolves(game.wolves, game.world, game.player, game.day, Math.random);
    playHowl();
    setMessage(game, `Night ${game.day} — wolves hunt in the dark. Stay by the fire!`, 5);
  }
  if (!night && game.wasNight) {
    // Dawn: a new day begins.
    game.day += 1;
    game.nightSpawned = false;
    clearWolvesAtDawn(game.wolves);
    regrowBushes(game.world);
    playDawn();
    if (game.day > WIN_DAY) {
      game.won = true;
      game.phase = 'over';
      setMessage(game, 'You survived Emberfall Hollow!');
    } else {
      setMessage(game, `Dawn of day ${game.day}. The hollow is quiet — gather while it lasts.`, 5);
    }
  }
  game.wasNight = night;
}

function updatePlaying(game, input, dt) {
  game.timeOfDay += dt / DAY_LENGTH;
  if (game.timeOfDay >= 1) game.timeOfDay -= 1;
  game.elapsed += dt;
  handleInput(game, input, dt);
  updatePlayerTimers(game.player, dt);
  drainHunger(game.player, dt, isNightTime(game.timeOfDay));
  campfireWarmth(game.structures, game.player, dt);
  game.wolves = updateWolves(game.wolves, game.player, game.world, game.structures, dt, game.elapsed);
  const damage = wolfBites(game.wolves, game.player, dt);
  if (damage > 0) {
    hurtPlayer(game.player, damage);
    playHurt();
    spawnFloater(game.floaters, game.player.x, game.player.y - 34, `-${damage} HP`, '#ff6b6b');
  }
  game.floaters = updateFloaters(game.floaters, dt);
  if (game.messageTimer > 0) game.messageTimer -= dt;
  updateDayNight(game, dt);
  centerCamera(game);
  if (isPlayerDead(game.player)) {
    game.won = false;
    game.phase = 'over';
  }
}

function startGame() {
  const shot = parseShotParams(window.location.search);
  const input = createInput(canvas);
  if (shot) {
    // Staged screenshot mode: render one fixed scene, no loop, no input.
    const game = buildShotScene(shot.shot, shot.seed);
    drawGame(ctx, game, 4.2);
    document.title = `Emberfall Hollow — ${shot.shot}`;
    return;
  }

  let game = newGame(20261130);
  ensureAudio();
  let last = performance.now();

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const time = now / 1000;
    if (game.phase === 'title') {
      if (input.mouseClicked || input.pressed.size > 0) {
        game.phase = 'playing';
        resumeAudio();
        setMessage(game, 'Gather wood, stone and berries before dusk.', 5);
      }
      drawGame(ctx, game, time);
      input.endFrame();
      requestAnimationFrame(frame);
      return;
    }
    if (game.phase === 'over') {
      if (input.wasPressed('restart')) game = newGame(20261130 + game.day);
      drawGame(ctx, game, time);
      input.endFrame();
      requestAnimationFrame(frame);
      return;
    }
    updatePlaying(game, input, dt);
    drawGame(ctx, game, time);
    input.endFrame();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

try {
  startGame();
} catch (err) {
  const fallback = document.getElementById('fallback');
  if (fallback) fallback.style.display = 'flex';
  console.error(err);
}
