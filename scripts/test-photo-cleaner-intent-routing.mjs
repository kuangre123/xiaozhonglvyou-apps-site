import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { articleKeywordsByFile } from "./article-keyword-map.mjs";

const siteDir = path.resolve(import.meta.dirname, "..");

test("photo cleaner comparison owns comparison intent and routes free-use intent", async () => {
  // The free decision page was merged into the comparison (2026-12 SEO consolidation).
  assert.equal(articleKeywordsByFile.get("best-iphone-photo-cleaner-app.html"), undefined);
  const comparisonKeywords = articleKeywordsByFile.get("iphone-photo-cleaner-comparison.html");

  assert.ok(comparisonKeywords.includes("best photo cleaner app for iPhone"));
  assert.ok(comparisonKeywords.includes("photo cleaner app pricing comparison"));
  assert.ok(!comparisonKeywords.includes("free photo cleaner app"));

  const html = await readFile(path.join(siteDir, "iphone-photo-cleaner-comparison.html"), "utf8");
  assert.ok(html.includes("<title>Best Photo Cleaner App for iPhone: 3 Compared (2026)</title>"));
  assert.ok(html.includes("<h1>The best photo cleaner app for iPhone depends on your cleanup job.</h1>"));
  const quickAnswer = html.match(/<section[^>]*id="key-answer"[^>]*>[\s\S]*?<\/section>/)?.[0];

  assert.ok(quickAnswer, "comparison page is missing its quick-answer section");
  assert.match(
    quickAnswer,
    /href="iphone-photo-cleaner\.html#photo-cleaner-free-allowance">AI Cleaning free cleanup allowance<\/a>/
  );
});
