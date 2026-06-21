// Responsive verification harness — drives Chromium via Playwright across a matrix
// of viewports × routes, asserting (1) no horizontal page overflow, (2) correct
// content order on project pages (prompt above output, downloads after output),
// and (3) the mobile sidebar drawer toggles. Full-page screenshots are written to
// web/.verify/ for visual review.
//
// Usage: BASE_URL=http://localhost:4311 node scripts/verify-responsive.mjs

import { chromium } from "playwright";
import { mkdir, rm } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const BASE = process.env.BASE_URL || "http://localhost:4311";
const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", ".verify");

const viewports = [
  { name: "mobile", w: 375, h: 812 },
  { name: "phablet", w: 414, h: 896 },
  { name: "tablet", w: 768, h: 1024 },
  { name: "laptop", w: 1280, h: 800 },
  { name: "desktop", w: 1440, h: 900 },
];

const routes = [
  { path: "/", id: "home" },
  { path: "/programs/engineering", id: "programs-engineering" },
  { path: "/programs/mma", id: "programs-mma" },
  { path: "/projects/arduino-parking-sensor", id: "project-arduino" },
  { path: "/projects/house-floor-plan", id: "project-floorplan" },
  { path: "/projects/axle-motor", id: "project-axle" },
];

const results = [];
function check(ok, msg) {
  results.push({ ok, msg });
  console.log(`  ${ok ? "✓" : "✗"} ${msg}`);
}

const browser = await chromium.launch({ headless: true });
await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });

for (const vp of viewports) {
  console.log(`\n■ ${vp.name} (${vp.w}×${vp.h})`);
  const ctx = await browser.newContext({
    viewport: { width: vp.w, height: vp.h },
    deviceScaleFactor: 1,
  });
  const page = await ctx.newPage();

  for (const r of routes) {
    await page.goto(BASE + r.path, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts?.ready).catch(() => {});
    await page.waitForTimeout(300);

    const { sw, iw } = await page.evaluate(() => ({
      sw: document.documentElement.scrollWidth,
      iw: window.innerWidth,
    }));
    check(sw <= iw + 1, `${r.path} — no horizontal overflow (scrollW ${sw} ≤ vw ${iw})`);

    await page.screenshot({
      path: join(OUT, `${r.id}-${vp.name}.png`),
      fullPage: true,
    });

    // Order assertions on project pages at mobile/tablet widths (single column)
    if (r.id.startsWith("project-") && vp.w < 1024) {
      const prompt = await page.getByTestId("prompt-mobile").boundingBox();
      const output = await page.getByTestId("output").boundingBox();
      if (prompt && output) {
        check(
          prompt.y < output.y,
          `${r.path} — prompt above output (prompt ${Math.round(prompt.y)} < output ${Math.round(output.y)})`,
        );
      } else {
        check(false, `${r.path} — could not measure prompt/output boxes`);
      }
      const dl = await page
        .getByTestId("downloads-mobile")
        .boundingBox()
        .catch(() => null);
      if (dl && output) {
        check(dl.y > output.y, `${r.path} — downloads after output start`);
      }
    }
  }
  await ctx.close();
}

// Mobile sidebar drawer behaviour
console.log("\n■ mobile drawer");
{
  const ctx = await browser.newContext({ viewport: { width: 375, height: 812 } });
  const page = await ctx.newPage();
  await page.goto(BASE + "/", { waitUntil: "networkidle" });

  const sidebar = page.getByTestId("sidebar");
  const before = await sidebar.boundingBox();
  check(
    !before || before.x + before.width <= 1,
    `sidebar off-screen by default (x=${before ? Math.round(before.x) : "n/a"})`,
  );

  await page.getByRole("button", { name: "Toggle navigation" }).click();
  await page.waitForTimeout(350);
  const after = await sidebar.boundingBox();
  check(
    !!after && after.x > -2 && after.x < 12,
    `sidebar slides in after hamburger (x=${after ? Math.round(after.x) : "n/a"})`,
  );
  await page.screenshot({ path: join(OUT, "home-mobile-drawer-open.png") });
  await ctx.close();
}

await browser.close();

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed.`);
if (failed.length) {
  console.error("\nFAILURES:");
  for (const f of failed) console.error(`  - ${f.msg}`);
  process.exit(1);
}
console.log("All responsive checks passed. Screenshots → web/.verify/");
