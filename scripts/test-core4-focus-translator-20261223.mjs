import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { applyCore4FocusTranslator20261223, translatorPages } from "./core4-focus-translator-20261223.mjs";

const siteDir = path.resolve(import.meta.dirname, "..");
const origin = "https://www.xiaozhonglvyou.com";

const decode = (v) =>
  v
    .replaceAll("&amp;", "&")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">");

const plain = (html) => decode(html.replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();

const jsonLdNodes = (html) =>
  [...html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)].flatMap((m) => {
    const parsed = JSON.parse(m[1]);
    return Array.isArray(parsed) ? parsed : parsed["@graph"] ?? [parsed];
  });

test("English and Chinese homepages prioritize the Core 4 apps and demote peripheral apps/games", async () => {
  const en = await readFile(path.join(siteDir, "index.html"), "utf8");
  const coreGrid = en.match(/<div class="app-grid" data-core-four-grid>[\s\S]*?<\/div><div class="more-apps-shelf"/)?.[0] ?? "";
  assert.ok(coreGrid.includes('id="travel-translator"'), "Core 4 must include travel-translator");
  assert.ok(coreGrid.includes('id="happyride"'), "Core 4 must include happyride");
  assert.ok(coreGrid.includes('id="ai-cleaning"'), "Core 4 must include ai-cleaning");
  assert.ok(coreGrid.includes('id="anti-spy-screen"'), "Core 4 must include anti-spy-screen");
  assert.ok(!coreGrid.includes('id="lailemma"'), "Lele Health must be in secondary shelf");
  assert.ok(!coreGrid.includes('id="twopic"'), "TwoPic must be in secondary shelf");
  assert.ok(!en.includes("Current on-screen interface is Simplified Chinese"), "Fixed stale HappyRide Chinese-only bullet");
  assert.ok(en.includes("12 interface languages including English"), "HappyRide card reflects 12 languages");
  assert.ok(en.includes('class="section content-section tool-page side-projects-strip" id="web-games"'));

  const zh = await readFile(path.join(siteDir, "zh-cn.html"), "utf8");
  const posApps = zh.indexOf('id="apps"');
  const posDecision = zh.indexOf('id="decision-guide"');
  const posTools = zh.indexOf('id="browser-tools-cn"');
  const posSecondary = zh.indexOf('id="new-portfolio-apps"');
  const posGames = zh.indexOf('id="web-games"');
  assert.ok(posApps > 0 && posApps < posDecision && posDecision < posTools, "zh-cn.html must lead with #apps -> #decision-guide -> #browser-tools-cn");
  assert.ok(posTools < posSecondary && posSecondary < posGames, "zh-cn.html must push peripheral apps and #web-games to the bottom");
  assert.ok(zh.includes('href="travel-translator-comparison-cn.html"'));
  assert.ok(zh.includes('href="menu-camera-translator-guide-cn.html"'));
});

test("Core-4 pillar pages keep strict topic-silo navigation with zero cross-pillar leakage", async () => {
  const navChecks = [
    ["travel-translator.html", ["ai-photo-classification.html", "mac-screen-privacy.html", "iphone-photo-cleaner.html"]],
    ["travel-translator-cn.html", ["ai-photo-classification-cn.html", "iphone-photo-cleaner-cn.html", "mac-screen-privacy-cn.html"]],
    ["voice-camera-translator-guide.html", ["ai-photo-organizer-guide.html"]],
    ["mac-screen-privacy.html", ["travel-translator.html", "ai-photo-classification.html", "iphone-photo-cleaner.html"]],
    ["mac-screen-privacy-cn.html", ["iphone-photo-cleaner-cn.html", "travel-translator-cn.html"]],
    ["screen-sharing-privacy-guide.html", ["iphone-photo-cleaner.html"]],
    ["iphone-photo-cleaner.html", ["travel-translator.html", "mac-screen-privacy.html"]],
    ["iphone-photo-cleaner-cn.html", ["travel-translator-cn.html", "mac-screen-privacy-cn.html"]],
    ["duplicate-photo-cleaner-cn.html", ["travel-translator-cn.html", "mac-screen-privacy-cn.html"]],
    ["ai-photo-classification.html", ["travel-translator.html", "mac-screen-privacy.html"]]
  ];
  for (const [file, forbidden] of navChecks) {
    const html = await readFile(path.join(siteDir, file), "utf8");
    for (const bad of forbidden) {
      assert.ok(!html.includes(`href="${bad}"`), `${file} still leaks cross-pillar link to ${bad}`);
    }
  }
});

test("all 4 new bilingual Translator pages have valid metadata, FAQs, preloads, and pure Translator nav", async () => {
  for (const p of translatorPages) {
    const html = await readFile(path.join(siteDir, p.file), "utf8");
    const url = `${origin}/${p.file}`;
    const title = decode(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? "");
    const desc = decode(html.match(/<meta\b(?=[^>]*name="description")[^>]*content="([^"]*)"/i)?.[1] ?? "");
    assert.ok(html.includes(`<html lang="${p.lang}">`), `${p.file} lang`);
    assert.ok(title.length >= 20 && title.length <= 60, `${p.file} title length=${title.length}`);
    assert.ok(desc.length >= 70 && desc.length <= 160, `${p.file} desc length=${desc.length}`);
    assert.ok(html.includes(`<link rel="canonical" href="${url}">`), `${p.file} canonical`);
    assert.ok(html.includes(`<link rel="preload" href="${p.heroWebp}" as="image" type="image/webp" fetchpriority="high">`), `${p.file} preload`);
    assert.ok(html.includes('content="app-id=6755734543'), `${p.file} Smart App Banner`);
    assert.ok(html.includes('class="verdict-box"'), `${p.file} verdict box`);
    assert.ok(html.includes('class="quick-toc"'), `${p.file} quick-toc`);
    assert.ok(html.includes('class="author-box"'), `${p.file} author box`);
    if (p.lang === "zh-CN") {
      assert.ok(html.includes('data-store-country="cn"'), `${p.file} CN store tracking`);
    }

    const nodes = jsonLdNodes(html);
    const article = nodes.find((n) => n["@type"] === "Article");
    const faq = nodes.find((n) => n["@type"] === "FAQPage");
    const crumb = nodes.find((n) => n["@type"] === "BreadcrumbList");
    assert.ok(article && faq && crumb, `${p.file} missing JSON-LD nodes`);
    assert.equal(article.mainEntityOfPage, url);
    assert.equal(article.inLanguage, p.lang);
    assert.equal(article.about[0].name, "Translation Specialist");
    assert.equal(faq.mainEntity.length, 4);
    const visible = [...html.matchAll(/<details\b[^>]*><summary>([\s\S]*?)<\/summary><p>([\s\S]*?)<\/p><\/details>/g)]
      .map((m) => [plain(m[1]), plain(m[2])]);
    assert.deepEqual(visible, faq.mainEntity.map((q) => [q.name, q.acceptedAnswer.text]), `${p.file} FAQ sync`);
  }
});

test("all 4 new Translator pages are registered cleanly across EN & CN sitemaps, feeds, search-index, and llms.txt", async () => {
  const guides = await readFile(path.join(siteDir, "guides.html"), "utf8");
  const dir = await readFile(path.join(siteDir, "directory.html"), "utf8");
  const llms = await readFile(path.join(siteDir, "llms.txt"), "utf8");
  const search = JSON.parse(await readFile(path.join(siteDir, "search-index.json"), "utf8"));
  assert.equal(search.pageCount, search.pages.length);

  for (const p of translatorPages) {
    const url = `${origin}/${p.file}`;
    assert.ok(dir.includes(`href="${p.file}"`), `directory missing ${p.file}`);
    assert.ok(llms.includes(url), `llms.txt missing ${p.file}`);
    assert.ok(search.pages.some((entry) => entry.url === url && entry.lang === p.lang), `search-index missing ${p.file}`);
    const sitemaps = p.lang === "zh-CN"
      ? ["sitemap.xml", "sitemap-articles.xml", "sitemap-cn.xml", "sitemap-local.xml", "sitemap.txt", "sitemap-articles.txt", "sitemap-cn.txt", "sitemap-local.txt", "feed.xml", "atom.xml"]
      : ["sitemap.xml", "sitemap-articles.xml", "sitemap-global.xml", "sitemap.txt", "sitemap-articles.txt", "sitemap-global.txt", "feed.xml", "atom.xml"];
    for (const sm of sitemaps) {
      const content = await readFile(path.join(siteDir, sm), "utf8");
      assert.ok(content.includes(url), `${sm} missing ${p.file}`);
    }
    if (p.lang === "en") {
      assert.ok(guides.includes(`href="${p.file}"`), `guides.html missing ${p.file}`);
    }
  }
});

test("Round 4 Core-4 focus & translator script is idempotent on second run", async () => {
  const result = await applyCore4FocusTranslator20261223(siteDir);
  assert.equal(result.writtenNew, 0);
  assert.equal(result.updatedHtml, 0);
});
