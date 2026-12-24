#!/usr/bin/env node
import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { minifyHtml } from "./minify-html.mjs";
import { articleKeywordsByFile } from "./article-keyword-map.mjs";
import { isMainSiteHtmlFile } from "./standalone-privacy-pages.mjs";

const origin = "https://www.xiaozhonglvyou.com";
const publishDate = "2026-12-24";
const publishLabelZh = "2026 年 12 月 24 日";
const pubDateRss = "Thu, 24 Dec 2026 06:00:00 GMT";
const pubDateAtom = "2026-12-24T06:00:00Z";
const csp = "default-src 'self'; base-uri 'self'; object-src 'none'; img-src 'self' https: data: blob:; media-src 'self' blob:; script-src 'self' https://www.googletagmanager.com; script-src-attr 'none'; style-src 'self'; style-src-attr 'none'; connect-src 'self' https://www.googletagmanager.com https://www.google-analytics.com https://*.google-analytics.com https://analytics.google.com; form-action 'none'; upgrade-insecure-requests";

const esc = (v) =>
  String(v)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

function sha12(buf) {
  return createHash("sha256").update(buf).digest("hex").slice(0, 12);
}

function countVisibleMainWords(html) {
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] ?? html;
  const text = main
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return text ? text.split(/\s+/).length : 0;
}

function syncArticleWordCount(html) {
  const words = countVisibleMainWords(html);
  return html.replace(/(<script\b[^>]*type=["']application\/ld\+json["'][^>]*>)([\s\S]*?)(<\/script>)/gi, (_, open, body, close) => {
    const data = JSON.parse(body);
    let touched = false;
    const visit = (node) => {
      if (!node || typeof node !== "object") return;
      if (node["@type"] === "Article" && typeof node.wordCount === "number") {
        node.wordCount = words;
        touched = true;
      }
      for (const child of Object.values(node)) {
        if (Array.isArray(child)) child.forEach(visit);
        else if (child && typeof child === "object") visit(child);
      }
    };
    if (Array.isArray(data)) data.forEach(visit);
    else visit(data);
    return touched ? open + JSON.stringify(data).replaceAll("<", "\\u003c") + close : open + body + close;
  });
}

function ensureSmartBanner(html, appId, url) {
  if (html.includes('name="apple-itunes-app"')) return html;
  const tag = `<meta name="apple-itunes-app" content="app-id=${appId}, app-argument=${url}">`;
  return html.replace(/(<meta name="theme-color"[^>]*>)/, `$1${tag}`);
}

const authorBoxEn =
  '<div class="author-box" data-author-box><strong>Written and verified by <a href="about.html" rel="author">Bo Chen</a></strong><p>Independent iOS and macOS developer behind CrazyAIAgent. Product capabilities, formulas, and Apple platform settings are verified against official documentation and current public App Store listings. <a href="about.html#verification-method">Read our verification method</a>.</p></div>';

const authorBoxZh =
  '<div class="author-box" data-author-box><strong>作者与核验：<a href="about.html" rel="author">Bo Chen</a>（CrazyAIAgent 独立开发者）</strong><p>页面中的系统设置步骤、计算公式与产品边界均依据 Apple 官方支持文档与公开 App Store 页面核对。<a href="about.html#verification-method">查看内容核验方法</a>。</p></div>';

// 1. Upgrade the 2 top-impression cycling time/distance guides (EN: 4,679 impr, ZH: 929 impr)
// Strictly preserves frozen titles, dates (2026-10-28 / 2026-11-13), 5 <th scope="row">, and exact 2 ?mode=time#ride-tool links!
function upgradeCyclingTimeGuide(original, isZh) {
  let html = original;
  const file = isZh ? "cycling-time-distance-guide-cn.html" : "cycling-time-distance-guide.html";
  const url = `${origin}/${file}`;
  html = ensureSmartBanner(html, "6786365305", url);

  // Add Hero Quick Verdict box once
  if (!html.includes('class="verdict-box"')) {
    const verdict = isZh
      ? '<div class="verdict-box"><strong>快速结论</strong><p>按平路常见 20 km/h 均速估算：骑行 10 公里约需 30 分钟、20 公里约 1 小时、30 公里约 1 小时 30 分、50 公里约 2 小时 30 分（纯骑行移动时间，休息停留需单独叠加）。</p></div>'
      : '<div class="verdict-box"><strong>Quick answer</strong><p>At a steady 20 km/h pace, moving time is 30 min for 10 km, 1 hr for 20 km, 1 hr 30 min for 30 km, and 2 hr 30 min for 50 km. Add coffee stops and red-light delays separately for total elapsed time.</p></div>';
    html = html.replace(/(<p class="hero-summary">[\s\S]*?<\/p>)/, `$1${verdict}`);
  }

  // Add .quick-toc jump bar once (without adding extra ?mode=time#ride-tool occurrences!)
  if (!html.includes("data-quick-toc")) {
    const toc = isZh
      ? '<nav class="quick-toc" data-quick-toc aria-label="页面目录"><span class="quick-toc-label">快速跳转：</span><a href="#ride-time-examples">距离耗时表</a><a href="#cycling-time-faq">常见问题</a><a href="cycling-speed-calculator-cn.html">打开骑行计算器</a><a href="automatic-bike-ride-tracker-cn.html">自动记录设置</a></nav>'
      : '<nav class="quick-toc" data-quick-toc aria-label="On this page"><span class="quick-toc-label">Jump to:</span><a href="#ride-time-examples">Distance table</a><a href="#cycling-time-faq">FAQ</a><a href="cycling-speed-calculator.html">Open calculator</a><a href="automatic-bike-ride-tracker-iphone.html">Auto-track rides</a></nav>';
    html = html.replace(/(<section class="page-hero tool-intro">[\s\S]*?<\/section>)/, `$1${toc}`);
  }

  // Add visible FAQ + HappyRide direct App Store conversion box + AuthorBox once
  const faqs = isZh
    ? [
        ["新手骑行 10 公里一般需要多久？", "大多数城市通勤或休闲新手按 15 km/h 均速骑行 10 公里约需 40 分钟移动时间；若平路节奏达到 20 km/h，约需 30 分钟。遇红绿灯或坡道时请再预留 5–10 分钟。"],
        ["骑行 20 公里和 50 公里分别要留多少时间？", "按 20 km/h 均速计算，20 公里纯骑行时间为 1 小时、50 公里为 2 小时 30 分。长途 50 公里通常还需额外加 20–40 分钟补水与休息时间。"],
        ["骑行均速和含休息的全程均速有什么区别？", "移动均速只用距离除以纯踩踏时间，反映体能节奏；全程均速用距离除以含休息的总时长，更适合用来判断几点能到达终点。"],
        ["怎么在 iPhone 上不用点开始也能测出真实均速？", "可以在 iPhone 上使用快乐轻骑（HappyRide），授权后台定位与运动权限后，它会在达标骑行开始时自动记录路线与真实均速并同步 Apple 健康（核心自动记录免费）。"]
      ]
    : [
        ["How long does it take a beginner to cycle 10 km?", "At a relaxed 15 km/h pace, cycling 10 km takes 40 minutes of moving time. At a steady 20 km/h commuter pace, 10 km takes 30 minutes before traffic lights or stops."],
        ["How long does it take to bike 20 km or 50 km?", "At 20 km/h moving speed, 20 km takes 1 hour and 50 km takes 2 hours 30 minutes of pedaling. Plan extra elapsed time for water breaks, hills, and headwinds."],
        ["Why is my moving speed higher than my overall average speed?", "Moving speed divides distance only by active pedaling time, while overall average speed includes traffic lights, coffee stops, and photo breaks. Keeping both separate gives realistic arrival estimates."],
        ["How can I track my real average cycling speed on iPhone without pressing Start?", "HappyRide uses iPhone Motion & Fitness and Always location permissions to detect qualifying rides automatically in the background, log GPS routes and real average speed, and save workouts to Apple Health (core tracking is free)."]
      ];

  if (!html.includes('id="cycling-time-faq"')) {
    const convertBox = isZh
      ? '<div class="tool-convert-block" data-tool-convert><p><strong>不想每次靠估？让 iPhone 自动记录你的真实骑行均速与路线。</strong> 快乐轻骑（HappyRide）核心自动记录免费，无需手动点开始，自动写入 Apple 健康。</p><div class="tool-inline-actions"><a class="button button-primary" href="https://apps.apple.com/cn/app/%E5%BF%AB%E4%B9%90%E8%BD%BB%E9%AA%91-%E8%87%AA%E5%8A%A8%E9%AA%91%E8%A1%8C%E8%BF%90%E5%8A%A8%E8%AE%B0%E5%BD%95/id6786365305?uo=4" target="_blank" rel="noopener noreferrer" data-analytics-event="app_store_click" data-store-product="happyride-auto-ride-tracker" data-storefront="ios-app-store" data-store-country="cn" aria-label="在中国区 App Store 查看快乐轻骑自动骑行运动记录（在新标签页打开）">免费下载快乐轻骑（iPhone）</a> <a class="button button-secondary" href="automatic-bike-ride-tracker-cn.html">查看自动骑行设置教程</a></div></div>'
      : '<div class="tool-convert-block" data-tool-convert><p><strong>Want your real pace instead of estimates?</strong> HappyRide detects qualifying iPhone bike rides automatically in the background and logs GPS routes and Apple Health workouts (core tracking is free).</p><div class="tool-inline-actions"><a class="button button-primary" href="https://apps.apple.com/us/app/happyride-auto-ride-tracker/id6786365305?uo=4" target="_blank" rel="noopener noreferrer" data-analytics-event="app_store_click" data-store-product="happyride-auto-ride-tracker" data-storefront="ios-app-store" aria-label="Get HappyRide automatic bike ride tracker free on the App Store (opens in a new tab)">Get HappyRide free on iPhone</a> <a class="button button-secondary" href="strava-alternatives-auto-bike-tracker.html">Compare Strava alternatives</a></div></div>';

    const faqSec = `<section class="section faq" id="cycling-time-faq"><div class="section-inner"><div class="section-heading"><p class="section-kicker">FAQ</p><h2>${isZh ? "骑行耗时与均速常见问题。" : "Cycling time &amp; speed FAQ."}</h2></div><div class="faq-list">${faqs
      .map(([q, a], i) => `<details${i === 0 ? " open" : ""}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`)
      .join("")}</div>${convertBox}${isZh ? authorBoxZh : authorBoxEn}</div></section>`;
    html = html.replace("</main>", `${faqSec}</main>`);
  }

  // Inject matching FAQPage node into @graph if missing
  html = html.replace(/(<script\b[^>]*type=["']application\/ld\+json["'][^>]*>)([\s\S]*?)(<\/script>)/i, (_, open, body, close) => {
    const data = JSON.parse(body);
    const graph = Array.isArray(data["@graph"]) ? data["@graph"] : null;
    if (graph && !graph.some((n) => n["@type"] === "FAQPage")) {
      graph.push({
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        inLanguage: isZh ? "zh-CN" : "en",
        mainEntity: faqs.map(([name, text]) => ({
          "@type": "Question",
          name,
          acceptedAnswer: { "@type": "Answer", text }
        }))
      });
    }
    return open + JSON.stringify(data).replaceAll("<", "\\u003c") + close;
  });

  return syncArticleWordCount(minifyHtml(html));
}

// 2. Upgrade the 2 top-impression cycling speed calculator pages (EN: 1,983 impr, ZH: 1,182 impr)
function upgradeCyclingCalculator(original, isZh, rideToolHash) {
  let html = original;
  const file = isZh ? "cycling-speed-calculator-cn.html" : "cycling-speed-calculator.html";
  const url = `${origin}/${file}`;
  html = ensureSmartBanner(html, "6786365305", url);
  html = html.replace(/src="ride-tool\.js\?v=[a-f0-9]+"/g, `src="ride-tool.js?v=${rideToolHash}"`);

  // Upgrade .tool-convert-block to include a direct tracked HappyRide App Store CTA + localized CN guide link
  if (isZh) {
    html = html.replace(
      /<div class="tool-convert-block" data-tool-convert>[\s\S]*?<\/div><\/div>/,
      '<div class="tool-convert-block" data-tool-convert><p><strong>不想每次手动算或忘点开始？</strong> 快乐轻骑（HappyRide）可在 iPhone 后台自动识别骑行并记录 GPS 路线与均速（核心自动记录免费）。</p><div class="tool-convert-actions"><a class="btn btn-primary" href="https://apps.apple.com/cn/app/%E5%BF%AB%E4%B9%90%E8%BD%BB%E9%AA%91-%E8%87%AA%E5%8A%A8%E9%AA%91%E8%A1%8C%E8%BF%90%E5%8A%A8%E8%AE%B0%E5%BD%95/id6786365305?uo=4" target="_blank" rel="noopener noreferrer" data-analytics-event="app_store_click" data-store-product="happyride-auto-ride-tracker" data-storefront="ios-app-store" data-store-country="cn" aria-label="在中国区 App Store 查看快乐轻骑自动骑行运动记录（在新标签页打开）">免费下载快乐轻骑</a><a class="btn btn-secondary" href="happyride-auto-ride-tracker-cn.html">功能详情</a><a href="automatic-bike-ride-tracker-cn.html">自动记录设置指南</a></div></div>'
    );
  } else {
    html = html.replace(
      /<div class="tool-convert-block" data-tool-convert>[\s\S]*?<\/div><\/div>/,
      '<div class="tool-convert-block" data-tool-convert><p><strong>Tired of manual math or forgetting to tap Start?</strong> HappyRide records qualifying iPhone bike rides and GPS routes automatically in the background (core tracking is free).</p><div class="tool-convert-actions"><a class="btn btn-primary" href="https://apps.apple.com/us/app/happyride-auto-ride-tracker/id6786365305?uo=4" target="_blank" rel="noopener noreferrer" data-analytics-event="app_store_click" data-store-product="happyride-auto-ride-tracker" data-storefront="ios-app-store" aria-label="Get HappyRide automatic bike ride tracker free on the App Store (opens in a new tab)">Get HappyRide free</a><a class="btn btn-secondary" href="happyride-auto-ride-tracker.html">Explore HappyRide</a><a href="strava-alternatives-auto-bike-tracker.html">Strava alternatives</a></div></div>'
    );
  }
  return minifyHtml(html);
}

// 3. Add E-E-A-T .author-box to remaining Core-4 Guide pages (syncing Article.wordCount!)
const eeatGuideFiles = new Set([
  "screen-sharing-privacy-guide.html",
  "hide-window-screen-sharing-mac.html",
  "voice-camera-translator-guide.html",
  "offline-translation-iphone-guide.html",
  "duplicate-photo-cleaner-guide.html",
  "iphone-storage-cleanup-guide.html",
  "iphone-system-data-guide.html",
  "free-up-icloud-storage-guide.html",
  "average-cycling-speed-guide.html"
]);

function addAuthorBoxToGuide(html) {
  if (html.includes("data-author-box") || html.includes('class="author-box"')) return syncArticleWordCount(html);
  const out = html.replace(/(<div class="faq-list">[\s\S]*?<\/div>)(<\/div><\/section>)/, `$1${authorBoxEn}$2`);
  return syncArticleWordCount(minifyHtml(out));
}

// 4. Two missing high-intent Chinese Core-4 guides (Mac Privacy ZH + Cycling Auto-Track ZH)
export const newChineseCore4Guides = [
  {
    file: "hide-window-screen-sharing-mac-cn.html",
    shortName: "Mac 共享屏幕隐藏窗口指南",
    title: "Mac 共享屏幕怎么隐藏窗口和通知？Zoom、腾讯会议与防窥指南",
    description: "在 Mac 用腾讯会议、Zoom、飞书或 Teams 共享屏幕时，怎么避免微信、邮件或财务窗口意外露馅？按 4 步用系统单窗口共享、勿扰设置、桌面空间及免费 Anti-spy screen Lite 保护屏幕隐私。",
    h1: "Mac 共享屏幕怎么隐藏窗口和通知？4 步避免会议露馅",
    eyebrow: "Mac 会议共享屏幕隐私教程",
    heroSummary: "共享整个 Mac 桌面时，一条微信弹窗、浏览器标签或后台财务表都可能被参会者看到。先用 macOS 和会议软件自带的免费防泄密设置，再按需要搭配窗口防窥工具。",
    verdict: "最稳的免费做法：共享前先在「系统设置 → 通知」开启镜像或共享屏幕时关闭通知，并在腾讯会议、Zoom 或 Teams 中只选择共享「单个应用窗口」而不是整个桌面；如果演示需要频繁切换多个软件必须共享整屏，可用免费的 Anti-spy screen Lite 在 Mac 本地隐藏敏感应用或遮挡局部区域。",
    ogImage: "assets/og-mac-screen-privacy-v2.jpg",
    ogAlt: "Mac 共享屏幕时隐藏敏感窗口与关闭通知步骤示意图",
    heroWebp: "assets/anti-spy-screen.webp",
    heroHtml: '<picture><source srcset="assets/anti-spy-screen.webp" type="image/webp"><img src="assets/anti-spy-screen.png" width="900" height="562" decoding="async" fetchpriority="high" alt="Anti-spy screen macOS 窗口隐藏与演示防窥界面"></picture>',
    appId: null,
    navHtml: '<nav class="nav" aria-label="Primary"><a class="brand" href="zh-cn.html" aria-label="CrazyAIAgent 中文首页"><img class="brand-mark" src="/assets/kuangre-ai-logo.webp" width="212" height="148" alt="" aria-hidden="true"><span>CrazyAIAgent</span></a><div class="nav-links"><a href="zh-cn.html">中文首页</a> <a href="mac-screen-privacy-cn.html">Mac 防窥指南</a> <a href="screenshot-blur-tool-cn.html">截图打码</a> <a href="chrome-extensions-cn.html">网页遮挡扩展</a> <a href="tools-cn.html" data-free-tools-nav>免费工具</a></div><a class="nav-cta" href="https://apps.apple.com/cn/app/anti-spy-screen-lite/id6766485393?mt=12&uo=4" target="_blank" rel="noopener noreferrer" data-analytics-event="app_store_click" data-store-product="anti-spy-screen-lite" data-storefront="mac-app-store" data-store-country="cn" aria-label="在中国区 Mac App Store 查看 Anti-spy screen Lite（在新标签页打开）">Mac App Store</a></nav>',
    primaryCta: {
      href: "https://apps.apple.com/cn/app/anti-spy-screen-lite/id6766485393?mt=12&uo=4",
      label: "免费下载 Anti-spy screen Lite",
      aria: "在中国区 Mac App Store 查看 Anti-spy screen Lite（在新标签页打开）",
      product: "anti-spy-screen-lite",
      storefront: "mac-app-store",
      country: "cn"
    },
    secondaryCta: { href: "mac-screen-privacy-cn.html", label: "查看 Mac 防窥完整指南" },
    aboutApp: {
      "@type": "SoftwareApplication",
      "@id": `${origin}/#anti-spy-screen`,
      name: "Anti-spy screen",
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "macOS",
      url: "https://apps.apple.com/us/app/anti-spy-screen/id6761301764?mt=12&uo=4",
      downloadUrl: "https://apps.apple.com/us/app/anti-spy-screen/id6761301764?mt=12&uo=4",
      image: `${origin}/assets/anti-spy-icon.png`,
      offers: { "@type": "Offer", price: "2.99", priceCurrency: "USD", availability: "https://schema.org/InStock" }
    },
    citations: [
      "https://support.apple.com/zh-cn/guide/mac-help/mchl205da693/mac",
      "https://support.apple.com/zh-cn/guide/mac-help/mchl999b7c1a/mac",
      "https://apps.apple.com/cn/app/anti-spy-screen-lite/id6766485393?mt=12&uo=4"
    ],
    llmsSummary: "Mac 共享屏幕隐私中文指南：腾讯会议、Zoom、飞书与 Teams 单窗口共享、macOS 共享时自动屏蔽通知、桌面空间隔离以及 Anti-spy screen Lite 与 PrivacyGuard 扩展实操。",
    toc: [
      ["#four-steps", "4 步防泄密设置"],
      ["#comparison-table", "不同会议方案对比"],
      ["#browser-and-screenshots", "网页与截图补漏"],
      ["#faq", "常见问题"]
    ],
    sections: [
      {
        id: "four-steps",
        kicker: "免费系统基线",
        h2: "开始共享屏幕前必做的 4 项 macOS 防露馅设置。",
        intro: "80% 的会议尴尬都源于共享整个桌面且未关闭系统通知。先用系统自带设置堵住最大漏洞：",
        items: [
          ["第 1 步：只共享「单个应用窗口」，不共享整个桌面", "在腾讯会议、Zoom、飞书会议或 Microsoft Teams 点击「共享屏幕」时，明确点选你要演示的 PPT、文档或单独一个浏览器窗口，避免后台微信、钉钉或邮件入镜。"],
          ["第 2 步：在系统设置关闭「镜像或共享显示器时的通知」", "打开 macOS「系统设置 → 通知」，将「镜像或共享显示器时允许通知」保持关闭；同时开启「勿扰模式」，彻底挡住聊天横幅弹窗。"],
          ["第 3 步：用独立桌面空间（Spaces）和 Command-H 藏起敏感软件", "用调度中心新建一个干净桌面，只放本次会议要展示的文件；临时切屏时按 Command-H 可一键隐藏当前前台应用。"],
          ["第 4 步：必须共享整屏演示时，搭配本地遮挡与演示模式", '如果你要同时演示终端、IDE 和浏览器不得不共享整个桌面，可使用 <a href="mac-screen-privacy-cn.html">Anti-spy screen</a> 或免费 Lite 版在本地隐藏指定应用并遮挡敏感区域。']
        ]
      },
      {
        id: "comparison-table",
        kind: "table",
        kicker: "方式对比",
        h2: "不同共享场景该选哪种隐私保护方式？",
        intro: "物理防窥膜只能挡旁边工位的视线，挡不住远程会议录屏；按真实场景选择工具组合。",
        headers: ["保护方式", "能否防远程会议看到", "适合场景", "成本与边界"],
        rows: [
          ["会议软件单窗口共享 + 系统勿扰", "能（仅限所选窗口以外内容）", "只讲一份 PPT 或单个文档", "系统免费自带；若演示窗口里本身有隐私标签仍会被看到。"],
          ["Anti-spy screen Lite / 完整版（Mac）", "能（窗口隐藏 / 局部遮挡）", "需要共享整屏或多软件切换演示，以及开放办公防偷窥", "Lite 版免费试用；完整版一次性买断（以 Mac App Store 当前价格为准）。"],
          ["PrivacyGuard Chrome 扩展", "能（针对当前网页字段）", "直播演示后台数据、账单邮箱或客户看板", "Chrome 商店免费；属视觉遮挡，刷新页面即恢复。"],
          ["本地截图打码工具", "用于发图前永久打码", "发到微信群、工单、博客的静态截图", "浏览器本地免费，导出扁平化 PNG 无法还原。"]
        ]
      },
      {
        id: "browser-and-screenshots",
        kicker: "全链路防护",
        h2: "网页演示和会后发截图，别忘补上最后两环。",
        intro: "很多信息泄露并不是在桌面，而是出现在共享的浏览器标签页或会后发到群里的截图里。",
        items: [
          ["共享 Chrome 后台前先一键遮挡邮箱和金额", '安装免费的 <a href="chrome-extensions-cn.html">PrivacyGuard Chrome 扩展</a>，开会前勾选隐藏网页中的邮箱、金额或手动点选敏感区域，不用改后台代码。'],
          ["会后分享截图前先本地永久涂黑", '把截图发到群里或文档前，直接用 <a href="screenshot-blur-tool-cn.html">免费本地截图打码工具</a> 拖框涂黑密钥和账号，零上传导出扁平化 PNG。']
        ]
      }
    ],
    faqs: [
      ["在 Mac 上用腾讯会议或 Zoom 共享单个窗口时，别人还能看到我的微信弹窗吗？", "选择只共享单个应用窗口时，其他独立窗口通常不会出现在远端画面中；但部分系统级横幅通知或应用内悬浮提示仍可能叠加，因此务必同步在「系统设置 → 通知」关闭共享显示器时的通知。"],
      ["贴了实体 MacBook 防窥膜，开 Zoom 或腾讯会议时别人是不是就看不见隐私窗口了？", "不是。实体防窥膜只通过光学微百叶遮挡屏幕两侧的肉眼视线，对系统的屏幕采集完全透明，远程参会者仍然能清晰看到你共享出来的全部画面。"],
      ["Anti-spy screen Lite 免费版和完整版有什么区别，在哪确认？", "Lite 版提供免费入口让你先在 Mac 上验证窗口与屏幕隐私工作流，具体功能差异与完整版当前中国区价格请直接以 Mac App Store 公开页面说明为准。"],
      ["重要会议共享前最保险的检查方法是什么？", "正式开会前用手机或第二台设备进一次测试会议，亲自看一眼接收端实际看到的画面——因为不同会议客户端对置顶浮窗和录屏权限的处理方式存在细微差异。"]
    ],
    related: [
      ["mac-screen-privacy-cn.html", "Mac 共享屏幕隐藏通知与防窥指南"],
      ["screenshot-blur-tool-cn.html", "免费在线截图打码与隐私涂抹工具（本地零上传）"],
      ["chrome-extensions-cn.html", "Chrome 扩展：PrivacyGuard 网页信息遮挡与 GIF 制作"],
      ["hide-window-screen-sharing-mac.html", "How to Hide a Window While Screen Sharing on Mac (English)"]
    ]
  },
  {
    file: "automatic-bike-ride-tracker-cn.html",
    shortName: "iPhone 自动记录骑行指南",
    title: "iPhone 自动记录骑行路线怎么设置？对比 Apple Watch 与快乐轻骑",
    description: "每次通勤或休闲骑车都忘点开始记录？对比快乐轻骑（HappyRide）后台自动识别骑行、Apple Watch 体能训练提醒与手动 App，附 4 步 iOS 定位与 Apple 健康权限设置清单。",
    h1: "iPhone 自动记录骑行路线怎么设置？不用点开始也能存轨迹",
    eyebrow: "iPhone 自动骑行记录教程",
    heroSummary: "城市通勤和周末短途骑车最容易漏记——因为上车前总忘记掏出手机点「开始」。看清 Apple Watch 提醒与 iPhone 后台自动识别的差别，4 步配好权限就能自动存轨迹和 Apple 健康记录。",
    verdict: "如果你不想每次掏手机点开始、也不一定每天戴 Apple Watch，在 iPhone 安装「快乐轻骑（HappyRide）」（核心自动记录免费），开启「始终定位 + 精确位置 + 运动与健身」即可后台自动识别达标骑行并写入 Apple 健康；如果每天戴 Apple Watch 且不介意骑行几分钟后抬腕点一次确认，可先开启系统自带的体能训练提醒。",
    ogImage: "assets/og-automatic-bike-ride-tracker.jpg",
    ogAlt: "iPhone 自动记录骑行路线与 Apple 健康同步设置指南",
    heroWebp: "assets/happyride-home-screen.webp",
    heroHtml: '<img src="assets/happyride-home-screen.webp" width="414" height="900" decoding="async" fetchpriority="high" alt="快乐轻骑 HappyRide iPhone 首页自动记录骑行轨迹与每周统计界面">',
    appId: "6786365305",
    navHtml: '<nav class="nav" aria-label="Primary"><a class="brand" href="zh-cn.html" aria-label="CrazyAIAgent 中文首页"><img class="brand-mark" src="/assets/kuangre-ai-logo.webp" width="212" height="148" alt="" aria-hidden="true"><span>CrazyAIAgent</span></a><div class="nav-links"><a href="zh-cn.html">中文首页</a> <a href="happyride-auto-ride-tracker-cn.html">快乐轻骑</a> <a href="cycling-speed-calculator-cn.html">骑行计算器</a> <a href="cycling-time-distance-guide-cn.html">耗时对照表</a> <a href="tools-cn.html" data-free-tools-nav>免费工具</a></div><a class="nav-cta" href="https://apps.apple.com/cn/app/%E5%BF%AB%E4%B9%90%E8%BD%BB%E9%AA%91-%E8%87%AA%E5%8A%A8%E9%AA%91%E8%A1%8C%E8%BF%90%E5%8A%A8%E8%AE%B0%E5%BD%95/id6786365305?uo=4" target="_blank" rel="noopener noreferrer" data-analytics-event="app_store_click" data-store-product="happyride-auto-ride-tracker" data-storefront="ios-app-store" data-store-country="cn" aria-label="在中国区 App Store 查看快乐轻骑自动骑行运动记录（在新标签页打开）">App Store</a></nav>',
    primaryCta: {
      href: "https://apps.apple.com/cn/app/%E5%BF%AB%E4%B9%90%E8%BD%BB%E9%AA%91-%E8%87%AA%E5%8A%A8%E9%AA%91%E8%A1%8C%E8%BF%90%E5%8A%A8%E8%AE%B0%E5%BD%95/id6786365305?uo=4",
      label: "免费下载快乐轻骑（iPhone）",
      aria: "在中国区 App Store 查看快乐轻骑自动骑行运动记录（在新标签页打开）",
      product: "happyride-auto-ride-tracker",
      storefront: "ios-app-store",
      country: "cn"
    },
    secondaryCta: { href: "cycling-speed-calculator-cn.html", label: "打开骑行速度计算器" },
    aboutApp: {
      "@type": "SoftwareApplication",
      "@id": `${origin}/#happyride`,
      name: "HappyRide: Auto Ride Tracker",
      applicationCategory: "HealthApplication",
      operatingSystem: "iOS, watchOS",
      softwareVersion: "1.4.2",
      url: "https://apps.apple.com/us/app/happyride-auto-ride-tracker/id6786365305?uo=4",
      downloadUrl: "https://apps.apple.com/us/app/happyride-auto-ride-tracker/id6786365305?uo=4",
      image: `${origin}/assets/happyride-icon.png`,
      offers: { "@type": "Offer", price: "0.00", priceCurrency: "USD", availability: "https://schema.org/InStock" }
    },
    citations: [
      "https://support.apple.com/zh-cn/105089",
      "https://apps.apple.com/cn/app/%E5%BF%AB%E4%B9%90%E8%BD%BB%E9%AA%91-%E8%87%AA%E5%8A%A8%E9%AA%91%E8%A1%8C%E8%BF%90%E5%8A%A8%E8%AE%B0%E5%BD%95/id6786365305?uo=4"
    ],
    llmsSummary: "iPhone 自动记录骑行路线中文教程：对比快乐轻骑后台自动识别、Apple Watch 体能训练提醒与手动骑行 App，详解 4 步 iOS 后台定位与 Apple 健康设置。",
    toc: [
      ["#comparison-table", "3 种记录方式对比"],
      ["#four-step-setup", "4 步权限配置"],
      ["#honest-limits", "省电与漏记边界"],
      ["#faq", "常见问题"]
    ],
    sections: [
      {
        id: "comparison-table",
        kind: "table",
        kicker: "先选方案",
        h2: "iPhone 自动记录骑行的 3 种方式对比。",
        intro: "是否需要 Apple Watch、需不需要中途手动点确认，决定了哪种方案真正能坚持用下去。",
        headers: ["记录方式", "如何触发记录", "不戴 Apple Watch 能否用", "费用与 Apple 健康同步"],
        rows: [
          ["快乐轻骑 HappyRide（v1.4.2）", "后台自动检测达标骑行、步行与跑步，无需点开始", "可以（支持 iOS 17.0+ iPhone，可选 Watch 心率）", "核心自动记录与 Apple 健康同步免费；进阶统计可选 Pro。"],
          ["Apple Watch 开始体能训练提醒", "持续骑车几分钟后手表弹窗提醒，需手动轻点确认", "不能（必须佩戴 Apple Watch）", "系统自带免费，直接保存至 Apple 健身与健康。"],
          ["Strava / 传统码表 App", "每次出发和结束都需手动点开始与停止", "可以", "基础手动记录免费，容易因忘记操作漏掉通勤骑行。"]
        ]
      },
      {
        id: "four-step-setup",
        kicker: "4 步实操",
        h2: "把 iPhone 配成「上车即记」的 4 项必开权限。",
        intro: "iOS 对后台定位与传感器管控很严，漏掉下面任何一项都会导致后台无法自动触发：",
        items: [
          ["第 1 步：定位权限设为「始终」并打开「精确位置」", "前往「设置 → 隐私与安全性 → 定位服务 → 快乐轻骑」，必须选择「始终」并保持「精确位置」开启，否则锁屏放兜里后系统会暂停 GPS 轨迹更新。"],
          ["第 2 步：允许「运动与健身」识别骑行动作", "系统依靠 iPhone 运动协处理器区分骑行、步行和坐车，关闭该权限将无法自动识别活动类型。"],
          ["第 3 步：打开「后台 App 刷新」并避免手滑强杀后台", "在「设置 → 通用 → 后台 App 刷新」中保持开启；日常用完直接退回桌面即可，不要把 App 从多任务卡片上滑彻底划掉。"],
          ["第 4 步：授权写入 Apple 健康（体能训练与路线）", '打开「健康 → 共享 → App → 快乐轻骑」勾选写入权限，自动记录的里程与时长就会同步进你的苹果健身圆环。更多细节见 <a href="happyride-auto-ride-tracker-cn.html">快乐轻骑功能与权限说明</a>。']
        ]
      },
      {
        id: "honest-limits",
        kicker: "真实边界",
        h2: "后台自动记录的省电机制与合理预期。",
        intro: "了解系统如何判断达标骑行，可以避免第一次测试时误以为没生效：",
        items: [
          ["极短 1–2 分钟挪车不会触发记录", "为了防止误判和省电，自动识别通常需要持续达到一定时间与速度的移动才会正式成单；建议先用一次 10–15 分钟以上的真实骑行测试。"],
          ["出发前先算好耗时与休息时间", '计划周末 20 公里或 50 公里长途前，可以用本站的 <a href="cycling-speed-calculator-cn.html">免费骑行速度与时间计算器</a> 或 <a href="cycling-time-distance-guide-cn.html">骑行 10/20/30/50 公里耗时对照表</a> 预估时间。']
        ]
      }
    ],
    faqs: [
      ["没有 Apple Watch，只带一台 iPhone 可以自动记录骑行吗？", "可以。只要 iPhone 升级至 iOS 17.0 或更高版本并按步骤开启「始终定位」「精确位置」与「运动与健身」，快乐轻骑就能仅靠 iPhone 在后台自动识别达标骑行并记录 GPS 轨迹。"],
      ["开启「始终定位」会让 iPhone 掉电极快吗？", "不会像全程开导航那样耗电。iOS 会先以低功耗运动协处理器监听日常状态，只有在检测到持续骑行/步行动作后才拉起高精度 GPS 记录。"],
      ["为什么我把 App 从后台上滑划掉后，这次骑车没有自动记录？", "在 iOS 机制下，用户手动从多任务界面强制结束（上滑杀掉）一个 App，系统会认为你不想让它在后台运行，从而暂停自动唤醒，直到你下一次手动打开它。"],
      ["快乐轻骑自动记录骑行要收费吗？", "核心自动骑行记录、GPS 路线与 Apple 健康体能训练同步均可免费使用；仅进阶数据统计提供可选 Pro 订阅，路线规划功能需要联网使用。"]
    ],
    related: [
      ["happyride-auto-ride-tracker-cn.html", "快乐轻骑：iPhone 自动骑行记录 App 功能与权限详情"],
      ["cycling-speed-calculator-cn.html", "免费骑行速度、时间与距离计算器（公里与英里）"],
      ["cycling-time-distance-guide-cn.html", "骑行 10、20、30、50 公里要多久？耗时表与计算公式"],
      ["automatic-bike-ride-tracker-iphone.html", "How to Track Bike Rides Automatically on iPhone (English)"]
    ]
  }
];

function renderChineseCore4Guide(p, hashes) {
  const url = `${origin}/${p.file}`;
  const keywords = articleKeywordsByFile.get(p.file) || [];
  const metaKeywords = keywords.join(", ");
  const ogAbs = `${origin}/${p.ogImage}`;
  const smartBanner = p.appId ? `<meta name="apple-itunes-app" content="app-id=${p.appId}, app-argument=${url}">` : "";

  const ctaAttrs = (cta) => {
    const ext = /^https?:\/\//.test(cta.href);
    const track = cta.product
      ? ` data-analytics-event="app_store_click" data-store-product="${cta.product}" data-storefront="${cta.storefront}"${cta.country ? ` data-store-country="${cta.country}"` : ""}`
      : "";
    return `href="${esc(cta.href)}"${ext ? ' target="_blank" rel="noopener noreferrer"' : ""}${track}${cta.aria ? ` aria-label="${esc(cta.aria)}"` : ""}`;
  };

  const tocHtml = `<nav class="quick-toc" aria-label="页面目录"><span class="quick-toc-label">快速跳转：</span>${p.toc
    .map(([href, label]) => `<a href="${href}">${esc(label)}</a>`)
    .join("")}</nav>`;

  const sectionsHtml = p.sections
    .map((sec, idx) => {
      if (sec.kind === "table") {
        const head = sec.headers.map((h) => `<span role="columnheader">${esc(h)}</span>`).join("");
        const rows = sec.rows
          .map((row) => `<div role="row">${row.map((cell) => `<span role="cell">${esc(cell)}</span>`).join("")}</div>`)
          .join("");
        return `<section class="section discovery" id="${sec.id}"><div class="section-inner"><div class="section-heading"><div><p class="section-kicker">${esc(sec.kicker)}</p><h2>${esc(sec.h2)}</h2></div><p>${esc(sec.intro)}</p></div><div class="intent-table" role="table" aria-label="${esc(sec.h2)}"><div class="intent-head" role="row">${head}</div>${rows}</div></div></section>`;
      }
      const alt = idx % 2 === 1 ? " alt-section" : "";
      const list = sec.items
        .map(([title, body]) => `<div><strong>${esc(title)}</strong><p>${body}</p></div>`)
        .join("");
      return `<section class="section content-section${alt}" id="${sec.id}"><div class="section-inner content-grid"><div><p class="section-kicker">${esc(sec.kicker)}</p><h2>${esc(sec.h2)}</h2><p>${esc(sec.intro)}</p></div><div class="content-list">${list}</div></div></section>`;
    })
    .join("");

  const faqHtml = `<section class="section faq" id="faq"><div class="section-inner"><div class="section-heading"><p class="section-kicker">FAQ</p><h2>常见问题解答。</h2></div><div class="faq-list">${p.faqs
    .map(([q, a], i) => `<details${i === 0 ? " open" : ""}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`)
    .join("")}</div>${authorBoxZh}</div></section>`;

  const relatedHtml = `<section class="section related-articles" aria-labelledby="related-title"><div class="section-inner"><div class="section-heading"><p class="section-kicker">延伸阅读</p><h2 id="related-title">配套工具与实用指南</h2></div><div class="region-grid">${p.related
    .map(([href, label]) => `<a class="region-card" href="${href}"><strong>${esc(label)}</strong></a>`)
    .join("")}</div></div></section>`;

  const mainHtml = `<main class="page-main"><section class="page-hero"><div class="page-hero-copy"><nav class="breadcrumb" aria-label="Breadcrumb"><ol><li><a href="zh-cn.html">中文首页</a></li><li><a href="directory.html">指南目录</a></li><li aria-current="page">${esc(p.shortName)}</li></ol></nav><p class="eyebrow">${esc(p.eyebrow)}</p><h1>${esc(p.h1)}</h1><p>${esc(p.heroSummary)}</p><div class="verdict-box"><strong>核心结论</strong><p>${esc(p.verdict)}</p></div><div class="hero-actions"><a class="button button-primary" ${ctaAttrs(p.primaryCta)}>${esc(p.primaryCta.label)}</a> <a class="button button-secondary" ${ctaAttrs(p.secondaryCta)}>${esc(p.secondaryCta.label)}</a></div><p class="article-meta">更新于 <time datetime="${publishDate}">${publishLabelZh}</time> · 作者 <a href="about.html" rel="author">Bo Chen</a></p></div><div class="page-hero-media product-screen-media">${p.heroHtml}</div></section>${tocHtml}${sectionsHtml}${faqHtml}</main>`;

  const wordCount = countVisibleMainWords(mainHtml);

  const articleNode = {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${url}#article`,
    headline: p.title,
    description: p.description,
    image: ogAbs,
    inLanguage: "zh-CN",
    datePublished: publishDate,
    dateModified: publishDate,
    wordCount,
    mainEntityOfPage: url,
    author: { "@type": "Person", "@id": `${origin}/#developer`, name: "Bo Chen", jobTitle: "Independent iOS and macOS Developer", url: `${origin}/about.html`, sameAs: ["https://apps.apple.com/us/developer/bo-chen/id1321915789?uo=4"] },
    publisher: { "@type": "Organization", "@id": `${origin}/#publisher`, name: "CrazyAIAgent", url: `${origin}/`, logo: { "@type": "ImageObject", url: `${origin}/apple-touch-icon.png` } },
    isPartOf: { "@id": `${origin}/#website` },
    about: [p.aboutApp],
    keywords,
    citation: p.citations
  };
  const breadcrumbNode = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "@id": `${url}#breadcrumb`,
    name: p.shortName,
    numberOfItems: 3,
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "中文首页", item: `${origin}/zh-cn.html` },
      { "@type": "ListItem", position: 2, name: "指南目录", item: `${origin}/directory.html` },
      { "@type": "ListItem", position: 3, name: p.shortName, item: url }
    ]
  };
  const faqNode = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${url}#faq`,
    inLanguage: "zh-CN",
    mainEntity: p.faqs.map(([name, text]) => ({
      "@type": "Question",
      name,
      acceptedAnswer: { "@type": "Answer", text }
    }))
  };
  const jsonLd = [articleNode, breadcrumbNode, faqNode]
    .map((n) => `<script type="application/ld+json">${JSON.stringify(n).replaceAll("<", "\\u003c")}</script>`)
    .join("");

  const html = `<!doctype html><html lang="zh-CN"><head><meta http-equiv="Content-Security-Policy" content="${csp}"><link rel="preconnect" href="https://www.googletagmanager.com"><link rel="preconnect" href="https://apps.apple.com"><script src="analytics.js?v=${hashes["analytics.js"]}"></script><script async fetchpriority="low" src="https://www.googletagmanager.com/gtag/js?id=G-JY8T5JJGNH"></script><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(p.title)}</title><meta name="description" content="${esc(p.description)}"><meta name="keywords" content="${esc(metaKeywords)}"><meta name="robots" content="index,follow,max-image-preview:large"><meta name="theme-color" content="#111827">${smartBanner}<link rel="canonical" href="${url}"><link rel="alternate" type="application/rss+xml" title="CrazyAIAgent RSS" href="${origin}/feed.xml"><link rel="alternate" type="application/atom+xml" title="CrazyAIAgent Atom" href="${origin}/atom.xml"><meta property="og:type" content="article"><meta property="og:locale" content="zh_CN"><meta property="article:published_time" content="${publishDate}"><meta property="article:modified_time" content="${publishDate}"><meta property="og:url" content="${url}"><meta property="og:title" content="${esc(p.title)}"><meta property="og:site_name" content="CrazyAIAgent"><meta property="og:description" content="${esc(p.description)}"><meta property="og:image" content="${ogAbs}"><meta property="og:image:secure_url" content="${ogAbs}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(p.ogAlt)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(p.title)}"><meta name="twitter:description" content="${esc(p.description)}"><meta name="twitter:image" content="${ogAbs}"><link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" type="image/png" sizes="96x96" href="/favicon-96x96.png"><link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png"><link rel="manifest" href="manifest.webmanifest"><link rel="preload" href="${p.heroWebp}" as="image" type="image/webp" fetchpriority="high"><link rel="stylesheet" href="styles.css?v=${hashes["styles.css"]}">${jsonLd}</head><body><header class="site-header" data-elevate>${p.navHtml}</header>${mainHtml}${relatedHtml}<footer class="footer"><div class="footer-inner"><p>© 2026 CrazyAIAgent.</p><div><a href="zh-cn.html">中文首页</a> <a href="tools-cn.html">免费工具</a> <a href="about.html">关于</a> <a href="directory.html">全站目录</a> <a href="privacy.html">隐私</a> <a href="support.html">支持</a></div></div></footer><script src="script.js?v=${hashes["script.js"]}" defer></script></body></html>`;

  return minifyHtml(html);
}

function updateZhHomeDecisionGuide(html) {
  if (html.includes("hide-window-screen-sharing-mac-cn.html")) return html;
  const rows =
    '<div role="row"><span role="cell">Mac 腾讯会议/Zoom 共享屏幕隐藏窗口与通知</span><span role="cell"><a href="hide-window-screen-sharing-mac-cn.html">Mac 共享屏幕防窥 4 步指南</a></span><span role="cell">单窗口共享、关闭共享通知与免费 Lite 防窥。</span></div>' +
    '<div role="row"><span role="cell">不用点开始自动记录 iPhone 骑行路线</span><span role="cell"><a href="automatic-bike-ride-tracker-cn.html">iPhone 自动骑行记录设置教程</a></span><span role="cell">4 步后台定位权限、Apple 健康同步与对比。</span></div>';
  const out = html.replace(/(<section[^>]*id="decision-guide"[\s\S]*?<div class="intent-head" role="row">[\s\S]*?<\/div>)/, `$1${rows}`);
  return minifyHtml(out);
}

function updateDirectoryPage(html) {
  let out = html;
  const block = `<section class="section content-section" id="zh-core4-guides-directory"><div class="section-inner"><h2>Chinese Mac privacy &amp; cycling guides</h2><ul>${newChineseCore4Guides
    .map((p) => `<li><a href="${p.file}">${esc(p.title)}</a></li>`)
    .join("")}</ul></div></section>`;
  out = out.replace(/<section\b[^>]*id="zh-core4-guides-directory"[^>]*>[\s\S]*?<\/section>/g, "");
  out = out.replace(/(<section class="section content-section" id="core4-free-tools-directory">)/, `${block}$1`);
  return minifyHtml(out);
}

function appendUrlsToTxt(content, urls) {
  const lines = content.split(/\r?\n/).filter(Boolean);
  const existing = new Set(lines);
  for (const u of urls) if (!existing.has(u)) lines.push(u);
  return lines.join("\n") + "\n";
}

function appendUrlsToXmlSitemap(content, items) {
  let out = content;
  for (const p of items) {
    const loc = `${origin}/${p.file}`;
    if (out.includes(`<loc>${loc}</loc>`)) continue;
    const entry = `<url><loc>${loc}</loc><lastmod>${publishDate}</lastmod><changefreq>weekly</changefreq><priority>1.0</priority><image:image><image:loc>${origin}/${p.ogImage}</image:loc></image:image></url>`;
    out = out.replace("</urlset>", `${entry}</urlset>`);
  }
  return out;
}

function updateRssFeed(content) {
  let out = content;
  out = out.replace(/<lastBuildDate>[^<]*<\/lastBuildDate>/, `<lastBuildDate>${pubDateRss}</lastBuildDate>`);
  for (const p of [...newChineseCore4Guides].reverse()) {
    const link = `${origin}/${p.file}`;
    if (out.includes(`<link>${link}</link>`)) continue;
    const item = `<item><title>${esc(p.title)}</title><link>${link}</link><guid isPermaLink="true">${link}</guid><pubDate>${pubDateRss}</pubDate><description>${esc(p.description)}</description></item>`;
    out = out.replace(/(<\/lastBuildDate>)/, `$1${item}`);
  }
  return out;
}

function updateAtomFeed(content) {
  let out = content;
  out = out.replace(/(<link href="https:\/\/www\.xiaozhonglvyou\.com\/atom\.xml" rel="self" \/><updated>)[^<]*(<\/updated>)/, `$1${pubDateAtom}$2`);
  for (const p of [...newChineseCore4Guides].reverse()) {
    const link = `${origin}/${p.file}`;
    if (out.includes(`<id>${link}</id>`)) continue;
    const entry = `<entry><title>${esc(p.title)}</title><link href="${link}" /><id>${link}</id><published>${pubDateAtom}</published><updated>${pubDateAtom}</updated><summary>${esc(p.description)}</summary></entry>`;
    out = out.replace(/(<\/author>)/, `$1${entry}`);
  }
  return out;
}

function updateSearchIndex(rawJson) {
  const index = JSON.parse(rawJson);
  const byUrl = new Map(index.pages.map((p) => [p.url, p]));
  for (const p of newChineseCore4Guides) {
    const url = `${origin}/${p.file}`;
    const entry = {
      path: `/${p.file}`,
      url,
      title: p.title,
      h1: p.h1,
      description: p.description,
      lang: "zh-CN",
      category: "guide",
      keywords: (articleKeywordsByFile.get(p.file) || []).join(", ")
    };
    if (byUrl.has(url)) Object.assign(byUrl.get(url), entry);
    else index.pages.push(entry);
  }
  index.pageCount = index.pages.length;
  index.generatedAt = publishDate;
  return JSON.stringify(index);
}

function updateLlmsTxt(content) {
  let out = content;
  const header = "## Chinese Mac privacy & cycling guides";
  const section =
    `${header}\n\n` +
    newChineseCore4Guides.map((p) => `- [${p.title}](${origin}/${p.file})\n  ${p.llmsSummary}`).join("\n") +
    "\n";
  if (out.includes(header)) {
    out = out.replace(new RegExp(`${header.replace(/[()&]/g, "\\$&")}[\\s\\S]*?(?=\\n## |$)`), section.trimEnd());
  } else {
    out = out.trimEnd() + "\n\n" + section;
  }
  return out;
}

export async function applyTopPagesEeatCn20261224(siteDir) {
  const hashes = {};
  for (const asset of ["styles.css", "analytics.js", "script.js", "ride-tool.js"]) {
    hashes[asset] = sha12(await readFile(path.join(siteDir, asset)));
  }

  let writtenNew = 0;
  for (const p of newChineseCore4Guides) {
    const target = path.join(siteDir, p.file);
    const next = renderChineseCore4Guide(p, hashes);
    let prev = "";
    try { prev = await readFile(target, "utf8"); } catch {}
    if (next !== prev) {
      await writeFile(target, next, "utf8");
      writtenNew += 1;
    }
  }

  const allHtml = (await readdir(siteDir)).filter(isMainSiteHtmlFile).sort();
  let updatedHtml = 0;
  for (const file of allHtml) {
    const full = path.join(siteDir, file);
    const before = await readFile(full, "utf8");
    let after = before;
    after = after.replace(/src="ride-tool\.js\?v=[a-f0-9]+"/g, `src="ride-tool.js?v=${hashes["ride-tool.js"]}"`);
    if (file === "cycling-time-distance-guide.html") after = upgradeCyclingTimeGuide(after, false);
    if (file === "cycling-time-distance-guide-cn.html") after = upgradeCyclingTimeGuide(after, true);
    if (file === "cycling-speed-calculator.html") after = upgradeCyclingCalculator(after, false, hashes["ride-tool.js"]);
    if (file === "cycling-speed-calculator-cn.html") after = upgradeCyclingCalculator(after, true, hashes["ride-tool.js"]);
    if (eeatGuideFiles.has(file)) after = addAuthorBoxToGuide(after);
    if (file === "zh-cn.html") after = updateZhHomeDecisionGuide(after);
    if (file === "directory.html") after = updateDirectoryPage(after);
    if (after !== before) {
      await writeFile(full, after, "utf8");
      updatedHtml += 1;
    }
  }

  const urls = newChineseCore4Guides.map((p) => `${origin}/${p.file}`);
  for (const txt of ["sitemap.txt", "sitemap-articles.txt", "sitemap-cn.txt", "sitemap-local.txt"]) {
    const p = path.join(siteDir, txt);
    const before = await readFile(p, "utf8");
    const after = appendUrlsToTxt(before, urls);
    if (after !== before) await writeFile(p, after, "utf8");
  }
  for (const xml of ["sitemap.xml", "sitemap-articles.xml", "sitemap-cn.xml", "sitemap-local.xml"]) {
    const p = path.join(siteDir, xml);
    const before = await readFile(p, "utf8");
    const after = appendUrlsToXmlSitemap(before, newChineseCore4Guides);
    if (after !== before) await writeFile(p, after, "utf8");
  }

  for (const [name, fn] of [
    ["feed.xml", updateRssFeed],
    ["atom.xml", updateAtomFeed],
    ["search-index.json", updateSearchIndex],
    ["llms.txt", updateLlmsTxt]
  ]) {
    const p = path.join(siteDir, name);
    const before = await readFile(p, "utf8");
    const after = fn(before);
    if (after !== before) await writeFile(p, after, "utf8");
  }

  console.log(`Top pages E-E-A-T & CN guides 2026-12-24: wrote ${writtenNew} new pages, updated ${updatedHtml} HTML files.`);
  return { writtenNew, updatedHtml };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const flag = process.argv.indexOf("--site-dir");
  const siteDir = path.resolve(flag >= 0 ? process.argv[flag + 1] : process.env.SITE_DIR ?? path.join(import.meta.dirname, ".."));
  await applyTopPagesEeatCn20261224(siteDir);
}
