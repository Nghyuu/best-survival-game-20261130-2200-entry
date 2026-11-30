// render.js — all drawing for Emberfall Hollow: the hollow, its creatures
// and the HUD, all painted in code on one canvas. No images, no fonts
// beyond the system serif/sans stack.

export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 720;

function drawGround(ctx, camera, world, time) {
  const tile = 80;
  const startX = Math.floor(camera.x / tile) * tile;
  const startY = Math.floor(camera.y / tile) * tile;
  for (let x = startX; x < camera.x + VIEW_WIDTH + tile; x += tile) {
    for (let y = startY; y < camera.y + VIEW_HEIGHT + tile; y += tile) {
      const checker = (Math.floor(x / tile) + Math.floor(y / tile)) % 2 === 0;
      const wobble = Math.sin(x * 0.021 + y * 0.013) * 6;
      ctx.fillStyle = checker ? '#3d6b35' : '#38632f';
      ctx.fillRect(x - camera.x, y - camera.y, tile, tile);
      // Grass speckles.
      ctx.fillStyle = 'rgba(20, 50, 18, 0.35)';
      ctx.fillRect(x - camera.x + 14 + wobble, y - camera.y + 20, 3, 9);
      ctx.fillRect(x - camera.x + 52 - wobble, y - camera.y + 48, 3, 9);
      ctx.fillRect(x - camera.x + 30, y - camera.y + 62, 3, 8);
    }
  }
  // The worn clearing at the hollow's heart.
  ctx.fillStyle = '#6d7a44';
  ctx.beginPath();
  ctx.ellipse(world.clearing.x - camera.x, world.clearing.y - camera.y, world.clearing.r, world.clearing.r * 0.82, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7d8a4e';
  ctx.beginPath();
  ctx.ellipse(world.clearing.x - camera.x, world.clearing.y - camera.y, world.clearing.r * 0.72, world.clearing.r * 0.58, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawPond(ctx, camera, world, time) {
  const px = world.pond.x - camera.x;
  const py = world.pond.y - camera.y;
  ctx.fillStyle = '#2e6f8e';
  ctx.beginPath();
  ctx.ellipse(px, py, world.pond.rx, world.pond.ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a86a8';
  ctx.beginPath();
  ctx.ellipse(px - 20, py - 12, world.pond.rx * 0.82, world.pond.ry * 0.78, 0, 0, Math.PI * 2);
  ctx.fill();
  // Ripples.
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const phase = (time * 0.25 + i * 0.33) % 1;
    ctx.beginPath();
    ctx.ellipse(px, py, world.pond.rx * 0.3 * phase + 20, world.pond.ry * 0.3 * phase + 12, 0, 0, Math.PI * 2);
    ctx.globalAlpha = 0.4 * (1 - phase);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  for (const f of world.flowers) {
    const fx = f.x - camera.x;
    const fy = f.y - camera.y;
    if (f.kind === 'reed') {
      ctx.strokeStyle = '#2f6b2a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.lineTo(fx + Math.sin(time + f.phase) * 4, fy - 26);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#4da34a';
      ctx.beginPath();
      ctx.ellipse(fx, fy, 12, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8a7c3';
      ctx.beginPath();
      ctx.arc(fx, fy - 2, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawTree(ctx, camera, tree, time) {
  const x = tree.x - camera.x;
  const y = tree.y - camera.y;
  const s = tree.size;
  const sway = Math.sin(time * 0.9 + tree.sway) * 2 * s;
  // Trunk.
  ctx.fillStyle = tree.kind === 'birch' ? '#e8e2d2' : '#6b4a2b';
  ctx.fillRect(x - 5 * s, y - 6, 10 * s, 26);
  if (tree.kind === 'birch') {
    ctx.fillStyle = '#3a3a3a';
    ctx.fillRect(x - 5 * s, y + 4, 10 * s, 2);
    ctx.fillRect(x - 4 * s, y + 14, 8 * s, 2);
  }
  // Canopy.
  if (tree.kind === 'pine') {
    ctx.fillStyle = '#1f5c2e';
    ctx.beginPath();
    ctx.moveTo(x + sway - 30 * s, y - 4);
    ctx.lineTo(x + sway, y - 78 * s);
    ctx.lineTo(x + sway + 30 * s, y - 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2a7a3c';
    ctx.beginPath();
    ctx.moveTo(x + sway - 22 * s, y - 26);
    ctx.lineTo(x + sway, y - 66 * s);
    ctx.lineTo(x + sway + 22 * s, y - 26);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = tree.kind === 'oak' ? '#3f7a34' : '#5a9a3f';
    ctx.beginPath();
    ctx.arc(x + sway - 16 * s, y - 34 * s, 24 * s, 0, Math.PI * 2);
    ctx.arc(x + sway + 16 * s, y - 34 * s, 24 * s, 0, Math.PI * 2);
    ctx.arc(x + sway, y - 52 * s, 26 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 235, 150, 0.25)';
    ctx.beginPath();
    ctx.arc(x + sway - 10 * s, y - 48 * s, 12 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  if (tree.health < 3) {
    // Chop marks show the tree is being felled.
    ctx.strokeStyle = '#f3e2b3';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 6, y + 6);
    ctx.lineTo(x + 6, y + 14);
    ctx.stroke();
  }
}

function drawRock(ctx, camera, rock) {
  const x = rock.x - camera.x;
  const y = rock.y - camera.y;
  ctx.fillStyle = rock.kind === 'ore' ? '#7d7a8c' : '#8b8f96';
  ctx.beginPath();
  ctx.moveTo(x - 22 * rock.size, y + 8);
  ctx.lineTo(x - 12 * rock.size, y - 16 * rock.size);
  ctx.lineTo(x + 12 * rock.size, y - 18 * rock.size);
  ctx.lineTo(x + 22 * rock.size, y + 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#b9bec6';
  ctx.beginPath();
  ctx.moveTo(x - 10 * rock.size, y - 12 * rock.size);
  ctx.lineTo(x + 6 * rock.size, y - 16 * rock.size);
  ctx.lineTo(x + 12 * rock.size, y - 2);
  ctx.closePath();
  ctx.fill();
  if (rock.kind === 'ore') {
    ctx.fillStyle = '#e8b64c';
    ctx.fillRect(x - 6, y - 8, 4, 4);
    ctx.fillRect(x + 4, y - 12, 4, 4);
  }
}

function drawBush(ctx, camera, bush, time) {
  const x = bush.x - camera.x;
  const y = bush.y - camera.y;
  ctx.fillStyle = '#2c5c26';
  ctx.beginPath();
  ctx.arc(x - 12, y - 6, 16 * bush.size, 0, Math.PI * 2);
  ctx.arc(x + 12, y - 6, 16 * bush.size, 0, Math.PI * 2);
  ctx.arc(x, y - 18, 18 * bush.size, 0, Math.PI * 2);
  ctx.fill();
  if (bush.health > 0) {
    for (let i = 0; i < bush.berries; i++) {
      const bx = x - 14 + i * 13 + Math.sin(time + i) * 1.5;
      const by = y - 12 - (i % 2) * 8;
      ctx.fillStyle = '#d63d63';
      ctx.beginPath();
      ctx.arc(bx, by, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.beginPath();
      ctx.arc(bx - 1.5, by - 1.5, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawGrassTuft(ctx, camera, tuft, time) {
  const x = tuft.x - camera.x;
  const y = tuft.y - camera.y;
  ctx.strokeStyle = '#c9b458';
  ctx.lineWidth = 2.5;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(x + i * 5, y);
    ctx.lineTo(x + i * 6 + Math.sin(time * 1.4 + tuft.x) * 3, y - 16 * tuft.size - Math.abs(i) * 2);
    ctx.stroke();
  }
}

export function drawCampfire(ctx, camera, fire, time) {
  const x = fire.x - camera.x;
  const y = fire.y - camera.y;
  const flicker = 1 + Math.sin(time * 7 + fire.flicker) * 0.12 + Math.sin(time * 13) * 0.06;
  // Glow.
  const glow = ctx.createRadialGradient(x, y - 10, 8, x, y - 10, 150 * flicker);
  glow.addColorStop(0, 'rgba(255, 190, 80, 0.55)');
  glow.addColorStop(0.5, 'rgba(255, 140, 40, 0.18)');
  glow.addColorStop(1, 'rgba(255, 140, 40, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y - 10, 150 * flicker, 0, Math.PI * 2);
  ctx.fill();
  // Stone ring.
  ctx.fillStyle = '#8b8f96';
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * 20, y + Math.sin(a) * 12, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Logs.
  ctx.strokeStyle = '#6b4a2b';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x - 14, y + 2);
  ctx.lineTo(x + 14, y - 4);
  ctx.moveTo(x + 14, y + 2);
  ctx.lineTo(x - 14, y - 4);
  ctx.stroke();
  // Flames.
  ctx.fillStyle = '#ff7a1a';
  ctx.beginPath();
  ctx.moveTo(x - 11 * flicker, y - 2);
  ctx.quadraticCurveTo(x - 8, y - 30 * flicker, x, y - 38 * flicker);
  ctx.quadraticCurveTo(x + 8, y - 30 * flicker, x + 11 * flicker, y - 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd23f';
  ctx.beginPath();
  ctx.moveTo(x - 6 * flicker, y - 2);
  ctx.quadraticCurveTo(x - 4, y - 20 * flicker, x, y - 26 * flicker);
  ctx.quadraticCurveTo(x + 4, y - 20 * flicker, x + 6 * flicker, y - 2);
  ctx.closePath();
  ctx.fill();
  // Rising embers.
  ctx.fillStyle = 'rgba(255, 180, 60, 0.9)';
  for (let i = 0; i < 5; i++) {
    const rise = ((time * 30 + i * 17 + fire.flicker * 9) % 60);
    ctx.globalAlpha = 1 - rise / 60;
    ctx.fillRect(x - 8 + ((i * 7) % 16), y - 30 - rise, 2.5, 2.5);
  }
  ctx.globalAlpha = 1;
}

function drawWall(ctx, camera, wall) {
  const x = wall.x - camera.x;
  const y = wall.y - camera.y;
  ctx.fillStyle = '#8a6238';
  ctx.fillRect(x - 26, y - 34, 52, 40);
  ctx.fillStyle = '#a9713f';
  ctx.fillRect(x - 26, y - 34, 52, 8);
  ctx.strokeStyle = '#5d3f1e';
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(x + i * 17, y - 34);
    ctx.lineTo(x + i * 17, y + 6);
    ctx.stroke();
  }
  ctx.fillStyle = '#6b4a2b';
  ctx.fillRect(x - 24, y - 40, 6, 46);
  ctx.fillRect(x + 18, y - 40, 6, 46);
}

export function drawPlayer(ctx, camera, player, time) {
  const x = player.x - camera.x;
  const y = player.y - camera.y;
  const bob = player.moving ? Math.sin(player.walkPhase) * 2.5 : Math.sin(time * 2) * 1;
  const flash = player.hurtTimer > 0 && Math.floor(time * 12) % 2 === 0;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(x, y + 14, 15, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs.
  ctx.fillStyle = '#4a3626';
  const legSwing = player.moving ? Math.sin(player.walkPhase) * 5 : 0;
  ctx.fillRect(x - 8, y + 2 + legSwing * 0.3, 6, 12);
  ctx.fillRect(x + 2, y + 2 - legSwing * 0.3, 6, 12);
  // Cloak body (Wren wears a moss-green hooded cloak).
  ctx.fillStyle = flash ? '#e8e8e8' : '#4d7a3a';
  ctx.beginPath();
  ctx.moveTo(x - 13, y + 6);
  ctx.quadraticCurveTo(x - 15, y - 14 + bob, x, y - 16 + bob);
  ctx.quadraticCurveTo(x + 15, y - 14 + bob, x + 13, y + 6);
  ctx.closePath();
  ctx.fill();
  // Belt and satchel.
  ctx.fillStyle = '#6b4a2b';
  ctx.fillRect(x - 12, y - 2, 24, 4);
  ctx.fillStyle = '#a9713f';
  ctx.fillRect(x + 8, y - 6, 9, 10);
  // Hooded head.
  ctx.fillStyle = flash ? '#ffffff' : '#5d8a45';
  ctx.beginPath();
  ctx.arc(x, y - 20 + bob, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f3c99b';
  ctx.beginPath();
  ctx.arc(x + player.facingX * 3, y - 19 + bob, 7, 0, Math.PI * 2);
  ctx.fill();
  // Eyes look where Wren faces.
  ctx.fillStyle = '#1e2b16';
  ctx.beginPath();
  ctx.arc(x + player.facingX * 5 - 2.5, y - 20 + bob, 1.4, 0, Math.PI * 2);
  ctx.arc(x + player.facingX * 5 + 2.5, y - 20 + bob, 1.4, 0, Math.PI * 2);
  ctx.fill();
  // Axe, raised while swinging.
  const swing = player.swingTimer > 0 ? (0.28 - player.swingTimer) / 0.28 : 0;
  const axeAngle = -0.9 + swing * 2.1;
  const handX = x + player.facingX * 12;
  const handY = y - 6 + bob;
  ctx.save();
  ctx.translate(handX, handY);
  ctx.rotate(axeAngle * (player.facingX >= 0 ? 1 : -1));
  ctx.strokeStyle = '#6b4a2b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(16, -14);
  ctx.stroke();
  ctx.fillStyle = '#c8ccd2';
  ctx.beginPath();
  ctx.moveTo(16, -14);
  ctx.lineTo(26, -20);
  ctx.lineTo(24, -6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawWolf(ctx, camera, wolf, time, isNight) {
  const x = wolf.x - camera.x;
  const y = wolf.y - camera.y;
  const run = Math.sin(wolf.phase) * 3;
  const flash = wolf.flashTimer > 0;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(x, y + 10, 16, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  const body = flash ? '#e8e8e8' : '#6d6a72';
  const dark = flash ? '#ffffff' : '#4a4850';
  // Tail.
  ctx.strokeStyle = dark;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x - 16, y - 2);
  ctx.quadraticCurveTo(x - 26, y - 8 + run, x - 24, y - 14 + run);
  ctx.stroke();
  // Body.
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(x, y, 20, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs.
  ctx.fillStyle = dark;
  for (let i = -1; i <= 1; i += 2) {
    ctx.fillRect(x - 12 + i * 8, y + 4 + run * 0.4 * i, 4, 10);
    ctx.fillRect(x + 8 + i * 4, y + 4 - run * 0.4 * i, 4, 10);
  }
  // Head, facing the player (left or right by position is enough at this scale).
  const facing = wolf.x < 1100 ? 1 : -1;
  const hx = x + facing * 20;
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(hx, y - 8, 10, 0, Math.PI * 2);
  ctx.fill();
  // Ears.
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.moveTo(hx - 6, y - 14);
  ctx.lineTo(hx - 8, y - 22);
  ctx.lineTo(hx - 2, y - 16);
  ctx.closePath();
  ctx.moveTo(hx + 2, y - 16);
  ctx.lineTo(hx + 6, y - 22);
  ctx.lineTo(hx + 8, y - 14);
  ctx.closePath();
  ctx.fill();
  // Snout.
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.moveTo(hx + facing * 6, y - 8);
  ctx.lineTo(hx + facing * 16, y - 5);
  ctx.lineTo(hx + facing * 6, y - 3);
  ctx.closePath();
  ctx.fill();
  // Eyes: pale amber, glowing at night.
  ctx.fillStyle = isNight ? '#ffd23f' : '#e8b64c';
  ctx.beginPath();
  ctx.arc(hx + facing * 3 - 3, y - 10, 2, 0, Math.PI * 2);
  ctx.arc(hx + facing * 3 + 3, y - 10, 2, 0, Math.PI * 2);
  ctx.fill();
  if (isNight) {
    ctx.fillStyle = 'rgba(255, 210, 63, 0.25)';
    ctx.beginPath();
    ctx.arc(hx, y - 10, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  if (wolf.state === 'wary') {
    ctx.fillStyle = '#f3e2b3';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', x, y - 30);
  }
}

function drawFloaters(ctx, camera, floaters) {
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  for (const f of floaters) {
    ctx.globalAlpha = Math.max(0, Math.min(1, f.life));
    ctx.fillStyle = f.color;
    ctx.strokeStyle = 'rgba(0,0,0,0.6)';
    ctx.lineWidth = 3;
    ctx.strokeText(f.text, f.x - camera.x, f.y - camera.y);
    ctx.fillText(f.text, f.x - camera.x, f.y - camera.y);
  }
  ctx.globalAlpha = 1;
}

function drawFireflies(ctx, camera, time, seed) {
  ctx.fillStyle = '#ffe98a';
  for (let i = 0; i < 24; i++) {
    const fx = ((i * 197 + Math.sin(time * 0.5 + i) * 60) % 1280 + 1280) % 1280;
    const fy = 120 + ((i * 131 + Math.cos(time * 0.4 + i * 2) * 50) % 480 + 480) % 480;
    ctx.globalAlpha = 0.35 + 0.4 * Math.sin(time * 2 + i * 1.7);
    ctx.beginPath();
    ctx.arc(fx, fy, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawLeaves(ctx, camera, time) {
  ctx.fillStyle = 'rgba(190, 220, 120, 0.7)';
  for (let i = 0; i < 14; i++) {
    const lx = ((i * 263 + time * 22) % 1400) - 60;
    const ly = 60 + ((i * 97) % 600) + Math.sin(time + i) * 12;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(time * 0.6 + i);
    ctx.fillRect(-4, -2, 8, 4);
    ctx.restore();
  }
}

// Day length in seconds; timeOfDay 0 = dawn, 0.5 = dusk, 0.75 = deep night.
export function daylightLevel(timeOfDay) {
  if (timeOfDay < 0.45) return 1;
  if (timeOfDay < 0.55) return 1 - (timeOfDay - 0.45) / 0.1 * 0.72;
  if (timeOfDay < 0.85) return 0.28;
  if (timeOfDay < 0.95) return 0.28 + (timeOfDay - 0.85) / 0.1 * 0.72;
  return 1;
}

export function isNightTime(timeOfDay) {
  return timeOfDay >= 0.5 && timeOfDay < 0.9;
}

function drawNightOverlay(ctx, timeOfDay, structures, camera, player) {
  const light = daylightLevel(timeOfDay);
  if (light >= 0.99) return;
  const darkness = 1 - light;
  ctx.fillStyle = `rgba(8, 12, 38, ${0.62 * darkness})`;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  // Campfire light punches a hole in the dark.
  for (const fire of structures.campfires) {
    const x = fire.x - camera.x;
    const y = fire.y - camera.y;
    const glow = ctx.createRadialGradient(x, y - 10, 10, x, y - 10, 210);
    glow.addColorStop(0, `rgba(255, 190, 90, ${0.75 * darkness})`);
    glow.addColorStop(1, 'rgba(255, 190, 90, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y - 10, 210, 0, Math.PI * 2);
    ctx.fill();
  }
  // A small pool of light follows the player.
  const px = player.x - camera.x;
  const py = player.y - camera.y;
  const lamp = ctx.createRadialGradient(px, py, 8, px, py, 130);
  lamp.addColorStop(0, `rgba(255, 220, 150, ${0.28 * darkness})`);
  lamp.addColorStop(1, 'rgba(255, 220, 150, 0)');
  ctx.fillStyle = lamp;
  ctx.beginPath();
  ctx.arc(px, py, 130, 0, Math.PI * 2);
  ctx.fill();
}

function drawBar(ctx, x, y, w, h, fraction, fillColor, label, valueText) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 6);
  ctx.fill();
  ctx.fillStyle = fillColor;
  ctx.beginPath();
  ctx.roundRect(x + 2, y + 2, Math.max(0, (w - 4) * Math.max(0, Math.min(1, fraction))), h - 4, 4);
  ctx.fill();
  ctx.fillStyle = '#fff8e0';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(label, x + 8, y + h / 2 + 5);
  ctx.textAlign = 'right';
  ctx.fillText(valueText, x + w - 8, y + h / 2 + 5);
}

export function drawHud(ctx, game) {
  const { player, inventory, selectedSlot, day, timeOfDay, message, messageTimer, wolves, structures } = game;
  const night = isNightTime(timeOfDay);
  // Top panel.
  ctx.fillStyle = 'rgba(16, 26, 14, 0.82)';
  ctx.beginPath();
  ctx.roundRect(12, 12, 1256, 64, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(243, 226, 179, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Title.
  ctx.fillStyle = '#f3e2b3';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('EMBERFALL HOLLOW', 28, 38);
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = '#cfe3b0';
  ctx.fillText('Survive 3 nights — gather by day, build by dusk, hold the fire at night.', 28, 60);
  // Health and hunger.
  drawBar(ctx, 560, 22, 220, 20, player.health / player.maxHealth, '#c0392b', '♥ HEALTH', `${Math.ceil(player.health)}`);
  drawBar(ctx, 560, 48, 220, 20, player.hunger / player.maxHunger, '#d98a1f', 'HUNGER', `${Math.ceil(player.hunger)}`);
  // Day + sun/moon clock.
  ctx.fillStyle = '#f3e2b3';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`DAY ${day} / 3`, 800, 38);
  ctx.fillText(night ? '☾ NIGHT — wolves hunt' : '☀ DAY — gather & build', 800, 60);
  // Clock dial.
  const cx = 1070;
  const cy = 44;
  ctx.fillStyle = '#22301f';
  ctx.beginPath();
  ctx.arc(cx, cy, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f3e2b3';
  ctx.lineWidth = 2;
  ctx.stroke();
  const angle = timeOfDay * Math.PI * 2 - Math.PI / 2;
  ctx.fillStyle = night ? '#ffe98a' : '#ffb703';
  ctx.beginPath();
  ctx.arc(cx + Math.cos(angle) * 16, cy + Math.sin(angle) * 16, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f3e2b3';
  ctx.font = '13px Georgia, serif';
  ctx.fillText(night ? 'Wolves: ' + wolves.length : 'Wolves sleep… for now', 1108, 40);
  ctx.fillText('Fires: ' + structures.campfires.length + '   Walls: ' + structures.walls.length, 1108, 60);
  // Message line.
  if (messageTimer > 0 && message) {
    ctx.fillStyle = 'rgba(16, 26, 14, 0.85)';
    ctx.beginPath();
    ctx.roundRect(340, 84, 600, 30, 8);
    ctx.fill();
    ctx.fillStyle = '#ffe98a';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(message, 640, 104);
  }
  // Inventory bar.
  ctx.fillStyle = 'rgba(16, 26, 14, 0.82)';
  ctx.beginPath();
  ctx.roundRect(440, 648, 400, 60, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(243, 226, 179, 0.35)';
  ctx.stroke();
  const slots = [
    { key: 'wood', label: 'Wood' },
    { key: 'stone', label: 'Stone' },
    { key: 'berries', label: 'Berries' },
    { key: 'fiber', label: 'Fiber' },
  ];
  slots.forEach((slot, i) => {
    const sx = 452 + i * 98;
    if (i === selectedSlot) {
      ctx.fillStyle = 'rgba(255, 210, 63, 0.35)';
      ctx.beginPath();
      ctx.roundRect(sx, 656, 88, 44, 6);
      ctx.fill();
      ctx.strokeStyle = '#ffd23f';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.fillStyle = '#f3e2b3';
    ctx.font = '16px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${i + 1} ${slot.label}`, sx + 8, 674);
    ctx.font = 'bold 17px Georgia, serif';
    ctx.fillText(`× ${inventory[slot.key]}`, sx + 8, 694);
  });
  // Controls hint.
  ctx.fillStyle = 'rgba(16, 26, 14, 0.7)';
  ctx.beginPath();
  ctx.roundRect(12, 648, 300, 60, 10);
  ctx.fill();
  ctx.fillStyle = '#cfe3b0';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('WASD move · Click / E gather', 24, 668);
  ctx.fillText('B campfire · C wall · F eat berry', 24, 688);
  ctx.fillText('1-4 select slot · M mute', 24, 702);
  // Threat banner at night.
  if (night && wolves.length > 0) {
    ctx.fillStyle = 'rgba(120, 20, 20, 0.75)';
    ctx.beginPath();
    ctx.roundRect(980, 648, 288, 60, 10);
    ctx.fill();
    ctx.fillStyle = '#ffd9d9';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText(`⚠ ${wolves.length} WOLF${wolves.length > 1 ? 'VES' : ''} HUNTING`, 996, 672);
    ctx.font = '13px Georgia, serif';
    ctx.fillText('Stay by the fire — or fight!', 996, 692);
  }
}

function drawTitleScreen(ctx, game) {
  ctx.fillStyle = 'rgba(10, 18, 10, 0.72)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.fillStyle = '#f3e2b3';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('EMBERFALL HOLLOW', 640, 240);
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillStyle = '#cfe3b0';
  ctx.fillText('A forager, a hollow, and three long nights.', 640, 284);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = '#fff8e0';
  ctx.fillText('Gather wood, stone, berries and fiber by day. Build a campfire and walls by dusk.', 640, 350);
  ctx.fillText('When the wolves come, the fire is your friend — and your axe is your answer.', 640, 378);
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('Click or press any key to begin', 640, 448);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#cfe3b0';
  ctx.fillText('WASD / arrows move · Click or E gather · B campfire · C wall · F eat a berry', 640, 492);
}

function drawEndScreen(ctx, game) {
  ctx.fillStyle = game.won ? 'rgba(20, 40, 16, 0.78)' : 'rgba(40, 10, 10, 0.78)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.fillStyle = '#f3e2b3';
  ctx.font = 'bold 56px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(game.won ? 'DAWN BREAKS — YOU SURVIVED!' : 'THE HOLLOW CLAIMS ANOTHER', 640, 300);
  ctx.font = '20px Georgia, serif';
  ctx.fillStyle = '#fff8e0';
  ctx.fillText(game.won
    ? 'Three nights behind you, the fire still burning. Emberfall Hollow is yours.'
    : 'Wren falls as the wolves close in… but the hollow always gives a second dawn.', 640, 348);
  ctx.fillText(`Days survived: ${game.day}   ·   Wood ${game.inventory.wood} · Stone ${game.inventory.stone} · Berries ${game.inventory.berries} · Fiber ${game.inventory.fiber}`, 640, 392);
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('Press R to play again', 640, 452);
}

export function drawGame(ctx, game, time) {
  const { world, structures, player, wolves, floaters, camera } = game;
  ctx.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  drawGround(ctx, camera, world, time);
  drawPond(ctx, camera, world, time);
  // Sort drawables by y so nearer things overlap farther ones.
  const drawables = [];
  for (const tree of world.trees) if (tree.health > 0) drawables.push({ y: tree.y, draw: () => drawTree(ctx, camera, tree, time) });
  for (const stump of world.stumps) drawables.push({ y: stump.y, draw: () => {
    ctx.fillStyle = '#7a5a35';
    ctx.beginPath();
    ctx.ellipse(stump.x - camera.x, stump.y - camera.y, 14 * stump.size, 9 * stump.size, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c9a06a';
    ctx.beginPath();
    ctx.ellipse(stump.x - camera.x, stump.y - camera.y - 2, 10 * stump.size, 6 * stump.size, 0, 0, Math.PI * 2);
    ctx.fill();
  } });
  for (const rock of world.rocks) if (rock.health > 0) drawables.push({ y: rock.y, draw: () => drawRock(ctx, camera, rock) });
  for (const bush of world.bushes) if (bush.health > 0) drawables.push({ y: bush.y, draw: () => drawBush(ctx, camera, bush, time) });
  for (const tuft of world.grassTufts) if (tuft.health > 0) drawables.push({ y: tuft.y, draw: () => drawGrassTuft(ctx, camera, tuft, time) });
  for (const fire of structures.campfires) drawables.push({ y: fire.y, draw: () => drawCampfire(ctx, camera, fire, time) });
  for (const wall of structures.walls) drawables.push({ y: wall.y, draw: () => drawWall(ctx, camera, wall) });
  for (const wolf of wolves) drawables.push({ y: wolf.y, draw: () => drawWolf(ctx, camera, wolf, time, isNightTime(game.timeOfDay)) });
  drawables.push({ y: player.y, draw: () => drawPlayer(ctx, camera, player, time) });
  drawables.sort((a, b) => a.y - b.y);
  for (const d of drawables) d.draw();
  drawFloaters(ctx, camera, floaters);
  if (isNightTime(game.timeOfDay)) drawFireflies(ctx, camera, time, world.seed);
  else drawLeaves(ctx, camera, time);
  drawNightOverlay(ctx, game.timeOfDay, structures, camera, player);
  drawHud(ctx, game);
  if (game.phase === 'title') drawTitleScreen(ctx, game);
  if (game.phase === 'over') drawEndScreen(ctx, game);
}
