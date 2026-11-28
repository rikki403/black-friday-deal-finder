// DealHunt entry for black-friday-deal-finder-01 (Node 22, standard library only).
//
// The site is plain static files in app/ (index.html, style.css and ES modules,
// no build step, no network loads). This program hands it in: it copies app/
// and screenshots/ from beside this file to /output and writes
// /output/dossier.json with the vendored make.fun library, so the scorer can
// rebuild the same dossier byte for byte. Leave vendor/makefun-frontend.ts
// untouched.
//
// Paths resolve from this file's own location, never from the working
// directory: the grader runs `node /bot/main.ts` from another directory.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoDir = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(out, { recursive: true });
cpSync(join(repoDir, "app"), join(out, "app"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(repoDir, "screenshots"))) {
  cpSync(join(repoDir, "screenshots"), join(out, "screenshots"), { recursive: true });
}

writeFileSync(
  join(out, "dossier.json"),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
