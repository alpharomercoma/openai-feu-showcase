// Copies CAD assets from the discipline folders at the repo root into
// web/public/assets/<slug>/ with stable, web-friendly names.
//
// WHY THIS EXISTS: the repo's .gitignore ignores `render/` dirs and hidden
// `.*.glb`, so the render PNGs are NOT committed. To make the deployed site
// self-contained we copy what each live project needs into public/assets/, which
// IS committed — so a fresh clone / Vercel always has the images.
//
// DUAL-ENVIRONMENT BEHAVIOUR (copy-or-keep):
//   • Local dev (after regenerating CAD): source files are present → refresh them.
//   • Fresh clone / Vercel: gitignored renders are absent, but the committed
//     public/assets copy already exists → keep it (don't fail, don't delete).
//   • Genuinely missing (no source AND no committed copy) → FAIL LOUD.
//
// Render filenames carry a UTC timestamp suffix (iso_20260619T181436Z.png), so we
// glob by prefix and take the newest match, renaming to a stable name.
//
// Zero dependencies (node: built-ins only). Run via the `predev`/`prebuild` hooks.

import { existsSync, mkdirSync, readdirSync, copyFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(__dirname, "..", ".."); // web/scripts -> web -> repo root
const OUT_ROOT = resolve(__dirname, "..", "public", "assets");

// One entry per live project. `dir` is relative to the repo root.
// `renders` / `states` are prefixes resolved against `<dir>/render/`.
const PROJECTS = [
  {
    slug: "house-floor-plan",
    dir: "civil-engineering/house-floor-plan",
    glb: null,
    preview: "house_floor_plan.png", // -> preview.png
    renders: [],
    states: [],
    spec: null, // no SPEC.md for this one
    source: "house_floor_plan.py",
    downloads: ["house_floor_plan.dxf"],
  },
  {
    slug: "axle-motor",
    dir: "mechanical-engineering/axle-motor",
    glb: "axle_motor.glb",
    preview: null,
    renders: ["iso", "front", "right", "top", "exploded_iso", "exploded_front"],
    states: [],
    spec: "SPEC.md",
    source: "axle_motor.py",
    downloads: ["axle_motor.glb", "axle_motor.step", "axle_motor.stl"],
  },
  {
    slug: "car-axle-motor",
    dir: "mechanical-engineering/car-axle-motor",
    glb: "car_axle_motor.glb",
    preview: null,
    renders: ["iso", "front", "top", "exploded_iso", "exploded_top"],
    states: [],
    spec: "SPEC.md",
    source: "car_axle_motor.py",
    downloads: ["car_axle_motor.glb", "car_axle_motor.step", "car_axle_motor.stl"],
  },
  {
    slug: "arduino-parking-sensor",
    dir: "computer-engineering/arduino-parking-sensor",
    glb: "arduino_parking_sensor.glb",
    preview: null,
    renders: ["iso", "top", "front"],
    states: ["green", "yellow", "red"],
    spec: "SPEC.md",
    source: "arduino_parking_sensor.py",
    downloads: ["arduino_parking_sensor.glb", "arduino_parking_sensor.step", "arduino_parking_sensor.stl"],
  },
];

let errors = 0;
let copied = 0;
let kept = 0;

function ensureDir(d) {
  mkdirSync(d, { recursive: true });
}

/** Copy src→dest. If src is absent but dest exists (committed), keep it. Else fail. */
function copyOrKeep(srcAbs, destAbs, what) {
  if (srcAbs && existsSync(srcAbs)) {
    ensureDir(dirname(destAbs));
    copyFileSync(srcAbs, destAbs);
    copied++;
    return;
  }
  if (existsSync(destAbs)) {
    kept++;
    return;
  }
  errors++;
  console.error(`  ✗ missing ${what} (no source, no committed copy): ${srcAbs ?? destAbs}`);
}

/** Newest file in `dir` whose name starts with `<prefix>_` and ends with `.png`. */
function newestByPrefix(dir, prefix) {
  if (!existsSync(dir)) return null;
  const matches = readdirSync(dir)
    .filter((f) => f.startsWith(`${prefix}_`) && f.toLowerCase().endsWith(".png"))
    .map((f) => ({ f, t: statSync(join(dir, f)).mtimeMs }))
    .sort((a, b) => b.t - a.t);
  return matches.length ? join(dir, matches[0].f) : null;
}

function syncProject(p) {
  const srcDir = join(REPO_ROOT, p.dir);
  const outDir = join(OUT_ROOT, p.slug);
  ensureDir(outDir);

  if (p.glb) copyOrKeep(join(srcDir, p.glb), join(outDir, "model.glb"), `${p.slug}/model.glb`);
  if (p.preview) copyOrKeep(join(srcDir, p.preview), join(outDir, "preview.png"), `${p.slug}/preview.png`);

  const renderDir = join(srcDir, "render");
  for (const prefix of p.renders) {
    copyOrKeep(newestByPrefix(renderDir, prefix), join(outDir, "renders", `${prefix}.png`), `${p.slug}/renders/${prefix}.png`);
  }
  for (const key of p.states) {
    copyOrKeep(newestByPrefix(renderDir, `state_${key}`), join(outDir, "states", `${key}.png`), `${p.slug}/states/${key}.png`);
  }

  if (p.spec) copyOrKeep(join(srcDir, p.spec), join(outDir, "spec.md"), `${p.slug}/spec.md`);
  if (p.source) copyOrKeep(join(srcDir, p.source), join(outDir, "source.py"), `${p.slug}/source.py`);

  for (const file of p.downloads) {
    copyOrKeep(join(srcDir, file), join(outDir, "downloads", file), `${p.slug}/downloads/${file}`);
  }
}

console.log("Syncing CAD assets → web/public/assets/ …");
ensureDir(OUT_ROOT);
for (const p of PROJECTS) syncProject(p);

if (errors > 0) {
  console.error(`\n✗ sync-assets failed: ${errors} asset(s) have no source and no committed copy.`);
  process.exit(1);
}
console.log(`✓ sync-assets complete — ${PROJECTS.length} projects (${copied} copied, ${kept} kept).`);
