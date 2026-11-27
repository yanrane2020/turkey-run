// Keyboard and mouse, turned into the few actions the game understands.
// Keyboard: Space / W / Up jump (hold to glide, tap again in the air to flap), S / Down duck or hide,
// Shift / D / Right dash, P / Esc pause, M mute, Enter / R confirm.
// Mouse: left button jumps (hold to glide), right button ducks or hides, middle button or wheel dashes,
// and clicks on the on-screen buttons (start, restart, dash, sound) are reported with their position.

const JUMP_KEYS = new Set(['Space', 'KeyW', 'ArrowUp']);
const DUCK_KEYS = new Set(['KeyS', 'ArrowDown']);
const DASH_KEYS = new Set(['ShiftLeft', 'ShiftRight', 'KeyD', 'ArrowRight']);

export function createInput(canvas, toCanvasPoint) {
  const held = { jumpKey: false, jumpMouse: false, duckKey: false, duckMouse: false };
  let pressed = emptyPresses();
  const clicks = [];

  window.addEventListener('keydown', (e) => {
    if (JUMP_KEYS.has(e.code) || DUCK_KEYS.has(e.code) || e.code === 'ArrowLeft') e.preventDefault();
    if (e.repeat) return;
    if (JUMP_KEYS.has(e.code)) { held.jumpKey = true; pressed.jump = true; }
    if (DUCK_KEYS.has(e.code)) held.duckKey = true;
    if (DASH_KEYS.has(e.code)) pressed.dash = true;
    if (e.code === 'Enter' || e.code === 'KeyR' || e.code === 'Space') pressed.confirm = true;
    if (e.code === 'Escape' || e.code === 'KeyP') pressed.pause = true;
    if (e.code === 'KeyT') pressed.title = true;
    if (e.code === 'KeyM') pressed.mute = true;
  });
  window.addEventListener('keyup', (e) => {
    if (JUMP_KEYS.has(e.code)) held.jumpKey = false;
    if (DUCK_KEYS.has(e.code)) held.duckKey = false;
  });
  window.addEventListener('blur', () => {
    held.jumpKey = held.jumpMouse = held.duckKey = held.duckMouse = false;
  });

  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const point = toCanvasPoint(e.clientX, e.clientY);
    if (e.button === 0) clicks.push(point);
    if (e.button === 0) { held.jumpMouse = true; pressed.jump = true; pressed.pointerJump = point; }
    if (e.button === 2) held.duckMouse = true;
    if (e.button === 1) pressed.dash = true;
  });
  window.addEventListener('pointerup', (e) => {
    if (e.button === 0) held.jumpMouse = false;
    if (e.button === 2) held.duckMouse = false;
  });
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    if (e.deltaY > 0) pressed.dash = true;
  }, { passive: false });

  return {
    // The actions for one simulation step. Presses are reported once, then cleared.
    take() {
      const actions = {
        jumpPressed: pressed.jump,
        jumpHeld: held.jumpKey || held.jumpMouse,
        duckHeld: held.duckKey || held.duckMouse,
        dashPressed: pressed.dash,
        pointerJump: pressed.pointerJump,
      };
      pressed.jump = false;
      pressed.dash = false;
      pressed.pointerJump = null;
      return actions;
    },
    // Menu presses and clicks, read once a frame by the screen logic.
    takeMenu() {
      const menu = { confirm: pressed.confirm, pause: pressed.pause, mute: pressed.mute, title: pressed.title, clicks: clicks.splice(0) };
      pressed.confirm = pressed.pause = pressed.mute = pressed.title = false;
      return menu;
    },
    clearPresses() {
      pressed = emptyPresses();
      clicks.length = 0;
    },
  };
}

function emptyPresses() {
  return { jump: false, dash: false, confirm: false, pause: false, mute: false, title: false, pointerJump: null };
}
