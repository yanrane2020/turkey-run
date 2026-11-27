// Short-lived effects: feathers when the turkey is hit, dust when it lands or dashes, sparkles on corn,
// and floating score popups. They use the run's own effects RNG, never the gameplay one.

export function burstFeathers(run, x, y, count) {
  const colors = ['#7a3418', '#b4501f', '#e0862f', '#f2c25b', '#5a2e17'];
  for (let i = 0; i < count; i += 1) {
    run.particles.push({
      kind: 'feather',
      x,
      y,
      vx: run.fxRng.range(-260, 160),
      vy: run.fxRng.range(-360, -80),
      rot: run.fxRng.range(0, Math.PI * 2),
      spin: run.fxRng.range(-8, 8),
      life: run.fxRng.range(0.9, 1.6),
      age: 0,
      color: colors[i % colors.length],
    });
  }
}

export function puffDust(run, x, y, count) {
  for (let i = 0; i < count; i += 1) {
    run.particles.push({
      kind: 'dust',
      x: x + run.fxRng.range(-12, 12),
      y,
      vx: run.fxRng.range(-220, -60),
      vy: run.fxRng.range(-80, -10),
      life: run.fxRng.range(0.3, 0.55),
      age: 0,
      size: run.fxRng.range(5, 10),
    });
  }
}

export function sparkle(run, x, y, color) {
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    run.particles.push({ kind: 'spark', x, y, vx: Math.cos(a) * 170, vy: Math.sin(a) * 170, life: 0.4, age: 0, color });
  }
}

export function addPopup(run, text, x, y, color) {
  run.popups.push({ text, x, y, color, age: 0, life: 1.1 });
}

export function updateParticles(run, dt) {
  for (const p of run.particles) {
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.kind === 'feather') {
      p.vy += 420 * dt;
      p.vx *= 1 - 1.6 * dt;
      p.vy = Math.min(p.vy, 90);
      p.rot += p.spin * dt;
    } else if (p.kind === 'spark') {
      p.vx *= 1 - 4 * dt;
      p.vy *= 1 - 4 * dt;
    }
  }
  run.particles = run.particles.filter((p) => p.age < p.life);
  for (const pop of run.popups) {
    pop.age += dt;
    pop.y -= 46 * dt;
  }
  run.popups = run.popups.filter((p) => p.age < p.life);
}
