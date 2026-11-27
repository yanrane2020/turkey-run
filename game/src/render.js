// Draws one frame of a run: backdrop, hiding spots, corn, hazards, the farmer, the turkey, knives,
// effects, and the feedback overlays (danger glow, hit flash, dash streaks, stage banner).

import { FARMER, FONT, STAGES, TURKEY, VIEW } from './config.js';
import { drawFarmer } from './art/farmer.js';
import { drawCorn, drawExitDoor, drawHazard, drawHide, drawKnife, drawKnifeWarning } from './art/hazards.js';
import { drawBackdrop } from './art/scenery.js';
import { fillEllipse, line, outlinedText, roundRect } from './art/shapes.js';
import { drawPeekEyes, drawTurkey } from './art/turkey.js';
import { farmerScreenX, ovenState } from './world.js';

const G = VIEW.ground;

export function drawWorld(ctx, run, { actors = true } = {}) {
  ctx.save();
  if (run.shake > 0) {
    const s = run.shake * 9;
    ctx.translate(Math.sin(run.t * 91) * s, Math.cos(run.t * 77) * s * 0.6);
  }
  drawStageBackdrop(ctx, run);

  for (const prop of run.props) if (prop.type === 'exit') drawExitDoor(ctx, prop.x, run.t);
  const turkey = run.turkey;
  for (const hide of run.hides) if (hide !== turkey.hiddenIn) drawHide(ctx, hide);
  for (const pickup of run.pickups) drawCorn(ctx, pickup.x, pickup.y, pickup.type === 'golden', run.t);
  for (const hazard of run.hazards) drawHazard(ctx, hazard, run.t, hazard.type === 'oven' ? ovenState(hazard) : null);

  if (actors) {
    drawChaser(ctx, run);
    drawPlayer(ctx, run);
  }
  if (actors && turkey.hiddenIn) {
    drawHide(ctx, turkey.hiddenIn);
    drawPeekEyes(ctx, turkey.x + 6, G - 52, run.t);
  }

  for (const knife of run.knives) drawKnife(ctx, knife);
  if (actors && run.farmer.windupT > 0 && !run.outcome) drawKnifeWarning(ctx, TURKEY.x - 72, run.farmer.windupKind, run.t);

  drawParticles(ctx, run);
  ctx.restore();

  drawFeedback(ctx, run);
}

function drawStageBackdrop(ctx, run) {
  const stage = STAGES[run.stageIndex];
  const into = run.dist - stage.from;
  if (run.stageIndex > 0 && into < 14) {
    drawBackdrop(ctx, STAGES[run.stageIndex - 1].id, run.scrolled, run.t);
    ctx.save();
    ctx.globalAlpha = Math.max(0, into / 14);
    drawBackdrop(ctx, stage.id, run.scrolled, run.t);
    ctx.restore();
  } else {
    drawBackdrop(ctx, stage.id, run.scrolled, run.t);
  }
}

function drawChaser(ctx, run) {
  const farmer = run.farmer;
  let x = farmerScreenX(farmer);
  const grabbing = run.outcome === 'caught';
  if (grabbing) x = Math.min(x, TURKEY.x - 58);
  if (x < -90) return;
  let bubble = null;
  if (farmer.mode === 'spotted') bubble = '!';
  if (farmer.mode === 'searching') bubble = '?';
  if (run.outcome === 'escaped') bubble = 'Drat!';
  if (grabbing) bubble = 'Gotcha!';
  fillEllipse(ctx, x + 6, G + 2, 40, 9, 'rgba(40, 20, 10, 0.25)');
  drawFarmer(ctx, x, G + 2, {
    phase: farmer.phase,
    mode: farmer.mode,
    windup: farmer.windupT > 0 ? 1 - farmer.windupT / FARMER.windup : 0,
    grabbing,
    still: run.outcome === 'escaped' && run.outroT > 0.6,
    bubble,
  });
}

function drawPlayer(ctx, run) {
  const turkey = run.turkey;
  if (turkey.hidden) return;
  if (turkey.invuln > 0 && Math.floor(turkey.invuln * 12) % 2 === 0 && !run.outcome) return;
  const caught = run.outcome === 'caught' && run.outroT > 0.25;
  const footY = G - turkey.h;
  fillEllipse(ctx, turkey.x, G + 1, 26 - Math.min(14, turkey.h / 12), 5, 'rgba(40, 20, 10, 0.28)');
  if (caught) {
    // Hoisted by the farmer, legs kicking.
    const fx = Math.min(farmerScreenX(run.farmer), TURKEY.x - 58);
    ctx.save();
    ctx.translate(fx + 62, G - 112);
    ctx.rotate(0.5);
    drawTurkey(ctx, 0, 0, { phase: turkey.phase, airborne: true, caught: true, scale: 0.95 });
    ctx.restore();
    return;
  }
  if (turkey.dashT > 0) {
    for (let i = 1; i <= 4; i += 1) line(ctx, turkey.x - 40 - i * 22, footY - 20 - i * 9, turkey.x - 90 - i * 22, footY - 20 - i * 9, 'rgba(255, 244, 220, 0.75)', 3);
  }
  drawTurkey(ctx, turkey.x, footY, {
    phase: turkey.phase,
    ducking: turkey.ducking,
    airborne: !turkey.onGround,
    vy: turkey.vy,
    panic: run.farmer.gap < 8 || run.farmer.windupT > 0,
    dashing: turkey.dashT > 0,
  });
}

function drawParticles(ctx, run) {
  for (const p of run.particles) {
    const fade = 1 - p.age / p.life;
    ctx.save();
    ctx.globalAlpha = Math.max(0, fade);
    if (p.kind === 'feather') {
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      fillEllipse(ctx, 0, 0, 10, 3.5, p.color);
      line(ctx, -10, 0, 10, 0, 'rgba(43,26,18,0.6)', 1);
    } else if (p.kind === 'dust') {
      fillEllipse(ctx, p.x, p.y, p.size * (1 + p.age * 2), p.size * 0.7 * (1 + p.age * 2), 'rgba(230, 200, 150, 0.7)');
    } else {
      fillEllipse(ctx, p.x, p.y, 3, 3, p.color);
    }
    ctx.restore();
  }
  for (const pop of run.popups) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, (1 - pop.age / pop.life) * 2);
    outlinedText(ctx, pop.text, pop.x, pop.y, { size: 20, fill: pop.color, width: 5, family: FONT });
    ctx.restore();
  }
}

function drawFeedback(ctx, run) {
  const gap = run.farmer.gap;
  if (gap < 7 && !run.outcome) {
    const strength = (1 - gap / 7) * (0.55 + Math.sin(run.t * 10) * 0.2);
    const glow = ctx.createRadialGradient(VIEW.w / 2, VIEW.h / 2, VIEW.h * 0.4, VIEW.w / 2, VIEW.h / 2, VIEW.w * 0.7);
    glow.addColorStop(0, 'rgba(200, 30, 20, 0)');
    glow.addColorStop(1, `rgba(200, 30, 20, ${strength})`);
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  }
  if (run.flash > 0) {
    ctx.fillStyle = `rgba(255, 80, 50, ${run.flash * 0.35})`;
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  }
  if (run.banner) {
    const b = run.banner;
    const appear = Math.min(1, (2.6 - b.t) * 4, b.t * 2.5);
    ctx.save();
    ctx.globalAlpha = Math.max(0, appear);
    ctx.translate(VIEW.w / 2, 168);
    ctx.rotate(-0.02);
    roundRect(ctx, -230, -42, 460, 84, 16);
    ctx.fillStyle = 'rgba(43, 26, 18, 0.82)';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#f4c13d';
    ctx.stroke();
    outlinedText(ctx, b.text.toUpperCase(), 0, -12, { size: 32, fill: '#ffd34d', width: 6, family: FONT });
    outlinedText(ctx, b.sub, 0, 22, { size: 17, fill: '#fff4dc', width: 4, family: FONT });
    ctx.restore();
  }
}
