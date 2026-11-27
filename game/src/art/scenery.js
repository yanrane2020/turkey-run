// The three backdrops of the escape, drawn in parallax layers from the scroll position:
// an autumn farmyard at sunset, the inside of the big red barn, and the farmhouse kitchen
// where dinner is being prepared. Plus the night woods shown when the turkey gets away.

import { FONT, VIEW } from '../config.js';
import { circle, fillEllipse, line, roundRect } from './shapes.js';

const W = VIEW.w;
const G = VIEW.ground;
const LEAF_COLORS = ['#e07b2c', '#f2b134', '#b5482a', '#c9622a'];

export function drawBackdrop(ctx, stageId, scroll, t) {
  if (stageId === 'farmyard') drawFarmyard(ctx, scroll, t);
  else if (stageId === 'barn') drawBarn(ctx, scroll, t);
  else drawKitchen(ctx, scroll, t);
}

function wrap(value, period) {
  return ((value % period) + period) % period;
}

// --- Farmyard ---------------------------------------------------------------------------------

function drawFarmyard(ctx, scroll, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, G);
  sky.addColorStop(0, '#ffd8a0');
  sky.addColorStop(0.55, '#f6a45e');
  sky.addColorStop(1, '#e27d4c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, G);

  const sun = ctx.createRadialGradient(735, 175, 20, 735, 175, 150);
  sun.addColorStop(0, 'rgba(255, 246, 210, 1)');
  sun.addColorStop(0.35, 'rgba(255, 230, 170, 0.6)');
  sun.addColorStop(1, 'rgba(255, 200, 120, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(560, 0, 360, 360);
  circle(ctx, 735, 175, 52, '#fff1c6');

  for (let i = 0; i < 4; i += 1) {
    const cx = wrap(i * 300 - scroll * 0.04, W + 300) - 150;
    const cy = 70 + (i % 2) * 50;
    fillEllipse(ctx, cx, cy, 70, 18, 'rgba(255, 240, 220, 0.55)');
    fillEllipse(ctx, cx + 30, cy - 10, 40, 16, 'rgba(255, 240, 220, 0.55)');
  }

  drawHills(ctx, scroll * 0.08, 300, 40, '#d98d5a', 0.006);
  drawHills(ctx, scroll * 0.16, 340, 30, '#bb6a3f', 0.009);

  // Mid layer: autumn trees, a red barn and a silo.
  const midScroll = scroll * 0.34;
  for (let i = -1; i < 8; i += 1) {
    const x = wrap(i * 170 - midScroll, 170 * 8) - 120;
    drawTree(ctx, x, G - 40, 0.8 + ((i * 37) % 5) * 0.08, LEAF_COLORS[wrap(i, 4)]);
  }
  const barnX = wrap(600 - midScroll, 1500) - 300;
  drawFarmBarn(ctx, barnX, G - 40);

  // Near hedge and the ground.
  for (let i = 0; i < 26; i += 1) {
    const x = wrap(i * 44 - scroll * 0.6, 44 * 26) - 44;
    fillEllipse(ctx, x, G - 12, 34, 22, i % 3 ? '#8a8c38' : '#a0973f');
  }
  drawGroundStrip(ctx, scroll, '#a3a64a', '#b5824d', '#9c6c3c');
  drawLeaves(ctx, t, 16);
}

function drawHills(ctx, offset, baseY, amp, color, freq) {
  ctx.beginPath();
  ctx.moveTo(0, G);
  for (let x = 0; x <= W; x += 16) {
    const y = baseY - Math.sin((x + offset) * freq) * amp - Math.sin((x + offset) * freq * 2.3 + 1) * amp * 0.4;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W, G);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function drawTree(ctx, x, footY, s, color) {
  roundRect(ctx, x - 6 * s, footY - 70 * s, 12 * s, 70 * s, 4);
  ctx.fillStyle = '#6b3b22';
  ctx.fill();
  for (const [dx, dy, r] of [[0, -100, 42], [-28, -80, 30], [28, -78, 32], [0, -130, 28]]) {
    fillEllipse(ctx, x + dx * s, footY + dy * s, r * s, r * s * 0.9, color);
  }
  fillEllipse(ctx, x - 10 * s, footY - 112 * s, 16 * s, 12 * s, 'rgba(255, 230, 150, 0.35)');
}

function drawFarmBarn(ctx, x, footY) {
  ctx.fillStyle = '#9e2f28';
  ctx.beginPath();
  ctx.moveTo(x, footY);
  ctx.lineTo(x, footY - 120);
  ctx.lineTo(x + 40, footY - 175);
  ctx.lineTo(x + 140, footY - 175);
  ctx.lineTo(x + 180, footY - 120);
  ctx.lineTo(x + 180, footY);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#5a1a16';
  ctx.stroke();
  ctx.fillStyle = '#f3e2c0';
  ctx.fillRect(x + 55, footY - 85, 70, 85);
  ctx.fillStyle = '#9e2f28';
  ctx.fillRect(x + 60, footY - 80, 60, 80);
  line(ctx, x + 60, footY - 80, x + 120, footY, '#f3e2c0', 5);
  line(ctx, x + 120, footY - 80, x + 60, footY, '#f3e2c0', 5);
  roundRect(ctx, x + 75, footY - 150, 30, 26, 3);
  ctx.fillStyle = '#f3e2c0';
  ctx.fill();
  roundRect(ctx, x + 200, footY - 200, 54, 200, 24);
  ctx.fillStyle = '#b9b2a6';
  ctx.fill();
  ctx.stroke();
  fillEllipse(ctx, x + 227, footY - 196, 27, 14, '#8f877c');
}

function drawGroundStrip(ctx, scroll, top, fill, stripe) {
  ctx.fillStyle = fill;
  ctx.fillRect(0, G, W, VIEW.h - G);
  ctx.fillStyle = top;
  ctx.fillRect(0, G - 2, W, 12);
  for (let i = 0; i < 18; i += 1) {
    const x = wrap(i * 64 - scroll, 64 * 18) - 64;
    line(ctx, x, G + 30 + (i % 3) * 18, x + 36, G + 30 + (i % 3) * 18, stripe, 3);
  }
}

function drawLeaves(ctx, t, count) {
  for (let i = 0; i < count; i += 1) {
    const x = wrap(i * 137 - t * (50 + (i % 5) * 12), W + 40) - 20;
    const y = wrap(i * 71 + t * (36 + (i % 4) * 10), G + 40) - 20;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(t * (1 + (i % 3)) + i);
    fillEllipse(ctx, 0, 0, 7, 3.5, LEAF_COLORS[i % 4]);
    ctx.restore();
  }
}

// --- Barn interior ----------------------------------------------------------------------------

function drawBarn(ctx, scroll, t) {
  const wallScroll = scroll * 0.5;
  ctx.fillStyle = '#7f3324';
  ctx.fillRect(0, 0, W, G);
  for (let i = 0; i < 26; i += 1) {
    const x = wrap(i * 40 - wallScroll, 40 * 26) - 40;
    ctx.fillStyle = i % 2 ? '#8e3b2a' : '#863628';
    ctx.fillRect(x, 0, 39, G);
    line(ctx, x, 0, x, G, '#5e2318', 2);
    circle(ctx, x + 20, 120, 2, '#4a1a12');
    circle(ctx, x + 20, 320, 2, '#4a1a12');
  }
  // Big double doors with cross braces, open on the dusk outside.
  const doorX = wrap(500 - wallScroll, 1000) - 200;
  ctx.fillStyle = '#e9a06a';
  ctx.fillRect(doorX, G - 230, 180, 230);
  drawHills(ctx, scroll * 0.1, G - 60, 16, '#b9564a', 0.02);
  ctx.fillStyle = '#7f3324';
  ctx.fillRect(0, 0, doorX, G);
  ctx.fillRect(doorX + 180, 0, W, G);
  for (let i = 0; i < 26; i += 1) {
    const x = wrap(i * 40 - wallScroll, 40 * 26) - 40;
    if (x + 40 > doorX && x < doorX + 180) continue;
    ctx.fillStyle = i % 2 ? '#8e3b2a' : '#863628';
    ctx.fillRect(x, 0, 39, G);
    line(ctx, x, 0, x, G, '#5e2318', 2);
  }
  for (const dx of [-70, 180]) {
    const x = doorX + dx;
    roundRect(ctx, x, G - 236, 70, 236, 2);
    ctx.fillStyle = '#a8432f';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#4a1a12';
    ctx.stroke();
    line(ctx, x + 4, G - 232, x + 66, G - 4, '#f3e2c0', 6);
    line(ctx, x + 66, G - 232, x + 4, G - 4, '#f3e2c0', 6);
  }
  // Hay loft and rafters.
  ctx.fillStyle = '#5e2e1a';
  ctx.fillRect(0, 96, W, 18);
  for (let i = 0; i < 30; i += 1) {
    const x = wrap(i * 34 - wallScroll, 34 * 30) - 34;
    line(ctx, x, 96, x + 6, 74 - (i % 3) * 6, '#e8c15a', 4);
  }
  ctx.fillStyle = '#4a2414';
  ctx.fillRect(0, 0, W, 22);
  // Light shafts from the loft window.
  ctx.save();
  ctx.globalAlpha = 0.16 + Math.sin(t * 0.8) * 0.03;
  ctx.fillStyle = '#ffe1a0';
  for (let i = 0; i < 3; i += 1) {
    const x = wrap(200 + i * 330 - wallScroll, 990) - 100;
    ctx.beginPath();
    ctx.moveTo(x, 114);
    ctx.lineTo(x + 50, 114);
    ctx.lineTo(x + 170, G);
    ctx.lineTo(x + 90, G);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  // Tools on the wall.
  for (let i = 0; i < 3; i += 1) {
    const x = wrap(120 + i * 380 - wallScroll, 1140) - 80;
    circle(ctx, x, 190, 16, '#5a5a5a');
    circle(ctx, x, 190, 10, '#7f3324');
    line(ctx, x + 60, 150, x + 60, 290, '#8a5a30', 4);
  }
  // Straw-covered floor boards.
  drawGroundStrip(ctx, scroll, '#d8b25a', '#8a5a30', '#6e4424');
  for (let i = 0; i < 24; i += 1) {
    const x = wrap(i * 47 - scroll, 47 * 24) - 47;
    line(ctx, x, G + 4, x + 14, G + 8 - (i % 3) * 3, '#e8c15a', 2);
  }
  drawDust(ctx, t);
}

function drawDust(ctx, t) {
  for (let i = 0; i < 18; i += 1) {
    const x = wrap(i * 113 + t * (8 + (i % 4) * 5), W);
    const y = 130 + wrap(i * 59 + Math.sin(t + i) * 20, 280);
    circle(ctx, x, y, 1.6, 'rgba(255, 230, 170, 0.6)');
  }
}

// --- Kitchen ----------------------------------------------------------------------------------

function drawKitchen(ctx, scroll, t) {
  const wallScroll = scroll * 0.55;
  ctx.fillStyle = '#f3e2c0';
  ctx.fillRect(0, 0, W, G);
  for (let i = 0; i < 40; i += 1) {
    const x = wrap(i * 28 - wallScroll, 28 * 40) - 28;
    ctx.fillStyle = 'rgba(232, 119, 46, 0.12)';
    ctx.fillRect(x, 0, 12, G);
  }
  // Tile backsplash and counter.
  ctx.fillStyle = '#d6e7e2';
  ctx.fillRect(0, G - 190, W, 80);
  for (let i = 0; i < 40; i += 1) {
    const x = wrap(i * 32 - wallScroll, 32 * 40) - 32;
    line(ctx, x, G - 190, x, G - 110, '#b6cdc7', 2);
  }
  line(ctx, 0, G - 150, W, G - 150, '#b6cdc7', 2);
  ctx.fillStyle = '#9a5b34';
  ctx.fillRect(0, G - 110, W, 110);
  ctx.fillStyle = '#e8dccb';
  ctx.fillRect(0, G - 116, W, 10);
  for (let i = 0; i < 12; i += 1) {
    const x = wrap(i * 110 - wallScroll, 110 * 12) - 110;
    roundRect(ctx, x + 8, G - 98, 94, 86, 4);
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#6e3e22';
    ctx.stroke();
    circle(ctx, x + 55, G - 56, 4, '#f4c13d');
  }
  // Upper cabinets, a window on the woods, a calendar and the dinner menu.
  for (let i = 0; i < 12; i += 1) {
    const x = wrap(i * 110 - wallScroll, 110 * 12) - 110;
    if (i % 4 === 1 || i % 4 === 3) continue;
    roundRect(ctx, x + 6, 40, 98, 110, 6);
    ctx.fillStyle = '#a8673d';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#6e3e22';
    ctx.stroke();
    roundRect(ctx, x + 16, 52, 78, 86, 4);
    ctx.stroke();
  }
  for (let k = 0; k < 3; k += 1) {
    const x = wrap(110 + k * 440 - wallScroll, 1320) - 110;
    drawKitchenWindow(ctx, x + 6, 40);
    drawMenuBoard(ctx, x + 224, 48);
  }
  // Autumn garland along the top.
  for (let i = 0; i < 30; i += 1) {
    const x = wrap(i * 36 - wallScroll, 36 * 30) - 36;
    const y = 22 + Math.sin(i * 1.3) * 4;
    fillEllipse(ctx, x, y, 9, 5, LEAF_COLORS[i % 4], i);
  }
  // Checkered floor.
  ctx.fillStyle = '#e9d3b0';
  ctx.fillRect(0, G, W, VIEW.h - G);
  for (let row = 0; row < 3; row += 1) {
    for (let i = 0; i < 24; i += 1) {
      const x = wrap(i * 48 + row * 48 - scroll, 48 * 24) - 48;
      if ((i + row) % 2) continue;
      ctx.fillStyle = '#8a4a32';
      ctx.fillRect(x, G + row * 32, 48, 32);
    }
  }
  ctx.fillStyle = 'rgba(40, 20, 10, 0.18)';
  ctx.fillRect(0, G, W, 6);
  // Warm oven-heat haze.
  const haze = ctx.createLinearGradient(0, 0, 0, G);
  haze.addColorStop(0, 'rgba(255, 150, 60, 0)');
  haze.addColorStop(1, 'rgba(255, 120, 40, 0.12)');
  ctx.fillStyle = haze;
  ctx.fillRect(0, 0, W, G);
}

function drawKitchenWindow(ctx, x, y) {
  roundRect(ctx, x, y, 98, 110, 6);
  ctx.fillStyle = '#6e3e22';
  ctx.fill();
  const night = ctx.createLinearGradient(0, y, 0, y + 110);
  night.addColorStop(0, '#3b3f7a');
  night.addColorStop(1, '#c46a4a');
  ctx.fillStyle = night;
  ctx.fillRect(x + 8, y + 8, 82, 94);
  circle(ctx, x + 64, y + 30, 9, '#fff3c4');
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + 8 + i * 28, y + 102);
    ctx.lineTo(x + 22 + i * 28, y + 60 + (i % 2) * 10);
    ctx.lineTo(x + 36 + i * 28, y + 102);
    ctx.fillStyle = '#26402c';
    ctx.fill();
  }
  line(ctx, x + 49, y + 8, x + 49, y + 102, '#6e3e22', 4);
  line(ctx, x + 8, y + 55, x + 90, y + 55, '#6e3e22', 4);
  fillEllipse(ctx, x + 49, y + 4, 56, 10, '#d0473b');
}

function drawMenuBoard(ctx, x, y) {
  roundRect(ctx, x, y, 102, 92, 6);
  ctx.fillStyle = '#2f3b33';
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#8a5a30';
  ctx.stroke();
  ctx.fillStyle = '#f3efe2';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `bold 13px ${FONT}`;
  ctx.fillText('TONIGHT 6PM', x + 51, y + 18);
  ctx.font = `12px ${FONT}`;
  ctx.fillText('Roast turkey', x + 51, y + 44);
  ctx.fillText('Pumpkin pie', x + 51, y + 68);
  line(ctx, x + 12, y + 44, x + 90, y + 44, '#e8553b', 2);
}

// --- Night woods (the escape card) --------------------------------------------------------------

export function drawNightWoods(ctx, x, y, w, h, t) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#1d2550');
  sky.addColorStop(0.7, '#5a3f6e');
  sky.addColorStop(1, '#c4704a');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  for (let i = 0; i < 30; i += 1) circle(ctx, x + ((i * 97) % w), y + ((i * 53) % (h * 0.5)), 1.2 + (i % 3) * 0.5, `rgba(255,255,230,${0.5 + 0.5 * Math.sin(t * 2 + i)})`);
  circle(ctx, x + w * 0.75, y + h * 0.22, 34, '#fff3c4');
  circle(ctx, x + w * 0.75 + 12, y + h * 0.22 - 8, 30, '#3a3566');
  for (let i = 0; i < 9; i += 1) {
    const tx = x + i * (w / 8) - 20;
    const th = h * (0.32 + (i % 3) * 0.08);
    ctx.beginPath();
    ctx.moveTo(tx - 34, y + h);
    ctx.lineTo(tx, y + h - th);
    ctx.lineTo(tx + 34, y + h);
    ctx.fillStyle = i % 2 ? '#1c3324' : '#24402c';
    ctx.fill();
  }
  ctx.fillStyle = '#2c4a2e';
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.quadraticCurveTo(x + w * 0.5, y + h * 0.66, x + w, y + h * 0.82);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
