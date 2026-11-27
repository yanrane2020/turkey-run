// The in-run heads-up display: score and corn, the route from farmyard to kitchen door with the
// distance run, lives, how close the farmer is, whether he can see the turkey, and the dash button.

import { DASH, FARMER, FONT, GOAL_M, LIVES, STAGES, VIEW } from './config.js';
import { circle, line, outlinedText, roundRect } from './art/shapes.js';
import { drawCorn } from './art/hazards.js';

export const HUD_BUTTONS = {
  dash: { x: VIEW.w - 96, y: VIEW.h - 92, w: 80, h: 80 },
  sound: { x: VIEW.w - 150, y: VIEW.h - 58, w: 44, h: 44 },
  pause: { x: VIEW.w - 204, y: VIEW.h - 58, w: 44, h: 44 },
};

function panel(ctx, x, y, w, h) {
  roundRect(ctx, x, y, w, h, 14);
  ctx.fillStyle = 'rgba(43, 26, 18, 0.78)';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(244, 193, 61, 0.9)';
  ctx.stroke();
}

export function drawHud(ctx, run, { muted = false } = {}) {
  drawScorePanel(ctx, run);
  drawRoute(ctx, run);
  drawLives(ctx, run);
  drawFarmerMeter(ctx, run);
  drawButtons(ctx, run, muted);
}

function drawScorePanel(ctx, run) {
  panel(ctx, 14, 12, 196, 70);
  outlinedText(ctx, 'SCORE', 30, 30, { size: 14, fill: '#f4c13d', width: 3, align: 'left', family: FONT });
  outlinedText(ctx, String(run.score).padStart(5, '0'), 30, 58, { size: 32, fill: '#fff4dc', width: 5, align: 'left', family: FONT });
  drawCorn(ctx, 158, 46, false, 0);
  outlinedText(ctx, `×${run.corn}`, 188, 58, { size: 17, fill: '#fff4dc', width: 4, align: 'center', family: FONT });
}

function drawRoute(ctx, run) {
  const x0 = 250;
  const x1 = 690;
  panel(ctx, x0 - 22, 12, x1 - x0 + 44, 52);
  const y = 34;
  const colors = ['#8fae4a', '#c0392b', '#e8dccb'];
  STAGES.forEach((stage, i) => {
    const from = x0 + ((x1 - x0) * stage.from) / GOAL_M;
    const to = i + 1 < STAGES.length ? x0 + ((x1 - x0) * STAGES[i + 1].from) / GOAL_M : x1;
    roundRect(ctx, from + 2, y - 6, to - from - 4, 12, 6);
    ctx.fillStyle = colors[i];
    ctx.fill();
    ctx.font = `bold 11px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillStyle = i === run.stageIndex ? '#ffd34d' : 'rgba(255, 244, 220, 0.75)';
    ctx.fillText(stage.name.replace('The ', '').toUpperCase(), (from + to) / 2, y + 19);
  });
  // The door at the end of the route.
  roundRect(ctx, x1 + 2, y - 13, 14, 24, 2);
  ctx.fillStyle = '#2f8f4e';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#14401f';
  ctx.stroke();
  const f = Math.min(1, run.dist / GOAL_M);
  const mx = x0 + (x1 - x0) * f;
  circle(ctx, mx, y, 10, '#bcd9ec');
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#2b1a12';
  ctx.stroke();
  circle(ctx, mx + 6, y + 5, 3.5, '#d42a2a');
  circle(ctx, mx + 2, y - 3, 2, '#1a0e08');
  outlinedText(ctx, `${Math.floor(run.dist)} / ${GOAL_M} m`, (x0 + x1) / 2, 78, { size: 15, fill: '#fff4dc', width: 4, family: FONT });
}

function heart(ctx, x, y, s, full) {
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.35);
  ctx.bezierCurveTo(x - s * 0.1, y - s * 0.1, x - s * 0.62, y - s * 0.05, x - s * 0.55, y + s * 0.38);
  ctx.bezierCurveTo(x - s * 0.5, y + s * 0.7, x - s * 0.1, y + s * 0.85, x, y + s * 1.05);
  ctx.bezierCurveTo(x + s * 0.1, y + s * 0.85, x + s * 0.5, y + s * 0.7, x + s * 0.55, y + s * 0.38);
  ctx.bezierCurveTo(x + s * 0.62, y - s * 0.05, x + s * 0.1, y - s * 0.1, x, y + s * 0.35);
  ctx.fillStyle = full ? '#e8453c' : 'rgba(255, 244, 220, 0.18)';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#2b1a12';
  ctx.stroke();
}

function drawLives(ctx, run) {
  panel(ctx, VIEW.w - 210, 12, 196, 70);
  outlinedText(ctx, 'LIVES', VIEW.w - 194, 30, { size: 14, fill: '#f4c13d', width: 3, align: 'left', family: FONT });
  for (let i = 0; i < LIVES; i += 1) heart(ctx, VIEW.w - 176 + i * 42, 40, 32, i < run.lives);
}

function drawFarmerMeter(ctx, run) {
  const farmer = run.farmer;
  const x = VIEW.w - 210;
  const y = 92;
  panel(ctx, x, y, 196, 66);
  const status = {
    chasing: ['CHASING', '#ff9a3c'],
    spotted: ['SPOTTED!', '#ff4a3a'],
    searching: ['HIDDEN · SEARCHING', '#a6e06a'],
  }[farmer.mode];
  outlinedText(ctx, 'FARMER', x + 16, y + 17, { size: 13, fill: '#f4c13d', width: 3, align: 'left', family: FONT });
  outlinedText(ctx, status[0], x + 180, y + 17, { size: 13, fill: status[1], width: 3, align: 'right', family: FONT });
  const f = Math.max(0, Math.min(1, farmer.gap / FARMER.maxGap));
  roundRect(ctx, x + 16, y + 30, 164, 14, 7);
  ctx.fillStyle = 'rgba(255, 244, 220, 0.15)';
  ctx.fill();
  roundRect(ctx, x + 16, y + 30, Math.max(14, 164 * f), 14, 7);
  ctx.fillStyle = farmer.gap < 7 ? '#e8453c' : farmer.gap < 14 ? '#f4a83d' : '#8fcf5a';
  ctx.fill();
  outlinedText(ctx, `${Math.max(0, farmer.gap).toFixed(0)} m behind`, x + 98, y + 55, { size: 12, fill: '#fff4dc', width: 3, family: FONT });
}

function drawButtons(ctx, run, muted) {
  const turkey = run.turkey;
  const b = HUD_BUTTONS.dash;
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h / 2;
  const ready = turkey.dashCd <= 0;
  circle(ctx, cx, cy, 36, ready ? 'rgba(232, 119, 46, 0.92)' : 'rgba(43, 26, 18, 0.78)');
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#2b1a12';
  ctx.stroke();
  if (!ready) {
    ctx.beginPath();
    ctx.arc(cx, cy, 31, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - turkey.dashCd / DASH.cooldown));
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#f4c13d';
    ctx.stroke();
  }
  outlinedText(ctx, 'DASH', cx, cy - 4, { size: 17, fill: ready ? '#fff4dc' : 'rgba(255,244,220,0.6)', width: 4, family: FONT });
  outlinedText(ctx, 'Shift', cx, cy + 15, { size: 11, fill: '#f4c13d', width: 3, family: FONT });

  const s = HUD_BUTTONS.sound;
  roundRect(ctx, s.x, s.y, s.w, s.h, 10);
  ctx.fillStyle = 'rgba(43, 26, 18, 0.78)';
  ctx.fill();
  ctx.fillStyle = '#fff4dc';
  ctx.beginPath();
  ctx.moveTo(s.x + 11, s.y + 18);
  ctx.lineTo(s.x + 17, s.y + 18);
  ctx.lineTo(s.x + 25, s.y + 11);
  ctx.lineTo(s.x + 25, s.y + 33);
  ctx.lineTo(s.x + 17, s.y + 26);
  ctx.lineTo(s.x + 11, s.y + 26);
  ctx.closePath();
  ctx.fill();
  if (muted) line(ctx, s.x + 9, s.y + 9, s.x + 35, s.y + 35, '#e8453c', 3);
  else {
    ctx.beginPath();
    ctx.arc(s.x + 26, s.y + 22, 8, -0.8, 0.8);
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#fff4dc';
    ctx.stroke();
  }

  const p = HUD_BUTTONS.pause;
  roundRect(ctx, p.x, p.y, p.w, p.h, 10);
  ctx.fillStyle = 'rgba(43, 26, 18, 0.78)';
  ctx.fill();
  ctx.fillStyle = '#fff4dc';
  ctx.fillRect(p.x + 14, p.y + 12, 6, 20);
  ctx.fillRect(p.x + 25, p.y + 12, 6, 20);

  ctx.font = `12px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(255, 244, 220, 0.85)';
  ctx.fillText('Space/Click jump · hold glide · S/Right-click duck & hide · Shift/Wheel dash', 16, VIEW.h - 14);
}

export function hitButton(point, button) {
  return point && point.x >= button.x && point.x <= button.x + button.w && point.y >= button.y && point.y <= button.y + button.h;
}
