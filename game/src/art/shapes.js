// Small canvas drawing helpers shared by every art file.

export function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function ellipse(ctx, x, y, rx, ry, rotation = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), rotation, 0, Math.PI * 2);
}

export function fillEllipse(ctx, x, y, rx, ry, color, rotation = 0) {
  ellipse(ctx, x, y, rx, ry, rotation);
  ctx.fillStyle = color;
  ctx.fill();
}

export function circle(ctx, x, y, r, color) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

export function line(ctx, x1, y1, x2, y2, color, width) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

// Text with a thick dark outline, the look of every title and HUD label.
export function outlinedText(ctx, text, x, y, { size = 24, fill = '#fff4dc', stroke = '#2b1a12', width = 6, align = 'center', font = 'bold', family } = {}) {
  ctx.font = `${font} ${size}px ${family}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = width;
  ctx.strokeStyle = stroke;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
}

export function shadow(ctx, x, y, rx, alpha = 0.25) {
  fillEllipse(ctx, x, y, rx, rx * 0.22, `rgba(40, 20, 10, ${alpha})`);
}
