// The menus: the title screen over a live attract-mode chase, the pause card, and the two end
// screens, CAUGHT (dinner is served) and ESCAPED (free range at last), each with its buttons.

import { FONT, GOAL_M, VIEW } from './config.js';
import { drawFarmer } from './art/farmer.js';
import { drawKnife } from './art/hazards.js';
import { drawNightWoods } from './art/scenery.js';
import { circle, fillEllipse, line, outlinedText, roundRect } from './art/shapes.js';
import { drawTurkey } from './art/turkey.js';

const W = VIEW.w;
const H = VIEW.h;

export const TITLE_BUTTONS = {
  start: { x: W / 2 - 150, y: 300, w: 300, h: 62, label: 'START THE GETAWAY' },
};

export const END_BUTTONS = {
  again: { x: 548, y: 418, w: 196, h: 56, label: 'RUN AGAIN' },
  title: { x: 756, y: 418, w: 120, h: 56, label: 'TITLE' },
};

export function drawButton(ctx, button, { primary = true, hint = '', t = 0 } = {}) {
  const pulse = primary ? 1 + Math.sin(t * 5) * 0.025 : 1;
  ctx.save();
  ctx.translate(button.x + button.w / 2, button.y + button.h / 2);
  ctx.scale(pulse, pulse);
  roundRect(ctx, -button.w / 2, -button.h / 2 + 5, button.w, button.h, 16);
  ctx.fillStyle = '#2b1a12';
  ctx.fill();
  roundRect(ctx, -button.w / 2, -button.h / 2, button.w, button.h, 16);
  ctx.fillStyle = primary ? '#e8772e' : '#7a5a44';
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = '#2b1a12';
  ctx.stroke();
  outlinedText(ctx, button.label, 0, hint ? -7 : 0, { size: primary ? 22 : 18, fill: '#fff4dc', width: 5, family: FONT });
  if (hint) outlinedText(ctx, hint, 0, 15, { size: 12, fill: '#ffe27a', width: 3, family: FONT });
  ctx.restore();
}

function keycap(ctx, x, y, label) {
  ctx.font = `bold 14px ${FONT}`;
  const w = Math.max(30, ctx.measureText(label).width + 16);
  roundRect(ctx, x, y - 13, w, 26, 6);
  ctx.fillStyle = '#fff4dc';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#2b1a12';
  ctx.stroke();
  ctx.fillStyle = '#2b1a12';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + 1);
  return w;
}

// Title: the logo over the attract-mode run that main.js draws underneath.
export function drawTitle(ctx, t, best) {
  const shade = ctx.createLinearGradient(0, 0, 0, H);
  shade.addColorStop(0, 'rgba(43, 20, 12, 0.55)');
  shade.addColorStop(0.6, 'rgba(43, 20, 12, 0.2)');
  shade.addColorStop(1, 'rgba(43, 20, 12, 0.6)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.translate(W / 2, 118);
  ctx.rotate(-0.035 + Math.sin(t * 1.4) * 0.01);
  outlinedText(ctx, 'GOBBLE', -4, -40, { size: 88, fill: '#ffd34d', stroke: '#2b1a12', width: 14, family: FONT });
  outlinedText(ctx, 'GETAWAY', 6, 40, { size: 88, fill: '#e8772e', stroke: '#2b1a12', width: 14, family: FONT });
  ctx.restore();
  ctx.save();
  ctx.translate(W / 2, 228);
  roundRect(ctx, -250, -20, 500, 40, 20);
  ctx.fillStyle = '#b8283a';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#2b1a12';
  ctx.stroke();
  outlinedText(ctx, 'Dinner is at six. Don’t be dinner.', 0, 1, { size: 20, fill: '#fff4dc', width: 4, family: FONT });
  ctx.restore();

  // The chase in close-up: the farmer charging from the left, the turkey bolting on the right,
  // and a carving knife whistling between them.
  fillEllipse(ctx, 138, 392, 70, 12, 'rgba(20, 10, 5, 0.35)');
  drawFarmer(ctx, 130, 392, { phase: t * 9, windup: 0.6, mode: 'spotted', scale: 1.35, bubble: '!' });
  fillEllipse(ctx, 830, 392, 60, 11, 'rgba(20, 10, 5, 0.35)');
  drawTurkey(ctx, 830, 392 - Math.abs(Math.sin(t * 6)) * 8, { phase: t * 16, scale: 1.9, panic: true });
  const kx = 220 + ((t * 300) % 520);
  drawKnife(ctx, { x: kx, y: 286, spin: t * 18 });

  drawButton(ctx, TITLE_BUTTONS.start, { t, hint: 'Space · Enter · Click' });

  // Controls card.
  roundRect(ctx, 214, 384, 532, 112, 16);
  ctx.fillStyle = 'rgba(43, 26, 18, 0.85)';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#f4c13d';
  ctx.stroke();
  const rows = [
    [['Space', 'W', 'L-Click'], 'Jump · hold glide · tap again: flap'],
    [['S', '↓', 'R-Click'], 'Duck · hide in cover'],
    [['Shift', 'D', 'Wheel'], 'Dash ahead of the farmer'],
  ];
  rows.forEach(([keys, text], i) => {
    const y = 412 + i * 30;
    let x = 232;
    for (const k of keys) x += keycap(ctx, x, y, k) + 6;
    ctx.font = `15px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff4dc';
    ctx.font = `14px ${FONT}`;
    ctx.fillText(text, 462, y + 1);
  });
  outlinedText(ctx, `Run ${GOAL_M} m: farmyard → barn → kitchen door`, W / 2, 516, { size: 15, fill: '#ffe27a', width: 4, family: FONT });
  if (best > 0) outlinedText(ctx, `BEST ${best}`, W - 24, 24, { size: 18, fill: '#ffd34d', width: 4, align: 'right', family: FONT });
  outlinedText(ctx, 'M: sound', 24, 24, { size: 13, fill: '#fff4dc', width: 3, align: 'left', family: FONT });
}

export function drawPause(ctx) {
  ctx.fillStyle = 'rgba(30, 15, 8, 0.6)';
  ctx.fillRect(0, 0, W, H);
  outlinedText(ctx, 'PAUSED', W / 2, H / 2 - 20, { size: 64, fill: '#ffd34d', width: 10, family: FONT });
  outlinedText(ctx, 'P / Esc / click to keep running', W / 2, H / 2 + 36, { size: 18, fill: '#fff4dc', width: 4, family: FONT });
}

// End screen: an illustrated card on the left, the verdict, the run's numbers and the buttons.
export function drawEnd(ctx, run, best, isNewBest, t, session = null) {
  const escaped = run.outcome === 'escaped';
  ctx.fillStyle = escaped ? 'rgba(20, 30, 40, 0.62)' : 'rgba(50, 10, 8, 0.66)';
  ctx.fillRect(0, 0, W, H);

  roundRect(ctx, 60, 40, 840, 460, 24);
  ctx.fillStyle = '#fff4dc';
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#2b1a12';
  ctx.stroke();

  const art = { x: 84, y: 64, w: 420, h: 412 };
  ctx.save();
  roundRect(ctx, art.x, art.y, art.w, art.h, 16);
  ctx.clip();
  if (escaped) drawEscapedScene(ctx, art, t);
  else drawCaughtScene(ctx, art, t);
  ctx.restore();
  roundRect(ctx, art.x, art.y, art.w, art.h, 16);
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#2b1a12';
  ctx.stroke();
  if (session) drawSessionTally(ctx, art.x + 16, art.y + 14, session);

  const cx = 712;
  ctx.save();
  ctx.translate(cx, 112);
  ctx.rotate(-0.03);
  outlinedText(ctx, escaped ? 'ESCAPED!' : 'CAUGHT!', 0, 0, { size: 62, fill: escaped ? '#5fbf5a' : '#e8453c', width: 11, family: FONT });
  ctx.restore();
  ctx.fillStyle = '#5a2e17';
  ctx.font = `italic 17px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(escaped ? 'Free range at last. Tofurky tonight!' : 'Into the roasting pan you go…', cx, 160);

  const rows = [
    ['Distance', `${Math.floor(Math.min(run.dist, GOAL_M))} m`],
    ['Corn grabbed', `${run.corn}`],
    ['Close shaves', `${run.stats.nearMisses}`],
    ['Hid from farmer', `${run.stats.hides}×`],
    ['Lives left', `${Math.max(0, run.lives)}`],
  ];
  rows.forEach(([label, value], i) => {
    const y = 198 + i * 30;
    ctx.font = `16px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#6b3b22';
    ctx.fillText(label, 560, y);
    ctx.font = `bold 18px ${FONT}`;
    ctx.textAlign = 'right';
    ctx.fillStyle = '#2b1a12';
    ctx.fillText(value, 866, y);
    line(ctx, 560, y + 13, 866, y + 13, 'rgba(107, 59, 34, 0.2)', 1);
  });
  roundRect(ctx, 548, 344, 328, 60, 12);
  ctx.fillStyle = '#2b1a12';
  ctx.fill();
  outlinedText(ctx, `SCORE ${run.score}`, 712, 366, { size: 26, fill: '#ffd34d', width: 4, family: FONT });
  outlinedText(ctx, isNewBest ? 'NEW BEST!' : `Best ${best}`, 712, 391, { size: 14, fill: isNewBest ? '#8fe07a' : '#fff4dc', width: 3, family: FONT });

  drawButton(ctx, END_BUTTONS.again, { t, hint: 'Enter · R · Click' });
  drawButton(ctx, END_BUTTONS.title, { primary: false, hint: 'T' });
}

// This visit's record, so every end screen shows both ways a run can end.
function drawSessionTally(ctx, x, y, session) {
  roundRect(ctx, x, y, 344, 34, 17);
  ctx.fillStyle = 'rgba(43, 26, 18, 0.85)';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#f4c13d';
  ctx.stroke();
  outlinedText(ctx, 'THIS SESSION', x + 14, y + 17, { size: 11, fill: '#f4c13d', width: 3, align: 'left', family: FONT });
  outlinedText(ctx, `${session.caught}× CAUGHT`, x + 222, y + 17, { size: 14, fill: '#ff7a5c', width: 3, align: 'right', family: FONT });
  outlinedText(ctx, `${session.escaped}× ESCAPED`, x + 330, y + 17, { size: 14, fill: '#8fe07a', width: 3, align: 'right', family: FONT });
}

function drawCaughtScene(ctx, art, t) {
  const bg = ctx.createLinearGradient(0, art.y, 0, art.y + art.h);
  bg.addColorStop(0, '#f6c98a');
  bg.addColorStop(1, '#d9773f');
  ctx.fillStyle = bg;
  ctx.fillRect(art.x, art.y, art.w, art.h);
  // Kitchen wall clock at six and the oven glowing.
  circle(ctx, art.x + 340, art.y + 70, 34, '#fff4dc');
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#2b1a12';
  ctx.stroke();
  line(ctx, art.x + 340, art.y + 70, art.x + 340, art.y + 46, '#2b1a12', 4);
  line(ctx, art.x + 340, art.y + 70, art.x + 340, art.y + 94, '#2b1a12', 3);
  outlinedText(ctx, '6 PM', art.x + 340, art.y + 122, { size: 16, fill: '#b8283a', stroke: '#fff4dc', width: 3, family: FONT });
  roundRect(ctx, art.x + 270, art.y + 250, 130, 150, 10);
  ctx.fillStyle = '#a7adb3';
  ctx.fill();
  ctx.stroke();
  roundRect(ctx, art.x + 286, art.y + 290, 98, 80, 8);
  ctx.fillStyle = `rgb(255, ${150 + Math.sin(t * 6) * 30}, 60)`;
  ctx.fill();
  ctx.stroke();
  fillEllipse(ctx, art.x + 210, art.y + art.h - 6, 220, 26, '#8a4a32');
  // Roasting pan waiting on the floor.
  fillEllipse(ctx, art.x + 250, art.y + 392, 74, 16, '#3a3f45');
  roundRect(ctx, art.x + 176, art.y + 372, 148, 22, 10);
  ctx.fillStyle = '#4a5058';
  ctx.fill();
  ctx.stroke();
  outlinedText(ctx, 'RESERVED', art.x + 250, art.y + 384, { size: 12, fill: '#ffd34d', width: 3, family: FONT });
  // The farmer, grinning, holds the turkey up by its legs.
  drawFarmer(ctx, art.x + 120, art.y + 400, { phase: 0, grabbing: true, still: true, mode: 'spotted', scale: 1.55, bubble: null });
  ctx.save();
  ctx.translate(art.x + 222, art.y + 214);
  ctx.rotate(Math.PI * 0.85 + Math.sin(t * 5) * 0.08);
  drawTurkey(ctx, 0, 0, { phase: t * 12, airborne: true, caught: true, scale: 1.25 });
  ctx.restore();
  for (let i = 0; i < 5; i += 1) {
    const fy = art.y + ((t * 60 + i * 80) % art.h);
    ctx.save();
    ctx.translate(art.x + 60 + i * 70, fy);
    ctx.rotate(t * 2 + i);
    fillEllipse(ctx, 0, 0, 10, 3.5, ['#b14d1d', '#e0862f', '#6e2f15'][i % 3]);
    ctx.restore();
  }
}

function drawEscapedScene(ctx, art, t) {
  drawNightWoods(ctx, art.x, art.y, art.w, art.h, t);
  // The farmhouse far behind, its door still open.
  roundRect(ctx, art.x + 20, art.y + 250, 90, 70, 4);
  ctx.fillStyle = '#5a2e2a';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(art.x + 12, art.y + 252);
  ctx.lineTo(art.x + 65, art.y + 214);
  ctx.lineTo(art.x + 118, art.y + 252);
  ctx.fillStyle = '#3b1d1a';
  ctx.fill();
  ctx.fillStyle = '#ffd36b';
  ctx.fillRect(art.x + 52, art.y + 282, 18, 38);
  // A tiny farmer shaking his fist in the doorway.
  drawFarmer(ctx, art.x + 62, art.y + 322, { still: true, mode: 'spotted', scale: 0.26 });
  // The turkey, free, leaping over the hill with the moon behind it.
  const hop = Math.abs(Math.sin(t * 4)) * 16;
  drawTurkey(ctx, art.x + 270, art.y + 330 - hop, { phase: t * 14, airborne: hop > 4, scale: 1.7 });
  outlinedText(ctx, 'FREE RANGE!', art.x + art.w / 2, art.y + 386, { size: 30, fill: '#ffd34d', width: 6, family: FONT });
}
