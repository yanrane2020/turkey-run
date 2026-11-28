// Screenshot scenes: `?shot=play|title|hide|caught|escaped&seed=N` plays the real game with the autopilot
// (or, for "caught", with no input at all) from a seed until the moment the scene asks for, then
// freezes there, so the screenshots are exact, repeatable renders of the game's own code.

import { STEP } from './config.js';
import { autopilot, createPilotMemory } from './autopilot.js';
import { createRun, isOutroDone, ovenState, stepRun } from './world.js';

function simulate(run, memory, until, maxSteps) {
  for (let i = 0; i < maxSteps; i += 1) {
    stepRun(run, autopilot(run, memory), STEP);
    if (until(run)) return true;
  }
  return false;
}

function onScreen(item, lo, hi) {
  return item.x > lo && item.x < hi;
}

export function buildShot(name, seed) {
  if (name === 'title') {
    const run = createRun({ seed, fromM: 40 });
    run.banner = null;
    simulate(run, createPilotMemory({ hideBelow: 0 }), (r) => r.hazards.some((h) => onScreen(h, 560, 760)) && r.turkey.onGround && !r.banner, 4000);
    return { mode: 'title', run, t: 1.2 };
  }
  if (name === 'play') {
    // The kitchen: an oven about to blaze, a knife in the air and the farmer on the turkey's tail.
    for (let s = seed; s < seed + 200; s += 1) {
      const run = createRun({ seed: s, fromM: 806 });
      const ok = simulate(run, createPilotMemory({ hideBelow: 0 }), (r) => (
        !r.banner
        && r.hazards.some((h) => h.type === 'oven' && onScreen(h, 470, 800) && ovenState(h).power > 0.9)
        && r.knives.some((k) => onScreen(k, 200, 330))
        && r.farmer.gap < 16 && r.lives >= 2 && !r.turkey.hidden && r.turkey.invuln <= 0
        && !r.hazards.some((h) => h.type === 'pots' && onScreen(h, -120, 400))
      ), 2400);
      if (ok && !run.outcome) return { mode: 'play', run, t: run.t };
    }
    return { mode: 'play', run: createRun({ seed, fromM: 806 }), t: 0 };
  }
  if (name === 'hide') {
    // The barn: the turkey ducks into a hay pile, the farmer has lost it and searches ("?").
    for (let s = seed; s < seed + 300; s += 1) {
      const run = createRun({ seed: s, fromM: 420 });
      const ok = simulate(run, createPilotMemory({ hideBelow: 40 }), (r) => (
        !r.banner && r.stageIndex === 1
        && r.turkey.hidden && r.farmer.mode === 'searching' && r.farmer.searchT > 0
        && r.turkey.hiddenIn && Math.abs(r.turkey.hiddenIn.x + r.turkey.hiddenIn.w / 2 - r.turkey.x) < 18
        && r.farmer.gap > 9 && r.farmer.gap < 22 && r.lives >= 2
        && r.hazards.some((h) => onScreen(h, 520, 860))
      ), 3000);
      if (ok && !run.outcome) return { mode: 'play', run, t: run.t };
    }
    return null;
  }
  if (name === 'caught') {
    // A turkey that never jumps trips over everything in the barn and is grabbed.
    const run = createRun({ seed, fromM: 405 });
    simulate(run, createPilotMemory({ lazy: true }), (r) => isOutroDone(r), 6000);
    return { mode: 'end', run, t: 0.4, session: { caught: 1, escaped: 0 } };
  }
  if (name === 'escaped') {
    // A short session: a first run that never jumps is caught in the barn, then a run from the
    // kitchen reaches the back door. The end screen tallies both.
    const session = { caught: 0, escaped: 0 };
    const first = createRun({ seed, fromM: 405 });
    simulate(first, createPilotMemory({ lazy: true }), (r) => isOutroDone(r), 6000);
    if (first.outcome) session[first.outcome] += 1;
    for (let s = seed; s < seed + 40; s += 1) {
      const run = createRun({ seed: s, fromM: 1140 });
      simulate(run, createPilotMemory({ hideBelow: 0 }), (r) => isOutroDone(r), 6000);
      if (run.outcome) session[run.outcome] += 1;
      if (run.outcome === 'escaped') return { mode: 'end', run, t: 0.4, session };
    }
  }
  return null;
}
