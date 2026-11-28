// DealHunt — final entry for the make.fun "Build the best real Black Friday deal finder" bounty.
// The site is plain static files in app/ (index.html, CSS, vanilla JS, no build step, no network
// requests): open app/index.html in a browser and the deal finder runs. This script packages it:
// it copies app/ and screenshots/ from the directory this file lives in, and writes
// dossier.json, the summary the judge reads (screenshots, first-load files and bytes, source).
// Paths are resolved from this file's own location, never from the working directory, so the
// script works identically when run from anywhere.
//
// Run it outside the grader container with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// vendor/makefun-frontend.ts is the kit's library, copied unchanged: the scorer requires
// dossier.json to be byte for byte what its own copy writes.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

// Directory holding this script — the repo root — regardless of the current working directory.
const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(outDir, { recursive: true });
cpSync(join(here, "app"), join(outDir, "app"), { recursive: true });

const shotsDir = join(outDir, "screenshots");
mkdirSync(shotsDir, { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), shotsDir, { recursive: true });
}

// Scorer caps (reference/gate.json): at most 4 screenshots, each at most 256 KiB; app/ at most
// 993 files/directories and 16 MiB; dossier text at most 160 KiB.
const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outDir, "dossier.json"), dossier);
