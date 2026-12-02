// STARFALL — Neon Harvest: submission entry point (Node 22, stdlib
// only, no network). Copies game/ and screenshots/ beside this file
// into the output directory and writes /output/dossier.json with the
// vendored make.fun dossier library. Deterministic: the same input
// always produces byte-identical output.
//
// Local run: MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

for (const dir of ['game', 'screenshots']) {
  if (!existsSync(join(here, dir))) {
    throw new Error(`STARFALL main.ts: missing ${dir}/ beside main.ts`);
  }
}

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(out, 'dossier.json'), dossier);

console.log(`STARFALL main.ts wrote ${out} (dossier ${Buffer.byteLength(dossier)} bytes)`);
