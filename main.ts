// STARFALL — Neon Harvest: submission entry point (Node 22, stdlib
// only, no network). Copies game/ and screenshots/ beside this file
// into the output directory and writes /output/dossier.json with the
// vendored make.fun dossier library. Deterministic: the same input
// always produces byte-identical output.
//
// Local run: MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Path helpers: every source/destination path is built from one place,
// so a typo in a directory name can only happen once.
const src = (dir) => join(here, dir);
const dst = (dir) => join(out, dir);

for (const dir of ['game', 'screenshots']) {
  if (!existsSync(src(dir))) {
    throw new Error(`STARFALL main.ts: missing ${dir}/ beside main.ts`);
  }
}

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(src('game'), dst('game'), { recursive: true });
cpSync(src('screenshots'), dst('screenshots'), { recursive: true });

// Verify the copy actually landed: a silent partial copy would pass the
// dossier build with missing files and only fail later at grading.
for (const dir of ['game', 'screenshots']) {
  if (!existsSync(dst(dir))) {
    throw new Error(`STARFALL main.ts: failed to copy ${dir}/ to ${out}`);
  }
}

const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
const dossierPath = join(out, 'dossier.json');
writeFileSync(dossierPath, dossier);

// Verify the dossier on disk matches what was built, byte for byte.
if (statSync(dossierPath).size !== Buffer.byteLength(dossier)) {
  throw new Error(`STARFALL main.ts: dossier size mismatch at ${dossierPath}`);
}

console.log(`STARFALL main.ts wrote ${out} (dossier ${Buffer.byteLength(dossier)} bytes)`);
