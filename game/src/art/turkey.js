// The hero: a plump bronze turkey with a fanned tail, blue head and red wattle, drawn facing right.
// (x, footY) is the point between its feet; the pose says how it runs, jumps, ducks or panics.

import { circle, ellipse, fillEllipse, line } from './shapes.js';

const TAIL = ['#6e2f15', '#b14d1d', '#e0862f', '#f2c25b', '#b14d1d', '#6e2f15', '#e0862f', '#b14d1d', '#6e2f15'];

export function drawTurkey(ctx, x, footY, pose = {}) {
  const { phase = 0, ducking = false, airborne = false, vy = 0, scale = 1, panic = false, dashing = false, caught = false } = pose;
  ctx.save();
  ctx.translate(x, footY);
  ctx.scale(scale, scale);
  if (ducking) ctx.scale(1.14, 0.6);
  const bob = airborne ? 0 : Math.abs(Math.sin(phase)) * -3;
  const lean = dashing ? 0.22 : airborne ? -Math.max(-0.25, Math.min(0.25, vy / 3000)) : 0.08;

  drawLegs(ctx, phase, airborne, caught);
  ctx.translate(0, bob);
  ctx.rotate(lean);

  drawTail(ctx, phase, airborne);

  // Body and breast.
  const body = ctx.createRadialGradient(4, -42, 4, 0, -34, 30);
  body.addColorStop(0, '#9c5a32');
  body.addColorStop(1, '#4e2612');
  ellipse(ctx, 0, -34, 27, 22);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#2b1a12';
  ctx.stroke();
  fillEllipse(ctx, 12, -30, 12, 14, 'rgba(255, 190, 120, 0.18)');
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(10 + i * 4, -26 - i * 5, 5, 0.2, Math.PI - 0.2);
    ctx.strokeStyle = 'rgba(40, 18, 8, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  drawWing(ctx, phase, airborne);
  drawHead(ctx, phase, panic, caught);
  ctx.restore();
}

function drawLegs(ctx, phase, airborne, caught) {
  const legColor = '#e8922b';
  if (airborne || caught) {
    const kick = caught ? Math.sin(phase * 2) * 6 : 0;
    line(ctx, -6, -16, -12 + kick, -6, legColor, 4);
    line(ctx, 6, -16, 2 - kick, -4, legColor, 4);
    toes(ctx, -12 + kick, -6);
    toes(ctx, 2 - kick, -4);
    return;
  }
  for (const side of [0, Math.PI]) {
    const swing = Math.sin(phase + side);
    const footX = swing * 15;
    const lift = Math.max(0, Math.cos(phase + side)) * 9;
    const hipX = side ? 6 : -5;
    line(ctx, hipX, -16, (hipX + footX) / 2 + 3, -8 - lift / 2, legColor, 4.5);
    line(ctx, (hipX + footX) / 2 + 3, -8 - lift / 2, footX, -lift, legColor, 4);
    toes(ctx, footX, -lift);
  }
}

function toes(ctx, x, y) {
  line(ctx, x, y, x + 8, y + 1, '#c9741d', 2.5);
  line(ctx, x, y, x + 5, y + 4, '#c9741d', 2.5);
  line(ctx, x, y, x - 5, y + 2, '#c9741d', 2.5);
}

function drawTail(ctx, phase, airborne) {
  const sway = Math.sin(phase * 0.5) * 0.05 + (airborne ? 0.12 : 0);
  ctx.save();
  ctx.translate(-16, -40);
  ctx.rotate(-0.35 + sway);
  const n = TAIL.length;
  for (let i = 0; i < n; i += 1) {
    const a = -Math.PI * 0.95 + (i / (n - 1)) * Math.PI * 0.9;
    ctx.save();
    ctx.rotate(a + Math.PI / 2);
    ellipse(ctx, 0, -30, 9, 30);
    ctx.fillStyle = TAIL[i];
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#2b1a12';
    ctx.stroke();
    fillEllipse(ctx, 0, -52, 6, 6, '#f6e3b4');
    fillEllipse(ctx, 0, -50, 4, 3, '#2b1a12');
    line(ctx, 0, -4, 0, -44, 'rgba(43,26,18,0.4)', 1.5);
    ctx.restore();
  }
  ctx.restore();
}

function drawWing(ctx, phase, airborne) {
  ctx.save();
  ctx.translate(-4, -36);
  const flap = airborne ? -0.9 + Math.sin(phase * 2.4) * 0.6 : -0.25 + Math.sin(phase) * 0.08;
  ctx.rotate(flap);
  ellipse(ctx, -2, 0, 19, 11);
  ctx.fillStyle = '#3f1f10';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#2b1a12';
  ctx.stroke();
  for (let i = 0; i < 3; i += 1) line(ctx, -14 + i * 7, 4, -18 + i * 7, 9, '#d79a55', 2);
  ctx.restore();
}

function drawHead(ctx, phase, panic, caught) {
  const nod = Math.sin(phase) * 1.5;
  // Neck.
  ctx.beginPath();
  ctx.moveTo(10, -48);
  ctx.quadraticCurveTo(24, -52 + nod, 22, -66 + nod);
  ctx.lineTo(30, -66 + nod);
  ctx.quadraticCurveTo(32, -50, 20, -38);
  ctx.closePath();
  ctx.fillStyle = '#c95b4c';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#2b1a12';
  ctx.stroke();

  const hx = 27;
  const hy = -70 + nod;
  circle(ctx, hx, hy, 10, '#bcd9ec');
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#2b1a12';
  ctx.stroke();
  // Wattle under the chin and snood over the beak.
  fillEllipse(ctx, hx + 2, hy + 12, 5, 8, '#d42a2a');
  ctx.beginPath();
  ctx.moveTo(hx + 7, hy - 3);
  ctx.quadraticCurveTo(hx + 16, hy + 2, hx + 13, hy + 13);
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#d42a2a';
  ctx.lineCap = 'round';
  ctx.stroke();
  // Beak.
  ctx.beginPath();
  ctx.moveTo(hx + 7, hy - 1);
  ctx.lineTo(hx + 19, hy + 2);
  ctx.lineTo(hx + 7, hy + 5);
  ctx.closePath();
  ctx.fillStyle = '#f2b233';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#2b1a12';
  ctx.stroke();
  // Eye: wide when panicking, squeezed shut when caught.
  if (caught) {
    line(ctx, hx - 1, hy - 4, hx + 6, hy - 2, '#2b1a12', 2);
    line(ctx, hx - 1, hy, hx + 6, hy - 2, '#2b1a12', 2);
  } else {
    const r = panic ? 5 : 4;
    circle(ctx, hx + 2, hy - 3, r, '#ffffff');
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = '#2b1a12';
    ctx.stroke();
    circle(ctx, hx + 3.5, hy - 3, panic ? 1.8 : 2.2, '#1a0e08');
    line(ctx, hx - 3, hy - 10, hx + 6, hy - 8 + (panic ? -3 : 0), '#2b1a12', 2);
  }
  if (panic) {
    fillEllipse(ctx, hx - 12, hy - 8, 2.5, 4, 'rgba(140, 200, 255, 0.9)');
    fillEllipse(ctx, hx - 16, hy + 2, 2, 3.2, 'rgba(140, 200, 255, 0.8)');
  }
}

// Two eyes peeking out of a hiding spot.
export function drawPeekEyes(ctx, x, y, t) {
  const look = Math.sin(t * 3) * 2;
  for (const dx of [-7, 7]) {
    circle(ctx, x + dx, y, 6, '#ffffff');
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#2b1a12';
    ctx.stroke();
    circle(ctx, x + dx + look, y + 1, 2.6, '#1a0e08');
  }
}
