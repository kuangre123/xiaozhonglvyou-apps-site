import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import vm from "node:vm";
import { applyPlaybookOptimization20261223, newPages } from "./playbook-optimization-20261223.mjs";

const siteDir = path.resolve(import.meta.dirname, "..");
const origin = "https://www.xiaozhonglvyou.com";
const read = (file) => readFile(path.join(siteDir, file), "utf8");
const decode = (s) => s.replaceAll("&quot;", '"').replaceAll("&#39;", "'").replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&");
const plain = (html) => decode(html.replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
const jsonLd = (html) =>
  [...html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)].flatMap((m) => {
    const parsed = JSON.parse(m[1]);
    return Array.isArray(parsed) ? parsed : parsed["@graph"] ?? [parsed];
  });

test("all 4 new Alternatives and vs pages have compliant metadata, FAQs, preloads, and honest links", async () => {
  for (const spec of newPages) {
    const html = await read(spec.file);
    const url = `${origin}/${spec.file}`;
    const title = decode(html.match(/<title>([\s\S]*?)<\/title>/i)[1]);
    const description = decode(html.match(/<meta name="description" content="([^"]*)"/i)[1]);
    assert.equal(title, spec.title, spec.file);
    assert.ok(title.length >= 20 && title.length <= 60, `${spec.file} title len ${title.length}`);
    assert.ok(description.length >= 70 && description.length <= 160, `${spec.file} desc len ${description.length}`);
    assert.ok(html.includes(`<link rel="canonical" href="${url}">`), spec.file);
    assert.match(html, /<meta name="robots" content="index,follow,max-image-preview:large">/, spec.file);
    assert.equal((html.match(/<h1\b/gi) || []).length, 1, spec.file);
    assert.ok(html.includes(`<link rel="preload" href="${spec.heroWebp}" as="image" type="image/webp" fetchpriority="high">`), `${spec.file}: preload`);
    assert.ok(html.includes('class="verdict-box"'), `${spec.file}: Quick verdict box`);
    assert.ok(html.includes('class="quick-toc"'), `${spec.file}: Quick TOC`);
    assert.ok(html.includes('class="author-box"'), `${spec.file}: Author box`);

    const nodes = jsonLd(html);
    const article = nodes.find((n) => n["@type"] === "Article");
    assert.equal(article.mainEntityOfPage, url);
    assert.equal(article.headline, title);
    const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)[1];
    assert.equal(article.wordCount, plain(main).split(/\s+/).length, `${spec.file}: wordCount parity`);

    const faq = nodes.find((n) => n["@type"] === "FAQPage");
    assert.equal(faq.mainEntity.length, 4, `${spec.file}: 4 FAQs`);
    const visibleFaqs = [...html.matchAll(/<details\b[^>]*>\s*<summary>([\s\S]*?)<\/summary>\s*<p>([\s\S]*?)<\/p>\s*<\/details>/g)]
      .map((m) => [plain(m[1]), plain(m[2])]);
    assert.deepEqual(visibleFaqs, faq.mainEntity.map((q) => [q.name, q.acceptedAnswer.text]), `${spec.file}: FAQ parity`);

    if (spec.appId) {
      assert.ok(html.includes(`<meta name="apple-itunes-app" content="app-id=${spec.appId}`), `${spec.file}: Smart App Banner`);
    } else {
      assert.doesNotMatch(html, /name="apple-itunes-app"/, `${spec.file}: Mac comparison should not emit iOS Smart App Banner`);
    }

    // Ensure paid GIFmaker links never contain "free" in anchor text.
    for (const [tag, href, text] of html.matchAll(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi)) {
      if (href.includes("gif-maker.html") || href.includes("id6783559364")) {
        assert.doesNotMatch(plain(text), /\bfree\b|免费/i, `${spec.file}: paid GIFmaker link cannot claim free (${tag})`);
      }
    }
  }
});

test("all 4 new pages are registered cleanly across hubs, sitemaps, feeds, search-index, and llms.txt", async () => {
  const guides = await read("guides.html");
  const directory = await read("directory.html");
  const llms = await read("llms.txt");
  const feed = await read("feed.xml");
  const atom = await read("atom.xml");
  const index = JSON.parse(await read("search-index.json"));
  assert.equal(index.pageCount, index.pages.length);

  const guideNodes = jsonLd(guides);
  const itemList = guideNodes.find((n) => n["@type"] === "ItemList");
  assert.equal(itemList.numberOfItems, itemList.itemListElement.length);
  itemList.itemListElement.forEach((it, idx) => assert.equal(it.position, idx + 1));

  for (const spec of newPages) {
    const url = `${origin}/${spec.file}`;
    assert.ok(guides.includes(`href="${spec.file}"`), `guides.html missing ${spec.file}`);
    assert.ok(directory.includes(`href="${spec.file}"`), `directory.html missing ${spec.file}`);
    assert.ok(llms.includes(`(${url})`), `llms.txt missing ${spec.file}`);
    assert.ok(feed.includes(`<link>${url}</link>`), `feed.xml missing ${spec.file}`);
    assert.ok(atom.includes(`<id>${url}</id>`), `atom.xml missing ${spec.file}`);
    assert.equal(index.pages.filter((p) => p.url === url).length, 1, `search-index.json entry for ${spec.file}`);
    for (const sm of ["sitemap.xml", "sitemap-articles.xml", "sitemap-global.xml", "sitemap.txt", "sitemap-articles.txt", "sitemap-global.txt"]) {
      const content = await read(sm);
      assert.ok(content.includes(url), `${sm} missing ${spec.file}`);
    }
  }
});

test("about.html E-E-A-T hub and comparison TOC/cross-links are live without breaking Dec 12 snippets", async () => {
  const about = await read("about.html");
  assert.ok(about.includes("Lele Health"), "about.html should use current Lele Health name");
  assert.doesNotMatch(about, /Lailemma tracks menstrual cycles/, "about.html should not keep stale Lailemma copy");
  assert.ok(about.includes('id="verification-method"'), "about.html missing editorial verification section");
  assert.ok(about.includes("https://github.com/kuangre123/xiaozhonglvyou-apps-site"), "about.html missing public GitHub link");

  for (const [file, target] of [
    ["iphone-photo-cleaner-comparison.html", "cleanup-app-alternatives-iphone.html"],
    ["best-gif-maker-apps-iphone.html", "imgplay-alternatives-iphone.html"],
    ["best-travel-translator-apps-iphone.html", "offline-translation-iphone-guide.html"]
  ]) {
    const html = await read(file);
    assert.ok(html.includes("data-quick-toc"), `${file}: missing Quick TOC`);
    assert.ok(html.includes(`href="${target}"`), `${file}: missing cross-link to ${target}`);
  }
});

test("Try-a-Sample buttons exist on all 4 free tool pages and run locally with zero network requests", async () => {
  for (const file of ["image-compressor.html", "image-compressor-cn.html"]) {
    const html = await read(file);
    assert.ok(html.includes("data-image-sample"), `${file}: missing sample button`);
  }
  for (const file of ["gif-maker-online.html", "gif-maker-online-cn.html"]) {
    const html = await read(file);
    assert.ok(html.includes('id="gif-tool-sample"'), `${file}: missing sample button`);
  }

  const imageJs = await read("image-tool.js");
  const gifJs = await read("gif-tool.js");
  const gifCodecJs = await read("gif-codec.js");
  for (const [name, src] of [["image-tool.js", imageJs], ["gif-tool.js", gifJs]]) {
    assert.doesNotMatch(src, /\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|importScripts)\s*\(/, `${name}: forbidden network API`);
  }

  // Exercise Try-a-Sample in an isolated zero-network VM harness for image-tool.js
  function pngBytes(w = 4, h = 2) {
    const b = new Uint8Array(24);
    b.set([137, 80, 78, 71, 13, 10, 26, 10]);
    b.set([73, 72, 68, 82], 12);
    const dv = new DataView(b.buffer);
    dv.setUint32(16, w);
    dv.setUint32(20, h);
    return b;
  }

  const events = [];
  const nodes = new Map();
  class MockEl {
    constructor(tag = "div") { this.tagName = tag; this.listeners = new Map(); this.attributes = new Map(); this.children = []; this.dataset = {}; this.value = ""; this.hidden = false; this.disabled = false; this.files = []; this.textContent = ""; this.validity = { valid: true }; this.classList = { toggle() {} }; }
    addEventListener(n, fn) { this.listeners.set(n, [...(this.listeners.get(n) ?? []), fn]); }
    async emit(n) { for (const fn of this.listeners.get(n) ?? []) await fn({ type: n, preventDefault() {} }); }
    setAttribute(n, v) { this.attributes.set(n, String(v)); }
    getAttribute(n) { return this.attributes.get(n) ?? ""; }
    removeAttribute(n) { this.attributes.delete(n); }
    append(...items) { this.children.push(...items); }
    appendChild(item) { this.children.push(item); }
    replaceChildren(...items) { this.children = items; }
    querySelector() { return new MockEl("option"); }
    querySelectorAll() { return []; }
    focus() {}
  }
  class MockCanvas extends MockEl {
    constructor() { super("canvas"); this.width = 4; this.height = 2; }
    getContext() {
      const self = this;
      return {
        canvas: self,
        fillStyle: "",
        createLinearGradient() { return { addColorStop() {} }; },
        fillRect() {},
        drawImage() {},
        putImageData() {},
        getImageData() { return { data: new Uint8ClampedArray(self.width * self.height * 4).fill(200) }; }
      };
    }
    toBlob(cb, type) { queueMicrotask(() => cb(new Blob([pngBytes(4, 2)], { type: type || "image/png" }))); }
    toDataURL(type) { return `data:${type};base64,AA==`; }
  }
  class MockImage extends MockEl {
    constructor() { super("img"); this.width = 4; this.height = 2; this.naturalWidth = 4; this.naturalHeight = 2; }
    set src(v) { this._src = v; if (v) queueMicrotask(() => this.onload?.()); }
    get src() { return this._src ?? ""; }
  }
  const getNode = (k) => { if (!nodes.has(k)) nodes.set(k, new MockEl()); return nodes.get(k); };
  const widget = new MockEl();
  widget.querySelector = (sel) => getNode(sel.match(/data-image-([^\]]+)/)?.[1]);
  getNode("quality").value = "80";
  getNode("format").value = "image/jpeg";
  let blobId = 0;
  const localUrl = { createObjectURL: () => `blob:local-${++blobId}`, revokeObjectURL() {} };
  const deny = () => { throw new Error("Network call forbidden"); };
  const sandbox = {
    window: {
      URL: localUrl,
      trackAnalyticsEvent: (ev, p) => events.push([ev, p]),
      addEventListener() {},
      createImageBitmap: async () => ({ width: 4, height: 2, close() {} })
    },
    document: {
      documentElement: { lang: "en" },
      querySelector: () => widget,
      createElement: (tag) => (tag === "canvas" ? new MockCanvas() : tag === "img" ? new MockImage() : new MockEl(tag))
    },
    URL: localUrl, Image: MockImage, Blob, File, Uint8Array, Uint8ClampedArray, DataView,
    Promise, setTimeout, clearTimeout, queueMicrotask,
    fetch: deny, XMLHttpRequest: deny, WebSocket: deny, EventSource: deny, navigator: { sendBeacon: deny }
  };
  vm.createContext(sandbox);
  vm.runInContext(imageJs, sandbox, { timeout: 3000 });
  await getNode("sample").emit("click");
  assert.equal(getNode("result-panel").hidden, false, "Image sample should display result panel");
  assert.ok(events.some(([e]) => e === "tool_success"), "Image sample should fire tool_success");

  // Exercise Try-4-sample-frames in gif-tool.js with real LocalGifCodec and zero network
  const gifNodes = new Map();
  const gifNode = (k) => { if (!gifNodes.has(k)) gifNodes.set(k, new MockEl()); return gifNodes.get(k); };
  const gifWidget = new MockEl();
  gifWidget.querySelectorAll = () => [];
  gifNode("mode").value = "photos";
  gifNode("size").value = "240";
  gifNode("delay").value = "200";
  const gifEvents = [];
  const codecBox = { Uint8Array, Uint8ClampedArray, Object, Array, Number, Math, Error, Promise };
  vm.createContext(codecBox);
  vm.runInContext(gifCodecJs, codecBox, { timeout: 3000 });
  const gifSandbox = {
    window: { URL: localUrl, LocalGifCodec: codecBox.LocalGifCodec, trackAnalyticsEvent: (ev, p) => gifEvents.push([ev, p]), addEventListener() {} },
    document: {
      documentElement: { lang: "en" },
      getElementById: (id) => (id === "gif-tool" ? gifWidget : gifNode(id.replace(/^gif-tool-/, ""))),
      createElement: (tag) => (tag === "canvas" ? new MockCanvas() : tag === "img" ? new MockImage() : new MockEl(tag))
    },
    URL: localUrl, Image: MockImage, Blob, File, Uint8Array, Uint8ClampedArray, DataView,
    AbortController, Promise, setTimeout, clearTimeout, queueMicrotask,
    fetch: deny, XMLHttpRequest: deny, WebSocket: deny, EventSource: deny, navigator: { sendBeacon: deny }
  };
  vm.createContext(gifSandbox);
  vm.runInContext(gifJs, gifSandbox, { timeout: 3000 });
  await gifNode("sample").emit("click");
  assert.equal(gifNode("result").hidden, false, "GIF sample should display animated result");
  assert.ok(gifEvents.some(([e, p]) => e === "tool_success" && p.frames === 4), "GIF sample should produce 4 frames");
});

test("playbook optimization script is idempotent on second run", async () => {
  const second = await applyPlaybookOptimization20261223(siteDir);
  assert.equal(second.writtenNew, 0);
  assert.equal(second.updatedHtml, 0);
});
