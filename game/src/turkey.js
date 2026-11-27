// The player's turkey: running, jumping, gliding, one flap in the air, ducking and dashing.
// Heights are pixels above the ground; the turkey stays at a fixed x while the world scrolls.

import { DASH, TURKEY, VIEW } from './config.js';

export function createTurkey() {
  return {
    h: 0,
    vy: 0,
    onGround: true,
    ducking: false,
    hidden: false,
    hiddenIn: null,
    flapUsed: false,
    dashT: 0,
    dashCd: 0,
    invuln: 0,
    phase: 0,
    landT: 0,
    x: TURKEY.x,
  };
}

// Advances the turkey one step and returns the sound/feedback events it caused.
export function updateTurkey(turkey, actions, dt, events) {
  turkey.dashCd = Math.max(0, turkey.dashCd - dt);
  turkey.dashT = Math.max(0, turkey.dashT - dt);
  turkey.invuln = Math.max(0, turkey.invuln - dt);
  turkey.landT = Math.max(0, turkey.landT - dt);

  if (actions.dashPressed && turkey.dashCd <= 0 && !turkey.hidden) {
    turkey.dashT = DASH.time;
    turkey.dashCd = DASH.cooldown;
    events.push('dash');
  }

  if (actions.jumpPressed) {
    if (turkey.onGround) {
      turkey.vy = TURKEY.jumpV;
      turkey.onGround = false;
      turkey.flapUsed = false;
      events.push('jump');
    } else if (!turkey.flapUsed) {
      turkey.vy = Math.max(turkey.vy, TURKEY.flapV);
      turkey.flapUsed = true;
      events.push('flap');
    }
  }

  turkey.ducking = actions.duckHeld && turkey.onGround;

  if (!turkey.onGround) {
    const gliding = actions.jumpHeld && turkey.vy < 0;
    let gravity = gliding ? TURKEY.glideGravity : TURKEY.gravity;
    if (actions.duckHeld) gravity *= 1.8; // dive back down
    turkey.vy -= gravity * dt;
    if (gliding) turkey.vy = Math.max(turkey.vy, -TURKEY.maxGlideFall);
    turkey.h += turkey.vy * dt;
    if (turkey.h <= 0) {
      turkey.h = 0;
      turkey.vy = 0;
      turkey.onGround = true;
      turkey.landT = 0.12;
      events.push('land');
    }
  }

  turkey.phase += dt * (turkey.dashT > 0 ? 26 : 17);
}

export function isDashing(turkey) {
  return turkey.dashT > 0;
}

// The turkey's hit box in screen pixels: smaller than the drawing, so near misses feel fair.
export function turkeyBox(turkey) {
  const height = turkey.ducking ? TURKEY.duckH : TURKEY.standH;
  const bottom = VIEW.ground - turkey.h;
  return { x: turkey.x - TURKEY.w / 2, y: bottom - height, w: TURKEY.w, h: height - 4 };
}
