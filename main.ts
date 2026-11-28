// Real Deal Radar — the hand-in program for black-friday-deal-finder-01
// (Node 22, standard library only). The site lives in app/ beside this
// file: plain static files, its deals in app/data.js, no build step, no
// network at run time. The screenshots in screenshots/ are real renders of
// that site taken while building it, copied in — never rendered here.
//
// Running it hands the entry in: it copies app/ and screenshots/ into the
// output directory (MAKEFUN_OUTPUT_DIR outside the grader, /output inside
// it) and writes output/dossier.json, the summary the judge reads, with
// the vendored make.fun library. The library file vendor/makefun-frontend.ts
// is the kit's copy, unchanged: the scorer rebuilds the dossier with its
// own copy and the two must match byte for byte.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The run is deterministic: same files in, same bytes out, so the grader's
// two runs agree. It only ever writes inside the output directory, and it
// never changes the permissions of a directory it did not create.

import { buildDossier } from "./vendor/makefun-frontend.ts";
import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const REPO_ROOT = fileURLToPath(new URL(".", import.meta.url));
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The gate's caps, as the kit's RULES.txt states them: at most 4
// screenshots of at most 256 KiB each, at most 993 files and directories
// in app/ totalling at most 16 MiB, and a dossier of at most 1.5 MiB
// (text_max_bytes shapes the dossier text the judge reads).
const DOSSIER_OPTIONS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

function fail(message) {
  console.error(`real-deal-radar: ${message}`);
  process.exit(1);
}

function checkTree(root, label) {
  if (!existsSync(root) || !statSync(root).isDirectory()) fail(`missing ${label} directory: ${root}`);
  const seen = [];
  const walk = (dir) => {
    for (const name of readdirSync(dir).sort()) {
      const path = join(dir, name);
      const st = statSync(path);
      if (st.isDirectory()) walk(path);
      else if (st.isFile()) seen.push(path);
      else fail(`${label} holds a non-file entry: ${path}`);
    }
  };
  walk(root);
  return seen;
}

const appFiles = checkTree(join(REPO_ROOT, "app"), "app");
const indexPath = appFiles.find((p) => p.endsWith(`${"/"}index.html`));
if (!indexPath) fail("app/ holds no index.html");
if (statSync(indexPath).size > 1048576) fail("app/index.html is over the 1 MiB cap");
const shotFiles = checkTree(join(REPO_ROOT, "screenshots"), "screenshots");
if (shotFiles.length < 3 || shotFiles.length > 4) {
  fail(`screenshots/ must hold 3 or 4 images, found ${shotFiles.length}`);
}
for (const shot of shotFiles) {
  if (statSync(shot).size > DOSSIER_OPTIONS.screenshots.max_bytes) {
    fail(`screenshot over 256 KiB: ${shot}`);
  }
}

mkdirSync(OUT_DIR, { recursive: true });
cpSync(join(REPO_ROOT, "app"), join(OUT_DIR, "app"), { recursive: true });
mkdirSync(join(OUT_DIR, "screenshots"), { recursive: true });
cpSync(join(REPO_ROOT, "screenshots"), join(OUT_DIR, "screenshots"), { recursive: true });

const dossier = buildDossier(OUT_DIR, DOSSIER_OPTIONS);
const dossierPath = join(OUT_DIR, "dossier.json");
writeFileSync(dossierPath, dossier);
console.log(
  `real-deal-radar: wrote ${appFiles.length} app files and ${shotFiles.length} screenshots to ${dirname(dossierPath)}`,
);
