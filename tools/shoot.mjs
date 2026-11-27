// Takes the screenshots in shots.json from the running game (node serve.ts first):
//   PLAYWRIGHT=<path to playwright package> node tools/shoot.mjs [port]
// Each scene is the game's own code frozen by ?shot=...; the browser must make no network request
// outside localhost and log no error, or the script fails.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT ?? 'playwright');
const port = process.argv[2] ?? '8080';
const shots = JSON.parse(readFileSync(new URL('../shots.json', import.meta.url), 'utf8'));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 1 });
const problems = [];
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') problems.push(`console ${m.type()}: ${m.text()}`); });
page.on('pageerror', (e) => problems.push(`page error: ${e.message}`));
page.on('request', (r) => { if (!r.url().startsWith(`http://localhost:${port}/`) && !r.url().startsWith('data:')) problems.push(`network: ${r.url()}`); });

for (const shot of shots) {
  await page.goto(`http://localhost:${port}/${shot.query}`);
  await page.waitForSelector('body[data-shot]');
  const state = await page.evaluate(() => document.body.dataset.shot);
  if (state !== 'ready') problems.push(`${shot.name}: scene ${state}`);
  await page.locator('#game').screenshot({ path: new URL(`../screenshots/${shot.name}`, import.meta.url).pathname, type: 'jpeg', quality: shot.quality ?? 88 });
  console.log(`wrote screenshots/${shot.name}`);
}
await browser.close();
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
