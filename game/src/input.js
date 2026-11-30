// input.js — keyboard and mouse input for Emberfall Hollow.
// WASD / arrows move, E gathers, click swings the axe, 1-4 pick an
// inventory slot, B builds a campfire, C builds a wall, F eats a berry.

export function createInput(canvas) {
  const input = {
    keys: new Set(),
    pressed: new Set(),
    mouseX: 0,
    mouseY: 0,
    mouseClicked: false,
    mouseDown: false,
  };

  const KEY_MAP = {
    KeyW: 'up', ArrowUp: 'up',
    KeyS: 'down', ArrowDown: 'down',
    KeyA: 'left', ArrowLeft: 'left',
    KeyD: 'right', ArrowRight: 'right',
    KeyE: 'gather',
    KeyB: 'buildFire',
    KeyC: 'buildWall',
    KeyF: 'eat',
    KeyM: 'mute',
    KeyR: 'restart',
    KeyP: 'pause',
    Digit1: 'slot1', Digit2: 'slot2', Digit3: 'slot3', Digit4: 'slot4',
  };

  window.addEventListener('keydown', (event) => {
    const action = KEY_MAP[event.code];
    if (action) {
      if (!event.repeat) input.pressed.add(action);
      input.keys.add(action);
      event.preventDefault();
    }
  });
  window.addEventListener('keyup', (event) => {
    const action = KEY_MAP[event.code];
    if (action) input.keys.delete(action);
  });
  window.addEventListener('blur', () => {
    input.keys.clear();
  });

  const updateMouse = (event) => {
    const rect = canvas.getBoundingClientRect();
    input.mouseX = ((event.clientX - rect.left) / rect.width) * 1280;
    input.mouseY = ((event.clientY - rect.top) / rect.height) * 720;
  };
  canvas.addEventListener('mousemove', updateMouse);
  canvas.addEventListener('mousedown', (event) => {
    updateMouse(event);
    input.mouseDown = true;
    input.mouseClicked = true;
  });
  window.addEventListener('mouseup', () => {
    input.mouseDown = false;
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  input.isDown = (action) => input.keys.has(action);
  input.wasPressed = (action) => input.pressed.has(action);
  input.endFrame = () => {
    input.pressed.clear();
    input.mouseClicked = false;
  };
  return input;
}

// Aim the player toward the mouse so clicks chop and fight in that direction.
export function aimPlayerAtMouse(player, camera, mouseX, mouseY) {
  const worldX = mouseX + camera.x;
  const worldY = mouseY + camera.y;
  const dx = worldX - player.x;
  const dy = worldY - player.y;
  const len = Math.sqrt(dx * dx + dy * dy);
  if (len > 8) {
    player.facingX = dx / len;
    player.facingY = dy / len;
  }
}
