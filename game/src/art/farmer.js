// The farmer: straw hat, bushy beard, plaid shirt and overalls, a carving fork in one hand and a
// carving knife he raises to throw. (x, footY) is the point between his boots; he faces right.

import { circle, ellipse, fillEllipse, line, outlinedText, roundRect } from './shapes.js';
import { FONT } from '../config.js';

export function drawFarmer(ctx, x, footY, pose = {}) {
  const { phase = 0, windup = 0, mode = 'chasing', grabbing = false, scale = 1, still = false, bubble = null } = pose;
  ctx.save();
  ctx.translate(x, footY);
  ctx.scale(scale, scale);
  const bob = still ? 0 : Math.abs(Math.sin(phase)) * -5;

  drawFarmerLegs(ctx, still ? 0 : phase);
  ctx.translate(0, bob);
  ctx.rotate(still ? 0 : 0.1);

  // Back arm with the carving fork.
  const forkSwing = still ? 0.3 : Math.sin(phase + Math.PI) * 0.5;
  drawArm(ctx, -10, -108, forkSwing + 0.4, '#a83228', (c) => {
    line(c, 0, 0, 0, -46, '#9aa3ad', 3);
    line(c, -5, -46, 5, -46, '#9aa3ad', 3);
    line(c, -5, -46, -5, -60, '#c5ccd3', 2.5);
    line(c, 5, -46, 5, -60, '#c5ccd3', 2.5);
    line(c, 0, 0, 0, 14, '#6b3b22', 5);
  });

  // Torso: plaid shirt under blue overalls.
  roundRect(ctx, -24, -124, 48, 62, 14);
  ctx.fillStyle = '#c0392b';
  ctx.fill();
  ctx.save();
  ctx.clip();
  for (let i = -24; i < 26; i += 10) line(ctx, i, -124, i, -60, 'rgba(60, 10, 10, 0.35)', 3);
  for (let j = -120; j < -60; j += 10) line(ctx, -24, j, 26, j, 'rgba(60, 10, 10, 0.3)', 3);
  ctx.restore();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#2b1a12';
  ctx.stroke();
  roundRect(ctx, -20, -98, 40, 44, 8);
  ctx.fillStyle = '#3d5a99';
  ctx.fill();
  ctx.stroke();
  roundRect(ctx, -9, -90, 18, 12, 3);
  ctx.fillStyle = '#34508a';
  ctx.fill();
  ctx.stroke();
  line(ctx, -14, -98, -10, -122, '#3d5a99', 6);
  line(ctx, 14, -98, 10, -122, '#3d5a99', 6);
  circle(ctx, -13, -98, 3, '#f4c13d');
  circle(ctx, 13, -98, 3, '#f4c13d');

  drawFarmerHead(ctx, mode, grabbing);

  // Front arm: reaches when grabbing, lifts the knife during a wind-up, pumps while running.
  let armAngle = still ? -0.2 : Math.sin(phase) * 0.6 - 0.2;
  if (windup > 0) armAngle = -2.6 + (1 - windup) * 0.4;
  if (grabbing) armAngle = -1.25;
  drawArm(ctx, 12, -110, armAngle, '#c0392b', (c) => {
    if (grabbing) return;
    // Carving knife.
    line(c, 0, 4, 0, 16, '#5a2e17', 6);
    c.beginPath();
    c.moveTo(-4, 2);
    c.lineTo(-5, -40);
    c.quadraticCurveTo(2, -36, 4, 2);
    c.closePath();
    c.fillStyle = '#dfe6ec';
    c.fill();
    c.lineWidth = 1.5;
    c.strokeStyle = '#2b1a12';
    c.stroke();
  });

  ctx.restore();
  if (bubble) drawBubble(ctx, x + 18 * scale, footY - 196 * scale, bubble);
}

function drawFarmerLegs(ctx, phase) {
  for (const side of [Math.PI, 0]) {
    const swing = Math.sin(phase + side);
    const footX = swing * 24;
    const lift = Math.max(0, Math.cos(phase + side)) * 12;
    ctx.save();
    line(ctx, side ? -6 : 6, -62, footX * 0.55, -32 - lift * 0.5, '#34508a', 15);
    line(ctx, footX * 0.55, -32 - lift * 0.5, footX, -10 - lift, '#34508a', 14);
    roundRect(ctx, footX - 10, -14 - lift, 26, 14, 5);
    ctx.fillStyle = '#4a2a17';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#2b1a12';
    ctx.stroke();
    ctx.restore();
  }
}

function drawArm(ctx, sx, sy, angle, sleeve, holding) {
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(angle);
  line(ctx, 0, 0, 0, 30, sleeve, 13);
  line(ctx, 0, 28, 0, 46, '#f1c09a', 10);
  circle(ctx, 0, 50, 7.5, '#f1c09a');
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#2b1a12';
  ctx.stroke();
  ctx.translate(0, 52);
  ctx.rotate(Math.PI);
  holding(ctx);
  ctx.restore();
}

function drawFarmerHead(ctx, mode, grabbing) {
  const hx = 4;
  const hy = -142;
  // Ears, face, nose.
  circle(ctx, hx - 15, hy + 2, 5, '#e8ad84');
  circle(ctx, hx, hy, 18, '#f1c09a');
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#2b1a12';
  ctx.stroke();
  // Beard.
  ctx.beginPath();
  ctx.moveTo(hx - 17, hy + 2);
  ctx.quadraticCurveTo(hx - 14, hy + 32, hx + 6, hy + 30);
  ctx.quadraticCurveTo(hx + 22, hy + 26, hx + 18, hy + 4);
  ctx.quadraticCurveTo(hx + 4, hy + 12, hx - 17, hy + 2);
  ctx.fillStyle = '#7a4a2a';
  ctx.fill();
  ctx.stroke();
  fillEllipse(ctx, hx + 15, hy + 1, 6, 5, '#e58c6a');
  // Mouth: a shout when he has spotted the turkey, a grin when grabbing.
  if (mode === 'spotted' || grabbing) {
    fillEllipse(ctx, hx + 9, hy + 13, 5, grabbing ? 3 : 5, '#3a1010');
  } else {
    line(ctx, hx + 4, hy + 13, hx + 13, hy + 12, '#3a1010', 2.5);
  }
  // Eyes and angry brows; searching eyes look around.
  const look = mode === 'searching' ? -3 : 2;
  circle(ctx, hx + 8, hy - 5, 3.6, '#ffffff');
  circle(ctx, hx + 8 + look * 0.5, hy - 5, 1.8, '#1a0e08');
  line(ctx, hx + 2, hy - 13, hx + 13, hy - 9 + (mode === 'searching' ? -4 : 0), '#4a2a17', 3.5);
  // Straw hat.
  fillEllipse(ctx, hx - 2, hy - 15, 32, 7, '#e3b65a');
  ellipse(ctx, hx - 2, hy - 15, 32, 7);
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#2b1a12';
  ctx.stroke();
  roundRect(ctx, hx - 18, hy - 36, 32, 22, 9);
  ctx.fillStyle = '#ecc46b';
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#b8283a';
  ctx.fillRect(hx - 18, hy - 22, 32, 6);
  for (let i = 0; i < 4; i += 1) line(ctx, hx - 14 + i * 8, hy - 34, hx - 12 + i * 8, hy - 24, 'rgba(150, 100, 30, 0.5)', 1.5);
}

// A speech bubble over the farmer: "!" when he spots the turkey, "?" while he searches.
export function drawBubble(ctx, x, y, text) {
  const w = text.length > 2 ? 26 + text.length * 11 : 40;
  ctx.save();
  roundRect(ctx, x - w / 2, y - 22, w, 40, 14);
  ctx.fillStyle = '#fff8e8';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#2b1a12';
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 6, y + 17);
  ctx.lineTo(x - 12, y + 32);
  ctx.lineTo(x + 6, y + 17);
  ctx.fillStyle = '#fff8e8';
  ctx.fill();
  ctx.stroke();
  outlinedText(ctx, text, x, y - 1, { size: 26, fill: text === '?' ? '#e0a020' : '#d42a2a', stroke: '#fff8e8', width: 1, family: FONT });
  ctx.restore();
}
