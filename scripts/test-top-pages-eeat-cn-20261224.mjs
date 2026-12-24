import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { applyTopPagesEeatCn20261224, newChineseCore4Guides } from "./top-pages-eeat-cn-20261224.mjs";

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

test("top-impression cycling guides & calculators have Smart App Banner, FAQs, Quick Verdict, and tracked HappyRide CTA", async () => {
  for (const file of ["cycling-time-distance-guide.html", "cycling-time-distance-guide-cn.html"]) {
    const html = await readFile(path.join(siteDir, file), "utf8");
    assert.ok(html.includes('content="app-id=6786365305'), `${file} Smart App Banner`);
    assert.ok(html.includes('class="verdict-box"'), `${file} Quick Verdict box`);
    assert.ok(html.includes("data-quick-toc"), `${file} quick-toc`);
    assert.ok(html.includes("data-author-box"), `${file} author box`);
    assert.ok(html.includes('data-store-product="happyride-auto-ride-tracker"'), `${file} HappyRide store CTA`);
    const faq = jsonLdNodes(html).find((n) => n["@type"] === "FAQPage");
    assert.ok(faq && faq.mainEntity.length === 4, `${file} 4 FAQs`);
    const visible = [...html.matchAll(/<details\b[^>]*><summary>([\s\S]*?)<\/summary><p>([\s\S]*?)<\/p><\/details>/g)]
      .map((m) => [plain(m[1]), plain(m[2])]);
    assert.deepEqual(visible, faq.mainEntity.map((q) => [q.name, q.acceptedAnswer.text]), `${file} FAQ sync`);
  }

  for (const file of ["cycling-speed-calculator.html", "cycling-speed-calculator-cn.html"]) {
    const html = await readFile(path.join(siteDir, file), "utf8");
    assert.ok(html.includes('content="app-id=6786365305'), `${file} Smart App Banner`);
    assert.ok(html.includes('data-store-product="happyride-auto-ride-tracker"'), `${file} HappyRide direct CTA`);
  }
});

test("9 core guide pages carry verified E-E-A-T author boxes", async () => {
  for (const file of [
    "screen-sharing-privacy-guide.html",
    "hide-window-screen-sharing-mac.html",
    "voice-camera-translator-guide.html",
    "offline-translation-iphone-guide.html",
    "duplicate-photo-cleaner-guide.html",
    "iphone-storage-cleanup-guide.html",
    "iphone-system-data-guide.html",
    "free-up-icloud-storage-guide.html",
    "average-cycling-speed-guide.html"
  ]) {
    const html = await readFile(path.join(siteDir, file), "utf8");
    assert.ok(html.includes('class="author-box"'), `${file} missing author-box`);
  }
});

test("2 new Chinese Mac privacy & cycling guides pass metadata, FAQ sync, and discovery checks", async () => {
  const zh = await readFile(path.join(siteDir, "zh-cn.html"), "utf8");
  const dir = await readFile(path.join(siteDir, "directory.html"), "utf8");
  const llms = await readFile(path.join(siteDir, "llms.txt"), "utf8");
  const search = JSON.parse(await readFile(path.join(siteDir, "search-index.json"), "utf8"));
  assert.equal(search.pageCount, search.pages.length);

  for (const p of newChineseCore4Guides) {
    const html = await readFile(path.join(siteDir, p.file), "utf8");
    const url = `${origin}/${p.file}`;
    const title = decode(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? "");
    const desc = decode(html.match(/<meta\b(?=[^>]*name="description")[^>]*content="([^"]*)"/i)?.[1] ?? "");
    assert.ok(html.includes('<html lang="zh-CN">'), `${p.file} zh-CN`);
    assert.ok(title.length >= 20 && title.length <= 60, `${p.file} title=${title.length}`);
    assert.ok(desc.length >= 70 && desc.length <= 160, `${p.file} desc=${desc.length}`);
    assert.ok(html.includes('data-store-country="cn"'), `${p.file} CN store tracking`);
    if (p.appId) assert.ok(html.includes(`app-id=${p.appId}`), `${p.file} Smart App Banner`);
    else assert.ok(!html.includes("apple-itunes-app"), `${p.file} Mac guide must omit iOS banner`);

    const nodes = jsonLdNodes(html);
    const faq = nodes.find((n) => n["@type"] === "FAQPage");
    assert.equal(faq.mainEntity.length, 4);
    const visible = [...html.matchAll(/<details\b[^>]*><summary>([\s\S]*?)<\/summary><p>([\s\S]*?)<\/p><\/details>/g)]
      .map((m) => [plain(m[1]), plain(m[2])]);
    assert.deepEqual(visible, faq.mainEntity.map((q) => [q.name, q.acceptedAnswer.text]), `${p.file} FAQ sync`);

    assert.ok(zh.includes(`href="${p.file}"`), `zh-cn.html missing ${p.file}`);
    assert.ok(dir.includes(`href="${p.file}"`), `directory.html missing ${p.file}`);
    assert.ok(llms.includes(url), `llms.txt missing ${p.file}`);
    assert.ok(search.pages.some((e) => e.url === url && e.lang === "zh-CN"), `search-index missing ${p.file}`);
    for (const sm of ["sitemap.xml", "sitemap-articles.xml", "sitemap-cn.xml", "sitemap-local.xml", "sitemap.txt", "sitemap-articles.txt", "sitemap-cn.txt", "sitemap-local.txt", "feed.xml", "atom.xml"]) {
      assert.ok((await readFile(path.join(siteDir, sm), "utf8")).includes(url), `${sm} missing ${p.file}`);
    }
  }
});

test("Round 6 script is idempotent on second run", async () => {
  const second = await applyTopPagesEeatCn20261224(siteDir);
  assert.equal(second.writtenNew, 0);
  assert.equal(second.updatedHtml, 0);
});
