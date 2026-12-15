import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

// December 2026 SEO batch 3: average cycling speed guide linked from the guide hub and the site directory.
const origin = "https://www.xiaozhonglvyou.com";
const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
const guides = ["average-cycling-speed-guide.html"];

const jsonLd = (html) =>
  [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));

const countVisibleMainWords = (html) => {
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] ?? html;
  const text = main.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  return text ? text.split(/\s+/).length : 0;
};

for (const file of guides) {
  test(`${file} has indexable metadata and valid structured data`, () => {
    const html = read(file);
    const url = `${origin}/${file}`;
    const title = html.match(/<title>([^<]+)<\/title>/)[1];
    const description = html.match(/<meta name="description" content="([^"]+)">/)[1];
    assert.ok(title.length <= 60, `title too long: ${title}`);
    assert.ok(description.length <= 155, `description too long: ${description.length}`);
    assert.match(html, new RegExp(`<link rel="canonical" href="${url}">`));
    assert.match(html, /<meta name="robots" content="index,follow,max-image-preview:large">/);
    assert.equal((html.match(/<h1>/g) ?? []).length, 1);

    const nodes = jsonLd(html);
    const article = nodes.find((n) => n["@type"] === "Article");
    assert.equal(article.mainEntityOfPage, url);
    assert.equal(article.headline, title.replace(/&amp;/g, "&"));
    assert.equal(article.wordCount, countVisibleMainWords(html));
    assert.ok(article.citation.every((c) => c.startsWith("https://")));
    assert.equal((html.match(/id="ride-tool"/g) ?? []).length, 1);
    assert.ok(html.includes('<script src="ride-tool.js'), "embedded calculator needs ride-tool.js");
    assert.ok(html.includes('<body class="tool-page tool-guide-page">'), "calculator styles are scoped to tool pages");
    assert.ok(html.includes('href="happyride-auto-ride-tracker.html"'));
    assert.equal((html.match(/<main\b/g) ?? []).length, 1);
    assert.equal((html.match(/<footer\b/g) ?? []).length, 1);
    assert.equal(nodes.find((n) => n["@type"] === "BreadcrumbList").itemListElement[2].item, url);
    const faq = nodes.find((n) => n["@type"] === "FAQPage");
    for (const q of faq.mainEntity) assert.ok(html.includes(`<summary>${q.name.replace(/&/g, "&amp;")}</summary>`) || html.includes(q.name));
  });

  test(`${file} is listed in sitemaps, feeds and search index`, () => {
    const url = `${origin}/${file}`;
    for (const f of ["sitemap.xml", "sitemap-articles.xml", "sitemap.txt", "feed.xml", "atom.xml", "llms.txt"]) {
      assert.ok(read(f).includes(url), `${f} is missing ${file}`);
    }
    const index = JSON.parse(read("search-index.json"));
    assert.equal(index.pageCount, index.pages.length);
    assert.ok(index.pages.some((p) => p.url === url));
  });

  test(`${file} is linked from the guide hub`, () => {
    assert.ok(read("guides.html").includes(`<a href="${file}">`));
  });
}

test("site directory links to the average cycling speed guide", () => {
  assert.ok(read("directory.html").includes('href="average-cycling-speed-guide.html"'));
});

test("guide hub ItemList stays numbered in order", () => {
  const nodes = jsonLd(read("guides.html")).flatMap((n) => n["@graph"] ?? [n]);
  const list = nodes.find((n) => n["@type"] === "ItemList");
  assert.equal(list.numberOfItems, list.itemListElement.length);
  list.itemListElement.forEach((item, i) => assert.equal(item.position, i + 1));
});
