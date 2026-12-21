import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const origin = "https://www.xiaozhonglvyou.com/";
const read = (file) => readFile(new URL(`../${file}`, import.meta.url), "utf8");
const pages = [
  ["twopic-dual-camera-cn.html", "twopic-dual-camera.html", "6800405096", "cn"],
  ["inkstone-markdown-notes-cn.html", "inkstone-markdown-notes.html", "6810287923", "cn"],
  ["lailemma-period-tracker-cn.html", "lailemma-period-tracker.html", "6775935474", "us"]
];
const decode = (s) => s.replaceAll("&quot;", '"').replaceAll("&#39;", "'").replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&");

test("Chinese app pages are indexable, link to their English equivalents, and use the expected App Store ID", async () => {
  for (const [file, english, appId, store] of pages) {
    const html = await read(file);
    const other = await read(english);
    assert.match(html, /<html lang="zh-CN">/);
    assert.ok(html.includes(`<link rel="canonical" href="${origin}${file}">`));
    assert.match(html, /<meta name="robots" content="index,follow/);
    assert.ok(html.includes(`hreflang="en" href="${origin}${english}"`));
    assert.ok(html.includes(`hreflang="zh-CN" href="${origin}${file}"`));
    assert.ok(other.includes(`hreflang="zh-CN" href="${origin}${file}"`));
    assert.ok(other.includes(`href="${file}" lang="zh-CN"`));
    assert.match(html, new RegExp(`apps\\.apple\\.com/${store}/app/(?:[^/"]+/)?id${appId}`));
    assert.ok(html.includes(`data-store-country="${store}"`));
    const schema = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])["@graph"];
    const page = schema.find(node => node["@type"] === "WebPage");
    const app = schema.find(node => node["@type"] === "SoftwareApplication");
    const faq = schema.find(node => node["@type"] === "FAQPage");
    assert.equal(page.inLanguage, "zh-CN");
    assert.equal(page.mainEntity["@id"], app["@id"]);
    assert.equal(app["@id"], `${origin}${english}#app`);
    assert.ok(faq.mainEntity.length >= 4);
    for (const question of faq.mainEntity) {
      const visible = [...html.matchAll(/<summary>([\s\S]*?)<\/summary><p>([\s\S]*?)<\/p>/g)]
        .map(([, q, a]) => [decode(q), decode(a)]);
      assert.ok(visible.some(([q, a]) => q === question.name && a === question.acceptedAnswer.text));
    }
  }
});

test("the Chinese app directory and discovery resources list the new canonical pages", async () => {
  const hub = await read("zh-cn.html");
  const directory = await read("directory.html");
  const llms = await read("llms.txt");
  const index = JSON.parse(await read("search-index.json"));
  assert.equal(index.pageCount, index.pages.length);
  assert.match(hub, /九款实用应用/);
  assert.match(hub, /Lele Health/);
  assert.doesNotMatch(hub, /Laleme）2\.0\.7/);
  for (const [file] of pages) {
    const url = origin + file;
    assert.ok(hub.includes(`href="${file}"`));
    assert.ok(directory.includes(`href="${file}"`));
    assert.ok(llms.includes(`(${url})`));
    assert.equal(index.pages.filter(page => page.url === url).length, 1);
    assert.equal(index.pages.find(page => page.url === url).lang, "zh-CN");
    for (const sitemap of ["sitemap.xml", "sitemap-local.xml", "sitemap-cn.xml"]) {
      const locs = [...(await read(sitemap)).matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc]) => loc);
      assert.equal(locs.filter(loc => loc === url).length, 1, sitemap);
    }
    for (const sitemap of ["sitemap.txt", "sitemap-local.txt", "sitemap-cn.txt"]) {
      const locs = (await read(sitemap)).split(/\r?\n/);
      assert.equal(locs.filter(loc => loc === url).length, 1, sitemap);
    }
  }
});
