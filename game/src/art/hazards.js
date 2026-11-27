// Everything the turkey runs into, hides behind or picks up: hay bales, fences, pumpkins, crates,
// barn beams with lanterns, hanging pot racks, flaming ovens, thrown carving knives, corn, hiding
// spots and the back door to freedom.

import { FONT, HAZARDS, HIDES, VIEW } from '../config.js';
import { circle, ellipse, fillEllipse, line, outlinedText, roundRect, shadow } from './shapes.js';

const G = VIEW.ground;
const INK = '#2b1a12';

function outline(ctx, width = 2.5) {
  ctx.lineWidth = width;
  ctx.strokeStyle = INK;
  ctx.stroke();
}

export function drawHazard(ctx, hazard, t, oven) {
  switch (hazard.type) {
    case 'bale': return drawBale(ctx, hazard.x, hazard.w);
    case 'fence': return drawFence(ctx, hazard.x, hazard.w);
    case 'pumpkin': return drawPumpkin(ctx, hazard.x + hazard.w / 2, G, 1);
    case 'crate': return drawCrate(ctx, hazard.x, hazard.w);
    case 'beam': return drawBeam(ctx, hazard.x, hazard.w, t);
    case 'pots': return drawPots(ctx, hazard.x, hazard.w, t);
    case 'oven': return drawOven(ctx, hazard.x, hazard.w, oven, t);
    default: return undefined;
  }
}

function drawBale(ctx, x, w) {
  const h = HAZARDS.bale.h;
  shadow(ctx, x + w / 2, G, w * 0.55);
  roundRect(ctx, x, G - h, w, h, 8);
  const grad = ctx.createLinearGradient(0, G - h, 0, G);
  grad.addColorStop(0, '#f3cf6a');
  grad.addColorStop(1, '#c99a35');
  ctx.fillStyle = grad;
  ctx.fill();
  outline(ctx);
  for (let i = 1; i < 6; i += 1) line(ctx, x + 6, G - h + i * 8, x + w - 6, G - h + i * 8 + (i % 2 ? 2 : -2), 'rgba(150, 100, 30, 0.45)', 1.5);
  line(ctx, x + w * 0.3, G - h, x + w * 0.3, G, '#8a4b22', 3);
  line(ctx, x + w * 0.7, G - h, x + w * 0.7, G, '#8a4b22', 3);
  for (let i = 0; i < 5; i += 1) line(ctx, x + 8 + i * 12, G - h, x + 4 + i * 12, G - h - 6, '#e6bb52', 2);
}

function drawFence(ctx, x, w) {
  const h = HAZARDS.fence.h;
  shadow(ctx, x + w / 2, G, w * 0.5, 0.2);
  for (const px of [x + 4, x + w - 14]) {
    roundRect(ctx, px, G - h - 6, 10, h + 6, 2);
    ctx.fillStyle = '#9b6a3c';
    ctx.fill();
    outline(ctx, 2);
  }
  for (const py of [G - h + 6, G - h + 28]) {
    roundRect(ctx, x - 4, py, w + 8, 10, 2);
    ctx.fillStyle = '#c08a52';
    ctx.fill();
    outline(ctx, 2);
  }
  line(ctx, x + 8, G - h + 16, x + w - 8, G - h + 30, '#a8743f', 6);
}

export function drawPumpkin(ctx, cx, footY, s) {
  const r = 26 * s;
  shadow(ctx, cx, footY, r * 1.1);
  for (const [dx, shade] of [[-12, '#c95a1c'], [12, '#c95a1c'], [-5, '#e8772e'], [5, '#e8772e'], [0, '#f08a3a']]) {
    ellipse(ctx, cx + dx * s, footY - r * 0.82, r * 0.62, r * 0.82);
    ctx.fillStyle = shade;
    ctx.fill();
    outline(ctx, 2);
  }
  roundRect(ctx, cx - 3 * s, footY - r * 1.8, 7 * s, 10 * s, 2);
  ctx.fillStyle = '#5d7a2e';
  ctx.fill();
  outline(ctx, 1.5);
  ctx.beginPath();
  ctx.moveTo(cx + 4 * s, footY - r * 1.7);
  ctx.quadraticCurveTo(cx + 16 * s, footY - r * 2.1, cx + 14 * s, footY - r * 1.5);
  ctx.strokeStyle = '#5d7a2e';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawCrate(ctx, x, w) {
  const h = HAZARDS.crate.h;
  shadow(ctx, x + w / 2, G, w * 0.55);
  roundRect(ctx, x, G - h, w, h, 3);
  ctx.fillStyle = '#b07440';
  ctx.fill();
  outline(ctx);
  ctx.strokeStyle = '#7a4a24';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 6, G - h + 6, w - 12, h - 12);
  line(ctx, x + 8, G - 8, x + w - 8, G - h + 8, '#7a4a24', 5);
  for (let i = 1; i < 3; i += 1) line(ctx, x + 6, G - h + (h * i) / 3, x + w - 6, G - h + (h * i) / 3, 'rgba(70, 40, 20, 0.35)', 1);
}

function drawBeam(ctx, x, w, t) {
  const bottom = G - HAZARDS.beam.clearance;
  // A heavy timber hanging on chains with a swinging lantern underneath.
  line(ctx, x + 12, 0, x + 12, bottom - 40, '#5b4a3a', 4);
  line(ctx, x + w - 12, 0, x + w - 12, bottom - 40, '#5b4a3a', 4);
  roundRect(ctx, x - 10, bottom - 44, w + 20, 26, 4);
  ctx.fillStyle = '#7a4524';
  ctx.fill();
  outline(ctx);
  line(ctx, x - 4, bottom - 33, x + w + 4, bottom - 30, 'rgba(40, 20, 10, 0.4)', 2);
  const swing = Math.sin(t * 2.4) * 0.12;
  ctx.save();
  ctx.translate(x + w / 2, bottom - 18);
  ctx.rotate(swing);
  line(ctx, 0, 0, 0, 4, '#3a3a3a', 3);
  const glow = ctx.createRadialGradient(0, 14, 2, 0, 14, 46);
  glow.addColorStop(0, 'rgba(255, 210, 110, 0.55)');
  glow.addColorStop(1, 'rgba(255, 210, 110, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-46, -32, 92, 92);
  roundRect(ctx, -10, 4, 20, 22, 4);
  ctx.fillStyle = '#ffd36b';
  ctx.fill();
  outline(ctx, 2);
  line(ctx, -10, 4, 10, 4, '#3a3a3a', 4);
  line(ctx, -10, 26, 10, 26, '#3a3a3a', 4);
  ctx.restore();
}

function drawPots(ctx, x, w, t) {
  const bottom = G - HAZARDS.pots.clearance;
  roundRect(ctx, x - 6, bottom - 66, w + 12, 8, 3);
  ctx.fillStyle = '#6d6f73';
  ctx.fill();
  outline(ctx, 2);
  line(ctx, x + 6, 0, x + 6, bottom - 62, '#55575b', 3);
  line(ctx, x + w - 6, 0, x + w - 6, bottom - 62, '#55575b', 3);
  const items = [
    { dx: 14, r: 15, color: '#b87333' },
    { dx: 44, r: 19, color: '#3e4a59' },
    { dx: 74, r: 14, color: '#b87333' },
  ];
  items.forEach((item, i) => {
    const sway = Math.sin(t * 3 + i) * 2;
    const cx = x + item.dx + sway;
    line(ctx, x + item.dx, bottom - 60, cx, bottom - item.r * 2 - 4, '#55575b', 2);
    ellipse(ctx, cx, bottom - item.r, item.r, item.r);
    ctx.fillStyle = item.color;
    ctx.fill();
    outline(ctx, 2);
    fillEllipse(ctx, cx - item.r * 0.35, bottom - item.r * 1.3, item.r * 0.25, item.r * 0.4, 'rgba(255,255,255,0.35)');
  });
}

function drawOven(ctx, x, w, state, t) {
  const spec = HAZARDS.oven;
  const h = spec.h;
  shadow(ctx, x + w / 2, G, w * 0.55);
  // Flames from the burners: a flicker of warning, then a tall column of fire.
  if (state.lit || state.warn) {
    const height = state.lit ? spec.flameH * state.power : 16 + Math.sin(t * 40) * 4;
    for (let i = 0; i < 3; i += 1) {
      const fx = x + 22 + i * ((w - 44) / 2);
      const flick = Math.sin(t * 30 + i * 2) * 6;
      const fh = height * (i === 1 ? 1 : 0.82) + flick;
      const grad = ctx.createLinearGradient(0, G - h - fh, 0, G - h);
      grad.addColorStop(0, 'rgba(255, 230, 120, 0)');
      grad.addColorStop(0.25, 'rgba(255, 170, 40, 0.9)');
      grad.addColorStop(1, 'rgba(230, 60, 20, 0.95)');
      ctx.beginPath();
      ctx.moveTo(fx - 16, G - h);
      ctx.quadraticCurveTo(fx - 18 + flick, G - h - fh * 0.5, fx + flick * 0.5, G - h - fh);
      ctx.quadraticCurveTo(fx + 18 - flick, G - h - fh * 0.5, fx + 16, G - h);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
    }
  }
  // Range body with stovetop, glowing window and knobs.
  roundRect(ctx, x, G - h, w, h, 6);
  const body = ctx.createLinearGradient(x, 0, x + w, 0);
  body.addColorStop(0, '#d8dde2');
  body.addColorStop(1, '#9aa1a8');
  ctx.fillStyle = body;
  ctx.fill();
  outline(ctx);
  roundRect(ctx, x - 3, G - h - 6, w + 6, 9, 3);
  ctx.fillStyle = '#3b3f45';
  ctx.fill();
  outline(ctx, 2);
  for (let i = 0; i < 4; i += 1) circle(ctx, x + 14 + i * ((w - 28) / 3), G - h + 9, 3.5, state.warn ? '#ff5a2a' : '#555b62');
  roundRect(ctx, x + 12, G - h + 20, w - 24, h - 30, 6);
  ctx.fillStyle = '#2a1d18';
  ctx.fill();
  outline(ctx, 2);
  const glow = ctx.createRadialGradient(x + w / 2, G - 26, 3, x + w / 2, G - 26, 34);
  glow.addColorStop(0, state.lit ? '#ffd36b' : '#ff9a3c');
  glow.addColorStop(1, 'rgba(255, 100, 30, 0.1)');
  roundRect(ctx, x + 17, G - h + 25, w - 34, h - 40, 4);
  ctx.fillStyle = glow;
  ctx.fill();
  line(ctx, x + 18, G - h + 16, x + w - 18, G - h + 16, '#4a4f55', 4);
  if (state.warn) outlinedText(ctx, '!', x + w / 2, G - h - 30, { size: 30, fill: '#ffcf3d', stroke: '#8a1d10', width: 5, family: FONT });
}

// A thrown carving knife, spinning a little as it flies to the right.
export function drawKnife(ctx, knife) {
  ctx.save();
  ctx.translate(knife.x, knife.y);
  ctx.rotate(Math.sin(knife.spin) * 0.15);
  for (let i = 1; i <= 3; i += 1) line(ctx, -26 - i * 14, (i % 2 ? -3 : 3), -34 - i * 14, (i % 2 ? -3 : 3), 'rgba(255,255,255,0.55)', 2);
  roundRect(ctx, -26, -5, 18, 10, 3);
  ctx.fillStyle = '#5a2e17';
  ctx.fill();
  outline(ctx, 1.5);
  circle(ctx, -20, 0, 1.5, '#e8d5b0');
  circle(ctx, -14, 0, 1.5, '#e8d5b0');
  ctx.beginPath();
  ctx.moveTo(-8, -6);
  ctx.lineTo(18, -5);
  ctx.quadraticCurveTo(28, -3, 26, 2);
  ctx.lineTo(-8, 5);
  ctx.closePath();
  const steel = ctx.createLinearGradient(0, -6, 0, 6);
  steel.addColorStop(0, '#ffffff');
  steel.addColorStop(1, '#9fb0bf');
  ctx.fillStyle = steel;
  ctx.fill();
  outline(ctx, 1.5);
  ctx.restore();
}

// A warning arrow at the left edge of the turkey's lane, at the height the knife will fly.
export function drawKnifeWarning(ctx, x, kind, t) {
  const y = G - (kind === 'high' ? 54 : 17);
  const pulse = 0.6 + Math.sin(t * 24) * 0.4;
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.beginPath();
  ctx.moveTo(x, y - 12);
  ctx.lineTo(x + 18, y);
  ctx.lineTo(x, y + 12);
  ctx.closePath();
  ctx.fillStyle = '#ff4a2a';
  ctx.fill();
  outline(ctx, 2);
  ctx.restore();
  outlinedText(ctx, kind === 'high' ? 'DUCK!' : 'JUMP!', x + 8, y - 26, { size: 18, fill: '#ffe27a', stroke: '#8a1d10', width: 5, family: FONT });
}

export function drawCorn(ctx, x, y, golden, t) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 4 + x * 0.05) * 3);
  ctx.rotate(-0.4);
  if (golden) {
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 34);
    glow.addColorStop(0, 'rgba(255, 240, 150, 0.8)');
    glow.addColorStop(1, 'rgba(255, 240, 150, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(-34, -34, 68, 68);
  }
  const s = golden ? 1.35 : 1;
  ctx.scale(s, s);
  ellipse(ctx, -7, 4, 5, 13, -0.4);
  ctx.fillStyle = '#7f9a54';
  ctx.fill();
  outline(ctx, 1.5);
  ellipse(ctx, 0, 0, 7, 15);
  ctx.fillStyle = golden ? '#ffe27a' : '#f4c13d';
  ctx.fill();
  outline(ctx, 1.5);
  for (let i = -2; i <= 2; i += 1) for (let j = -1; j <= 1; j += 1) circle(ctx, j * 3.4, i * 5, 1.4, golden ? '#fff6c8' : '#d99a1d');
  ellipse(ctx, 6, 5, 5, 12, 0.5);
  ctx.fillStyle = '#93b062';
  ctx.fill();
  outline(ctx, 1.5);
  ctx.restore();
}

export function drawHide(ctx, hide) {
  const spec = HIDES[hide.type];
  const x = hide.x;
  const w = spec.w;
  const h = spec.h;
  if (hide.type === 'cornshock') {
    shadow(ctx, x + w / 2, G, w * 0.5);
    for (let i = 0; i < 9; i += 1) {
      const bx = x + 10 + i * ((w - 20) / 8);
      ctx.beginPath();
      ctx.moveTo(bx, G);
      ctx.quadraticCurveTo((bx + x + w / 2) / 2, G - h * 0.6, x + w / 2 + (i - 4) * 2, G - h);
      ctx.lineWidth = 9;
      ctx.strokeStyle = i % 2 ? '#c9a24f' : '#ddb865';
      ctx.stroke();
    }
    line(ctx, x + w * 0.28, G - h * 0.45, x + w * 0.72, G - h * 0.45, '#8a4b22', 4);
    for (let i = 0; i < 4; i += 1) line(ctx, x + w / 2, G - h, x + w / 2 - 20 + i * 13, G - h - 16, '#b08a3a', 3);
    drawPumpkin(ctx, x + w - 8, G, 0.55);
  } else if (hide.type === 'haypile') {
    shadow(ctx, x + w / 2, G, w * 0.55);
    ctx.beginPath();
    ctx.moveTo(x, G);
    ctx.quadraticCurveTo(x + 8, G - h, x + w * 0.5, G - h);
    ctx.quadraticCurveTo(x + w - 8, G - h, x + w, G);
    ctx.closePath();
    ctx.fillStyle = '#e8c15a';
    ctx.fill();
    outline(ctx);
    for (let i = 0; i < 16; i += 1) {
      const sx = x + 14 + ((i * 37) % (w - 28));
      const sy = G - 10 - ((i * 23) % (h - 20));
      line(ctx, sx, sy, sx + 8 - (i % 3) * 6, sy - 6, '#c9973a', 2);
    }
    // A pitchfork stuck in the pile.
    line(ctx, x + w * 0.72, G - h - 30, x + w * 0.66, G - h + 30, '#8a5a30', 4);
  } else {
    // Kitchen table with a long checked tablecloth.
    shadow(ctx, x + w / 2, G, w * 0.55);
    roundRect(ctx, x - 6, G - h - 8, w + 12, 12, 3);
    ctx.fillStyle = '#7a4524';
    ctx.fill();
    outline(ctx, 2);
    ctx.beginPath();
    ctx.moveTo(x - 8, G - h);
    ctx.lineTo(x + w + 8, G - h);
    ctx.lineTo(x + w + 2, G - 4);
    for (let i = 6; i >= 0; i -= 1) ctx.lineTo(x + (w * i) / 6, G - (i % 2 ? 10 : 2));
    ctx.closePath();
    ctx.fillStyle = '#f5ead2';
    ctx.fill();
    ctx.save();
    ctx.clip();
    for (let i = 0; i < w + 20; i += 20) ctx.fillStyle = 'rgba(184, 40, 58, 0.55)', ctx.fillRect(x - 8 + i, G - h, 10, h);
    for (let j = 0; j < h; j += 20) ctx.fillStyle = 'rgba(184, 40, 58, 0.4)', ctx.fillRect(x - 8, G - h + j, w + 16, 10);
    ctx.restore();
    outline(ctx, 2);
    // A pie cooling on top.
    fillEllipse(ctx, x + w * 0.6, G - h - 14, 22, 8, '#c98a3a');
    fillEllipse(ctx, x + w * 0.6, G - h - 17, 18, 5, '#e3a64f');
    roundRect(ctx, x + w * 0.22, G - h - 30, 16, 22, 4);
    ctx.fillStyle = '#b8283a';
    ctx.fill();
    outline(ctx, 1.5);
  }
}

// The kitchen's back door, thrown open on the night woods: the finish line.
export function drawExitDoor(ctx, x, t) {
  const w = 120;
  const h = 200;
  roundRect(ctx, x - 12, G - h - 14, w + 24, h + 14, 6);
  ctx.fillStyle = '#6b3b22';
  ctx.fill();
  outline(ctx);
  const night = ctx.createLinearGradient(0, G - h, 0, G);
  night.addColorStop(0, '#24345e');
  night.addColorStop(1, '#3f5a3a');
  ctx.fillStyle = night;
  ctx.fillRect(x, G - h, w, h);
  circle(ctx, x + w * 0.7, G - h + 40, 14, '#fff3c4');
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + 10 + i * 30, G);
    ctx.lineTo(x + 25 + i * 30, G - 80 - (i % 2) * 30);
    ctx.lineTo(x + 40 + i * 30, G);
    ctx.fillStyle = '#1f3a28';
    ctx.fill();
  }
  // The door itself, swung open.
  ctx.beginPath();
  ctx.moveTo(x + w, G - h);
  ctx.lineTo(x + w + 34, G - h + 16);
  ctx.lineTo(x + w + 34, G - 10);
  ctx.lineTo(x + w, G);
  ctx.closePath();
  ctx.fillStyle = '#9b6a3c';
  ctx.fill();
  outline(ctx, 2);
  const pulse = 1 + Math.sin(t * 6) * 0.05;
  ctx.save();
  ctx.translate(x + w / 2, G - h - 40);
  ctx.scale(pulse, pulse);
  roundRect(ctx, -70, -18, 140, 36, 8);
  ctx.fillStyle = '#2f8f4e';
  ctx.fill();
  outline(ctx, 3);
  outlinedText(ctx, 'FREEDOM →', 0, 1, { size: 20, fill: '#eaffd8', stroke: '#14401f', width: 4, family: FONT });
  ctx.restore();
}
