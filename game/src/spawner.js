// Lays out what scrolls in from the right: hazards, hiding spots and corn, in short "beats" whose mix
// and spacing come from the current stage. The exit door is placed at the goal.

import { GOAL_M, HAZARDS, HIDES, PX_PER_M, TURKEY, VIEW } from './config.js';

const SPAWN_X = VIEW.w + 60;
// The turkey sits TURKEY_OFFSET px from the left edge, so a thing spawned at SPAWN_X is that far ahead.
const TURKEY_OFFSET = TURKEY.x;

export function createSpawner(startPx) {
  return { nextAt: startPx + 520, exitPlaced: false };
}

export function updateSpawner(run, stage, speedPx) {
  const spawner = run.spawner;
  const goalPx = GOAL_M * PX_PER_M;

  if (!spawner.exitPlaced && run.scrolled + SPAWN_X - TURKEY_OFFSET >= goalPx) {
    spawner.exitPlaced = true;
    run.props.push({ type: 'exit', x: SPAWN_X + (goalPx - (run.scrolled + SPAWN_X - TURKEY_OFFSET)), w: 120 });
  }
  if (run.scrolled < spawner.nextAt) return;
  if (run.scrolled + SPAWN_X - TURKEY_OFFSET > goalPx - 22 * PX_PER_M) return;

  const rng = run.rng;
  const roll = rng.next();
  let length;
  if (roll < 0.16) length = spawnHideBeat(run, stage);
  else if (roll < 0.3) length = spawnCornArc(run, stage, speedPx);
  else if (roll < 0.52) length = spawnPair(run, stage, speedPx);
  else length = spawnSingle(run, stage);

  if (rng.chance(0.06)) run.pickups.push({ type: 'golden', x: SPAWN_X + length + 120, y: VIEW.ground - 205, bob: rng.next() * 6 });
  spawner.nextAt = run.scrolled + length + speedPx * rng.range(stage.gapMin, stage.gapMax);
}

function makeHazard(run, type, x) {
  const spec = HAZARDS[type];
  const hazard = { type, x, w: spec.w, cleared: false };
  if (type === 'oven') hazard.clock = run.rng.range(0, spec.onTime + spec.offTime);
  return hazard;
}

function spawnSingle(run, stage) {
  const type = run.rng.pick(stage.obstacles);
  const hazard = makeHazard(run, type, SPAWN_X);
  run.hazards.push(hazard);
  if (run.rng.chance(0.5)) addCornLine(run, SPAWN_X - 40 + hazard.w / 2, HAZARDS[type].overhead ? 20 : 150, 1);
  return hazard.w;
}

function spawnPair(run, stage, speedPx) {
  const first = run.rng.pick(stage.obstacles);
  let second = run.rng.pick(stage.obstacles);
  if (first === 'oven' && second === 'oven') second = 'pots';
  const a = makeHazard(run, first, SPAWN_X);
  const spacing = Math.round(speedPx * 0.82 + 70);
  const b = makeHazard(run, second, SPAWN_X + a.w + spacing);
  run.hazards.push(a, b);
  return a.w + spacing + b.w;
}

function spawnHideBeat(run, stage) {
  const spec = HIDES[stage.hide];
  run.hides.push({ type: stage.hide, x: SPAWN_X, w: spec.w, used: false });
  addCornLine(run, SPAWN_X + 20, 30, 3);
  return spec.w + 40;
}

function spawnCornArc(run, stage, speedPx) {
  const type = run.rng.pick(stage.obstacles.filter((t) => !HAZARDS[t].overhead));
  const hazard = makeHazard(run, type, SPAWN_X + 90);
  run.hazards.push(hazard);
  const span = speedPx * 0.62;
  for (let i = 0; i < 5; i += 1) {
    const f = i / 4;
    const x = SPAWN_X + 90 + hazard.w / 2 - span / 2 + span * f;
    const y = VIEW.ground - 60 - Math.sin(f * Math.PI) * 120;
    run.pickups.push({ type: 'corn', x, y, bob: i });
  }
  return hazard.w + 90 + span / 2;
}

function addCornLine(run, x, height, count) {
  for (let i = 0; i < count; i += 1) {
    run.pickups.push({ type: 'corn', x: x + i * 38, y: VIEW.ground - height - 12, bob: i });
  }
}
