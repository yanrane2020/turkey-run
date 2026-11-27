// A simple computer player: it drives the title screen's attract-mode chase and the screenshot
// scenes. It reads the run the way a player reads the screen and answers with the same actions the
// keyboard and mouse produce.

import { HAZARDS, HIDES, TURKEY } from './config.js';
import { ovenState } from './world.js';

export function autopilot(run, memory) {
  const turkey = run.turkey;
  const front = turkey.x + TURKEY.w / 2;
  const speed = run.speedPx || 340;
  const actions = { jumpPressed: false, jumpHeld: memory.holdJump > 0, duckHeld: false, dashPressed: false, pointerJump: null };
  memory.holdJump = Math.max(0, (memory.holdJump || 0) - 1);

  // Knives: duck the high ones, hop the low ones.
  const knifeKind = run.farmer.windupT > 0 ? run.farmer.windupKind : null;
  for (const knife of run.knives) {
    // Keep dodging until the whole blade is past the turkey.
    const dx = turkey.x - knife.x;
    if (dx > -(TURKEY.w / 2 + knife.w / 2 + 6) && dx < 190) {
      if (knife.kind === 'high') actions.duckHeld = true;
      else if (dx < 120 && turkey.onGround) jump(actions, memory, 8);
    }
  }
  if (knifeKind === 'high' && run.farmer.windupT < 0.2) actions.duckHeld = true;

  // Something hanging overhead in front of the next obstacle: stay low rather than jump into it.
  const overheads = run.hazards.filter((h) => HAZARDS[h.type].overhead && h.x + h.w > turkey.x - TURKEY.w);
  for (const hazard of run.hazards) {
    const d = hazard.x - front;
    if (d + hazard.w + TURKEY.w < 0) continue;
    const spec = HAZARDS[hazard.type];
    if (spec.overhead) {
      if (d < speed * 0.2) actions.duckHeld = true;
      continue;
    }
    if (overheads.some((h) => h.x < hazard.x && h.x - front < speed * 0.5)) continue;
    let flapOver = false;
    if (hazard.type === 'oven') {
      // Flames on as we arrive: jump, then flap at the top to clear the fire.
      const s = ovenState({ clock: hazard.clock + Math.max(0, d) / speed });
      flapOver = s.lit || ovenState(hazard).lit || s.warn;
    }
    // A lit oven: jump a little later and hold the jump to glide over the fire.
    const takeoff = flapOver ? speed * 0.2 : speed * 0.16 + 8;
    if (d < takeoff && d > -hazard.w && turkey.onGround && !actions.duckHeld) jump(actions, memory, flapOver ? 40 : hazard.w > 80 ? 16 : 8);
    // Falling onto it: spend the one mid-air flap.
    if (!turkey.onGround && !turkey.flapUsed && d < 30 && d > -hazard.w && turkey.vy < 0 && turkey.h < (flapOver ? 150 : 70)) jump(actions, memory, 20);
  }

  // Hide when the farmer is close and cover is right here.
  for (const hide of run.hides) {
    const inset = HIDES[hide.type].w * 0.25;
    if (turkey.x > hide.x + inset && turkey.x < hide.x + hide.w - inset && run.farmer.gap < memory.hideBelow) actions.duckHeld = true;
  }
  if (run.farmer.gap < 6 && turkey.dashCd <= 0) actions.dashPressed = true;
  if (memory.lazy) {
    actions.jumpPressed = false;
    actions.duckHeld = false;
    actions.dashPressed = false;
  }
  return actions;
}

function jump(actions, memory, hold) {
  actions.jumpPressed = true;
  actions.jumpHeld = true;
  memory.holdJump = hold;
}

export function createPilotMemory({ hideBelow = 16, lazy = false } = {}) {
  return { holdJump: 0, hideBelow, lazy };
}
