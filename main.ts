// DealHunt — make.fun entry build script.
// Copies app/ and screenshots/ to the output dir and writes dossier.json.
import { buildDossier } from './vendor/makefun-frontend.ts';
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Resolve paths relative to this script, not the working directory:
// the grader runs `node /bot/main.ts` from a different cwd, so
// `process.cwd()` would not point at the repo.
const repoDir = dirname(fileURLToPath(import.meta.url));

const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
mkdirSync(outDir, { recursive: true });
for (const dir of ['app', 'screenshots']) {
  const src = join(repoDir, dir);
  const dest = join(outDir, dir);
  if (existsSync(dest)) rmSync(dest, { recursive: true, force: true });
  if (existsSync(src)) cpSync(src, dest, { recursive: true });
}
writeFileSync(
  join(outDir, 'dossier.json'),
  buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
console.log('Wrote', join(outDir, 'dossier.json'));
