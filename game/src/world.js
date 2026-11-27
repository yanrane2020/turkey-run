// One run of Gobble Getaway: the fixed-step simulation that scrolls the world, moves the turkey and the
// farmer, checks every hit, pickup and hiding spot, and decides whether the turkey is caught or escapes.

import { DASH, FARMER, GOAL_M, HAZARDS, HIDES, LIVES, PX_PER_M, SCORE, STAGES, TURKEY, VIEW } from './config.js';
import { createFarmer, farmerScreenX, updateFarmer } from './farmer.js';
import { addPopup, burstFeathers, puffDust, sparkle, updateParticles } from './particles.js';
import { createRng } from './rng.js';
import { createSpawner, updateSpawner } from './spawner.js';
import { createTurkey, turkeyBox, updateTurkey } from './turkey.js';

export function stageAt(dist) {
  let index = 0;
  for (let i = 0; i < STAGES.length; i += 1) if (dist >= STAGES[i].from) index = i;
  return index;
}

export function createRun({ seed = 1, fromM = 0 } = {}) {
  const startPx = fromM * PX_PER_M;
  return {
    seed,
    rng: createRng(seed),
    fxRng: createRng(seed * 7919 + 13),
    t: 0,
    scrolled: startPx,
    dist: fromM,
    speedPx: 0,
    stageIndex: stageAt(fromM),
    bonus: 0,
    score: 0,
    corn: 0,
    lives: LIVES,
    turkey: createTurkey(),
    farmer: createFarmer(),
    spawner: createSpawner(startPx),
    hazards: [],
    hides: [],
    pickups: [],
    knives: [],
    props: [],
    particles: [],
    popups: [],
    shake: 0,
    flash: 0,
    banner: { text: STAGES[stageAt(fromM)].name, sub: STAGES[stageAt(fromM)].tagline, t: 2.4 },
    outcome: null, // 'caught' | 'escaped'
    outroT: 0,
    stats: { jumps: 0, hides: 0, nearMisses: 0, hits: 0, knivesDodged: 0, time: 0 },
  };
}

// Advances the run by one fixed step and returns the events it caused (for sound and feedback).
export function stepRun(run, actions, dt) {
  const events = [];
  run.t += dt;
  run.shake = Math.max(0, run.shake - dt * 2.6);
  run.flash = Math.max(0, run.flash - dt * 2);
  if (run.banner) {
    run.banner.t -= dt;
    if (run.banner.t <= 0) run.banner = null;
  }

  if (run.outcome) {
    stepOutro(run, dt);
    updateParticles(run, dt);
    return events;
  }

  run.stats.time += dt;
  const stage = STAGES[run.stageIndex];
  const turkey = run.turkey;
  const wasOnGround = turkey.onGround;

  updateTurkey(turkey, actions, dt, events);
  if (events.includes('jump')) run.stats.jumps += 1;
  if (events.includes('dash')) puffDust(run, turkey.x - 20, VIEW.ground - 6, 8);
  if (!wasOnGround && turkey.onGround) puffDust(run, turkey.x, VIEW.ground - 4, 5);

  const speedPx = stage.speed * PX_PER_M * (turkey.dashT > 0 ? DASH.speedMul : 1);
  run.speedPx = speedPx;
  const dx = speedPx * dt;
  run.scrolled += dx;
  run.dist = run.scrolled / PX_PER_M;

  for (const list of [run.hazards, run.hides, run.pickups, run.props]) for (const item of list) item.x -= dx;
  for (const knife of run.knives) {
    knife.x += (knife.vx - speedPx * 0.15) * dt;
    knife.spin += dt * 18;
  }
  for (const hazard of run.hazards) if (hazard.type === 'oven') hazard.clock += dt;

  updateSpawner(run, stage, speedPx);
  updateHiding(run, events);
  updateFarmer(run, stage, dt, events);
  checkHazards(run, events);
  checkKnives(run, events);
  checkPickups(run, events);

  run.hazards = run.hazards.filter((h) => h.x + h.w > -200);
  run.hides = run.hides.filter((h) => h.x + h.w > -200);
  run.pickups = run.pickups.filter((p) => p.x > -60 && !p.taken);
  run.knives = run.knives.filter((k) => k.x < VIEW.w + 80 && !k.gone);
  run.props = run.props.filter((p) => p.x + p.w > -200);

  const newStage = stageAt(run.dist);
  if (newStage !== run.stageIndex) {
    run.stageIndex = newStage;
    run.banner = { text: STAGES[newStage].name, sub: STAGES[newStage].tagline, t: 2.6 };
    events.push('stage');
  }

  run.score = Math.floor(run.dist * SCORE.perMeter) + run.bonus;

  if (run.farmer.gap <= 0 || run.lives <= 0) {
    endRun(run, 'caught', events);
  } else if (run.dist >= GOAL_M) {
    run.bonus += SCORE.escape + run.lives * SCORE.lifeLeft;
    run.score = Math.floor(run.dist * SCORE.perMeter) + run.bonus;
    endRun(run, 'escaped', events);
  }

  updateParticles(run, dt);
  return events;
}

function endRun(run, outcome, events) {
  run.outcome = outcome;
  run.outroT = 0;
  run.knives.length = 0;
  run.turkey.hidden = false;
  run.turkey.ducking = false;
  events.push(outcome);
  if (outcome === 'caught') {
    run.shake = 1;
    burstFeathers(run, run.turkey.x, VIEW.ground - 40, 18);
  }
}

// The few seconds after a run ends: the farmer grabs the turkey, or the turkey dashes out of the door.
function stepOutro(run, dt) {
  run.outroT += dt;
  const turkey = run.turkey;
  if (run.outcome === 'escaped') {
    turkey.x += 420 * dt;
    turkey.phase += dt * 22;
    if (turkey.h > 0) turkey.h = Math.max(0, turkey.h - 400 * dt);
    run.farmer.gap = Math.min(FARMER.maxGap + 6, run.farmer.gap + 10 * dt);
    run.farmer.phase += dt * 4;
  } else {
    run.farmer.gap = Math.max(-1.5, run.farmer.gap - 22 * dt);
    turkey.h = Math.max(0, turkey.h - 500 * dt);
    turkey.phase += dt * 30;
    run.farmer.phase += dt * 12;
  }
}

export function isOutroDone(run) {
  return run.outcome !== null && run.outroT > (run.outcome === 'escaped' ? 1.7 : 1.4);
}

// Hazard boxes in screen pixels; an oven with its flames lit grows a tall box of fire.
export function hazardBoxes(hazard) {
  const spec = HAZARDS[hazard.type];
  if (spec.overhead) return [{ x: hazard.x + 6, y: 0, w: hazard.w - 12, h: VIEW.ground - spec.clearance }];
  const boxes = [{ x: hazard.x + 5, y: VIEW.ground - spec.h + 4, w: hazard.w - 10, h: spec.h - 4 }];
  if (hazard.type === 'oven' && ovenState(hazard).lit) {
    boxes.push({ x: hazard.x + 24, y: VIEW.ground - spec.h - spec.flameH, w: hazard.w - 48, h: spec.flameH });
  }
  return boxes;
}

export function ovenState(hazard) {
  const spec = HAZARDS.oven;
  const cycle = spec.onTime + spec.offTime;
  const t = hazard.clock % cycle;
  const lit = t >= spec.offTime;
  const warn = !lit && t >= spec.offTime - spec.warnTime;
  const power = lit ? Math.min(1, (t - spec.offTime) / 0.12, (cycle - t) / 0.12) : 0;
  return { lit, warn, power };
}

function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function hurt(run, events, cause) {
  const turkey = run.turkey;
  if (turkey.invuln > 0 || run.outcome) return;
  run.lives -= 1;
  run.stats.hits += 1;
  run.farmer.gap -= FARMER.hitPenalty;
  turkey.invuln = TURKEY.invuln;
  run.shake = 0.8;
  run.flash = 0.6;
  burstFeathers(run, turkey.x, VIEW.ground - turkey.h - 36, 10);
  addPopup(run, cause, turkey.x, VIEW.ground - turkey.h - 96, '#ff6b4a');
  events.push('hit');
}

function updateHiding(run, events) {
  const turkey = run.turkey;
  const before = turkey.hidden;
  turkey.hidden = false;
  turkey.hiddenIn = null;
  if (!turkey.ducking) return;
  for (const hide of run.hides) {
    const inset = HIDES[hide.type].w * 0.18;
    if (turkey.x > hide.x + inset && turkey.x < hide.x + hide.w - inset) {
      turkey.hidden = true;
      turkey.hiddenIn = hide;
      if (!hide.used) {
        hide.used = true;
        run.bonus += SCORE.hide;
        run.stats.hides += 1;
        addPopup(run, `Hidden! +${SCORE.hide}`, turkey.x, VIEW.ground - 120, '#b8f07a');
      }
    }
  }
  if (turkey.hidden && !before) events.push('hide');
}

function checkHazards(run, events) {
  const box = turkeyBox(run.turkey);
  for (const hazard of run.hazards) {
    if (hazard.x > box.x + box.w + 4 || hazard.x + hazard.w < box.x - 4) continue;
    const boxes = hazardBoxes(hazard);
    for (let i = 0; i < boxes.length; i += 1) {
      if (overlaps(box, boxes[i])) {
        const cause = hazard.type === 'oven' ? (i === 1 ? 'Scorched!' : 'Oven bump!') : hazard.type === 'beam' || hazard.type === 'pots' ? 'Bonk!' : 'Tripped!';
        hurt(run, events, cause);
        if (i === 1) events.push('sizzle');
      }
    }
  }
}

function checkKnives(run, events) {
  const turkey = run.turkey;
  const box = turkeyBox(turkey);
  for (const knife of run.knives) {
    const kb = { x: knife.x - knife.w / 2, y: knife.y - knife.h / 2, w: knife.w, h: knife.h };
    if (!turkey.hidden && overlaps(box, kb)) {
      knife.gone = true;
      hurt(run, events, 'Carved!');
      continue;
    }
    if (!knife.passed && kb.x > box.x + box.w) {
      knife.passed = true;
      run.stats.knivesDodged += 1;
      const vertical = Math.min(Math.abs(kb.y - (box.y + box.h)), Math.abs(kb.y + kb.h - box.y));
      if (!turkey.hidden && vertical < 22 && turkey.invuln <= 0) {
        run.bonus += SCORE.nearMiss;
        run.stats.nearMisses += 1;
        addPopup(run, `Close shave! +${SCORE.nearMiss}`, turkey.x + 30, box.y - 30, '#ffe27a');
        events.push('nearmiss');
      }
    }
  }
}

function checkPickups(run, events) {
  const turkey = run.turkey;
  const box = turkeyBox(turkey);
  for (const pickup of run.pickups) {
    const r = pickup.type === 'golden' ? 22 : 16;
    if (pickup.x + r < box.x || pickup.x - r > box.x + box.w || pickup.y + r < box.y || pickup.y - r > box.y + box.h) continue;
    pickup.taken = true;
    if (pickup.type === 'golden') {
      if (run.lives < LIVES) {
        run.lives += 1;
        addPopup(run, '+1 life!', pickup.x, pickup.y - 20, '#ffd34d');
      } else {
        run.bonus += SCORE.goldenCorn;
        addPopup(run, `+${SCORE.goldenCorn}`, pickup.x, pickup.y - 20, '#ffd34d');
      }
      sparkle(run, pickup.x, pickup.y, '#ffe27a');
      events.push('golden');
    } else {
      run.corn += 1;
      run.bonus += SCORE.corn;
      sparkle(run, pickup.x, pickup.y, '#ffd34d');
      events.push('corn');
    }
  }
}

export { farmerScreenX };
