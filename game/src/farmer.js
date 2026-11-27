// The farmer who chases the turkey: he closes the gap, loses sight of a hidden turkey and searches,
// spots it again, winds up and throws carving knives high or low, and lunges when he is close.

import { DASH, FARMER, TURKEY, VIEW } from './config.js';

export function createFarmer() {
  return {
    gap: FARMER.startGap,
    mode: 'chasing', // chasing | searching | spotted
    searchT: 0,
    bubbleT: 0,
    knifeT: 2.2,
    windupT: 0,
    windupKind: null,
    queued: [],
    phase: 0,
  };
}

export function farmerScreenX(farmer) {
  return TURKEY.x - 70 - farmer.gap * FARMER.pxPerGapM;
}

// One step of the chase. Returns nothing; pushes knives into `run.knives` and events into `events`.
export function updateFarmer(run, stage, dt, events) {
  const farmer = run.farmer;
  const turkey = run.turkey;
  farmer.phase += dt * (8 + stage.speed);
  farmer.bubbleT = Math.max(0, farmer.bubbleT - dt);

  // Sight: a hidden turkey is lost; the farmer keeps searching a moment after it comes out.
  if (turkey.hidden) {
    if (farmer.mode !== 'searching') events.push('lost');
    farmer.mode = 'searching';
    farmer.searchT = FARMER.searchLinger;
    farmer.windupT = 0;
    farmer.queued.length = 0;
  } else if (farmer.mode === 'searching') {
    farmer.searchT -= dt;
    if (farmer.searchT <= 0) {
      farmer.mode = 'spotted';
      farmer.bubbleT = 0.9;
      farmer.knifeT = Math.max(farmer.knifeT, 0.8);
      events.push('spotted');
    }
  } else if (farmer.mode === 'spotted' && farmer.bubbleT <= 0) {
    farmer.mode = 'chasing';
  }

  // The gap in metres between farmer and turkey.
  let rate = stage.gapDrift;
  if (farmer.mode === 'searching') rate += FARMER.hideGain;
  if (turkey.dashT > 0) rate += DASH.gapGain;
  if (turkey.ducking && !turkey.hidden) rate -= FARMER.duckDrag;
  farmer.gap = Math.min(FARMER.maxGap, farmer.gap + rate * dt);

  // Knife throwing: only when he can see the turkey and is close enough to aim.
  const canThrow = farmer.mode !== 'searching' && run.dist >= stage.knifeFrom && farmer.gap < 26;
  if (farmer.windupT > 0) {
    farmer.windupT -= dt;
    if (farmer.windupT <= 0) {
      throwKnife(run, farmer.windupKind);
      events.push('throw');
      if (farmer.queued.length) {
        farmer.windupKind = farmer.queued.shift();
        farmer.windupT = 0.42;
      } else {
        farmer.windupKind = null;
      }
    }
  } else if (canThrow) {
    farmer.knifeT -= dt;
    if (farmer.knifeT <= 0) {
      farmer.windupKind = run.rng.chance(0.5) ? 'high' : 'low';
      farmer.windupT = FARMER.windup;
      if (run.rng.chance(stage.doubleKnife)) farmer.queued.push(farmer.windupKind === 'high' ? 'low' : 'high');
      farmer.knifeT = stage.knifeEvery * run.rng.range(0.8, 1.25);
      events.push('windup');
    }
  }
}

function throwKnife(run, kind) {
  const x = farmerScreenX(run.farmer) + 34;
  run.knives.push({
    x,
    y: VIEW.ground - (kind === 'high' ? 54 : 17),
    kind,
    vx: 640,
    w: 44,
    h: 10,
    spin: 0,
    passed: false,
  });
}
