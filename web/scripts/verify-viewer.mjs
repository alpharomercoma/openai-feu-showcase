// Verifies the "Open in CAD viewer" integration with Chromium:
//  1. each engineering project page renders the button with the correct
//     new-tab href into the configured viewer;
//  2. the viewer actually loads each model/drawing (canvas renders).
// Screenshots of the loaded viewer go to web/.verify/ for visual review.
//
// Usage: SITE_URL=http://127.0.0.1:4311 VIEWER_URL=http://127.0.0.1:4178 \
//        node scripts/verify-viewer.mjs

import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SITE = process.env.SITE_URL || "http://127.0.0.1:4311";
const VIEWER = process.env.VIEWER_URL || "http://127.0.0.1:4178";
const DIR = process.env.VIEWER_DIR || "/home/alpha/openai";
const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", ".verify");

const projects = [
  { slug: "arduino-parking-sensor", file: "computer-engineering/arduino-parking-sensor/arduino_parking_sensor.step" },
  { slug: "axle-motor", file: "mechanical-engineering/axle-motor/axle_motor.step" },
  { slug: "car-axle-motor", file: "mechanical-engineering/car-axle-motor/car_axle_motor.step" },
  { slug: "house-floor-plan", file: "civil-engineering/house-floor-plan/house_floor_plan.dxf" },
];

const results = [];
const check = (ok, msg) => {
  results.push({ ok, msg });
  console.log(`  ${ok ? "✓" : "✗"} ${msg}`);
};

const browser = await chromium.launch({ headless: true });
await mkdir(OUT, { recursive: true });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();

console.log("\n■ Button wiring on project pages");
for (const p of projects) {
  await page.goto(`${SITE}/projects/${p.slug}`, { waitUntil: "networkidle" });
  const link = page.getByRole("link", { name: /Open in CAD viewer/i }).first();
  const href = await link.getAttribute("href").catch(() => null);
  const target = await link.getAttribute("target").catch(() => null);
  const rel = await link.getAttribute("rel").catch(() => null);
  const expected = `${VIEWER}/?dir=${DIR}&file=${p.file}`;
  check(href === expected, `${p.slug}: href → ${href ?? "(none)"}`);
  check(target === "_blank", `${p.slug}: target=_blank`);
  check((rel || "").includes("noopener"), `${p.slug}: rel has noopener`);
}

console.log("\n■ Viewer loads each model");
for (const p of projects) {
  const url = `${VIEWER}/?dir=${DIR}&file=${p.file}`;
  await page.goto(url, { waitUntil: "domcontentloaded" });
  let canvas = false;
  try {
    await page.waitForSelector("canvas", { timeout: 30000 });
    canvas = true;
  } catch {
    /* no canvas */
  }
  await page.waitForTimeout(4500); // let the model render
  check(canvas, `${p.slug}: viewer canvas present`);
  try {
    await page.screenshot({
      path: join(OUT, `viewer-${p.slug}.png`),
      animations: "disabled",
      timeout: 120000,
    });
  } catch (e) {
    console.log(`    (screenshot skipped for ${p.slug}: ${e.name})`);
  }
}

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed.`);
if (failed.length) {
  console.error("\nFAILURES:");
  for (const f of failed) console.error(`  - ${f.msg}`);
  process.exit(1);
}
console.log("All viewer checks passed. Screenshots → web/.verify/viewer-*.png");
