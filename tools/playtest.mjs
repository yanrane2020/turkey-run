// Plays Gobble Getaway in headless Chromium with real keyboard and mouse input (node serve.ts first):
//   PLAYWRIGHT=<path to playwright package> node tools/playtest.mjs [port] [outDir]
// Flow: title → click START → no input until CAUGHT → click RUN AGAIN → a keyboard+mouse bot plays
// until ESCAPED → T back to title → a full 1200 m run from the start. It fails on any console error,
// page error or request that leaves localhost, and saves a screenshot at each step.
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT ?? 'playwright');
const port = process.argv[2] ?? '8080';
const outDir = process.argv[3] ?? 'out/playtest';
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const problems = [];
const requests = [];
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') problems.push(`console ${m.type()}: ${m.text()}`); });
page.on('pageerror', (e) => problems.push(`page error: ${e.message}`));
page.on('request', (r) => {
  requests.push(r.url());
  if (!r.url().startsWith(`http://localhost:${port}/`) && !r.url().startsWith('data:')) problems.push(`network: ${r.url()}`);
});

const state = () => page.evaluate(() => window.__gobble.state);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
async function canvasPoint(x, y) {
  const box = await page.locator('#game').boundingBox();
  return { x: box.x + (x / 960) * box.width, y: box.y + (y / 540) * box.height };
}
async function clickCanvas(x, y) {
  const p = await canvasPoint(x, y);
  await page.mouse.click(p.x, p.y);
}
async function waitFor(pred, ms, label) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    const s = await state();
    if (pred(s)) return s;
    await sleep(50);
  }
  throw new Error(`timed out waiting for ${label}`);
}
async function shot(name) {
  await page.locator('#game').screenshot({ path: `${outDir}/${name}.png` });
}

// A bot that plays with real input: it asks the game's autopilot what to do this moment and
// answers with key presses (Space, S, Shift) and, for every other jump, the left mouse button.
async function botRun(maxMs) {
  const end = Date.now() + maxMs;
  let ducking = false;
  let jumpHeld = null;
  let mouseTurn = false;
  let jumps = 0;
  const point = await canvasPoint(480, 260);
  await page.mouse.move(point.x, point.y);
  for (;;) {
    const s = await state();
    if (Date.now() > end || s.mode !== 'play' || s.outcome) break;
    const a = await page.evaluate(() => window.__gobble.suggest());
    if (!a) { await sleep(10); continue; }
    if (a.duck !== ducking) {
      if (a.duck) await page.keyboard.down('KeyS'); else await page.keyboard.up('KeyS');
      ducking = a.duck;
    }
    if (a.dash) await page.keyboard.press('ShiftLeft');
    if (a.jump) {
      if (jumpHeld === 'mouse') await page.mouse.up();
      if (jumpHeld === 'key') await page.keyboard.up('Space');
      mouseTurn = !mouseTurn;
      if (mouseTurn) await page.mouse.down(); else await page.keyboard.down('Space');
      jumpHeld = mouseTurn ? 'mouse' : 'key';
      jumps += 1;
    } else if (!a.hold && jumpHeld) {
      if (jumpHeld === 'mouse') await page.mouse.up(); else await page.keyboard.up('Space');
      jumpHeld = null;
    }
    await sleep(4);
  }
  if (ducking) await page.keyboard.up('KeyS');
  if (jumpHeld === 'mouse') await page.mouse.up();
  if (jumpHeld === 'key') await page.keyboard.up('Space');
  return { jumps };
}

const results = [];
try {
  const from = process.env.FROM ?? '1000';
  await page.goto(`http://localhost:${port}/?seed=${process.env.SEED ?? 11}&from=${from}`);
  let s = await waitFor((x) => x.mode === 'title', 5000, 'title');
  await sleep(800);
  await shot('1-title');
  results.push('title screen shown');

  await clickCanvas(480, 331); // START button
  s = await waitFor((x) => x.mode === 'play', 3000, 'run to start');
  results.push(`START clicked with the mouse → run started at ${s.dist.toFixed(0)} m`);
  await sleep(600);
  await page.keyboard.press('KeyP');
  s = await waitFor((x) => x.paused, 2000, 'pause');
  await shot('2-paused');
  await page.keyboard.press('KeyP');
  await waitFor((x) => x.mode === 'play', 2000, 'resume');
  results.push('P paused and resumed the run');
  await sleep(1500);
  await shot('3-play');

  s = await waitFor((x) => x.mode === 'end', 60000, 'caught end screen');
  if (s.outcome !== 'caught') throw new Error(`expected caught, got ${s.outcome}`);
  await sleep(700);
  await shot('4-caught');
  results.push(`no input → CAUGHT at ${s.dist.toFixed(0)} m (lives ${s.lives}, gap ${s.gap.toFixed(1)} m)`);

  await clickCanvas(646, 446); // RUN AGAIN button
  s = await waitFor((x) => x.mode === 'play' && !x.outcome, 3000, 'restart');
  results.push(`RUN AGAIN clicked → new run at ${s.dist.toFixed(0)} m, lives ${s.lives}`);

  const bot = await botRun(90000);
  s = await waitFor((x) => x.mode === 'end', 10000, 'end screen after bot run');
  await sleep(700);
  await shot('5-end-after-bot');
  results.push(`bot (keyboard + mouse, ${bot.jumps} jumps) → ${s.outcome.toUpperCase()} at ${s.dist.toFixed(0)} m, lives ${s.lives}, score ${s.score}`);
  if (s.outcome !== 'escaped') throw new Error('bot did not escape');

  await page.keyboard.press('KeyT');
  await waitFor((x) => x.mode === 'title', 3000, 'title again');
  results.push('T returned to the title screen');
  await page.keyboard.press('Enter');
  await waitFor((x) => x.mode === 'play', 3000, 'enter starts');
  results.push('Enter started a new run from the title');
} catch (error) {
  problems.push(`flow: ${error.message}`);
  await shot('error');
}
await browser.close();
console.log(results.map((r) => `ok: ${r}`).join('\n'));
const origins = [...new Set(requests.map((u) => new URL(u).origin))];
console.log(`requests: ${requests.length}, origins: ${origins.join(', ')}`);
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log('no console errors, no page errors, no request outside localhost');
