import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { applySpacedesignWarmUi20261225 } from "./spacedesign-warm-ui-20261225.mjs";

const siteDir = path.resolve(import.meta.dirname, "..");

test("DESIGN.md exists and covers all 9 required sections", async () => {
  const doc = await readFile(path.join(siteDir, "DESIGN.md"), "utf8");
  for (const heading of [
    "## 1. Visual Theme & Atmosphere",
    "## 2. Color Palette & Roles",
    "## 3. Typography Rules",
    "## 4. Component Stylings",
    "## 5. Layout Principles",
    "## 6. Depth & Elevation",
    "## 7. Do's and Don'ts",
    "## 8. Responsive Behavior",
    "## 9. Agent Prompt Guide"
  ]) {
    assert.ok(doc.includes(heading), `DESIGN.md missing ${heading}`);
  }
});

test("English and Chinese homepages render real product screenshots on all Core 4 cards and fix #browser-tools", async () => {
  const en = await readFile(path.join(siteDir, "index.html"), "utf8");
  assert.ok(en.includes('data-ui-theme="spacedesign-warm-20261225"'));
  assert.equal((en.match(/class="app-shot-stage"/g) || []).length, 4, "index.html must show 4 real product screenshot stages");
  for (const shot of [
    "assets/translator-live-screen.webp",
    "assets/happyride-home-screen.webp",
    "assets/ai-cleaning-home-en.webp",
    "assets/anti-spy-screen.webp"
  ]) {
    assert.ok(en.includes(shot), `index.html missing real screenshot ${shot}`);
  }
  // Ensure no leaked region-cards sit outside #browser-tools
  assert.doesNotMatch(en, /<\/section><a class="region-card" href="travel-phrase-cards\.html">/);
  const toolsSec = en.match(/<section[^>]*id="browser-tools"[\s\S]*?<\/section>/)?.[0] ?? "";
  for (const href of [
    "travel-phrase-cards.html",
    "screenshot-blur-tool.html",
    "cycling-speed-calculator.html",
    "image-compressor.html",
    "gif-maker-online.html",
    "chrome-extensions.html"
  ]) {
    assert.ok(toolsSec.includes(`href="${href}"`), `index.html #browser-tools missing ${href}`);
  }
  assert.ok(en.includes('class="footer-columns"'), "index.html must use 4-column studio footer");
  assert.doesNotMatch(en, /\sstyle="/i, "index.html must stay strict-CSP clean");

  const zh = await readFile(path.join(siteDir, "zh-cn.html"), "utf8");
  assert.ok(zh.includes('data-ui-theme="spacedesign-warm-20261225"'));
  assert.equal((zh.match(/class="app-shot-stage"/g) || []).length, 4, "zh-cn.html must show 4 real product screenshot stages");
  for (const shot of [
    "assets/translator-live-screen.webp",
    "assets/happyride-home-screen.webp",
    "assets/ai-cleaning-screen.webp",
    "assets/anti-spy-screen.webp"
  ]) {
    assert.ok(zh.includes(shot), `zh-cn.html missing real screenshot ${shot}`);
  }
  const zhTools = zh.match(/<section[^>]*id="browser-tools-cn"[\s\S]*?<\/section>/)?.[0] ?? "";
  assert.ok(zhTools.includes('class="tool-index-list"'));
  assert.ok(zhTools.includes('href="chrome-extensions-cn.html"'));
  assert.doesNotMatch(zh, /\sstyle="/i, "zh-cn.html must stay strict-CSP clean");
});

test("SpaceDesign Warm UI redesign script is idempotent on second run", async () => {
  const second = await applySpacedesignWarmUi20261225(siteDir);
  assert.equal(second.updatedHtml, 0);
});
