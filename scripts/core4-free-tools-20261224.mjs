#!/usr/bin/env node
import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { minifyHtml } from "./minify-html.mjs";
import { isMainSiteHtmlFile } from "./standalone-privacy-pages.mjs";

const toolKeywordsByFile = new Map([
  ["travel-phrase-cards.html", ["travel phrase card generator", "Japanese food allergy card printable", "bilingual restaurant dietary card", "offline travel point and show cards", "travel allergy card PNG"]],
  ["travel-phrase-cards-cn.html", ["出国旅游点餐过敏卡片生成器", "日本食物过敏卡片", "双语旅行常用语卡片下载", "出国点餐忌口图片", "离线旅行沟通卡片"]],
  ["screenshot-blur-tool.html", ["blur screenshot online no upload", "redact screenshot online free", "pixelate sensitive info in screenshot", "hide email in screenshot locally", "permanent PNG screenshot redaction"]],
  ["screenshot-blur-tool-cn.html", ["在线截图打码工具", "本地图片马赛克打码", "截图隐藏邮箱金额", "隐私截图模糊涂黑 PNG", "无需上传截图打码"]]
]);

const origin = "https://www.xiaozhonglvyou.com";
const publishDate = "2026-12-24";
const pubDateRss = "Thu, 24 Dec 2026 00:00:00 GMT";
const pubDateAtom = "2026-12-24T00:00:00Z";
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

function renderPhraseWidget(isZh) {
  const langOptions = isZh
    ? [
        ["ja", "日语 · 日本語"],
        ["ko", "韩语 · 한국어"],
        ["fr", "法语 · Français"],
        ["es", "西班牙语 · Español"],
        ["th", "泰语 · ภาษาไทย"],
        ["de", "德语 · Deutsch"],
        ["it", "意大利语 · Italiano"]
      ]
    : [
        ["ja", "Japanese · 日本語"],
        ["ko", "Korean · 한국어"],
        ["fr", "French · Français"],
        ["es", "Spanish · Español"],
        ["th", "Thai · ภาษาไทย"],
        ["de", "German · Deutsch"],
        ["it", "Italian · Italiano"]
      ];
  const scenarioOptions = isZh
    ? [
        ["allergy", "食物过敏与饮食忌口"],
        ["restaurant", "餐厅点餐与结账"],
        ["hotel", "酒店入住与行李"],
        ["transport", "机场、打车与退税"],
        ["all", "全部 12 句场景"]
      ]
    : [
        ["allergy", "Food Allergies & Dietary"],
        ["restaurant", "Restaurant Ordering"],
        ["hotel", "Hotel & Luggage"],
        ["transport", "Airport, Taxi & Tax-Free"],
        ["all", "All 12 travel phrases"]
      ];

  const convertHtml = isZh
    ? '<div class="tool-convert-block" data-tool-convert hidden><strong>点餐或酒店前台需要实时双向对话，或拍照翻译整本外文菜单？</strong><p>卡片适合固定忌口与地址展示；遇到现场追问或看不懂整页日文菜单，试试「出国翻译通」的双向语音、连续传译和拍照 OCR。</p><div class="tool-inline-actions"><a class="button button-primary" href="https://apps.apple.com/cn/app/%E5%87%BA%E5%9B%BD%E7%BF%BB%E8%AF%91%E9%80%9A/id6755734543?uo=4" target="_blank" rel="noopener noreferrer" data-analytics-event="app_store_click" data-store-product="translation-specialist" data-storefront="ios-app-store" data-store-country="cn" aria-label="在中国区 App Store 查看出国翻译通（在新标签页打开）">中国区 App Store 查看出国翻译通</a> <a class="button button-secondary" href="travel-translator-cn.html">查看功能与离线说明</a></div></div>'
    : '<div class="tool-convert-block" data-tool-convert hidden><strong>Need live two-way voice replies or camera OCR for an unfamiliar menu?</strong><p>Static phrase cards cover core allergies and addresses; pair them with Translation Specialist on iPhone for live interpretation, camera OCR, and travel flashcards.</p><div class="tool-inline-actions"><a class="button button-primary" href="https://apps.apple.com/us/app/translation-specialist/id6755734543?uo=4" target="_blank" rel="noopener noreferrer" data-analytics-event="app_store_click" data-store-product="translation-specialist" data-storefront="ios-app-store" aria-label="View Translation Specialist on the App Store (opens in a new tab)">Try Translation Specialist on iPhone</a> <a class="button button-secondary" href="travel-translator.html">Explore translator details</a></div></div>';

  return `<section class="tool-widget" data-phrase-tool aria-label="${isZh ? "旅行短语与过敏卡片生成器" : "Travel phrase and allergy card generator"}"><div class="tool-form-grid"><div class="tool-field"><label for="phrase-lang">${isZh ? "1. 选择目的地语言" : "1. Destination language"}</label><select id="phrase-lang" data-phrase-lang>${langOptions.map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join("")}</select></div><div class="tool-field"><label for="phrase-scenario">${isZh ? "2. 选择出行场景" : "2. Travel scenario"}</label><select id="phrase-scenario" data-phrase-scenario>${scenarioOptions.map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join("")}</select></div></div><div class="tool-field"><label for="phrase-note">${isZh ? "3. 可选：填写酒店名称或目的地地址（打车直接给司机看）" : "3. Optional hotel name or destination address (point & show for taxis)"}</label><input id="phrase-note" type="text" maxlength="80" placeholder="${isZh ? "例如：Shinjuku Granbell Hotel, Tokyo" : "e.g. Shinjuku Granbell Hotel, Tokyo"}" data-phrase-note></div><fieldset class="tool-fieldset"><legend>${isZh ? "4. 勾选要放进卡片的句子（最多 6 句，保持大字清晰）" : "4. Pick up to 6 phrases for your card"}</legend><div class="phrase-grid" data-phrase-list></div></fieldset><div class="tool-inline-actions"><button type="button" class="button button-primary" data-phrase-generate>${isZh ? "生成高清旅行卡片 PNG" : "Generate PNG Travel Card"}</button><button type="button" class="button button-secondary" data-phrase-sample>${isZh ? "试试日本饮食过敏卡片示例" : "Try Japan allergy card sample"}</button></div><p class="tool-status" role="status" aria-live="polite" data-phrase-status></p><p class="tool-error" role="alert" data-phrase-error hidden></p><section class="tool-result" data-phrase-result hidden><h2>${isZh ? "卡片预览与 PNG 导出" : "Card preview & PNG export"}</h2><div class="phrase-card-preview" data-phrase-card></div><div class="tool-inline-actions"><a class="button button-primary" data-phrase-download hidden>${isZh ? "下载高清 PNG（存到手机相册）" : "Download PNG for iPhone Photos"}</a><button type="button" class="button button-secondary" data-phrase-fullscreen>${isZh ? "全屏大字展示（给店员看）" : "Open full-screen display"}</button></div><img class="phrase-png-preview" data-phrase-png loading="lazy" decoding="async" alt="${isZh ? "本地生成的双语旅行短语与过敏卡片 PNG 预览" : "Locally rendered bilingual travel phrase and allergy card PNG preview"}" width="1080" height="1180"></section>${convertHtml}<div class="phrase-modal" data-phrase-modal hidden role="dialog" aria-modal="true" aria-label="${isZh ? "全屏展示旅行卡片" : "Full-screen travel card"}"><div class="phrase-modal-inner"><div data-phrase-modal-card></div><button type="button" class="button button-primary" data-phrase-modal-close>${isZh ? "关闭全屏展示" : "Close full-screen view"}</button></div></div><noscript><p>${isZh ? "请开启浏览器 JavaScript 以本地生成旅行卡片和 PNG。" : "Enable JavaScript to generate bilingual travel cards and PNGs locally in your browser."}</p></noscript></section>`;
}

function renderRedactWidget(isZh) {
  const modes = isZh
    ? [
        ["pixelate", "马赛克（Pixelate · 推荐）"],
        ["blur", "强模糊（Blur）"],
        ["blackout", "纯黑永久覆盖（Blackout）"]
      ]
    : [
        ["pixelate", "Pixelate (mosaic blocks)"],
        ["blur", "Heavy Blur"],
        ["blackout", "Solid Black Redact (irreversible)"]
      ];

  const convertHtml = isZh
    ? '<div class="tool-convert-block" data-tool-convert hidden><strong>静态截图打码完成——如果需要在 Zoom、腾讯会议或 Teams 实时共享屏幕时隐藏隐私窗口？</strong><p>截图打码保护发出去的图片；实时开会演示时，用 Mac 端免费的 Anti-spy screen Lite 或 PrivacyGuard Chrome 扩展自动隐藏敏感窗口和网页信息。</p><div class="tool-inline-actions"><a class="button button-primary" href="https://apps.apple.com/cn/app/anti-spy-screen-lite/id6766485393?mt=12&uo=4" target="_blank" rel="noopener noreferrer" data-analytics-event="app_store_click" data-store-product="anti-spy-screen-lite" data-storefront="mac-app-store" data-store-country="cn" aria-label="在中国区 Mac App Store 查看 Anti-spy screen Lite（在新标签页打开）">免费试用 Anti-spy screen Lite</a> <a class="button button-secondary" href="mac-screen-privacy-cn.html">查看 Mac 防窥指南</a> <a class="button button-secondary" href="chrome-extensions-cn.html">Chrome 网页遮挡扩展</a></div></div>'
    : '<div class="tool-convert-block" data-tool-convert hidden><strong>Redacting screenshots protects static images — what about live Zoom, Meet, or Teams calls?</strong><p>Hide private Slack chats, email windows, and notifications automatically while screen sharing with free Anti-spy screen Lite on Mac, or mask webpage fields with our free PrivacyGuard Chrome extension.</p><div class="tool-inline-actions"><a class="button button-primary" href="https://apps.apple.com/us/app/anti-spy-screen-lite/id6766485393?mt=12&uo=4" target="_blank" rel="noopener noreferrer" data-analytics-event="app_store_click" data-store-product="anti-spy-screen-lite" data-storefront="mac-app-store" aria-label="Download free Anti-spy screen Lite on the Mac App Store (opens in a new tab)">Try Anti-spy screen Lite free</a> <a class="button button-secondary" href="mac-screen-privacy.html">Explore Mac privacy app</a> <a class="button button-secondary" href="chrome-extensions.html">PrivacyGuard Chrome extension</a></div></div>';

  return `<section class="tool-widget" data-redact-tool aria-label="${isZh ? "本地截图打码与涂黑工具" : "Local screenshot blur and redaction tool"}"><div class="tool-form-grid"><div class="tool-field"><label for="redact-file">${isZh ? "1. 选择本地截图（PNG / JPEG / WebP，最大 20 MiB）" : "1. Choose a screenshot (PNG, JPEG, or WebP, up to 20 MiB)"}</label><input id="redact-file" type="file" accept="image/png,image/jpeg,image/webp" data-redact-file></div><div class="tool-field"><label for="redact-mode">${isZh ? "2. 选择打码样式" : "2. Redaction style"}</label><select id="redact-mode" data-redact-mode>${modes.map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join("")}</select></div></div><div class="tool-field"><label for="redact-strength">${isZh ? "3. 马赛克 / 模糊强度" : "3. Pixelate / blur strength"}: <strong data-redact-strength-value>18 px</strong></label><input id="redact-strength" type="range" min="8" max="32" step="2" value="18" data-redact-strength></div><div class="tool-inline-actions"><button type="button" class="button button-secondary" data-redact-sample>${isZh ? "试试示例后台截图打码" : "Try a sample dashboard screenshot"}</button><button type="button" class="button button-secondary" data-redact-undo disabled>${isZh ? "撤销上一块" : "Undo last box"}</button><button type="button" class="button button-secondary" data-redact-clear disabled>${isZh ? "清除全部" : "Clear all"}</button><button type="button" class="button button-primary" data-redact-export disabled>${isZh ? "导出永久打码 PNG" : "Export flattened PNG"}</button></div><p class="tool-status" role="status" aria-live="polite" data-redact-status></p><p class="tool-error" role="alert" data-redact-error hidden></p><div class="redact-stage" data-redact-stage hidden><p class="tool-meta" data-redact-count></p><canvas class="redact-canvas" data-redact-canvas width="1200" height="720" aria-label="${isZh ? "按住拖动框选需要打码的敏感区域" : "Drag rectangles on this screenshot canvas to redact sensitive regions"}"></canvas></div><section class="tool-result" data-redact-result hidden><h2>${isZh ? "已导出打码结果（扁平化 PNG）" : "Flattened redacted PNG"}</h2><p class="tool-meta" data-redact-meta></p><div class="tool-inline-actions"><a class="button button-primary" data-redact-download>${isZh ? "下载打码后 PNG" : "Download redacted PNG"}</a></div><img class="redact-output-img" data-redact-output loading="lazy" decoding="async" alt="${isZh ? "本地永久打码后的截图 PNG 预览" : "Locally redacted screenshot PNG preview"}" width="1200" height="720"></section>${convertHtml}<noscript><p>${isZh ? "请开启浏览器 JavaScript 以在本地画布上进行截图打码并导出 PNG。" : "Enable JavaScript to redact screenshots locally on Canvas and export PNGs."}</p></noscript></section>`;
}

export const newToolPages = [
  {
    file: "travel-phrase-cards.html",
    pair: "travel-phrase-cards-cn.html",
    enFile: "travel-phrase-cards.html",
    zhFile: "travel-phrase-cards-cn.html",
    lang: "en",
    ogLocale: "en_US",
    title: "Free Travel Phrase & Allergy Card Generator (PNG)",
    description: "Create bilingual travel phrase and food allergy cards in Japanese, Korean, French, Spanish, Thai, German, or Italian. Save as PNG locally — no signup.",
    h1: "Free travel phrase & food allergy card generator",
    eyebrow: "Free local browser tool · Travel Translator",
    lede: "Build high-contrast bilingual point-and-show cards for food allergies, restaurant ordering, hotels, and taxis in 7 major travel languages — rendered locally in your browser with one-tap PNG download for iPhone Photos.",
    ogImage: "assets/og-travel-translator-app.jpg",
    ogAlt: "Bilingual travel phrase and food allergy card generator in the browser",
    appId: "6755734543",
    scriptFile: "travel-phrase-tool.js",
    appCategory: "TravelApplication",
    appName: "Travel Phrase & Allergy Card Generator",
    renderWidget: () => renderPhraseWidget(false),
    llmsSummary: "Free local browser generator for bilingual travel phrase and food allergy cards in 7 languages (Japanese, Korean, French, Spanish, Thai, German, Italian) with full-screen display and 1080px PNG export.",
    sections: [
      {
        id: "how-to-use",
        kicker: "Offline-ready tips",
        h2: "Why travelers save phrase & allergy cards to iPhone Photos.",
        intro: "Underground izakayas, busy taxi curbs, and weak roaming signals make a saved PNG card a reliable backup beside your translator app.",
        items: [
          ["Works in Airplane Mode with zero signal", "Once you download the PNG to Apple Photos and star it in Favorites, you can show it to a chef or driver instantly with zero data or roaming charges."],
          ["Clear native script plus pronunciation", "Large high-contrast native Japanese, Korean, Thai, or European phrasing is far faster for restaurant staff to read than tiny phone chat bubbles."],
          ["Important boundary for severe allergies", "Use this card to start the conversation clearly, and always verify hidden ingredients (such as fish dashi, peanut oil, or cross-contact) verbally with restaurant staff when an allergy is severe."]
        ]
      }
    ],
    faqs: [
      ["Are my custom notes or hotel addresses uploaded to a server?", "No. Everything runs locally inside your browser using HTML5 Canvas. Custom notes, selected phrases, and generated PNG images stay on your device."],
      ["Which travel languages are included?", "The generator currently supports Japanese, Korean, French, Spanish, Thai, German, and Italian across food allergies, restaurant ordering, hotel check-in, and taxi/airport scenarios."],
      ["Can I save the generated travel card directly to iPhone Photos?", "Yes. Generate your card, tap Download PNG for iPhone Photos (or open Full-Screen Display and take a screenshot), and favorite it in Apple Photos so it works offline."],
      ["When should I use Translation Specialist instead of a static card?", "Use static cards for repeatable allergy warnings and hotel addresses; switch to Translation Specialist on iPhone when you need two-way spoken replies, continuous interpretation, or camera OCR for unfamiliar restaurant menus."]
    ],
    related: [
      ["travel-translator.html", "Travel Translator App for iPhone: Voice & Camera"],
      ["japan-travel-translator-app-iphone.html", "Best Translator App for Japan on iPhone: Menus & Trains"],
      ["google-translate-alternatives-iphone.html", "Google Translate Alternatives for iPhone Travel (2026)"],
      ["offline-translation-iphone-guide.html", "Offline Translation on iPhone: What Works Without Data"]
    ]
  },
  {
    file: "travel-phrase-cards-cn.html",
    pair: "travel-phrase-cards.html",
    enFile: "travel-phrase-cards.html",
    zhFile: "travel-phrase-cards-cn.html",
    lang: "zh-CN",
    ogLocale: "zh_CN",
    title: "免费出国旅游点餐与食物过敏卡片生成器（中英日韩泰法）",
    description: "免费在线生成双语出国旅游常用语与食物过敏卡片，支持日语、韩语、法语、西班牙语、泰语、德语和意大利语。一键保存高清 PNG 到手机相册，点餐打车直接给店员看，无需登录、本地生成。",
    h1: "免费出国旅游点餐与食物过敏卡片生成器",
    eyebrow: "免费本地网页工具 · 出国翻译通",
    lede: "选择日语、韩语、法语、西班牙语、泰语、德语或意大利语，一键勾选过敏忌口、点餐、酒店行李或打车地址，浏览器本地生成高清双语 PNG 卡片保存到手机相册，无网也能直接给店员看。",
    ogImage: "assets/og-travel-translator-app.jpg",
    ogAlt: "出国旅游双语点餐与食物过敏卡片生成器预览",
    appId: "6755734543",
    scriptFile: "travel-phrase-tool.js",
    appCategory: "TravelApplication",
    appName: "出国旅游短语与食物过敏卡片生成器",
    renderWidget: () => renderPhraseWidget(true),
    llmsSummary: "免费本地浏览器工具：一键生成日语、韩语、法语、西班牙语、泰语、德语、意大利语双语出国旅游点餐与食物过敏卡片，支持全屏大字展示和高清 PNG 导出。",
    sections: [
      {
        id: "how-to-use",
        kicker: "行前实用建议",
        h2: "为什么自由行出发前建议先存几张双语卡片在相册？",
        intro: "遇到地下餐厅没信号、出租车上不好打字或说明严重忌口，一张高清大字双语图片往往比翻来翻去查词更快。",
        items: [
          ["完全离线可用，不耗漫游流量", "点击下载高清 PNG 保存到 iPhone 相册并点亮「个人收藏」，落地机场、地下居酒屋或郊区打车时一秒调出展示。"],
          ["高对比度大字排版，店员一眼看懂", "卡片自动突出当地母语大字并附中文对照与读音提示，还可填上酒店英文/日文地址直接给司机看。"],
          ["严重食物过敏请务必二次确认", "卡片能帮你清晰表达忌口，但日本木鱼花高汤、坚果油或交叉污染常不写在菜单表面；严重过敏请结合现场口头确认并备好应急措施。"]
        ]
      }
    ],
    faqs: [
      ["我填写的酒店地址和卡片内容会上传到服务器吗？", "不会。所有文字排版和高清 PNG 渲染都在你当前浏览器的本地 Canvas 完成，不会上传你的自定义地址或生成图片。"],
      ["目前支持哪些出国旅行语言？", "目前内置日语、韩语、法语、西班牙语、泰语、德语和意大利语 7 种高频自由行语种，覆盖过敏忌口、餐厅点餐、酒店入住行李与打车退税场景。"],
      ["生成的 PNG 卡片怎么存到 iPhone 相册？", "点击「生成高清旅行卡片 PNG」后，点「下载高清 PNG」即可保存到文件/相册；也可以点「全屏大字展示」直接截屏收藏在手机相册中。"],
      ["什么时候适合搭配「出国翻译通」App 使用？", "固定忌口与地址用静态卡片最省事；当服务员现场追问做法、或你需要直接拍照 OCR 翻译整本外文菜单和连续语音对话时，用「出国翻译通」iPhone 版更高效。"]
    ],
    related: [
      ["travel-translator-cn.html", "出国翻译通：语音、拍照 OCR 与离线翻译详解"],
      ["travel-translator-comparison-cn.html", "出国旅游翻译 App 推荐（2026）：4 款方案对比"],
      ["menu-camera-translator-guide-cn.html", "iPhone 拍照翻译菜单怎么用？5 步高准确率拍法"],
      ["tools-cn.html", "查看全部免费浏览器工具"]
    ]
  },
  {
    file: "screenshot-blur-tool.html",
    pair: "screenshot-blur-tool-cn.html",
    enFile: "screenshot-blur-tool.html",
    zhFile: "screenshot-blur-tool-cn.html",
    lang: "en",
    ogLocale: "en_US",
    title: "Free Screenshot Blur & Redact Tool (No Upload)",
    description: "Blur, pixelate, or black-out emails, API keys, faces, and billing numbers in screenshots locally in your browser. Flattens pixels into a clean PNG — no upload.",
    h1: "Free local screenshot blur & redaction tool",
    eyebrow: "Free local browser tool · Mac & Screen Privacy",
    lede: "Hide emails, invoices, API tokens, names, or chat pop-ups before sharing screenshots in Slack, GitHub, or docs. Drag boxes to pixelate, blur, or black-out locally on Canvas and export a flattened PNG with zero uploads.",
    ogImage: "assets/og-mac-screen-privacy-v2.jpg",
    ogAlt: "Free browser tool to pixelate, blur, and black-out sensitive areas in screenshots locally",
    appId: null,
    scriptFile: "screenshot-blur-tool.js",
    appCategory: "UtilitiesApplication",
    appName: "Local Screenshot Blur & Redact Tool",
    renderWidget: () => renderRedactWidget(false),
    llmsSummary: "Free zero-upload browser tool to pixelate, blur, or permanently black-out sensitive text, emails, billing numbers, and API keys in PNG/JPEG/WebP screenshots with flattened PNG export.",
    sections: [
      {
        id: "safe-redaction",
        kicker: "Privacy hygiene",
        h2: "Why solid blackout beats light blur for passwords and API keys.",
        intro: "Not every redaction style offers the same level of security when sharing technical or financial screenshots.",
        items: [
          ["Use Solid Black Redact for secrets and tokens", "API keys, passwords, account numbers, and email addresses should always use Solid Black Redact so no underlying pixel patterns remain recoverable."],
          ["Use Pixelate or Blur for names, thumbnails, and context", "Mosaic blocks and heavy blur keep visual layout context readable in bug reports or tutorials while hiding customer details."],
          ["Static screenshots vs live Zoom/Meet screen sharing", 'This tool permanently flattens static images. When presenting live on macOS, combine it with <a href="mac-screen-privacy.html">Anti-spy screen</a> (free Lite available) or our <a href="chrome-extensions.html">PrivacyGuard Chrome extension</a>.']
        ]
      }
    ],
    faqs: [
      ["Are my screenshots uploaded to any server?", "No. Image decoding, pixelation, blurring, blackout painting, and PNG export happen locally inside your browser Canvas. No screenshot pixels or filenames are uploaded."],
      ["Can someone undo the redaction on the exported PNG?", "No layers or original pixels remain in the exported PNG. Every redacted rectangle overwrites the flattened output pixels directly; for critical secrets like API keys or passwords, always pick Solid Black Redact."],
      ["Does this tool work on iPhone, iPad, and Mac Safari?", "Yes. It supports both mouse dragging on desktop and touch dragging on mobile Safari and Chrome, accepting PNG, JPEG, and WebP images up to 20 MiB."],
      ["How do I hide sensitive windows during live Zoom or Google Meet calls?", "Static redaction only covers images after capture. Before a live meeting on Mac, read our guide to hiding windows while screen sharing or try free Anti-spy screen Lite on the Mac App Store."]
    ],
    related: [
      ["mac-screen-privacy.html", "Mac Privacy Screen App: Hide Windows When Sharing"],
      ["mac-privacy-screen-filter-vs-software.html", "Mac Privacy Screen Filter vs Software: Which Fits You?"],
      ["hide-window-screen-sharing-mac.html", "How to Hide a Window While Screen Sharing on Mac"],
      ["chrome-extensions.html", "Free Chrome Extensions: Web Masking & GIF Maker"]
    ]
  },
  {
    file: "screenshot-blur-tool-cn.html",
    pair: "screenshot-blur-tool.html",
    enFile: "screenshot-blur-tool.html",
    zhFile: "screenshot-blur-tool-cn.html",
    lang: "zh-CN",
    ogLocale: "zh_CN",
    title: "免费在线截图打码与隐私涂抹工具：本地马赛克、模糊、涂黑",
    description: "分享截图前在浏览器本地一键打码隐藏邮箱、金额、账号和人脸。支持马赛克、模糊与纯黑永久覆盖，导出扁平化 PNG 无法还原，无需上传图片、零账号即可使用。",
    h1: "免费在线截图打码与隐私涂抹工具",
    eyebrow: "免费本地网页工具 · Mac 与屏幕隐私",
    lede: "把截图发到微信、Slack、飞书、GitHub 或博客前，直接在当前浏览器本地拖框打马赛克、模糊或纯黑涂抹。原图绝不上传服务器，导出永久覆盖后的扁平化 PNG。",
    ogImage: "assets/og-mac-screen-privacy-v2.jpg",
    ogAlt: "本地浏览器截图马赛克、模糊与涂黑隐私打码工具界面",
    appId: null,
    scriptFile: "screenshot-blur-tool.js",
    appCategory: "UtilitiesApplication",
    appName: "本地截图打码与隐私涂抹工具",
    renderWidget: () => renderRedactWidget(true),
    llmsSummary: "免费零上传本地浏览器截图打码工具：支持拖框添加马赛克、模糊与纯黑覆盖，永久扁平化导出 PNG，隐藏截图中的邮箱、金额、密钥与敏感消息。",
    sections: [
      {
        id: "safe-redaction",
        kicker: "安全打码建议",
        h2: "发截图前选马赛克、模糊还是纯黑覆盖？",
        intro: "不同隐私信息的风险等级不同，选对覆盖模式可以彻底避免信息被反推。",
        items: [
          ["API 密钥、手机号、卡号、密码：一律用「纯黑永久覆盖」", "纯黑块直接用单色覆盖全部像素，不存在任何残余纹理被还原的可能，最适合高敏感信息。"],
          ["客户姓名、金额、聊天背景：用马赛克或强模糊", "在教程、工单或社群分享时保留整体界面结构，同时遮住具体数字与隐私文字。"],
          ["静态打码 vs 实时共享屏幕防窥", '本工具保护发出去的静态截图；如果是开会实时投屏或共享屏幕，可搭配 <a href="mac-screen-privacy-cn.html">Mac 防窥指南与 Anti-spy screen Lite</a> 或 <a href="chrome-extensions-cn.html">PrivacyGuard Chrome 网页遮挡扩展</a>。']
        ]
      }
    ],
    faqs: [
      ["我选择的截图会上传到服务器吗？", "不会。图片读取、马赛克计算、纯黑涂抹和 PNG 导出全部在你的设备浏览器本地 Canvas 完成，不会上传原图或文件名。"],
      ["导出后的 PNG 图片还能被别人取消打码或还原吗？", "不能。导出时工具会将全部打码区域直接覆盖写入新的扁平化 PNG 像素层，不保留可编辑图层；涉及密码与密钥时推荐选择「纯黑永久覆盖」。"],
      ["支持手机触屏和电脑浏览器吗？", "支持。桌面端鼠标拖动或移动端手指拖动都能直接框选打码区域，支持 PNG、JPEG、WebP 截图（单张最大 20 MiB）。"],
      ["开会共享整个 Mac 屏幕时怎么防止弹窗泄露隐私？", "静态截图打码无法挡住实时会议弹窗。共享屏幕前建议开启系统勿扰模式，并配合 Anti-spy screen Lite（Mac 免费版）或 PrivacyGuard Chrome 扩展隐藏敏感窗口与网页金额。"]
    ],
    related: [
      ["mac-screen-privacy-cn.html", "Mac 共享屏幕隐藏通知与防窥指南"],
      ["chrome-extensions-cn.html", "Chrome 扩展：PrivacyGuard 网页信息遮挡与 GIF 制作"],
      ["mac-privacy-screen-filter-vs-software.html", "Mac Privacy Screen Filter vs Software (English)"],
      ["tools-cn.html", "查看全部免费浏览器工具"]
    ]
  }
];

function renderToolPage(p, hashes) {
  const isZh = p.lang === "zh-CN";
  const url = `${origin}/${p.file}`;
  const enUrl = `${origin}/${p.enFile}`;
  const zhUrl = `${origin}/${p.zhFile}`;
  const keywords = toolKeywordsByFile.get(p.file) || [];
  const metaKeywords = keywords.join(", ");
  const ogAbs = `${origin}/${p.ogImage}`;
  const smartBanner = p.appId ? `<meta name="apple-itunes-app" content="app-id=${p.appId}, app-argument=${url}">` : "";
  const homeHref = isZh ? "zh-cn.html" : "/";
  const toolsHref = isZh ? "tools-cn.html" : "tools.html";
  const navHtml = isZh
    ? `<nav class="nav" aria-label="Primary"><a class="brand" href="zh-cn.html" aria-label="CrazyAIAgent 中文首页"><img class="brand-mark" src="/assets/kuangre-ai-logo.webp" width="212" height="148" alt="" aria-hidden="true"><span>CrazyAIAgent</span></a><div class="nav-links"><a href="zh-cn.html">中文首页</a><a href="zh-cn.html#apps" data-mobile-apps-nav>应用</a><a href="tools-cn.html">免费工具</a><a href="${p.enFile}" lang="en" hreflang="en">English</a></div><a class="nav-cta" href="zh-cn.html#apps">应用</a></nav>`
    : `<nav class="nav" aria-label="Primary"><a class="brand" href="/" aria-label="CrazyAIAgent Home"><img class="brand-mark" src="/assets/kuangre-ai-logo.webp" width="212" height="148" alt="" aria-hidden="true"><span>CrazyAIAgent</span></a><div class="nav-links"><a href="/">Home</a><a href="apps.html" data-mobile-apps-nav>Apps</a><a href="tools.html">Free tools</a><a href="guides.html">Guides</a><a href="support.html">Support</a><a href="${p.zhFile}" lang="zh-CN" hreflang="zh-CN">中文</a></div><a class="nav-cta" href="apps.html">Apps</a></nav>`;

  const sectionsHtml = p.sections
    .map((sec) => {
      const list = sec.items.map(([t, body]) => `<div><strong>${esc(t)}</strong><p>${body}</p></div>`).join("");
      return `<section class="section content-section alt-section" id="${sec.id}"><div class="section-inner content-grid"><div><p class="section-kicker">${esc(sec.kicker)}</p><h2>${esc(sec.h2)}</h2><p>${esc(sec.intro)}</p></div><div class="content-list">${list}</div></div></section>`;
    })
    .join("");

  const faqHtml = `<section class="section faq" id="faq"><div class="section-inner"><div class="section-heading"><p class="section-kicker">FAQ</p><h2>${isZh ? "工具使用常见问题。" : "Questions about this local browser tool."}</h2></div><div class="faq-list">${p.faqs
    .map(([q, a], i) => `<details${i === 0 ? " open" : ""}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`)
    .join("")}</div></div></section>`;

  const relatedHtml = `<section class="section related-articles" aria-labelledby="related-title"><div class="section-inner"><div class="section-heading"><p class="section-kicker">${isZh ? "延伸使用" : "Related pages"}</p><h2 id="related-title">${isZh ? "配套应用与实用指南" : "Companion apps and guides"}</h2></div><div class="region-grid">${p.related
    .map(([href, label]) => `<a class="region-card" href="${href}"><strong>${esc(label)}</strong></a>`)
    .join("")}</div></div></section>`;

  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#page`,
        url,
        name: p.title,
        description: p.description,
        inLanguage: p.lang,
        datePublished: publishDate,
        dateModified: publishDate,
        isPartOf: { "@id": `${origin}/#website` },
        publisher: { "@id": `${origin}/#publisher` },
        author: { "@id": `${origin}/#developer` },
        primaryImageOfPage: { "@type": "ImageObject", url: ogAbs, width: 1200, height: 630 },
        mainEntity: { "@id": `${url}#tool` }
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        name: p.title,
        numberOfItems: 3,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: isZh ? "中文首页" : "Home", item: `${origin}/${isZh ? "zh-cn.html" : ""}` },
          { "@type": "ListItem", position: 2, name: isZh ? "免费工具" : "Free tools", item: `${origin}/${toolsHref}` },
          { "@type": "ListItem", position: 3, name: p.title, item: url }
        ]
      },
      {
        "@type": "WebApplication",
        "@id": `${url}#tool`,
        name: p.appName,
        url,
        description: p.description,
        applicationCategory: p.appCategory,
        operatingSystem: "Web browser",
        browserRequirements: "Requires JavaScript and HTML5 Canvas",
        inLanguage: p.lang,
        isAccessibleForFree: true,
        creator: { "@id": `${origin}/#developer` },
        provider: { "@id": `${origin}/#publisher` }
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        inLanguage: p.lang,
        mainEntity: p.faqs.map(([name, text]) => ({
          "@type": "Question",
          name,
          acceptedAnswer: { "@type": "Answer", text }
        }))
      }
    ]
  };

  const jsonLd = `<script type="application/ld+json">${JSON.stringify(graph).replaceAll("<", "\\u003c")}</script>`;
  const footerLinks = isZh
    ? '<a href="zh-cn.html">中文首页</a> <a href="tools-cn.html">免费工具</a> <a href="about.html">关于</a> <a href="directory.html">全站目录</a> <a href="privacy.html">隐私</a> <a href="support.html">支持</a>'
    : '<a href="/">Home</a> <a href="tools.html">Free tools</a> <a href="apps.html">Apps</a> <a href="guides.html">Guides</a> <a href="about.html">About</a> <a href="directory.html">Directory</a> <a href="privacy.html">Privacy</a> <a href="support.html">Support</a>';

  const html = `<!doctype html><html lang="${p.lang}"><head><meta http-equiv="Content-Security-Policy" content="${csp}"><link rel="preconnect" href="https://www.googletagmanager.com"><link rel="preconnect" href="https://apps.apple.com"><script src="analytics.js?v=${hashes["analytics.js"]}"></script><script async fetchpriority="low" src="https://www.googletagmanager.com/gtag/js?id=G-JY8T5JJGNH"></script><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(p.title)}</title><meta name="description" content="${esc(p.description)}"><meta name="keywords" content="${esc(metaKeywords)}"><meta name="robots" content="index,follow,max-image-preview:large"><meta name="theme-color" content="#111827">${smartBanner}<link rel="canonical" href="${url}"><link rel="alternate" hreflang="en" href="${enUrl}"><link rel="alternate" hreflang="zh-CN" href="${zhUrl}"><link rel="alternate" hreflang="x-default" href="${enUrl}"><link rel="alternate" type="application/rss+xml" title="CrazyAIAgent RSS" href="${origin}/feed.xml"><link rel="alternate" type="application/atom+xml" title="CrazyAIAgent Atom" href="${origin}/atom.xml"><meta property="og:type" content="website"><meta property="og:locale" content="${p.ogLocale}"><meta property="og:url" content="${url}"><meta property="og:title" content="${esc(p.title)}"><meta property="og:site_name" content="CrazyAIAgent"><meta property="og:description" content="${esc(p.description)}"><meta property="og:image" content="${ogAbs}"><meta property="og:image:secure_url" content="${ogAbs}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(p.ogAlt)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(p.title)}"><meta name="twitter:description" content="${esc(p.description)}"><meta name="twitter:image" content="${ogAbs}"><link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" type="image/png" sizes="96x96" href="/favicon-96x96.png"><link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png"><link rel="manifest" href="manifest.webmanifest"><link rel="stylesheet" href="styles.css?v=${hashes["styles.css"]}">${jsonLd}</head><body class="tool-page"><header class="site-header" data-elevate>${navHtml}</header><main class="page-main"><section class="page-hero tool-intro"><div class="page-hero-copy"><nav class="breadcrumb" aria-label="Breadcrumb"><ol><li><a href="${homeHref}">${isZh ? "中文首页" : "Home"}</a></li><li><a href="${toolsHref}">${isZh ? "免费工具" : "Free tools"}</a></li><li aria-current="page">${esc(p.appName)}</li></ol></nav><p class="eyebrow">${esc(p.eyebrow)}</p><h1>${esc(p.h1)}</h1><p>${esc(p.lede)}</p></div></section><section class="section tool-section"><div class="section-inner">${p.renderWidget()}</div></section>${sectionsHtml}${faqHtml}</main>${relatedHtml}<footer class="footer"><div class="footer-inner"><p>© 2026 CrazyAIAgent.</p><div>${footerLinks}</div></div></footer><script src="${p.scriptFile}?v=${hashes[p.scriptFile]}" defer></script><script src="script.js?v=${hashes["script.js"]}" defer></script></body></html>`;

  return minifyHtml(html);
}

function updateToolsHub(html, isZh) {
  let out = html;
  const marker = isZh ? "travel-phrase-cards-cn.html" : "travel-phrase-cards.html";
  if (out.includes(marker)) return out;
  const cards = isZh
    ? '<article class="tool-card"><p class="section-kicker">免费出国点餐与过敏卡片</p><h2><a href="travel-phrase-cards-cn.html">出国旅游短语与过敏卡片生成器</a></h2><p>支持日、韩、法、西、泰、德、意 7 种高频旅行语言，本地生成高清双语 PNG 保存到手机相册，离线直接给店员和司机看。</p><a class="button button-primary" href="travel-phrase-cards-cn.html">打开工具</a></article><article class="tool-card"><p class="section-kicker">免费本地截图打码</p><h2><a href="screenshot-blur-tool-cn.html">截图马赛克、模糊与涂黑工具</a></h2><p>发截图前在本地画布拖框隐藏邮箱、账单金额、密钥或聊天弹窗，导出永久覆盖后的扁平化 PNG，无需上传原图。</p><a class="button button-primary" href="screenshot-blur-tool-cn.html">打开工具</a></article>'
    : '<article class="tool-card"><p class="section-kicker">Free travel phrase &amp; allergy cards</p><h2><a href="travel-phrase-cards.html">Travel phrase &amp; allergy card generator</a></h2><p>Create bilingual point-and-show cards in Japanese, Korean, French, Spanish, Thai, German, or Italian and save a crisp PNG locally for offline travel.</p><a class="button button-primary" href="travel-phrase-cards.html">Open the tool</a></article><article class="tool-card"><p class="section-kicker">Free local screenshot redaction</p><h2><a href="screenshot-blur-tool.html">Screenshot blur &amp; redaction tool</a></h2><p>Pixelate, blur, or permanently black-out emails, billing amounts, and API tokens in screenshots locally on Canvas and export a flattened PNG.</p><a class="button button-primary" href="screenshot-blur-tool.html">Open the tool</a></article>';
  out = out.replace(/(<div class="tool-card-grid">[\s\S]*?)(<\/div>)/, `$1${cards}$2`);
  return minifyHtml(out);
}

function updateHomeBrowserTools(html, isZh) {
  let out = html;
  const marker = isZh ? "travel-phrase-cards-cn.html" : "travel-phrase-cards.html";
  if (out.includes(marker)) return out;
  if (isZh) {
    const cards =
      '<article class="tool-card"><h3><a href="travel-phrase-cards-cn.html">出国旅游点餐与过敏卡片生成器</a></h3><p>7 种旅行语言双语卡片，本地导出高清 PNG 存相册，无网也能直接给店员看。</p></article>' +
      '<article class="tool-card"><h3><a href="screenshot-blur-tool-cn.html">本地截图马赛克与涂黑打码工具</a></h3><p>分享截图前本地打码隐藏邮箱、金额和密钥，导出永久覆盖 PNG，无需上传。</p></article>';
    out = out.replace(/(<section[^>]*id="browser-tools-cn"[\s\S]*?<div class="tool-card-grid">[\s\S]*?)(<\/div><\/div><\/section>)/, `$1${cards}$2`);
  } else {
    const cards =
      '<a class="region-card" href="travel-phrase-cards.html"><strong>Travel phrase &amp; allergy card generator</strong><span>Build bilingual point-and-show cards in 7 travel languages and save a PNG locally for offline trips.</span></a>' +
      '<a class="region-card" href="screenshot-blur-tool.html"><strong>Screenshot blur &amp; redaction tool</strong><span>Pixelate, blur, or black-out sensitive emails, amounts, and keys locally before sharing screenshots.</span></a>';
    out = out.replace(/(<section[^>]*id="browser-tools"[\s\S]*?)(<a class="region-card" href="chrome-extensions\.html">)/, `$1${cards}$2`);
  }
  return minifyHtml(out);
}

function addInSiloToolLinksAndFixTelemetry(html, file) {
  let out = html;

  // Fix pre-existing untracked App Store links on Core-4 pages + zh-cn.html aria-labels
  if (file === "offline-translation-iphone-guide.html") {
    out = out.replace(
      '<a href="https://apps.apple.com/us/app/translation-specialist/id6755734543?uo=4" target="_blank" rel="noopener noreferrer">View it on the App Store</a>',
      '<a href="https://apps.apple.com/us/app/translation-specialist/id6755734543?uo=4" target="_blank" rel="noopener noreferrer" data-analytics-event="app_store_click" data-store-product="translation-specialist" data-storefront="ios-app-store" aria-label="View Translation Specialist on the App Store (opens in a new tab)">View it on the App Store</a>'
    );
  }
  if (file === "hide-window-screen-sharing-mac.html") {
    out = out.replace(
      '<a href="https://apps.apple.com/us/app/anti-spy-screen-lite/id6766485393?mt=12&uo=4" target="_blank" rel="noopener noreferrer">Anti-spy screen Lite</a>',
      '<a href="https://apps.apple.com/us/app/anti-spy-screen-lite/id6766485393?mt=12&uo=4" target="_blank" rel="noopener noreferrer" data-analytics-event="app_store_click" data-store-product="anti-spy-screen-lite" data-storefront="mac-app-store" aria-label="View Anti-spy screen Lite on the Mac App Store (opens in a new tab)">Anti-spy screen Lite</a>'
    );
  }
  if (file === "zh-cn.html") {
    out = out.replace(
      /href="https:\/\/apps\.apple\.com\/cn\/app\/inkstone-notes-markdown\/id6810287923\?uo=4" target="_blank" rel="noopener noreferrer" data-analytics-event="app_store_click" data-store-product="inkstone-markdown-notes" data-storefront="ios-app-store" data-store-country="cn">/,
      'href="https://apps.apple.com/cn/app/inkstone-notes-markdown/id6810287923?uo=4" target="_blank" rel="noopener noreferrer" data-analytics-event="app_store_click" data-store-product="inkstone-markdown-notes" data-storefront="ios-app-store" data-store-country="cn" aria-label="在中国区 App Store 查看 Inkstone Notes Markdown（在新标签页打开）">'
    );
    out = out.replace(
      /href="https:\/\/apps\.apple\.com\/cn\/app\/twopic-%E5%8F%8C%E6%91%84%E5%90%8C%E6%8B%8D\/id6800405096\?uo=4" target="_blank" rel="noopener noreferrer" data-analytics-event="app_store_click" data-store-product="twopic-dual-camera" data-storefront="ios-app-store" data-store-country="cn">/,
      'href="https://apps.apple.com/cn/app/twopic-%E5%8F%8C%E6%91%84%E5%90%8C%E6%8B%8D/id6800405096?uo=4" target="_blank" rel="noopener noreferrer" data-analytics-event="app_store_click" data-store-product="twopic-dual-camera" data-storefront="ios-app-store" data-store-country="cn" aria-label="在中国区 App Store 查看 TwoPic 双摄同拍（在新标签页打开）">'
    );
  }

  // Contextual in-silo links to the 2 new free tools (non-generated product/guide pages)
  const cardByFile = {
    "travel-translator.html": [
      "travel-phrase-cards.html",
      '<a class="region-card" href="travel-phrase-cards.html"><strong>Free travel phrase &amp; allergy card generator</strong><span>Build bilingual PNG cards in 7 travel languages locally for offline trips.</span></a>'
    ],
    "travel-translator-cn.html": [
      "travel-phrase-cards-cn.html",
      '<a class="region-card" href="travel-phrase-cards-cn.html"><span>免费网页工具</span><strong>出国旅游点餐与过敏卡片生成器</strong></a>'
    ],
    "mac-screen-privacy.html": [
      "screenshot-blur-tool.html",
      '<a class="region-card" href="screenshot-blur-tool.html"><strong>Free local screenshot blur &amp; redaction tool</strong><span>Pixelate, blur, or black-out emails and API keys locally before sharing images.</span></a>'
    ],
    "hide-window-screen-sharing-mac.html": [
      "screenshot-blur-tool.html",
      '<a class="region-card" href="screenshot-blur-tool.html"><strong>Free local screenshot blur &amp; redaction tool</strong><span>Pixelate or black-out sensitive info in screenshots locally before sharing.</span></a>'
    ],
    "mac-screen-privacy-cn.html": [
      "screenshot-blur-tool-cn.html",
      '<a class="region-card" href="screenshot-blur-tool-cn.html"><span>免费打码工具</span><strong>在线截图马赛克、模糊与涂黑工具（本地零上传）</strong></a>'
    ]
  };

  const spec = cardByFile[file];
  if (spec && !out.includes(`href="${spec[0]}"`)) {
    if (/<section class="section related-articles"[\s\S]*?<div class="region-grid">/.test(out)) {
      out = out.replace(/(<section class="section related-articles"[\s\S]*?<div class="region-grid">)/, `$1${spec[1]}`);
    } else if (/<div class="region-grid">/.test(out)) {
      out = out.replace(/(<div class="region-grid">)/, `$1${spec[1]}`);
    }
  }

  return syncArticleWordCount(minifyHtml(out));
}

function updateDirectoryPage(html) {
  let out = html;
  const block = `<section class="section content-section" id="core4-free-tools-directory"><div class="section-inner"><h2>Travel &amp; privacy browser tools (EN &amp; ZH)</h2><ul>${newToolPages
    .map((p) => `<li><a href="${p.file}">${esc(p.title)}</a></li>`)
    .join("")}</ul></div></section>`;
  out = out.replace(/<section\b[^>]*id="core4-free-tools-directory"[^>]*>[\s\S]*?<\/section>/g, "");
  out = out.replace(/(<section class="section content-section" id="translator-guides-directory">)/, `${block}$1`);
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
  for (const p of [...newToolPages].reverse()) {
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
  for (const p of [...newToolPages].reverse()) {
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
  for (const p of newToolPages) {
    const url = `${origin}/${p.file}`;
    const entry = {
      path: `/${p.file}`,
      url,
      title: p.title,
      h1: p.h1,
      description: p.description,
      lang: p.lang,
      category: "tool",
      keywords: (toolKeywordsByFile.get(p.file) || []).join(", ")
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
  const header = "## Travel & privacy free browser tools (EN & ZH)";
  const section =
    `${header}\n\n` +
    newToolPages.map((p) => `- [${p.title}](${origin}/${p.file})\n  ${p.llmsSummary}`).join("\n") +
    "\n";
  if (out.includes(header)) {
    out = out.replace(new RegExp(`${header.replace(/[()&]/g, "\\$&")}[\\s\\S]*?(?=\\n## |$)`), section.trimEnd());
  } else {
    out = out.trimEnd() + "\n\n" + section;
  }
  return out;
}

export async function applyCore4FreeTools20261224(siteDir) {
  const hashes = {};
  for (const asset of ["styles.css", "analytics.js", "script.js", "travel-phrase-tool.js", "screenshot-blur-tool.js"]) {
    hashes[asset] = sha12(await readFile(path.join(siteDir, asset)));
  }

  let writtenNew = 0;
  for (const p of newToolPages) {
    const target = path.join(siteDir, p.file);
    const next = renderToolPage(p, hashes);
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
    after = after.replace(/styles\.css\?v=[a-f0-9]+/g, `styles.css?v=${hashes["styles.css"]}`);
    if (file === "tools.html") after = updateToolsHub(after, false);
    if (file === "tools-cn.html") after = updateToolsHub(after, true);
    if (file === "index.html") after = updateHomeBrowserTools(after, false);
    if (file === "zh-cn.html") after = updateHomeBrowserTools(after, true);
    if (file === "directory.html") after = updateDirectoryPage(after);
    after = addInSiloToolLinksAndFixTelemetry(after, file);
    if (after !== before) {
      await writeFile(full, after, "utf8");
      updatedHtml += 1;
    }
  }

  const enPages = newToolPages.filter((p) => p.lang === "en");
  const zhPages = newToolPages.filter((p) => p.lang === "zh-CN");
  const allUrls = newToolPages.map((p) => `${origin}/${p.file}`);
  const enUrls = enPages.map((p) => `${origin}/${p.file}`);
  const zhUrls = zhPages.map((p) => `${origin}/${p.file}`);

  for (const [txt, urls] of [
    ["sitemap.txt", allUrls],
    ["sitemap-global.txt", enUrls],
    ["sitemap-cn.txt", zhUrls],
    ["sitemap-local.txt", zhUrls]
  ]) {
    const p = path.join(siteDir, txt);
    const before = await readFile(p, "utf8");
    const after = appendUrlsToTxt(before, urls);
    if (after !== before) await writeFile(p, after, "utf8");
  }

  for (const [xml, items] of [
    ["sitemap.xml", newToolPages],
    ["sitemap-global.xml", enPages],
    ["sitemap-cn.xml", zhPages],
    ["sitemap-local.xml", zhPages]
  ]) {
    const p = path.join(siteDir, xml);
    const before = await readFile(p, "utf8");
    const after = appendUrlsToXmlSitemap(before, items);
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

  console.log(`Core-4 free tools 2026-12-24: wrote ${writtenNew} new pages, updated ${updatedHtml} HTML files.`);
  return { writtenNew, updatedHtml };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const flag = process.argv.indexOf("--site-dir");
  const siteDir = path.resolve(flag >= 0 ? process.argv[flag + 1] : process.env.SITE_DIR ?? path.join(import.meta.dirname, ".."));
  await applyCore4FreeTools20261224(siteDir);
}
