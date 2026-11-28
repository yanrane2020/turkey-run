// Gobble Getaway: boots the canvas, runs the fixed-step game loop and moves between the screens
// (title → run → pause → caught or escaped → run again), routing keyboard and mouse to each.
//
// URL options: ?seed=N picks the run's seed, ?from=M starts runs M metres in (practice from a later
// stage), ?shot=play|title|hide|caught|escaped renders a frozen screenshot scene.

import { STEP, VIEW } from './config.js';
import { createAudio } from './audio.js';
import { autopilot, createPilotMemory } from './autopilot.js';
import { HUD_BUTTONS, drawHud, hitButton } from './hud.js';
import { createInput } from './input.js';
import { drawWorld } from './render.js';
import { END_BUTTONS, TITLE_BUTTONS, drawEnd, drawPause, drawTitle } from './screens.js';
import { buildShot } from './shots.js';
import { createRun, isOutroDone, ovenState, stepRun } from './world.js';

const params = new URLSearchParams(window.location.search);
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const audio = createAudio();
const BEST_KEY = 'gobble-getaway-best';

const game = {
  mode: 'title',
  run: null,
  demo: null,
  demoMemory: null,
  seed: Number(params.get('seed')) || Math.floor(Math.random() * 1e9),
  fromM: Math.max(0, Math.min(1190, Number(params.get('from')) || 0)),
  best: loadBest(),
  newBest: false,
  session: { caught: 0, escaped: 0 },
  t: 0,
  endT: 0,
};

function loadBest() {
  try {
    return Number(window.localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

function saveBest(score) {
  try {
    window.localStorage.setItem(BEST_KEY, String(score));
  } catch {
    // Storage may be off (private mode); the best score then lasts for this visit only.
  }
}

// --- Canvas sizing ------------------------------------------------------------------------------

function resize(dpr) {
  canvas.width = Math.round(VIEW.w * dpr);
  canvas.height = Math.round(VIEW.h * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function toCanvasPoint(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return { x: ((clientX - rect.left) / rect.width) * VIEW.w, y: ((clientY - rect.top) / rect.height) * VIEW.h };
}

// --- Screens ------------------------------------------------------------------------------------

function newDemo() {
  game.demo = createRun({ seed: game.seed + Math.floor(game.t * 10), fromM: 0 });
  game.demo.banner = null;
  game.demoMemory = createPilotMemory({ hideBelow: 12 });
}

function startRun() {
  audio.unlock();
  audio.play('click');
  game.seed = (game.seed * 1664525 + 1013904223) >>> 0;
  game.run = createRun({ seed: game.seed, fromM: game.fromM });
  game.mode = 'play';
  game.newBest = false;
  input.clearPresses();
  audio.music(true);
}

function goTitle() {
  game.mode = 'title';
  audio.music(false);
  newDemo();
}

function finishRun() {
  game.mode = 'end';
  game.endT = 0;
  audio.music(false);
  game.session[game.run.outcome] += 1;
  if (game.run.score > game.best) {
    game.best = game.run.score;
    game.newBest = true;
    saveBest(game.best);
  }
}

function update(dt) {
  game.t += dt;
  const menu = input.takeMenu();
  if (menu.mute) audio.toggleMute();
  if (menu.clicks.length || menu.confirm) audio.unlock();

  if (game.mode === 'title') {
    stepRun(game.demo, autopilot(game.demo, game.demoMemory), dt);
    if (isOutroDone(game.demo)) newDemo();
    input.take();
    if (menu.confirm || menu.clicks.some((p) => hitButton(p, TITLE_BUTTONS.start)) || menu.clicks.length) startRun();
    return;
  }

  if (game.mode === 'paused') {
    input.take();
    if (menu.pause || menu.confirm || menu.clicks.length) game.mode = 'play';
    return;
  }

  if (game.mode === 'play') {
    if (menu.pause) {
      game.mode = 'paused';
      return;
    }
    const actions = input.take();
    const p = actions.pointerJump;
    if (p && hitButton(p, HUD_BUTTONS.dash)) {
      actions.jumpPressed = false;
      actions.dashPressed = true;
    } else if (p && hitButton(p, HUD_BUTTONS.sound)) {
      actions.jumpPressed = false;
      audio.toggleMute();
    } else if (p && hitButton(p, HUD_BUTTONS.pause)) {
      game.mode = 'paused';
      return;
    }
    const events = stepRun(game.run, actions, dt);
    for (const name of events) audio.play(name);
    if (isOutroDone(game.run)) finishRun();
    return;
  }

  // End screen: let the outro settle, and ignore presses for a moment so a held jump does not restart.
  stepRun(game.run, { jumpPressed: false, jumpHeld: false, duckHeld: false, dashPressed: false }, dt);
  input.take();
  game.endT += dt;
  if (game.endT < 0.6) return;
  if (menu.title || menu.clicks.some((p) => hitButton(p, END_BUTTONS.title))) goTitle();
  else if (menu.confirm || menu.clicks.some((p) => hitButton(p, END_BUTTONS.again))) startRun();
}

function draw() {
  ctx.clearRect(0, 0, VIEW.w, VIEW.h);
  if (game.mode === 'title') {
    drawWorld(ctx, game.demo, { actors: false });
    drawTitle(ctx, game.t, game.best);
    return;
  }
  drawWorld(ctx, game.run);
  if (game.mode === 'play' || game.mode === 'paused') drawHud(ctx, game.run, { muted: audio.muted });
  if (game.mode === 'paused') drawPause(ctx);
  if (game.mode === 'end') drawEnd(ctx, game.run, game.best, game.newBest, game.t, game.session);
}

// --- Boot ---------------------------------------------------------------------------------------

const input = createInput(canvas, toCanvasPoint);

// A read-only view of the game for automated play tests, plus the autopilot's advice for the
// current moment (a test bot turns it into real key presses and clicks).
const testPilot = createPilotMemory({ hideBelow: 12 });
window.__gobble = {
  suggest() {
    if (game.mode !== 'play' || game.run.outcome) return null;
    const a = autopilot(game.run, testPilot);
    return { jump: a.jumpPressed, hold: a.jumpHeld, duck: a.duckHeld, dash: a.dashPressed };
  },
  get state() {
    const run = game.mode === 'title' ? null : game.run;
    return {
      mode: game.mode,
      outcome: run ? run.outcome : null,
      dist: run ? run.dist : 0,
      lives: run ? run.lives : 0,
      gap: run ? run.farmer.gap : 0,
      score: run ? run.score : 0,
      farmer: run ? run.farmer.mode : null,
      windup: run && run.farmer.windupT > 0 ? run.farmer.windupKind : null,
      onGround: run ? run.turkey.onGround : true,
      turkeyX: run ? run.turkey.x : 0,
      speed: run ? run.speedPx : 0,
      knives: run ? run.knives.map((k) => ({ x: k.x, kind: k.kind })) : [],
      hazards: run ? run.hazards.map((h) => ({ type: h.type, x: h.x, w: h.w, lit: h.type === 'oven' && ovenState(h).lit })) : [],
      dashReady: run ? run.turkey.dashCd <= 0 : false,
      paused: game.mode === 'paused',
      muted: audio.muted,
    };
  },
};

const shot = params.get('shot');
if (shot) {
  resize(1);
  const scene = buildShot(shot, Number(params.get('seed')) || 1);
  if (scene) {
    game.mode = scene.mode;
    game.t = scene.t;
    if (scene.mode === 'title') game.demo = scene.run;
    else game.run = scene.run;
    if (scene.mode === 'end') game.best = Math.max(game.best, scene.run.score);
    if (scene.session) game.session = scene.session;
    draw();
  }
  document.body.dataset.shot = scene ? 'ready' : 'missing';
} else {
  const fit = () => resize(Math.min(2, window.devicePixelRatio || 1));
  fit();
  window.addEventListener('resize', fit);
  newDemo();
  let last = performance.now();
  let acc = 0;
  const frame = (now) => {
    acc += Math.min(0.1, (now - last) / 1000);
    last = now;
    while (acc >= STEP) {
      update(STEP);
      acc -= STEP;
    }
    draw();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
