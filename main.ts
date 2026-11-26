// Hearth & Ledger — the hand-in program (Node 22, standard library only).
//
// The site lives in app/ as plain static files; this program copies app/
// and screenshots/ beside it into the output directory and writes
// dossier.json, the summary the judge reads, with the vendored make.fun
// library. vendor/makefun-frontend.ts is the kit's copy, unchanged: the
// scorer rebuilds the dossier with its own copy and compares bytes.
//
// Run it outside the grader with MAKEFUN_OUTPUT_DIR standing in for
// /output:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The work is split into three named steps, each doing one job:
//   locateEntry  — work out the repository root and the output dir.
//   copyEntry    — copy app/ and screenshots/ into the output dir.
//   writeDossier — build dossier.json from what was copied.

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

// The scorer's own caps, as the kit states them: the dossier text is
// capped at 160 KiB, at most 4 screenshots of 256 KiB each, app/ at
// most 993 files and directories and 16 MiB in all.
const DOSSIER_OPTIONS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

// ---- Step 1: locate the entry ----------------------------------------------

function locateEntry() {
  const repoRoot = fileURLToPath(new URL(".", import.meta.url));
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  return {
    repoRoot,
    outputDir,
    appDir: join(repoRoot, "app"),
    shotsDir: join(repoRoot, "screenshots"),
  };
}

// ---- Step 2: copy the entry -------------------------------------------------

function copyEntry(locations) {
  const { outputDir, appDir, shotsDir } = locations;
  mkdirSync(outputDir, { recursive: true });
  cpSync(appDir, join(outputDir, "app"), { recursive: true });
  mkdirSync(join(outputDir, "screenshots"), { recursive: true });
  if (existsSync(shotsDir)) {
    cpSync(shotsDir, join(outputDir, "screenshots"), { recursive: true });
  }
}

// ---- Step 3: build and write the dossier -------------------------------------

function writeDossier(locations) {
  const dossier = buildDossier(locations.outputDir, DOSSIER_OPTIONS);
  writeFileSync(join(locations.outputDir, "dossier.json"), dossier);
  return dossier.length;
}

// ---- Run ----------------------------------------------------------------------

const locations = locateEntry();
copyEntry(locations);
const dossierBytes = writeDossier(locations);
const shotCount = readdirSync(join(locations.outputDir, "screenshots")).length;
console.log(
  `handed in: app/ + ${shotCount} screenshot(s) + dossier.json (${dossierBytes} bytes) → ${locations.outputDir}`,
);
