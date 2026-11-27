// Gobble Getaway hand-in (Node 22, standard library only, no network).
// Copies the static game (game/) and its screenshots (screenshots/) from this repository to the
// output directory and writes dossier.json with the kit's buildDossier, unchanged.
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// In the grader the output directory is /output.

import { cpSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repo = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The judge sees 3 or 4 screenshots; stop early with a clear message rather than hand in fewer.
const shots = readdirSync(join(repo, 'screenshots')).filter((name) => /\.(png|jpe?g)$/i.test(name) && !name.startsWith('.'));
if (shots.length < 3 || shots.length > 4) {
  console.error(`screenshots/ holds ${shots.length} images; the bounty takes 3 or 4`);
  process.exit(1);
}

// Start from a clean copy, so a file left over from an earlier local run never reaches the dossier.
mkdirSync(outDir, { recursive: true });
for (const part of ['game', 'screenshots']) rmSync(join(outDir, part), { recursive: true, force: true });
cpSync(join(repo, 'game'), join(outDir, 'game'), { recursive: true });
cpSync(join(repo, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
