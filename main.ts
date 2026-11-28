// DealHunt — make.fun entry runner (Node 22, standard library only).
//
// What this does: it takes the static deal-finder site in app/ and the
// screenshots in screenshots/ that sit next to this file, copies them into
// the output directory, and writes dossier.json there — the summary the
// make.fun scorer reads (screenshots, first-load files and bytes, source).
// vendor/makefun-frontend.ts is the scorer's own library; leave it alone,
// because dossier.json has to be byte-for-byte what that library produces.
//
// Paths are resolved from this file's own directory, never from the working
// directory: the grader runs `node /bot/main.ts` from somewhere else, and
// paths relative to the current directory would copy nothing.
//
// Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

// Directory holding this script — the repo root, wherever it is run from.
const rootDir = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(outputDir, { recursive: true });
cpSync(join(rootDir, "app"), join(outputDir, "app"), { recursive: true });
mkdirSync(join(outputDir, "screenshots"), { recursive: true });
if (existsSync(join(rootDir, "screenshots"))) {
  cpSync(join(rootDir, "screenshots"), join(outputDir, "screenshots"), { recursive: true });
}

// Caps mirror the scorer's gates (see the kit's reference/gate.json): at most
// 4 screenshots of 256 KiB each, app/ at most 993 files/dirs and 16 MiB, and
// dossier text capped so the output stays reproducible.
writeFileSync(
  join(outputDir, "dossier.json"),
  buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
