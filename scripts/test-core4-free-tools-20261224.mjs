import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { applyCore4FreeTools20261224, newToolPages } from "./core4-free-tools-20261224.mjs";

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

test("all 4 new Core-4 free tool pages have compliant metadata, reciprocal hreflang, CSP-safe markup, and synced FAQs", async () => {
  for (const p of newToolPages) {
    const html = await readFile(path.join(siteDir, p.file), "utf8");
    const url = `${origin}/${p.file}`;
    const title = decode(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? "");
    const desc = decode(html.match(/<meta\b(?=[^>]*name="description")[^>]*content="([^"]*)"/i)?.[1] ?? "");
    assert.ok(html.includes(`<html lang="${p.lang}">`), `${p.file} lang`);
    assert.ok(title.length >= 20 && title.length <= 60, `${p.file} title=${title.length}`);
    assert.ok(desc.length >= 70 && desc.length <= 160, `${p.file} desc=${desc.length}`);
    assert.ok(html.includes(`<link rel="canonical" href="${url}">`), `${p.file} canonical`);
    assert.ok(html.includes(`hreflang="en" href="${origin}/${p.enFile}"`), `${p.file} hreflang en`);
    assert.ok(html.includes(`hreflang="zh-CN" href="${origin}/${p.zhFile}"`), `${p.file} hreflang zh-CN`);
    assert.ok(html.includes("data-tool-convert"), `${p.file} convert block`);
    assert.ok(html.includes("data-mobile-apps-nav"), `${p.file} mobile apps nav`);
    assert.doesNotMatch(html, /\sstyle="/i, `${p.file} must not use inline styles under strict CSP`);

    const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])["@graph"];
    const webApp = graph.find((n) => n["@type"] === "WebApplication");
    const faq = graph.find((n) => n["@type"] === "FAQPage");
    assert.ok(webApp && webApp.isAccessibleForFree === true, `${p.file} WebApplication`);
    assert.equal(faq.mainEntity.length, 4);
    const visible = [...html.matchAll(/<details\b[^>]*><summary>([\s\S]*?)<\/summary><p>([\s\S]*?)<\/p><\/details>/g)]
      .map((m) => [plain(m[1]), plain(m[2])]);
    assert.deepEqual(visible, faq.mainEntity.map((q) => [q.name, q.acceptedAnswer.text]), `${p.file} FAQ sync`);
  }

  for (const jsFile of ["travel-phrase-tool.js", "screenshot-blur-tool.js"]) {
    const js = await readFile(path.join(siteDir, jsFile), "utf8");
    assert.doesNotMatch(js, /\.style\./, `${jsFile} must not mutate .style.* under style-src-attr 'none' CSP`);
    assert.doesNotMatch(js, /\bfetch\s*\(|XMLHttpRequest/, `${jsFile} must run 100% locally with zero network calls`);
  }
});

test("both new free tools are linked in tool hubs, homepages, sitemaps, feeds, search-index, and llms.txt", async () => {
  const toolsEn = await readFile(path.join(siteDir, "tools.html"), "utf8");
  const toolsZh = await readFile(path.join(siteDir, "tools-cn.html"), "utf8");
  const homeEn = await readFile(path.join(siteDir, "index.html"), "utf8");
  const homeZh = await readFile(path.join(siteDir, "zh-cn.html"), "utf8");
  const dir = await readFile(path.join(siteDir, "directory.html"), "utf8");
  const llms = await readFile(path.join(siteDir, "llms.txt"), "utf8");
  const search = JSON.parse(await readFile(path.join(siteDir, "search-index.json"), "utf8"));
  assert.equal(search.pageCount, search.pages.length);

  for (const p of newToolPages) {
    const url = `${origin}/${p.file}`;
    assert.ok(dir.includes(`href="${p.file}"`), `directory missing ${p.file}`);
    assert.ok(llms.includes(url), `llms.txt missing ${p.file}`);
    assert.ok(search.pages.some((e) => e.url === url && e.lang === p.lang), `search-index missing ${p.file}`);
    if (p.lang === "en") {
      assert.ok(toolsEn.includes(`href="${p.file}"`), `tools.html missing ${p.file}`);
      assert.ok(homeEn.includes(`href="${p.file}"`), `index.html missing ${p.file}`);
    } else {
      assert.ok(toolsZh.includes(`href="${p.file}"`), `tools-cn.html missing ${p.file}`);
      assert.ok(homeZh.includes(`href="${p.file}"`), `zh-cn.html missing ${p.file}`);
    }
    const sitemaps = p.lang === "zh-CN"
      ? ["sitemap.xml", "sitemap-cn.xml", "sitemap-local.xml", "sitemap.txt", "sitemap-cn.txt", "sitemap-local.txt", "feed.xml", "atom.xml"]
      : ["sitemap.xml", "sitemap-global.xml", "sitemap.txt", "sitemap-global.txt", "feed.xml", "atom.xml"];
    for (const sm of sitemaps) {
      assert.ok((await readFile(path.join(siteDir, sm), "utf8")).includes(url), `${sm} missing ${p.file}`);
    }
  }
});

test("pre-existing Core-4 App Store click-telemetry gaps are fixed", async () => {
  const off = await readFile(path.join(siteDir, "offline-translation-iphone-guide.html"), "utf8");
  assert.ok(off.includes('data-store-product="translation-specialist" data-storefront="ios-app-store" aria-label="View Translation Specialist on the App Store (opens in a new tab)">View it on the App Store</a>'));
  const hw = await readFile(path.join(siteDir, "hide-window-screen-sharing-mac.html"), "utf8");
  assert.ok(hw.includes('data-store-product="anti-spy-screen-lite" data-storefront="mac-app-store" aria-label="View Anti-spy screen Lite on the Mac App Store (opens in a new tab)">Anti-spy screen Lite</a>'));
});

test("Round 5 Core-4 free tools generator is idempotent on second run", async () => {
  const second = await applyCore4FreeTools20261224(siteDir);
  assert.equal(second.writtenNew, 0);
  assert.equal(second.updatedHtml, 0);
});
