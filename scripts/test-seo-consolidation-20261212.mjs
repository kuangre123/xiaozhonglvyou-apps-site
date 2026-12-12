import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

// December 2026 SEO consolidation (batch 1): merged duplicates, noindexed thin hubs, cleaned sitemaps.
const siteDir = path.resolve(import.meta.dirname, "..");
const origin = "https://www.xiaozhonglvyou.com/";
const read = (file) => readFile(path.join(siteDir, file), "utf8");

const redirects = new Map([
  ["best-iphone-photo-cleaner-app.html", "iphone-photo-cleaner-comparison.html"],
  ["de-de-beste-iphone-foto-cleaner.html", "iphone-foto-cleaner-de.html"],
  ["ja-jp-photo-cleaner.html", "ja-jp-best-iphone-photo-cleaner.html"]
]);
const noindex = [
  "ar-eg", "cs-cz", "es-es", "es-mx", "it-it", "ko-kr", "ms-my", "nl-nl", "pl-pl", "pt-br", "ru-ru", "sv-se",
  "regions", "canada-australia-apps", "netherlands-nordics-apps", "singapore-apps", "switzerland-apps", "search"
].map((name) => `${name}.html`);
const removed = [...redirects.keys(), ...noindex];

test("merged pages are redirect stubs that point to the kept page", async () => {
  for (const [from, to] of redirects) {
    const html = await read(from);
    assert.ok(html.includes(`<link rel="canonical" href="${origin}${to}">`), from);
    assert.ok(html.includes(`<meta http-equiv="refresh" content="0; url=${origin}${to}">`), from);
    assert.ok(!html.includes("noindex"), from);
    const target = await read(to);
    assert.match(target, /<meta name="robots" content="index,follow/, to);
  }
});

test("thin hubs and region pages are noindex,follow and outside every hreflang cluster", async () => {
  for (const file of noindex) {
    const html = await read(file);
    assert.match(html, /<meta name="robots" content="noindex,follow">/, file);
    assert.ok(!/<link rel="alternate" hreflang=/.test(html), file);
  }
  const pages = (await readdir(siteDir)).filter((file) => file.endsWith(".html"));
  for (const file of pages) {
    const html = await read(file);
    for (const target of removed) {
      assert.ok(!new RegExp(`hreflang="[^"]+" href="${origin}${target.replace(".", "\\.")}"`).test(html), `${file} -> ${target}`);
    }
  }
});

test("no page links to a merged URL", async () => {
  const pages = (await readdir(siteDir)).filter((file) => file.endsWith(".html") && !redirects.has(file));
  for (const file of pages) {
    const html = await read(file);
    for (const from of redirects.keys()) assert.ok(!html.includes(from), `${file} still references ${from}`);
  }
});

test("sitemaps, feeds, llms.txt and the search index leave out removed URLs", async () => {
  const files = (await readdir(siteDir)).filter((file) => /^sitemap.*\.(xml|txt)$/.test(file));
  files.push("feed.xml", "atom.xml", "llms.txt", "search-index.json");
  for (const file of files) {
    const text = await read(file);
    for (const target of (/^sitemap/.test(file) ? removed : [...redirects.keys()])) {
      assert.ok(!new RegExp(`${origin}${target.replace(".", "\\.")}(?=[<"\\s)]|$)`, "m").test(text), `${file} lists ${target}`);
    }
  }
  const index = JSON.parse(await read("search-index.json"));
  assert.equal(index.pageCount, index.pages.length);
});

test("photo cleaner hreflang cluster uses the kept Japanese page", async () => {
  for (const file of ["iphone-photo-cleaner.html", "iphone-photo-cleaner-cn.html", "iphone-foto-cleaner-de.html", "nettoyeur-photo-iphone-fr.html", "ja-jp-best-iphone-photo-cleaner.html", "tr-tr-photo-cleaner.html"]) {
    const html = await read(file);
    assert.ok(html.includes(`<link rel="alternate" hreflang="ja" href="${origin}ja-jp-best-iphone-photo-cleaner.html">`), file);
  }
  const ja = await read("ja-jp-best-iphone-photo-cleaner.html");
  assert.ok(ja.includes("<summary>AI Cleaningは写真をサーバーにアップロードしますか？</summary>"));
});
