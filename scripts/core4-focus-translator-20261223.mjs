#!/usr/bin/env node
import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { minifyHtml } from "./minify-html.mjs";
import { articleKeywordsByFile } from "./article-keyword-map.mjs";
import { isMainSiteHtmlFile } from "./standalone-privacy-pages.mjs";

const origin = "https://www.xiaozhonglvyou.com";
const publishDate = "2026-12-23";
const publishLabelEn = "December 23, 2026";
const publishLabelZh = "2026 年 12 月 23 日";
const pubDateRss = "Wed, 23 Dec 2026 08:00:00 GMT";
const pubDateAtom = "2026-12-23T08:00:00Z";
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
    .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, " ")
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

const translatorAboutApp = {
  "@type": "SoftwareApplication",
  "@id": `${origin}/#travel-translator`,
  name: "Translation Specialist",
  alternateName: ["Travel Translator", "Translation Specialist: Speak", "出国翻译通"],
  applicationCategory: "TravelApplication",
  operatingSystem: "iOS",
  softwareVersion: "2.2.4",
  softwareRequirements: "iOS 17.4 or later",
  url: "https://apps.apple.com/us/app/translation-specialist/id6755734543?uo=4",
  downloadUrl: "https://apps.apple.com/us/app/translation-specialist/id6755734543?uo=4",
  image: `${origin}/assets/travel-translator-icon.png`,
  offers: { "@type": "Offer", price: "0.00", priceCurrency: "USD", availability: "https://schema.org/InStock" }
};

export const translatorPages = [
  {
    file: "google-translate-alternatives-iphone.html",
    lang: "en",
    ogLocale: "en_US",
    shortName: "Google Translate Alternatives",
    title: "Google Translate Alternatives for iPhone Travel (2026)",
    description: "Looking for a Google Translate alternative for travel on iPhone? Compare Apple Translate, Translation Specialist, DeepL, and Papago on menus and offline use.",
    h1: "Google Translate alternatives for iPhone travel: 4 options compared",
    eyebrow: "iPhone travel translator alternatives",
    heroSummary: "Google Translate covers the broadest language list, but travelers often look for a cleaner iPhone voice flow, stronger East Asian menu reading, or offline fallback without a Google account.",
    verdict: "Start with Apple Translate (built into iOS, free, supports On-Device Mode for downloaded language pairs). If you want a dedicated travel layout combining two-way voice, live interpretation, camera OCR, and phrase flashcards, compare Translation Specialist alongside DeepL (European nuance) and Papago (Japanese/Korean travel) before your flight.",
    ogImage: "assets/og-travel-translator-comparison.jpg",
    ogAlt: "Comparison of Google Translate alternatives for travel on iPhone",
    heroWebp: "assets/translator-live-screen.webp",
    heroHtml: '<img src="assets/translator-live-screen.webp" width="886" height="1918" decoding="async" fetchpriority="high" alt="Translation Specialist live voice interpretation screen translating a travel conversation on iPhone">',
    appId: "6755734543",
    primaryCta: {
      href: "https://apps.apple.com/us/app/translation-specialist/id6755734543?uo=4",
      label: "Try Translation Specialist",
      aria: "View Translation Specialist on the App Store (opens in a new tab)",
      product: "translation-specialist",
      storefront: "ios-app-store"
    },
    secondaryCta: { href: "best-travel-translator-apps-iphone.html", label: "Read full 3-app comparison" },
    citations: [
      "https://support.apple.com/guide/iphone/translate-text-voice-and-conversations-iphd74cb450f/ios",
      "https://support.apple.com/guide/iphone/translate-with-the-camera-iph578c3c27f/ios",
      "https://apps.apple.com/us/app/translation-specialist/id6755734543?uo=4"
    ],
    llmsSummary: "Comparison of Google Translate alternatives for iPhone travel: built-in Apple Translate with On-Device Mode, Translation Specialist for voice/camera/phrase flashcards, DeepL, and Papago.",
    toc: [
      ["#why-switch", "Why travelers switch"],
      ["#comparison-table", "Side-by-side table"],
      ["#alternatives", "4 alternatives"],
      ["#preflight-checklist", "Pre-flight check"],
      ["#faq", "FAQ"]
    ],
    sections: [
      {
        id: "why-switch",
        kicker: "Why switch",
        h2: "Why iPhone travelers look beyond Google Translate.",
        intro: "Google Translate remains a reliable backup, yet travelers commonly carry a second app or switch for four practical reasons on the road.",
        items: [
          ["One-tap voice & live conversation speed", "At a hotel counter, taxi window, or station desk, switching between voice playback, camera scanning, and saved phrases needs minimal screen clutter."],
          ["Testing offline reliability without account friction", "Apple Translate lets you download language packs directly in iOS Settings and lock On-Device Mode so you can prove a language pair works in Airplane Mode before boarding."],
          ["East Asian menu & natural phrasing", "In Japan and Korea, travelers often find dedicated East Asian engines like Papago or focused OCR workflows easier to verify on vertical menus and local signs."],
          ["Keeping a two-app travel backup", "Relying on a single translator fails when a language pack is missing or airport Wi-Fi drops. Pairing Apple Translate with one focused travel app covers both offline basics and live speech."]
        ]
      },
      {
        id: "comparison-table",
        kind: "table",
        kicker: "Quick comparison",
        h2: "Side-by-side: 4 Google Translate alternatives on iPhone.",
        intro: "Compare free baselines, camera menu handling, offline support, and where each iPhone app fits best.",
        headers: ["Alternative", "Best travel scenario", "Camera & voice flow", "Offline & pricing check"],
        rows: [
          ["Apple Translate (Built-in iOS)", "Everyday signs, short exchanges & zero-account offline mode", "System camera view, conversation mode, Live Text in Photos", "Free on iOS; download specific language pairs in Settings first."],
          ["Translation Specialist (iOS 17.4+)", "Focused travel voice, live interpretation, camera OCR & phrase cards", "Two-way voice, continuous live interpretation, camera OCR & flashcards", "Free download with in-app purchases; core pairs support offline use (verify before travel)."],
          ["DeepL", "Natural European text, emails, hotel messages & nuanced wording", "Text, voice input, and camera translation", "Free tier with usage limits; Pro subscription for higher volume; requires connection for most workflows."],
          ["Naver Papago", "Japan, South Korea & East Asian street signs or menus", "Camera image scan, conversation mode & phrasebook", "Free download; popular for Japanese and Korean phrasing alongside offline mini packs."]
        ]
      },
      {
        id: "alternatives",
        kicker: "Alternatives breakdown",
        h2: "Four Google Translate alternatives matched to real trips.",
        intro: "Choose your primary app plus one offline fallback based on where you are flying.",
        items: [
          ["1. Apple Translate — zero-install iOS baseline", 'Already pre-installed on iPhone with On-Device Mode, Live Text in the Photos app, and Conversation view. Download both languages in your pair over Wi-Fi before departure and test in Airplane Mode. Follow our <a href="offline-translation-iphone-guide.html">5-minute iPhone offline translation checklist</a>.'],
          ["2. Translation Specialist — focused travel voice, OCR & phrase flashcards", 'Designed specifically around travel moments — two-way voice conversations, continuous live interpretation, camera OCR for menus and signs, and ready-made travel phrase flashcards in version 2.2.4 (iOS 17.4+, 255.5 MB download on Wi-Fi). <a href="travel-translator.html">Review Translation Specialist features and language notes</a>.'],
          ["3. DeepL — cleaner phrasing for European hotels & longer messages", 'When you need polite wording for a French hotel email, German rail claim, or Spanish rental host message, DeepL often produces more natural sentence flow than literal machine output. Check current language support and mobile limits before relying on it offline.'],
          ["4. Papago — popular specialist for Japan & South Korea", 'For trips centered on Tokyo, Osaka, or Seoul, Papago is widely paired with Apple Translate or Translation Specialist for Korean and Japanese menu reading. Read our <a href="japan-travel-translator-app-iphone.html">Japan iPhone translator guide</a> for vertical menus and train ticket machines.']
        ]
      },
      {
        id: "preflight-checklist",
        kicker: "Before takeoff",
        h2: "Test your translator in 3 minutes before leaving home Wi-Fi.",
        intro: "App size, voice packs, and camera OCR behave differently on spotty roaming data. Run three quick checks on your sofa:",
        items: [
          ["Download on Wi-Fi and check storage", "Translator apps and offline voice packs can take several hundred megabytes (Translation Specialist is listed at 255.5 MB in the US store). Download packs before heading to the airport."],
          ["Test Airplane Mode on real printed text", 'Point your camera at a sample foreign menu on another screen while Airplane Mode is on. See <a href="voice-camera-translator-guide.html">how to translate menus on iPhone</a> for lighting and angle tips.'],
          ["Keep critical medical or allergy phrases verified", "Machine translation is great for ordering food and checking in, but always verify severe food allergies, prescriptions, or immigration terms with a human source or official card."]
        ]
      }
    ],
    faqs: [
      ["What is the closest built-in iPhone alternative to Google Translate?", "Apple Translate is built into iOS for free with text, conversation mode, camera translation, and On-Device Mode for downloaded language pairs. Check whether your destination language is included before your trip."],
      ["Which Google Translate alternative is best for menus and spoken travel conversations?", "Pair Apple Translate as a free offline baseline with a dedicated travel app like Translation Specialist (combining two-way voice, continuous interpretation, camera OCR, and phrase flashcards) or Papago for Japan and South Korea."],
      ["Does Translation Specialist work without mobile data?", "The App Store listing states core language pairs support offline use, though availability varies by language pair. Always download the app on Wi-Fi and test your exact pair in Airplane Mode before departure."],
      ["Should I delete Google Translate if I switch to an alternative?", "No — keep two translators installed when traveling abroad. Having Apple Translate plus one focused travel translator (or Google Translate as a backup) protects you when one engine misreads stylized menu fonts or loses connectivity."]
    ],
    related: [
      ["best-travel-translator-apps-iphone.html", "Best Translator Apps for Travel on iPhone (2026)"],
      ["japan-travel-translator-app-iphone.html", "Best Translator App for Japan on iPhone: Menus & Trains"],
      ["offline-translation-iphone-guide.html", "Offline Translation on iPhone: What Works Without Data"],
      ["travel-translator.html", "Travel Translator App for iPhone: Voice & Camera"]
    ]
  },
  {
    file: "japan-travel-translator-app-iphone.html",
    lang: "en",
    ogLocale: "en_US",
    shortName: "Japan Translator Guide",
    title: "Best Translator App for Japan on iPhone: Menus & Trains",
    description: "Translate vertical Japanese menus, station signs, and hotel check-ins on iPhone. Compare Apple Translate, Google Translate, Papago, and Translation Specialist.",
    h1: "Best translator app for Japan on iPhone: menus, trains, and offline prep",
    eyebrow: "Japan iPhone travel translation",
    heroSummary: "Japan mixes vertical kanji menus, handwritten izakaya boards, ticket machine buttons, and polite spoken exchanges. Here is how to pick and test your iPhone translator setup before landing in Tokyo or Osaka.",
    verdict: "Download Japanese in Apple Translate for free offline text and quick signs, then pair it with Translation Specialist for live two-way voice, camera OCR, and saved travel phrase cards (or Papago/Google Translate as a second camera check for handwritten izakaya menus).",
    ogImage: "assets/og-voice-camera-translator.jpg",
    ogAlt: "Using an iPhone camera and voice translator app for Japanese menus and train stations",
    heroWebp: "assets/translator-camera-screen.webp",
    heroHtml: '<img src="assets/translator-camera-screen.webp" width="886" height="1918" decoding="async" fetchpriority="high" alt="Translation Specialist camera OCR screen ready to scan Japanese menus and station signs on iPhone">',
    appId: "6755734543",
    primaryCta: {
      href: "https://apps.apple.com/us/app/translation-specialist/id6755734543?uo=4",
      label: "Get Translation Specialist",
      aria: "View Translation Specialist on the App Store (opens in a new tab)",
      product: "translation-specialist",
      storefront: "ios-app-store"
    },
    secondaryCta: { href: "voice-camera-translator-guide.html", label: "Read 6-step menu guide" },
    citations: [
      "https://support.apple.com/guide/iphone/translate-with-the-camera-iph578c3c27f/ios",
      "https://support.apple.com/guide/iphone/translate-text-voice-and-conversations-iphd74cb450f/ios",
      "https://apps.apple.com/us/app/translation-specialist/id6755734543?uo=4"
    ],
    llmsSummary: "Practical guide to choosing and preparing iPhone translator apps for Japan travel: vertical Japanese menus, izakaya boards, train ticket machines, convenience-store labels, and offline Airport Mode checks.",
    toc: [
      ["#japan-challenges", "Why Japan is tricky"],
      ["#comparison-table", "App comparison"],
      ["#real-scenarios", "Menus, trains & hotels"],
      ["#airport-prep", "Before landing"],
      ["#faq", "FAQ"]
    ],
    sections: [
      {
        id: "japan-challenges",
        kicker: "Japan realities",
        h2: "Why translating in Japan stresses ordinary apps.",
        intro: "Japan is unusually friendly to solo travelers, yet four real-world formats trip up basic typing translators.",
        items: [
          ["Vertical menus & brush fonts", "Ramen shops, soba counters, and izakayas frequently print kanji top-to-bottom right-to-left, sometimes in stylized calligraphy that live overlay cameras jitter over unless you freeze a still photo first."],
          ["Vending & ticket machine screens", "Shinkansen kiosks, ramen ticket machines, and hotel washing machines pack small katakana labels into dense button grids where cropping one button at a time avoids garbled translations."],
          ["Ingredient & allergen labels at konbini", "Convenience-store bento boxes and drugstore bottles use tiny printed lists. Good lighting and close-up OCR matter far more than fast live video overlays."],
          ["Polite spoken back-and-forth", "Checking luggage forwarding (takkyubin), asking about vegetarian broth (dashi), or confirming checkout times goes much smoother with clear two-way voice playback and large readable text."]
        ]
      },
      {
        id: "comparison-table",
        kind: "table",
        kicker: "Quick comparison",
        h2: "Comparing iPhone translator options for a Japan trip.",
        intro: "Most travelers get the best results by pairing the built-in Apple baseline with one dedicated travel translator.",
        headers: ["App", "Strongest Japan job", "Menu OCR tip", "Offline check"],
        rows: [
          ["Apple Translate (Built-in)", "Free offline Japanese basics, Live Text in Photos, quick signs", "Snap a clear photo first and tap Translate via Live Text for steadier reading", "Download Japanese + English in Settings → Translate before takeoff."],
          ["Translation Specialist", "Two-way voice, continuous live interpretation, camera OCR & phrase flashcards", "Use Camera OCR on cropped menu sections; pair with saved travel phrases at counters", "Core pairs support offline use; verify Japanese pair in Airplane Mode on Wi-Fi."],
          ["Google Translate", "Broadest live camera overlay & quick katakana lookup", "Switch from live view to captured photo if vertical columns jump around", "Download Japanese offline pack inside app settings before landing."],
          ["Naver Papago", "Natural Japanese/Korean menu phrasing & dish names", "Helpful second opinion when literal translations turn dish names into odd English", "Check offline language download availability before relying on subway signal."]
        ]
      },
      {
        id: "real-scenarios",
        kicker: "On the ground",
        h2: "Which iPhone mode to use in each Japan moment.",
        intro: "Matching the right input mode saves awkward pauses in busy lines.",
        items: [
          ["Restaurants & izakayas: photo OCR first, never hold live camera over steaming plates", 'Take a sharp still photo under steady light, crop to one vertical column or dish section, and translate. For tricky fonts, compare the kanji price row against our <a href="voice-camera-translator-guide.html">6-step iPhone menu translation guide</a>.'],
          ["Train stations & ticket machines: look for English buttons, then scan individual labels", 'Major JR and metro machines have an English button on screen, while local buses and coin lockers often do not. Scan one label at a time rather than the entire wall panel.'],
          ["Hotels, pharmacies & taxis: two-way voice + saved destination address", 'Keep your hotel address in Japanese text plus key phrases ready. Use <a href="travel-translator.html">Translation Specialist</a>’s two-way voice or continuous live interpretation when confirming luggage delivery or pharmacy questions.']
        ]
      },
      {
        id: "airport-prep",
        kicker: "Pre-flight routine",
        h2: "5-minute checklist before landing at Narita, Haneda, or Kansai.",
        intro: "Complete these steps on hotel or home Wi-Fi while you still have fast downloads.",
        items: [
          ["Download Japanese offline packs in two apps", 'Install the Japanese pack in Apple Translate and verify your primary travel translator in Airplane Mode using our <a href="offline-translation-iphone-guide.html">iPhone offline translation checklist</a>.'],
          ["Test camera permissions once before departure", "Open camera translation at home so iOS permission prompts do not pop up while a server is waiting at your table."],
          ["Prepare an allergy card separately", "If you have shellfish, peanut, wheat, or dashi/fish-broth restrictions, prepare a verified written Japanese dietary card rather than relying solely on live voice OCR."]
        ]
      }
    ],
    faqs: [
      ["What is the best free translator app for Japan on iPhone?", "Start with Apple Translate (pre-installed free on iOS with downloadable Japanese offline support) alongside Google Translate or Papago. If you want two-way voice, continuous interpretation, camera OCR, and travel phrase flashcards in one travel-focused app, also test Translation Specialist before your flight."],
      ["Can iPhone translate vertical Japanese restaurant menus?", "Yes, though live camera overlays can jump on vertical kanji columns or calligraphy. Taking a clear still photo, cropping to one column, and running OCR or Apple Live Text produces far cleaner results."],
      ["Do I need mobile data or eSIM for translation apps in Japan?", "A travel eSIM or pocket Wi-Fi makes live camera and voice translation much smoother, especially for handwritten menus and dish nuances. Still download Japanese offline packs before flying for underground subway stations and airport arrival."],
      ["Is Google Translate enough for Japan, or should I carry an alternative?", "Carrying two apps is safer. Google Translate is useful for fast signs, while pairing it with Apple Translate, Translation Specialist, or Papago gives you a second check when vertical kanji or polite spoken replies come out unclear."]
    ],
    related: [
      ["travel-phrase-cards.html", "Free Travel Phrase & Allergy Card Generator (PNG)"],
      ["google-translate-alternatives-iphone.html", "Google Translate Alternatives for iPhone Travel (2026)"],
      ["voice-camera-translator-guide.html", "How to Translate a Menu on iPhone: Camera & Photos"],
      ["offline-translation-iphone-guide.html", "Offline Translation on iPhone: What Works Without Data"],
      ["travel-translator.html", "Travel Translator App for iPhone: Voice & Camera"]
    ]
  },
  {
    file: "travel-translator-comparison-cn.html",
    lang: "zh-CN",
    ogLocale: "zh_CN",
    shortName: "出国旅游翻译 App 对比",
    title: "出国旅游翻译 App 推荐（2026）：iPhone 离线、语音与菜单对比",
    description: "出国自由行选哪个 iPhone 翻译 App？对比 Apple 翻译、出国翻译通、Google 翻译与 Papago 的语音对话、菜单拍照 OCR、离线语言包和出发前测试清单，帮你在日本、欧洲与东南亚顺畅沟通。",
    h1: "出国旅游翻译 App 怎么选？4 款 iPhone 方案实战对比",
    eyebrow: "iPhone 出国翻译对比指南",
    heroSummary: "出国自由行最怕机场没网、餐厅看不懂菜单、问路打字太慢。出发前先搞清系统自带 Apple 翻译与专门旅行翻译 App 的边界，备好「主用 + 离线兜底」两套方案最稳妥。",
    verdict: "基础兜底先装好 iPhone 自带 Apple 翻译的离线语言包（免费、零账号）。如果需要把双向语音对话、连续实时传译、菜单拍照 OCR 和旅行常用短语卡片集中在同一套流畅界面里，建议出发前在 Wi-Fi 下装好「出国翻译通」并在飞行模式下先测通目标语言对；去日韩可额外备 Papago 交叉核对菜名。",
    ogImage: "assets/og-travel-translator-comparison.jpg",
    ogAlt: "iPhone 出国旅游翻译 App 对比：Apple 翻译、出国翻译通、Google 翻译与 Papago",
    heroWebp: "assets/translator-live-screen.webp",
    heroHtml: '<img src="assets/translator-live-screen.webp" width="886" height="1918" decoding="async" fetchpriority="high" alt="出国翻译通 iPhone 实时语音传译界面，展示中英文旅行对话翻译">',
    appId: "6755734543",
    primaryCta: {
      href: "https://apps.apple.com/cn/app/%E5%87%BA%E5%9B%BD%E7%BF%BB%E8%AF%91%E9%80%9A/id6755734543?uo=4",
      label: "中国区 App Store 查看出国翻译通",
      aria: "在中国区 App Store 查看出国翻译通（在新标签页打开）",
      product: "translation-specialist",
      storefront: "ios-app-store",
      country: "cn"
    },
    secondaryCta: { href: "travel-translator-cn.html", label: "查看出国翻译通功能详解" },
    citations: [
      "https://support.apple.com/zh-cn/guide/iphone/iphd74cb450f/ios",
      "https://support.apple.com/zh-cn/guide/iphone/iph578c3c27f/ios",
      "https://apps.apple.com/cn/app/%E5%87%BA%E5%9B%BD%E7%BF%BB%E8%AF%91%E9%80%9A/id6755734543?uo=4"
    ],
    llmsSummary: "2026 年 iPhone 出国旅游翻译 App 中文对比指南：横向比较 Apple 翻译、出国翻译通、Google 翻译与 Papago 的语音对话、菜单拍照 OCR、离线支持与行前测试步骤。",
    toc: [
      ["#travel-needs", "出国常见痛点"],
      ["#comparison-table", "4 款方案对比表"],
      ["#choose-by-destination", "按目的地选"],
      ["#preflight-steps", "出发前 5 分钟检查"],
      ["#faq", "常见问题"]
    ],
    sections: [
      {
        id: "travel-needs",
        kicker: "真实出行场景",
        h2: "出国自由行挑翻译 App，不能只看「支持多少种语言」。",
        intro: "真正落地日本、欧洲或东南亚后，决定好不好用的是四个高频现场，而不是宣传页上的语种数字。",
        items: [
          ["机场海关与酒店前台：开口即译", "排队办入住、问行李寄存或打车报地址时，低头打字太慢；顺手的双向语音对话、自动朗读和大字展示比复杂菜单更实用。"],
          ["餐厅菜单与超市配料：拍照 OCR 稳不稳", "遇到日文竖排菜单、法语手写黑板或药妆成分表，拍照定格再局部识别往往比晃动的实时镜头更准确。"],
          ["地下地铁与落地无网：离线包能不能真用", "很多旅客落地才发现没提前下离线包，或该语言对根本不支持离线。出发前在飞行模式下实测一次比什么都可靠。"],
          ["国内与海外网络差异", "部分依赖境外服务的翻译 App 在国内行前准备或切换漫游时容易加载慢，提前准备两款互为备份更安心。"]
        ]
      },
      {
        id: "comparison-table",
        kind: "table",
        kicker: "核心对比",
        h2: "4 款 iPhone 出国翻译方案横向对比。",
        intro: "按输入方式、菜单拍照体验、离线能力与适合人群核对（具体版本与内购以当前 App Store 页面为准）。",
        headers: ["翻译方案", "最擅长的出国场景", "语音 / 拍照核心能力", "离线与使用边界"],
        rows: [
          ["出国翻译通（iOS 17.4+）", "旅行全场景语音沟通、菜单路牌与常用短语卡片", "双向语音对话、连续实时传译、拍照 OCR、键入翻译与短语卡片", "支持中国区 App Store；核心语言对支持离线（出发前务必实测目标语种）。"],
          ["Apple 翻译（iPhone 自带）", "零安装免费兜底、相册实况文本与基础对话", "系统对话模式、相机取景翻译、相册实况文本", "完全免费；需先在「设置 → 翻译 → 已下载的语言」下载双语离线包。"],
          ["Google 翻译", "冷门语种覆盖面广、快速扫描路牌", "镜头实时覆盖翻译、语音对话与手写输入", "语言最全；需提前下载离线包并注意出发前网络环境与漫游可用性。"],
          ["Naver Papago", "日本、韩国自由行点餐与自然口语表达", "拍照识图、对话模式与日韩常用句", "日韩菜名与语序表现口碑好；其他小语种覆盖面不如通用大厂。"]
        ]
      },
      {
        id: "choose-by-destination",
        kicker: "按行程组合",
        h2: "不同目的地怎么搭配「主用 + 备用」两款 App？",
        intro: "与其装五六个很少打开的软件，不如按目的地配齐一套稳定组合。",
        items: [
          ["日本 / 韩国自由行", '主力用 <a href="travel-translator-cn.html">出国翻译通</a> 处理酒店前台双向语音、连续传译和日常点餐，再搭配 Apple 翻译离线包或 Papago 核对竖排日文居酒屋手写菜单。点餐拍照技巧可看 <a href="menu-camera-translator-guide-cn.html">iPhone 拍照翻译菜单指南</a>。'],
          ["欧洲 / 澳新 / 欧美自驾与自由行", "用出国翻译通负责语音沟通、车站告示与菜单拍照 OCR，同时在 Apple 翻译下载对应欧洲语种离线包，应对火车隧道或山区无信号路段。"],
          ["东南亚海岛与短途游", "出发前重点核对泰语、越南语或马来语是否支持你所选 App 的离线包；不支持离线的语种提前保存酒店地址、接机信息和过敏忌口卡片到相册或短语夹。"]
        ]
      },
      {
        id: "preflight-steps",
        kicker: "行前清单",
        h2: "登机前 5 分钟必做的 3 项验证。",
        intro: "把排查放在家里 Wi-Fi 下完成，避免落地机场手忙脚乱。",
        items: [
          ["连 Wi-Fi 下载完整应用与离线包", "语音与离线模型体积通常在数百 MB（例如 App Store 公开信息显示安装包约 255 MB 以上），不要等到机场登机口再下载。"],
          ["开飞行模式实测语音与拍照", '打开飞行模式，试说一句中文并拍摄屏幕上的外文菜单样图，确认离网状态确实可用。英文详细离线设置也可参考 <a href="offline-translation-iphone-guide.html" hreflang="en" lang="en">iPhone Offline Translation Guide</a>。'],
          ["重要医疗、过敏与入境文件另行人工核对", "机器翻译适合日常点餐问路；涉及严重食物过敏、处方药成分、租车合同或海关申报条款，请提前准备人工核对好的双语卡片。"]
        ]
      }
    ],
    faqs: [
      ["出国旅游只装一个 iPhone 自带 Apple 翻译够用吗？", "如果只是看懂基础英文路牌和简单对话，且提前下载了对应离线包，Apple 翻译可以满足免费兜底。但遇到连续对话、旅行短语卡片或部分 Apple 未覆盖的小语种，搭配出国翻译通这类旅行专用 App 会顺手得多。"],
      ["出国翻译通在中国区 App Store 能直接下载吗？", "可以。通过中国区 App Store 可直接查看「出国翻译通」最新版本、支持系统（当前需 iOS 17.4 或更高版本）、应用内购买项目与隐私说明。"],
      ["没有买境外流量卡，翻译 App 在国外还能用吗？", "前提是出发前在 Wi-Fi 下下载好所需语言对的离线包，并在飞行模式下实测通过。拍照翻译和实时语音的离线能力因语种和版本而异，不能假设所有语种都自动支持离线。"],
      ["去日本旅游拍照翻译竖排菜单哪个更准？", "竖排日文和艺术字体最容易让实时镜头识别乱跳。无论使用出国翻译通、Apple 实况文本还是 Papago，先拍一张清晰静止照片、裁切到单个菜品区域再翻译，准确率都会显著高于直接对着菜单晃动扫描。"]
    ],
    related: [
      ["travel-phrase-cards-cn.html", "免费出国旅游点餐与食物过敏卡片生成器（PNG）"],
      ["travel-translator-cn.html", "出国翻译通：iPhone 语音、拍照 OCR 与离线翻译详解"],
      ["menu-camera-translator-guide-cn.html", "iPhone 拍照翻译菜单怎么用？出国点餐与路牌排查指南"],
      ["best-travel-translator-apps-iphone.html", "Best Translator Apps for Travel on iPhone (English)"],
      ["zh-cn.html", "返回 CrazyAIAgent 中文首页"]
    ]
  },
  {
    file: "menu-camera-translator-guide-cn.html",
    lang: "zh-CN",
    ogLocale: "zh_CN",
    shortName: "iPhone 拍照翻译菜单指南",
    title: "iPhone 拍照翻译菜单怎么用？出国点餐、路牌与离线排查指南",
    description: "在国外餐厅看不懂日文、英文或韩文菜单怎么办？按 5 步对比 iPhone 自带实况文本与出国翻译通拍照 OCR 翻译菜单、竖排日文、超市配料表和车站指示牌的技巧，附弱网与离线排查方法。",
    h1: "iPhone 拍照翻译菜单怎么用？5 步看懂外文菜单与路牌",
    eyebrow: "出国点餐与拍照 OCR 教程",
    heroSummary: "国外餐厅灯光偏暗、菜单反光、日文竖排或手写体经常让实时取景翻译乱跳。用对「先拍清晰静图 + 局部 OCR」方法，30 秒就能看懂菜名、价格和配料。",
    verdict: "最省心的方法分两步：临时看一两行印刷体，直接用 iPhone 系统相机拍下照片并点击右下角「实况文本」免费翻译；需要连续拍多页菜单、同时切换语音向店员确认忌口或点单，直接用「出国翻译通」的拍照 OCR + 双向语音模式更连贯。",
    ogImage: "assets/og-voice-camera-translator.jpg",
    ogAlt: "iPhone 拍照翻译国外餐厅菜单、竖排日文与车站路牌步骤图示",
    heroWebp: "assets/translator-camera-screen.webp",
    heroHtml: '<img src="assets/translator-camera-screen.webp" width="886" height="1918" decoding="async" fetchpriority="high" alt="出国翻译通 iPhone 拍照文字翻译入口界面，用于扫描外文菜单、路牌与商品标签">',
    appId: "6755734543",
    primaryCta: {
      href: "https://apps.apple.com/cn/app/%E5%87%BA%E5%9B%BD%E7%BF%BB%E8%AF%91%E9%80%9A/id6755734543?uo=4",
      label: "下载出国翻译通（中国区）",
      aria: "在中国区 App Store 查看出国翻译通（在新标签页打开）",
      product: "translation-specialist",
      storefront: "ios-app-store",
      country: "cn"
    },
    secondaryCta: { href: "travel-translator-comparison-cn.html", label: "对比 4 款出国翻译 App" },
    citations: [
      "https://support.apple.com/zh-cn/guide/iphone/iph578c3c27f/ios",
      "https://support.apple.com/zh-cn/guide/iphone/iph37fdd714b/ios",
      "https://apps.apple.com/cn/app/%E5%87%BA%E5%9B%BD%E7%BF%BB%E8%AF%91%E9%80%9A/id6755734543?uo=4"
    ],
    llmsSummary: "iPhone 拍照翻译国外菜单、日文竖排、超市配料表与车站指示牌 5 步教程：对比 Apple 系统实况文本与出国翻译通拍照 OCR 流程，并附弱网/离线排查方法。",
    toc: [
      ["#two-ways", "两种免费/专用方法"],
      ["#five-steps", "5 步高准确率拍法"],
      ["#hard-menus", "竖排与手写菜单"],
      ["#troubleshoot", "拍不出译文排查"],
      ["#faq", "常见问题"]
    ],
    sections: [
      {
        id: "two-ways",
        kind: "table",
        kicker: "先选顺手的方式",
        h2: "iPhone 拍照翻译菜单的两种常用方式对比。",
        intro: "不需要为简单菜单折腾复杂步骤，但点餐沟通时能无缝切到语音会省很多事。",
        headers: ["使用方式", "适合场景", "操作特点", "主要局限"],
        rows: [
          ["iPhone 自带相机 + 实况文本 / Apple 翻译", "偶尔看懂几行印刷体菜单、路牌或超市标签", "系统免费自带，打开照片点右下角实况文本图标即可选中翻译", "不支持部分小语种；点餐想切双向语音或保存旅行短语时来回切界面略繁琐。"],
          ["出国翻译通（拍照 OCR + 语音）", "整本外文菜单、点餐问忌口、药妆/车站牌", "同一 App 内先拍照 OCR 看懂菜品，立刻切双向语音或短语卡片向服务员下单", "需提前在 Wi-Fi 下安装（iOS 17.4+），并确认所需语言对的离线可用性。"]
        ]
      },
      {
        id: "five-steps",
        kicker: "实操步骤",
        h2: "5 步让 iPhone 拍照翻译菜单准确率翻倍。",
        intro: "大多数「翻译结果像乱码」其实不是翻译引擎差，而是 OCR 拍照环节把反光、阴影和邻近列混在了一起。",
        items: [
          ["第 1 步：先拍清晰静图，再识别", "不要长时间端着手机用实时镜头对着菜单晃动。先让菜单平放，避开桌面顶灯反光，拍一张对焦清晰的静态照片，再送入拍照 OCR 或系统实况文本。"],
          ["第 2 步：每次只拍一个板块，别把整页塞进镜头", "把整张 A3 大菜单一次拍全，字号太小极易漏认片假名或标点。分区域拍（例如只拍「主菜」或「饮品」一栏），OCR 识别率会立刻提升。"],
          ["第 3 步：核对原价与菜名同行对应", "双栏或带日文竖排的菜单，翻译覆盖层有时会错位。看完译文后，用手指对应原图的数字价格，避免把相邻菜品的译文看串。"],
          ["第 4 步：点餐时配合语音或直接指原图确认", '看懂大概菜品后，用 <a href="travel-translator-cn.html">出国翻译通</a> 的语音模式补一句「不要辣 / 不要花生 / 这道菜有牛肉吗」，比靠猜更安全。'],
          ["第 5 步：遇到陌生食材名，查清配料别盲点", "某些地道菜名（如日本关东煮部位、法国酱汁名）直译后可能很奇怪。把原图里的关键词复制出来再查一遍，或直接语音询问服务员主要食材。"]
        ]
      },
      {
        id: "hard-menus",
        kicker: "疑难场景",
        h2: "遇到日本竖排菜单、手写黑板、药妆小字怎么拍？",
        intro: "这三类高频现场最考验拍照技巧：",
        items: [
          ["日文竖排与毛笔体菜单", "竖排文字最怕一次框住多列导致横竖拼接错乱。把手机拉近，只拍 2–3 列竖排文字，并尽量保持文字垂直于画面边缘。"],
          ["塑封反光菜单与暗光居酒屋", "稍微把菜单倾斜 15–20 度避开顶灯镜面反光，不要强开闪光灯（闪光灯会让塑封膜一片惨白，直接废掉 OCR）。"],
          ["药妆店与超市成分表", "圆柱形瓶身文字弯曲会让 OCR 断词。先拍中间正面 1/3 区域，再转动瓶身拍剩余部分，别指望一张拍完整个圆筒。"]
        ]
      },
      {
        id: "troubleshoot",
        kicker: "故障排查",
        h2: "拍照翻译没反应或结果不准？按 3 步快速排查。",
        intro: "现场卡住时，先按顺序检查这三处设置：",
        items: [
          ["检查 iOS 相机权限与「实况文本」开关", "打开「设置 → 通用 → 语言与地区」确认已开启「实况文本」；若在第三方 App 内黑屏或无法拍照，前往「设置 → 隐私与安全性 → 相机」确认已授权。"],
          ["地下餐厅无信号导致云端 OCR 超时", "如果餐厅在地下室没信号，先用系统相机把菜单拍进相册，走出门口或连上店内 Wi-Fi 后再导入相册图片识别，或切到已提前下载离线包的翻译工具。"],
          ["手动指定源语言而非「自动检测」", "中英日混排菜单（比如既有汉字又有英文和片假名）容易让自动语种识别判错。手动把源语言固定为「日语」或当地语言，识别立刻更稳。"]
        ]
      }
    ],
    faqs: [
      ["iPhone 不用下载任何 App 能直接拍照翻译菜单吗？", "可以。在 iOS 系统相机拍下清晰菜单照片后，在相册打开图片并点击右下角「实况文本」按钮，再点击「翻译」即可免费翻译常见印刷体语种。"],
      ["为什么用手机拍日文菜单经常翻得牛头不对马嘴？", "最常见原因有三个：塑封反光遮挡笔画、一次拍整页导致字太小、或者自动语种检测把汉字当成中文。拉近局部拍摄并手动锁定源语言为「日语」通常能明显改善。"],
      ["出国翻译通拍照翻译支持从相册选图吗？", "支持使用拍照 OCR 识别菜单、路牌、标签和收据等现场文本。如果地下餐厅信号弱，建议先用系统相机清晰拍下，再在网络恢复或离线可用语种下核对识别结果。"],
      ["有食物过敏可以只靠拍照翻译菜单判断吗？", "不建议。很多餐厅高汤（如日本木鱼花高汤）、酱汁或坚果油不会完整写在菜名里。严重过敏人群请提前准备人工核对好的外文过敏说明卡，并在点餐时用语音再次向店员确认。"]
    ],
    related: [
      ["travel-phrase-cards-cn.html", "免费出国旅游点餐与食物过敏卡片生成器（PNG）"],
      ["travel-translator-comparison-cn.html", "出国旅游翻译 App 推荐（2026）：4 款方案对比"],
      ["travel-translator-cn.html", "出国翻译通：语音、拍照 OCR 与离线翻译详情"],
      ["voice-camera-translator-guide.html", "How to Translate a Menu on iPhone (English Guide)"],
      ["zh-cn.html", "返回 CrazyAIAgent 中文首页"]
    ]
  }
];

function renderTranslatorNav(lang) {
  if (lang === "zh-CN") {
    return '<nav class="nav" aria-label="Primary"><a class="brand" href="zh-cn.html" aria-label="CrazyAIAgent 中文首页"><img class="brand-mark" src="/assets/kuangre-ai-logo.webp" width="212" height="148" alt="" aria-hidden="true"><span>CrazyAIAgent</span></a><div class="nav-links"><a href="zh-cn.html">中文首页</a> <a href="travel-translator-cn.html">出国翻译通</a> <a href="travel-translator-comparison-cn.html">翻译 App 对比</a> <a href="menu-camera-translator-guide-cn.html">拍照翻菜单</a> <a href="tools-cn.html" data-free-tools-nav>免费工具</a></div><a class="nav-cta" href="https://apps.apple.com/cn/app/%E5%87%BA%E5%9B%BD%E7%BF%BB%E8%AF%91%E9%80%9A/id6755734543?uo=4" target="_blank" rel="noopener noreferrer" data-analytics-event="app_store_click" data-store-product="translation-specialist" data-storefront="ios-app-store" data-store-country="cn" aria-label="在中国区 App Store 查看出国翻译通（在新标签页打开）">App Store</a></nav>';
  }
  return '<nav class="nav" aria-label="Primary"><a class="brand" href="/" aria-label="CrazyAIAgent home"><img class="brand-mark" src="/assets/kuangre-ai-logo.webp" width="212" height="148" alt="" aria-hidden="true"><span>CrazyAIAgent</span></a><div class="nav-links"><a href="/">Home</a> <a href="travel-translator.html">Translator</a> <a href="best-travel-translator-apps-iphone.html">Compare Apps</a> <a href="voice-camera-translator-guide.html">Menu OCR</a> <a href="offline-translation-iphone-guide.html">Offline</a> <a href="tools.html" data-free-tools-nav lang="en" hreflang="en">Free tools</a></div><a class="nav-cta" href="https://apps.apple.com/us/app/translation-specialist/id6755734543?uo=4" target="_blank" rel="noopener noreferrer" data-analytics-event="app_store_click" data-store-product="translation-specialist" data-storefront="ios-app-store" aria-label="Translation Specialist on the App Store (opens in a new tab)">App Store</a></nav>';
}

function renderTranslatorPage(p, hashes) {
  const isZh = p.lang === "zh-CN";
  const url = `${origin}/${p.file}`;
  const keywords = articleKeywordsByFile.get(p.file) || [];
  const metaKeywords = keywords.join(", ");
  const ogAbs = `${origin}/${p.ogImage}`;
  const smartBanner = `<meta name="apple-itunes-app" content="app-id=${p.appId}, app-argument=${url}">`;

  const ctaAttrs = (cta) => {
    const ext = /^https?:\/\//.test(cta.href);
    const track = cta.product
      ? ` data-analytics-event="app_store_click" data-store-product="${cta.product}" data-storefront="${cta.storefront}"${cta.country ? ` data-store-country="${cta.country}"` : ""}`
      : "";
    return `href="${esc(cta.href)}"${ext ? ' target="_blank" rel="noopener noreferrer"' : ""}${track}${cta.aria ? ` aria-label="${esc(cta.aria)}"` : ""}`;
  };

  const tocLabel = isZh ? "快速跳转：" : "Jump to:";
  const tocHtml = `<nav class="quick-toc" aria-label="${isZh ? "页面目录" : "On this page"}"><span class="quick-toc-label">${tocLabel}</span>${p.toc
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

  const authorBox = isZh
    ? '<div class="author-box"><strong>作者与核验：<a href="about.html" rel="author">Bo Chen</a>（CrazyAIAgent 独立开发者）</strong><p>页面中的系统设置步骤、版本与功能边界均依据 Apple 官方支持文档与公开 App Store 页面核对，无付费排名。<a href="about.html#verification-method">查看内容核验方法</a>。</p></div>'
    : '<div class="author-box"><strong>Written and verified by <a href="about.html" rel="author">Bo Chen</a></strong><p>Independent iOS and macOS developer behind CrazyAIAgent. Product facts, offline notes, and iOS steps are checked against official Apple Support documentation and current public App Store listings with no paid placements. <a href="about.html#verification-method">Read our verification method</a>.</p></div>';

  const faqHtml = `<section class="section faq" id="faq"><div class="section-inner"><div class="section-heading"><p class="section-kicker">FAQ</p><h2>${isZh ? "出国翻译常见问题。" : "Common travel translation questions."}</h2></div><div class="faq-list">${p.faqs
    .map(([q, a], i) => `<details${i === 0 ? " open" : ""}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`)
    .join("")}</div>${authorBox}</div></section>`;

  const relatedHtml = `<section class="section related-articles" aria-labelledby="related-title"><div class="section-inner"><div class="section-heading"><p class="section-kicker">${isZh ? "延伸阅读" : "Continue reading"}</p><h2 id="related-title">${isZh ? "更多出国翻译指南与对比" : "More travel translation guides"}</h2></div><div class="region-grid">${p.related
    .map(([href, label]) => `<a class="region-card" href="${href}"><strong>${esc(label)}</strong></a>`)
    .join("")}</div></div></section>`;

  const breadcrumbHtml = isZh
    ? `<nav class="breadcrumb" aria-label="Breadcrumb"><ol><li><a href="zh-cn.html">中文首页</a></li><li><a href="travel-translator-cn.html">出国翻译通</a></li><li aria-current="page">${esc(p.shortName)}</li></ol></nav>`
    : `<nav class="breadcrumb" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="guides.html">Guides</a></li><li aria-current="page">${esc(p.shortName)}</li></ol></nav>`;

  const verdictHeading = isZh ? "核心结论" : "Quick verdict";
  const metaLine = isZh
    ? `更新于 <time datetime="${publishDate}">${publishLabelZh}</time> · 作者 <a href="about.html" rel="author">Bo Chen</a>`
    : `Updated <time datetime="${publishDate}">${publishLabelEn}</time> · By <a href="about.html" rel="author">Bo Chen</a>`;

  const mainHtml = `<main class="page-main"><section class="page-hero"><div class="page-hero-copy">${breadcrumbHtml}<p class="eyebrow">${esc(p.eyebrow)}</p><h1>${esc(p.h1)}</h1><p>${esc(p.heroSummary)}</p><div class="verdict-box"><strong>${verdictHeading}</strong><p>${esc(p.verdict)}</p></div><div class="hero-actions"><a class="button button-primary" ${ctaAttrs(p.primaryCta)}>${esc(p.primaryCta.label)}</a> <a class="button button-secondary" ${ctaAttrs(p.secondaryCta)}>${esc(p.secondaryCta.label)}</a></div><p class="article-meta">${metaLine}</p></div><div class="page-hero-media product-screen-media">${p.heroHtml}</div></section>${tocHtml}${sectionsHtml}${faqHtml}</main>`;

  const wordCount = countVisibleMainWords(mainHtml);

  const articleNode = {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${url}#article`,
    headline: p.title,
    description: p.description,
    image: ogAbs,
    inLanguage: p.lang,
    datePublished: publishDate,
    dateModified: publishDate,
    wordCount,
    mainEntityOfPage: url,
    author: { "@type": "Person", "@id": `${origin}/#developer`, name: "Bo Chen", jobTitle: "Independent iOS and macOS Developer", url: `${origin}/about.html`, sameAs: ["https://apps.apple.com/us/developer/bo-chen/id1321915789?uo=4"] },
    publisher: { "@type": "Organization", "@id": `${origin}/#publisher`, name: "CrazyAIAgent", url: `${origin}/`, logo: { "@type": "ImageObject", url: `${origin}/apple-touch-icon.png` } },
    isPartOf: { "@id": `${origin}/#website` },
    about: [translatorAboutApp],
    keywords,
    citation: p.citations
  };
  const breadcrumbNode = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "@id": `${url}#breadcrumb`,
    name: p.shortName,
    numberOfItems: 3,
    itemListElement: isZh
      ? [
          { "@type": "ListItem", position: 1, name: "中文首页", item: `${origin}/zh-cn.html` },
          { "@type": "ListItem", position: 2, name: "出国翻译通", item: `${origin}/travel-translator-cn.html` },
          { "@type": "ListItem", position: 3, name: p.shortName, item: url }
        ]
      : [
          { "@type": "ListItem", position: 1, name: "Home", item: `${origin}/` },
          { "@type": "ListItem", position: 2, name: "Guides", item: `${origin}/guides.html` },
          { "@type": "ListItem", position: 3, name: p.shortName, item: url }
        ]
  };
  const faqNode = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${url}#faq`,
    inLanguage: p.lang,
    mainEntity: p.faqs.map(([name, text]) => ({
      "@type": "Question",
      name,
      acceptedAnswer: { "@type": "Answer", text }
    }))
  };
  const jsonLd = [articleNode, breadcrumbNode, faqNode]
    .map((n) => `<script type="application/ld+json">${JSON.stringify(n).replaceAll("<", "\\u003c")}</script>`)
    .join("");

  const footerLinks = isZh
    ? '<a href="zh-cn.html">中文首页</a> <a href="travel-translator-cn.html">出国翻译通</a> <a href="tools-cn.html">免费工具</a> <a href="about.html">关于</a> <a href="directory.html">全站目录</a> <a href="privacy.html">隐私</a> <a href="support.html">支持</a>'
    : '<a href="/">Home</a> <a href="travel-translator.html">Translator</a> <a href="apps.html">All Apps</a> <a href="guides.html">Guides</a> <a href="tools.html">Free tools</a> <a href="about.html">About</a> <a href="directory.html">Directory</a> <a href="privacy.html">Privacy</a> <a href="support.html">Support</a>';

  const html = `<!doctype html><html lang="${p.lang}"><head><meta http-equiv="Content-Security-Policy" content="${csp}"><link rel="preconnect" href="https://www.googletagmanager.com"><link rel="preconnect" href="https://apps.apple.com"><script src="analytics.js?v=${hashes["analytics.js"]}"></script><script async fetchpriority="low" src="https://www.googletagmanager.com/gtag/js?id=G-JY8T5JJGNH"></script><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(p.title)}</title><meta name="description" content="${esc(p.description)}"><meta name="keywords" content="${esc(metaKeywords)}"><meta name="robots" content="index,follow,max-image-preview:large"><meta name="theme-color" content="#111827">${smartBanner}<link rel="canonical" href="${url}"><link rel="alternate" type="application/rss+xml" title="CrazyAIAgent RSS" href="${origin}/feed.xml"><link rel="alternate" type="application/atom+xml" title="CrazyAIAgent Atom" href="${origin}/atom.xml"><meta property="og:type" content="article"><meta property="og:locale" content="${p.ogLocale}"><meta property="article:published_time" content="${publishDate}"><meta property="article:modified_time" content="${publishDate}"><meta property="og:url" content="${url}"><meta property="og:title" content="${esc(p.title)}"><meta property="og:site_name" content="CrazyAIAgent"><meta property="og:description" content="${esc(p.description)}"><meta property="og:image" content="${ogAbs}"><meta property="og:image:secure_url" content="${ogAbs}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(p.ogAlt)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(p.title)}"><meta name="twitter:description" content="${esc(p.description)}"><meta name="twitter:image" content="${ogAbs}"><link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" type="image/png" sizes="96x96" href="/favicon-96x96.png"><link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png"><link rel="manifest" href="manifest.webmanifest"><link rel="preload" href="${p.heroWebp}" as="image" type="image/webp" fetchpriority="high"><link rel="stylesheet" href="styles.css?v=${hashes["styles.css"]}">${jsonLd}</head><body><header class="site-header" data-elevate>${renderTranslatorNav(p.lang)}</header>${mainHtml}${relatedHtml}<footer class="footer"><div class="footer-inner"><p>© 2026 CrazyAIAgent.</p><div>${footerLinks}</div></div></footer><script src="script.js?v=${hashes["script.js"]}" defer></script></body></html>`;

  return minifyHtml(html);
}

// Pillar 1A: Refocus English homepage (#apps Core-4 first + More Apps shelf + subdued #web-games + Core-4 #guides)
function updateEnglishHomepage(original) {
  if (original.includes('data-ui-theme="spacedesign-warm-20261225"')) return original;
  let html = original;

  // Extract the 9 app cards from #apps regardless of current order/shelf wrapper
  const appsSecMatch = html.match(/<section class="section apps-section" id="apps" aria-labelledby="apps-title">[\s\S]*?<\/section>/);
  if (!appsSecMatch) throw new Error("Missing #apps section in index.html");
  const appsSec = appsSecMatch[0];
  const cards = new Map();
  for (const m of appsSec.matchAll(/<article class="app-card[^"]*"[^>]*\bid="([^"]+)"[^>]*>[\s\S]*?<\/article>/g)) {
    cards.set(m[1], m[0]);
  }
  const requiredIds = [
    "travel-translator",
    "happyride",
    "ai-cleaning",
    "anti-spy-screen",
    "anti-spy-lite",
    "gifmaker",
    "inkstone-notes",
    "lailemma",
    "twopic"
  ];
  for (const id of requiredIds) {
    if (!cards.has(id)) throw new Error(`Missing app card #${id} in index.html`);
  }

  // Upgrade the 4 flagship cards (fix HappyRide outdated language line + surface high-intent cluster links)
  let travelCard = cards.get("travel-translator").replace('class="app-card"', 'class="app-card feature-card"');
  if (!travelCard.includes("google-translate-alternatives-iphone.html")) {
    travelCard = travelCard.replace(
      "</div></article>",
      ' <a class="store-link store-link-secondary" href="japan-travel-translator-app-iphone.html">Japan menu &amp; train guide</a> <a class="store-link store-link-secondary" href="google-translate-alternatives-iphone.html">Google Translate alternatives</a></div></article>'
    );
  }

  let happyCard = cards
    .get("happyride")
    .replace(
      "<li>Current on-screen interface is Simplified Chinese</li>",
      "<li>12 interface languages including English, Chinese, Japanese, and German</li>"
    );
  if (!happyCard.includes("strava-alternatives-auto-bike-tracker.html")) {
    happyCard = happyCard.replace(
      "</div></article>",
      ' <a class="store-link store-link-secondary" href="strava-alternatives-auto-bike-tracker.html">Strava alternatives</a></div></article>'
    );
  }

  let cleaningCard = cards.get("ai-cleaning");
  if (!cleaningCard.includes("cleanup-app-alternatives-iphone.html")) {
    cleaningCard = cleaningCard.replace(
      "</div></article>",
      ' <a class="store-link store-link-secondary" href="cleanup-app-alternatives-iphone.html">Cleanup alternatives</a></div></article>'
    );
  }

  let privacyCard = cards.get("anti-spy-screen").replace('class="app-card"', 'class="app-card feature-card"');
  if (!privacyCard.includes("mac-privacy-screen-filter-vs-software.html")) {
    privacyCard = privacyCard.replace(
      "</div></article>",
      ' <a class="store-link store-link-secondary" href="mac-privacy-screen-filter-vs-software.html">Filter vs software</a></div></article>'
    );
  }

  const secondaryIds = ["anti-spy-lite", "gifmaker", "inkstone-notes", "lailemma", "twopic"];
  const secondaryCards = secondaryIds
    .map((id) => cards.get(id).replace('class="app-card feature-card"', 'class="app-card"'))
    .join("");

  const nextAppsSection = `<section class="section apps-section" id="apps" aria-labelledby="apps-title"><div class="section-inner"><div class="section-heading"><p class="section-kicker">Core 4 flagship apps</p><h2 id="apps-title">Apps for iPhone and Mac</h2><p>Start with our four most-downloaded utilities — Travel Translator, HappyRide cycling, AI Cleaning photo organizer, and Anti-spy screen for Mac — each focused on one everyday job.</p></div><div class="core-tier-note" data-core-four-tier>Top 4 flagship apps · Travel · Cycling · Photo Cleanup · Mac Privacy</div><div class="app-grid" data-core-four-grid>${travelCard}${happyCard}${cleaningCard}${privacyCard}</div><div class="more-apps-shelf" id="more-apps"><div class="more-apps-heading"><h3>More focused apps by CrazyAIAgent</h3><p>Additional single-purpose tools: free Mac Lite edition, GIF editor, Markdown notes, daily health journal, and dual camera. <a href="apps.html">Browse full catalog →</a></p></div><div class="app-grid">${secondaryCards}</div></div></div></section>`;

  html = html.replace(appsSec, nextAppsSection);

  // Refocus #guides cards cleanly around the 4 Core Pillars
  const guidesHtml = `<section class="section guide-section" id="guides" aria-labelledby="guides-title"><div class="section-inner"><div class="section-heading"><p class="section-kicker">Core pillar guides</p><h2 id="guides-title">Helpful pages for specific app decisions</h2><p>In-depth comparisons, setup checklists, and alternatives for our four main topics — travel translation, automatic cycling, iPhone photo cleanup, and Mac screen privacy.</p></div><div class="region-grid"><a class="region-card" href="japan-travel-translator-app-iphone.html"><span>Travel Translator · Japan</span><strong>Best translator app for Japan on iPhone: vertical menus, trains &amp; offline prep</strong></a><a class="region-card" href="google-translate-alternatives-iphone.html"><span>Travel Translator · Alternatives</span><strong>Google Translate alternatives for iPhone travel: 4 options compared</strong></a><a class="region-card" href="strava-alternatives-auto-bike-tracker.html"><span>HappyRide · Automatic Cycling</span><strong>Strava alternatives for automatic bike tracking on iPhone &amp; Apple Watch</strong></a><a class="region-card" href="cleanup-app-alternatives-iphone.html"><span>AI Cleaning · Photo Storage</span><strong>Cleanup app alternatives for iPhone: Apple Photos vs AI Cleaning vs Cleaner Kit</strong></a><a class="region-card" href="mac-privacy-screen-filter-vs-software.html"><span>Anti-spy screen · Mac Privacy</span><strong>Mac privacy screen filter vs software: brightness, angles &amp; Zoom screen sharing</strong></a><a class="region-card" href="screen-sharing-privacy-guide.html"><span>Mac Privacy · Checklist</span><strong>Hide notifications and private windows before screen sharing on Mac in 6 steps</strong></a></div></div></section>`;
  html = html.replace(/<section class="section guide-section" id="guides"[\s\S]*?<\/section>/, guidesHtml);

  // Subdue #web-games at bottom as side-projects strip (keeping exact web_game_click attributes & Midnight Letter Shop)
  html = html.replace(
    /<section class="section content-section tool-page" id="web-games" aria-labelledby="web-games-title">/,
    '<section class="section content-section tool-page side-projects-strip" id="web-games" aria-labelledby="web-games-title">'
  );
  html = html.replace(
    /<h2 id="web-games-title">Browser games<\/h2>/,
    '<p class="section-kicker">Side projects · browser experiments</p><h2 id="web-games-title">Browser games</h2>'
  );
  // Prevent duplicate kicker if re-run
  html = html.replace(/(<p class="section-kicker">Side projects · browser experiments<\/p>){2,}/g, '<p class="section-kicker">Side projects · browser experiments</p>');

  return minifyHtml(html);
}

// Pillar 1B: Refocus zh-cn.html — put Core-4 #apps FIRST, #decision-guide SECOND, #browser-tools-cn THIRD, push #new-portfolio-apps & #web-games to BOTTOM!
function updateChineseHomepage(original) {
  if (original.includes('data-ui-theme="spacedesign-warm-20261225"')) return original;
  let html = original;

  // Extract sections inside <main>
  const mainMatch = html.match(/(<main\b[^>]*>)([\s\S]*?)(<\/main>)/);
  if (!mainMatch) throw new Error("Missing <main> in zh-cn.html");
  const [, mainOpen, mainBody, mainClose] = mainMatch;

  const extractSec = (regex, name) => {
    const m = mainBody.match(regex);
    if (!m) throw new Error(`Missing section ${name} in zh-cn.html`);
    return m[0];
  };

  const heroSec = extractSec(/<section class="page-hero"[\s\S]*?<\/section>/, "page-hero");
  const toolsSec = extractSec(/<section[^>]*id="browser-tools-cn"[\s\S]*?<\/section>/, "browser-tools-cn");
  let gamesSec = extractSec(/<section[^>]*id="web-games"[\s\S]*?<\/section>/, "web-games");
  let appsSec = extractSec(/<section[^>]*id="apps"[\s\S]*?<\/section>/, "apps");
  const newPortfolioSec = extractSec(/<section[^>]*id="new-portfolio-apps"[\s\S]*?<\/section>/, "new-portfolio-apps");
  let decisionSec = extractSec(/<section[^>]*id="decision-guide"[\s\S]*?<\/section>/, "decision-guide");
  const safeguardsSec = extractSec(/<section[^>]*id="safeguards"[\s\S]*?<\/section>/, "safeguards");
  const boundariesSec = extractSec(/<section[^>]*id="boundaries"[\s\S]*?<\/section>/, "boundaries");
  const storeCheckSec = extractSec(/<section[^>]*id="store-check"[\s\S]*?<\/section>/, "store-check");
  const faqSec = extractSec(/<section[^>]*id="faq"[\s\S]*?<\/section>/, "faq");
  const marketsSec = extractSec(/<section[^>]*data-chinese-market="markets"[\s\S]*?<\/section>/, "markets");

  // Reorder #apps items so Core 4 lead (出国翻译通 → 快乐轻骑 → AI Cleaning → Anti-spy screen), followed by Lite & GIFmaker
  appsSec = `<section class="section content-section" id="apps" data-chinese-market="apps"><div class="section-inner content-grid"><div><p class="section-kicker">4 大主力应用 · 优先推荐</p><h2>先按任务选工具，再核对中国区商店信息。</h2><p>本站最受用户欢迎的四款主力工具覆盖出国翻译、自动骑行记录、iPhone 照片清理与 Mac 防窥。下列入口均指向 Apple 中国区公开目录，安装前可先看对应中文专题页。</p></div><div class="content-list"><div id="translation"><strong>出国翻译通（主力 · 出国旅行）</strong><p>将双向语音、朗读、连续传译、拍照 OCR 和旅行短语放进同一流程。<a href="travel-translator-cn.html">功能与离线指南</a> · <a href="travel-translator-comparison-cn.html">4 款翻译 App 对比</a> · <a href="https://apps.apple.com/cn/app/%E5%87%BA%E5%9B%BD%E7%BF%BB%E8%AF%91%E9%80%9A/id6755734543?uo=4" target="_blank" rel="noopener noreferrer" data-analytics-event="app_store_click" data-store-product="translation-specialist" data-storefront="ios-app-store" data-store-country="cn" aria-label="在中国区 App Store 查看出国翻译通（在新标签页打开）">中国区 App Store</a></p></div><div id="ride-tracking"><strong>快乐轻骑 - 自动骑行运动记录（主力 · 骑行运动）</strong><p>在 iPhone 上自动识别骑行、步行和跑步，可结合 Apple Watch 心率并写入 Apple 健康。<a href="happyride-auto-ride-tracker-cn.html">自动记录设置指南</a> · <a href="https://apps.apple.com/cn/app/%E5%BF%AB%E4%B9%90%E8%BD%BB%E9%AA%91-%E8%87%AA%E5%8A%A8%E9%AA%91%E8%A1%8C%E8%BF%90%E5%8A%A8%E8%AE%B0%E5%BD%95/id6786365305?uo=4" target="_blank" rel="noopener noreferrer" data-analytics-event="app_store_click" data-store-product="happyride-auto-ride-tracker" data-storefront="ios-app-store" data-store-country="cn" aria-label="在中国区 App Store 查看快乐轻骑自动骑行运动记录（在新标签页打开）">中国区 App Store</a></p></div><div id="photo-cleaning"><strong>AI Cleaning - 智能照片清理（主力 · 相册清理）</strong><p>在 iPhone 端本地分类食物、植物、动物、票据、证件、文档和合照，并复查重复、相似、截图、模糊照片及大文件。<a href="iphone-photo-cleaner-cn.html">清理流程</a> · <a href="duplicate-photo-cleaner-cn.html">重复照片指南</a> · <a href="https://apps.apple.com/cn/app/ai-cleaning-%E6%99%BA%E8%83%BD%E7%85%A7%E7%89%87%E6%B8%85%E7%90%86/id6768019606?uo=4" target="_blank" rel="noopener noreferrer" data-analytics-event="app_store_click" data-store-product="ai-cleaning-photo-cleaner" data-storefront="ios-app-store" data-store-country="cn" aria-label="在中国区 App Store 查看 AI Cleaning 智能照片清理（在新标签页打开）">中国区 App Store</a></p></div><div id="mac-privacy"><strong>Anti-spy screen 与 Lite（主力 · Mac 防窥）</strong><p>用于 Mac 共享屏幕、远程会议和开放办公中的窗口隐藏、屏幕区域遮挡与隐私辅助。<a href="mac-screen-privacy-cn.html">Mac 防窥指南</a> · <a href="https://apps.apple.com/cn/app/anti-spy-screen-lite/id6766485393?mt=12&uo=4" target="_blank" rel="noopener noreferrer" data-analytics-event="app_store_click" data-store-product="anti-spy-screen-lite" data-storefront="mac-app-store" data-store-country="cn" aria-label="在中国区 Mac App Store 查看 Anti-spy screen Lite（在新标签页打开）">免费 Lite 版</a> · <a href="https://apps.apple.com/cn/app/anti-spy-screen/id6761301764?mt=12&uo=4" target="_blank" rel="noopener noreferrer" data-analytics-event="app_store_click" data-store-product="anti-spy-screen" data-storefront="mac-app-store" data-store-country="cn" aria-label="在中国区 Mac App Store 查看 Anti-spy screen（在新标签页打开）">完整版 Mac App Store</a></p></div><div id="gif-making"><strong>GIFmaker-Gif Studio（补充 · 动图制作）</strong><p>把照片、视频和 Live Photo 制作成 GIF，提供逐帧调速、文字、倒放与循环。<a href="gif-maker-cn.html">GIF 制作说明</a> · <a href="https://apps.apple.com/cn/app/gifmaker-gif-studio/id6783559364?uo=4" target="_blank" rel="noopener noreferrer" data-analytics-event="app_store_click" data-store-product="gifmaker-gif-studio" data-storefront="ios-app-store" data-store-country="cn" aria-label="在中国区 App Store 查看 GIFmaker-Gif Studio（在新标签页打开）">中国区 App Store</a></p></div></div></div></section>`;

  // Add the 2 new Chinese translator guide rows to #decision-guide if not present
  if (!decisionSec.includes("travel-translator-comparison-cn.html")) {
    const extraRows =
      '<div role="row"><span role="cell">出国前对比选择 iPhone 翻译 App</span><span role="cell"><a href="travel-translator-comparison-cn.html">出国旅游翻译 App 推荐（2026）</a></span><span role="cell">Apple 翻译、出国翻译通、Google 与 Papago 离线实测。</span></div>' +
      '<div role="row"><span role="cell">国外点餐拍日文/英文菜单和路牌</span><span role="cell"><a href="menu-camera-translator-guide-cn.html">iPhone 拍照翻译菜单 5 步指南</a></span><span role="cell">静图局部 OCR、竖排菜单避坑与弱网排查。</span></div>';
    decisionSec = decisionSec.replace(/(<div class="intent-head" role="row">[\s\S]*?<\/div>)/, `$1${extraRows}`);
  }

  // Subdue #web-games as bottom side-project shelf
  gamesSec = gamesSec
    .replace(
      /<section class="section content-section tool-page" id="web-games" aria-labelledby="web-games-title">/,
      '<section class="section content-section tool-page side-projects-strip" id="web-games" aria-labelledby="web-games-title">'
    )
    .replace(
      /<h2 id="web-games-title">网页游戏<\/h2>/,
      '<p class="section-kicker">开发者业余实验 · 独立于效率工具</p><h2 id="web-games-title">网页游戏</h2>'
    )
    .replace(/(<p class="section-kicker">开发者业余实验 · 独立于效率工具<\/p>){2,}/g, '<p class="section-kicker">开发者业余实验 · 独立于效率工具</p>');

  // Reassemble <main> with Core-4 apps FIRST, guides SECOND, tools THIRD, and peripheral/games at the BOTTOM
  const nextMainBody = [
    heroSec,
    appsSec,
    decisionSec,
    toolsSec,
    safeguardsSec,
    boundariesSec,
    storeCheckSec,
    faqSec,
    newPortfolioSec,
    gamesSec,
    marketsSec
  ].join("");

  html = html.replace(mainMatch[0], `${mainOpen}${nextMainBody}${mainClose}`);
  return minifyHtml(html);
}

// Pillar 2: Strict Topic Silo Nav & Cross-Pillar Link Cleanup on Core-4 Pages
function applyTopicSiloCleanup(html, file) {
  let out = html;

  const navReplacements = {
    "travel-translator.html":
      '<div class="nav-links"><a href="/">Home</a> <a href="best-travel-translator-apps-iphone.html">Compare Apps</a> <a href="japan-travel-translator-app-iphone.html">Japan Guide</a> <a href="voice-camera-translator-guide.html">Menu OCR</a> <a href="offline-translation-iphone-guide.html">Offline</a> <a href="tools.html" data-free-tools-nav lang="en" hreflang="en">Free tools</a></div>',
    "travel-translator-cn.html":
      '<div class="nav-links"><a href="zh-cn.html">中文首页</a> <a href="travel-translator-comparison-cn.html">翻译对比</a> <a href="menu-camera-translator-guide-cn.html">拍照翻菜单</a> <a href="offline-translation-iphone-guide.html">离线指南</a> <a href="tools-cn.html" data-free-tools-nav>免费工具</a></div>',
    "voice-camera-translator-guide.html":
      '<div class="nav-links"><a href="/">Home</a> <a href="travel-translator.html">Translator</a> <a href="japan-travel-translator-app-iphone.html">Japan Guide</a> <a href="google-translate-alternatives-iphone.html">Alternatives</a> <a href="offline-translation-iphone-guide.html">Offline</a> <a href="tools.html" data-free-tools-nav lang="en" hreflang="en">Free tools</a></div>',
    "mac-screen-privacy.html":
      '<div class="nav-links"><a href="/">Home</a> <a href="hide-window-screen-sharing-mac.html">Hide Windows</a> <a href="screen-sharing-privacy-guide.html">Notifications</a> <a href="mac-privacy-screen-filter-vs-software.html">Filter vs Software</a> <a href="chrome-extensions.html">Chrome Masking</a> <a href="tools.html" data-free-tools-nav lang="en" hreflang="en">Free tools</a></div>',
    "mac-screen-privacy-cn.html":
      '<div class="nav-links"><a href="zh-cn.html">中文首页</a> <a href="hide-window-screen-sharing-mac.html">隐藏窗口指南</a> <a href="mac-privacy-screen-filter-vs-software.html">防窥膜对比</a> <a href="chrome-extensions-cn.html">网页遮挡扩展</a> <a href="tools-cn.html" data-free-tools-nav>免费工具</a></div>',
    "iphone-photo-cleaner.html":
      '<div class="nav-links"><a href="/">Home</a> <a href="ai-photo-classification.html">AI Categories</a> <a href="duplicate-photo-cleaner-guide.html">Duplicates</a> <a href="iphone-photo-cleaner-comparison.html">Compare 3 Apps</a> <a href="cleanup-app-alternatives-iphone.html">Alternatives</a> <a href="image-compressor.html" data-free-tools-nav lang="en" hreflang="en">Image tool</a></div>',
    "iphone-photo-cleaner-cn.html":
      '<div class="nav-links"><a href="zh-cn.html">中文首页</a> <a href="ai-photo-classification-cn.html">AI照片分类</a> <a href="duplicate-photo-cleaner-cn.html">重复照片</a> <a href="ipad-photo-organizer-cn.html">iPad整理</a> <a href="image-compressor-cn.html" data-free-tools-nav>图片压缩</a></div>',
    "duplicate-photo-cleaner-cn.html":
      '<div class="nav-links"><a href="zh-cn.html">中文首页</a> <a href="iphone-photo-cleaner-cn.html">照片清理</a> <a href="ai-photo-classification-cn.html">AI照片分类</a> <a href="ipad-photo-organizer-cn.html">iPad整理</a> <a href="image-compressor-cn.html" data-free-tools-nav>图片压缩</a></div>'
  };

  if (navReplacements[file]) {
    out = out.replace(/<div class="nav-links">[\s\S]*?<\/div>/, navReplacements[file]);
  }

  // Clean cross-pillar footer/body/related leaks while keeping each silo tight and contextual
  if (file === "travel-translator.html") {
    out = out.replace(
      /<footer class="footer">[\s\S]*?<\/footer>/,
      '<footer class="footer"><div class="footer-inner"><p>© 2026 CrazyAIAgent.</p><div><a href="/">Home</a> <a href="best-travel-translator-apps-iphone.html">Compare Translators</a> <a href="japan-travel-translator-app-iphone.html">Japan Guide</a> <a href="google-translate-alternatives-iphone.html">Google Translate Alternatives</a> <a href="offline-translation-iphone-guide.html">Offline Guide</a> <a href="apps.html">All Apps</a> <a href="privacy.html">Privacy</a> <a href="support.html">Support</a></div></div></footer>'
    );
    if (!out.includes("google-translate-alternatives-iphone.html")) {
      const cards =
        '<a class="region-card" href="google-translate-alternatives-iphone.html"><strong>Google Translate alternatives for iPhone</strong><span>Compare Apple Translate, Translation Specialist, DeepL, and Papago for travel.</span></a>' +
        '<a class="region-card" href="japan-travel-translator-app-iphone.html"><strong>Best translator app for Japan on iPhone</strong><span>Vertical menus, ticket machines, and offline prep before landing.</span></a>';
      out = out.replace(/(<div class="region-grid">)/, `$1${cards}`);
    }
    return syncArticleWordCount(minifyHtml(out));
  }

  if (file === "travel-translator-cn.html") {
    // Replace unrelated photo/Mac privacy body cards and prose with pure Translator Silo links
    out = out.replace(
      /<div><strong>和其他 App 的关系<\/strong><p>相册整理看 <a href="ai-photo-classification-cn\.html">AI 照片分类<\/a>；办公隐私看 <a href="mac-screen-privacy-cn\.html">Mac 防窥和屏幕隐私<\/a>。<\/p><\/div>/,
      '<div><strong>出国翻译专题指南</strong><p>行前对比看 <a href="travel-translator-comparison-cn.html">出国旅游翻译 App 推荐（2026）</a>；点餐拍菜单看 <a href="menu-camera-translator-guide-cn.html">iPhone 拍照翻译菜单 5 步指南</a>。</p></div>'
    );
    out = out.replace(
      /<a class="region-card" href="ai-photo-classification-cn\.html">[\s\S]*?<\/a>\s*<a class="region-card" href="mac-screen-privacy-cn\.html">[\s\S]*?<\/a>/,
      '<a class="region-card" href="travel-translator-comparison-cn.html"><span>2026 对比</span><strong>出国旅游翻译 App 推荐</strong></a> <a class="region-card" href="menu-camera-translator-guide-cn.html"><span>点餐与路牌</span><strong>iPhone 拍照翻译菜单 5 步指南</strong></a>'
    );
    out = out.replace(
      /<footer class="footer">[\s\S]*?<\/footer>/,
      '<footer class="footer"><div class="footer-inner"><p>© 2026 CrazyAIAgent.</p><div><a href="zh-cn.html">中文首页</a> <a href="travel-translator-comparison-cn.html">翻译 App 对比</a> <a href="menu-camera-translator-guide-cn.html">拍照翻译菜单</a> <a href="travel-translator.html" hreflang="en" lang="en">English</a> <a href="privacy.html">隐私</a> <a href="support.html">支持</a></div></div></footer>'
    );
    return syncArticleWordCount(minifyHtml(out));
  }

  if (file === "voice-camera-translator-guide.html") {
    out = out.replace(
      /<a class="region-card" href="ai-photo-organizer-guide\.html">[\s\S]*?<\/a>/,
      '<a class="region-card" href="japan-travel-translator-app-iphone.html"><strong>Best translator app for Japan on iPhone</strong><span>Vertical Japanese menus, train signs, and offline Airport Mode prep.</span></a> <a class="region-card" href="google-translate-alternatives-iphone.html"><strong>Google Translate alternatives for iPhone</strong><span>Compare Apple Translate, Translation Specialist, DeepL, and Papago.</span></a>'
    );
    return syncArticleWordCount(minifyHtml(out));
  }

  if (file === "offline-translation-iphone-guide.html") {
    if (!out.includes("google-translate-alternatives-iphone.html")) {
      const cards =
        '<a class="region-card" href="google-translate-alternatives-iphone.html"><strong>Google Translate alternatives for iPhone travel</strong><span>Compare Apple Translate, Translation Specialist, DeepL, and Papago.</span></a>' +
        '<a class="region-card" href="japan-travel-translator-app-iphone.html"><strong>Best translator app for Japan on iPhone</strong><span>Menus, ticket machines, and offline prep before landing.</span></a>';
      out = out.replace(/(<section class="section related-articles"[\s\S]*?<div class="region-grid">)/, `$1${cards}`);
    }
    return minifyHtml(out);
  }

  if (file === "best-travel-translator-apps-iphone.html") {
    if (!out.includes("google-translate-alternatives-iphone.html")) {
      const cards =
        '<a class="region-card" href="google-translate-alternatives-iphone.html"><strong>Google Translate alternatives for iPhone</strong><span>Compare Apple Translate, Translation Specialist, DeepL, and Papago.</span></a>' +
        '<a class="region-card" href="japan-travel-translator-app-iphone.html"><strong>Best translator app for Japan on iPhone</strong><span>Vertical menus, train kiosks, and offline Airport Mode prep.</span></a>';
      out = out.replace(/(<section class="section related-articles"[\s\S]*?<div class="region-grid">)/, `$1${cards}`);
    }
    return minifyHtml(out);
  }

  if (file === "mac-screen-privacy.html") {
    out = out.replace(
      /For the full portfolio, compare it with the <a href="ai-photo-classification\.html">AI photo app<\/a> and <a href="travel-translator\.html">Travel Translator<\/a>\./,
      'Need browser-level masking for live web dashboards too? Pair it with our <a href="chrome-extensions.html">PrivacyGuard Chrome extension</a> or read <a href="mac-privacy-screen-filter-vs-software.html">Mac privacy screen filter vs software</a>.'
    );
    out = out.replace(
      /<footer class="footer">[\s\S]*?<\/footer>/,
      '<footer class="footer"><div class="footer-inner"><p>© 2026 CrazyAIAgent.</p><div><a href="/">Home</a> <a href="hide-window-screen-sharing-mac.html">Hide Windows</a> <a href="screen-sharing-privacy-guide.html">Notifications Guide</a> <a href="mac-privacy-screen-filter-vs-software.html">Filter vs Software</a> <a href="chrome-extensions.html">Chrome Masking</a> <a href="apps.html">All Apps</a> <a href="privacy.html">Privacy</a> <a href="support.html">Support</a></div></div></footer>'
    );
    return syncArticleWordCount(minifyHtml(out));
  }

  if (file === "mac-screen-privacy-cn.html") {
    out = out.replace(
      /<div><strong>和其他 App 的关系<\/strong><p>相册整理看 <a href="ai-photo-classification-cn\.html">AI 照片分类<\/a>；出国沟通看 <a href="travel-translator-cn\.html">出国翻译通<\/a>。<\/p><\/div>/,
      '<div><strong>屏幕隐私与会议防窥指南</strong><p>浏览器演示遮挡看 <a href="chrome-extensions-cn.html">PrivacyGuard Chrome 网页遮挡扩展</a>；物理防窥膜与软件对比看 <a href="mac-privacy-screen-filter-vs-software.html" hreflang="en" lang="en">Mac Privacy Screen Filter vs Software</a>。</p></div>'
    );
    out = out.replace(
      /<a class="region-card" href="iphone-photo-cleaner-cn\.html">[\s\S]*?<\/a>\s*<a class="region-card" href="travel-translator-cn\.html">[\s\S]*?<\/a>/,
      '<a class="region-card" href="chrome-extensions-cn.html"><span>浏览器遮挡</span><strong>PrivacyGuard Chrome 网页遮挡扩展</strong></a> <a class="region-card" href="mac-privacy-screen-filter-vs-software.html" hreflang="en" lang="en"><span>English Comparison</span><strong>Mac Privacy Screen Filter vs Software</strong></a>'
    );
    out = out.replace(
      /<footer class="footer">[\s\S]*?<\/footer>/,
      '<footer class="footer"><div class="footer-inner"><p>© 2026 CrazyAIAgent.</p><div><a href="zh-cn.html">中文首页</a> <a href="chrome-extensions-cn.html">Chrome 网页遮挡</a> <a href="mac-screen-privacy.html" hreflang="en" lang="en">English</a> <a href="privacy.html">隐私</a> <a href="support.html">支持</a></div></div></footer>'
    );
    return syncArticleWordCount(minifyHtml(out));
  }

  if (file === "screen-sharing-privacy-guide.html") {
    out = out.replace(
      /<a class="region-card" href="iphone-photo-cleaner\.html">[\s\S]*?<\/a>/,
      '<a class="region-card" href="mac-privacy-screen-filter-vs-software.html"><strong>Mac privacy screen filter vs software</strong><span>Compare display brightness, side angles, and remote screen sharing.</span></a> <a class="region-card" href="hide-window-screen-sharing-mac.html"><strong>Hide a window while screen sharing on Mac</strong><span>Window-only sharing in Zoom, Teams, Meet, and macOS Spaces.</span></a>'
    );
    return syncArticleWordCount(minifyHtml(out));
  }

  if (file === "iphone-photo-cleaner.html") {
    out = out.replace(
      /<footer class="footer">[\s\S]*?<\/footer>/,
      '<footer class="footer"><div class="footer-inner"><p>© 2026 CrazyAIAgent.</p><div><a href="/">Home</a> <a href="ai-photo-classification.html">AI Categories</a> <a href="duplicate-photo-cleaner-guide.html">Duplicates Guide</a> <a href="iphone-photo-cleaner-comparison.html">Compare 3 Apps</a> <a href="cleanup-app-alternatives-iphone.html">Cleanup Alternatives</a> <a href="image-compressor.html">Image Compressor</a> <a href="apps.html">All Apps</a> <a href="privacy.html">Privacy</a> <a href="support.html">Support</a></div></div></footer>'
    );
    return syncArticleWordCount(minifyHtml(out));
  }

  if (file === "iphone-photo-cleaner-cn.html") {
    out = out.replace(
      /<footer class="footer">[\s\S]*?<\/footer>/,
      '<footer class="footer"><div class="footer-inner"><p>© 2026 CrazyAIAgent.</p><div><a href="zh-cn.html">中文首页</a> <a href="ai-photo-classification-cn.html">AI 照片分类</a> <a href="duplicate-photo-cleaner-cn.html">重复照片指南</a> <a href="ipad-photo-organizer-cn.html">iPad 整理</a> <a href="image-compressor-cn.html">在线图片压缩</a> <a href="privacy.html">隐私</a> <a href="support.html">支持</a></div></div></footer>'
    );
    return syncArticleWordCount(minifyHtml(out));
  }

  if (file === "duplicate-photo-cleaner-cn.html") {
    out = out.replace(
      /<footer class="footer">[\s\S]*?<\/footer>/,
      '<footer class="footer"><div class="footer-inner"><p>© 2026 CrazyAIAgent.</p><div><a href="zh-cn.html">中文首页</a> <a href="iphone-photo-cleaner-cn.html">照片清理流程</a> <a href="ai-photo-classification-cn.html">AI 照片分类</a> <a href="ipad-photo-organizer-cn.html">iPad 整理</a> <a href="image-compressor-cn.html">在线图片压缩</a> <a href="privacy.html">隐私</a> <a href="support.html">支持</a></div></div></footer>'
    );
    return syncArticleWordCount(minifyHtml(out));
  }

  if (file === "ai-photo-classification.html") {
    out = out.replace(
      /<footer class="footer">[\s\S]*?<\/footer>/,
      '<footer class="footer"><div class="footer-inner"><p>© 2026 CrazyAIAgent.</p><div><a href="/">Home</a> <a href="iphone-photo-cleaner.html">Photo Cleaner</a> <a href="ai-photo-organizer-guide.html">5-Step Organizer</a> <a href="iphone-photo-cleaner-comparison.html">Compare 3 Apps</a> <a href="cleanup-app-alternatives-iphone.html">Cleanup Alternatives</a> <a href="apps.html">All Apps</a> <a href="privacy.html">Privacy</a> <a href="support.html">Support</a></div></div></footer>'
    );
    return syncArticleWordCount(minifyHtml(out));
  }

  return out;
}

function updateGuidesHub(html) {
  let out = html;
  const enPages = translatorPages.filter((p) => p.lang === "en");
  const sectionHtml = `<section class="section content-section" id="travel-translation-hub"><div class="section-inner"><div class="section-heading"><div><p class="section-kicker">Travel translation guides</p><h2>Translate menus, signs, and conversations abroad.</h2></div><p>Practical iPhone translation comparisons, Japan travel workflows, and offline checks before your flight.</p></div><div class="region-grid">${enPages
    .map((p) => `<a class="region-card" href="${p.file}"><strong>${esc(p.title)}</strong><span>${esc(p.description)}</span></a>`)
    .join("")}</div></div></section>`;
  out = out.replace(/<section\b[^>]*id="travel-translation-hub"[^>]*>[\s\S]*?<\/section>/g, "");
  out = out.replace(/(<section\b[^>]*id="alternatives-comparisons"[^>]*>)/, `${sectionHtml}$1`);

  out = out.replace(/(<script\b[^>]*type=["']application\/ld\+json["'][^>]*>)([\s\S]*?)(<\/script>)/gi, (_, open, body, close) => {
    const data = JSON.parse(body);
    const nodes = Array.isArray(data) ? data : data["@graph"] || [data];
    const list = nodes.find((n) => n["@type"] === "ItemList");
    if (!list || !Array.isArray(list.itemListElement)) return open + body + close;
    const existing = new Set(list.itemListElement.map((it) => it.item));
    for (const p of enPages) {
      const url = `${origin}/${p.file}`;
      if (!existing.has(url)) {
        list.itemListElement.push({ "@type": "ListItem", position: list.itemListElement.length + 1, name: p.title, item: url });
      }
    }
    list.itemListElement.forEach((item, idx) => { item.position = idx + 1; });
    list.numberOfItems = list.itemListElement.length;
    return open + JSON.stringify(data).replaceAll("<", "\\u003c") + close;
  });
  return minifyHtml(out);
}

function updateDirectoryPage(html) {
  let out = html;
  const block = `<section class="section content-section" id="translator-guides-directory"><div class="section-inner"><h2>Travel translation guides &amp; alternatives (EN &amp; ZH)</h2><ul>${translatorPages
    .map((p) => `<li><a href="${p.file}">${esc(p.title)}</a></li>`)
    .join("")}</ul></div></section>`;
  out = out.replace(/<section\b[^>]*id="translator-guides-directory"[^>]*>[\s\S]*?<\/section>/g, "");
  out = out.replace(/(<section class="section content-section" id="alternatives-directory">)/, `${block}$1`);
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
  for (const p of [...translatorPages].reverse()) {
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
  for (const p of [...translatorPages].reverse()) {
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
  for (const p of translatorPages) {
    const url = `${origin}/${p.file}`;
    const entry = {
      path: `/${p.file}`,
      url,
      title: p.title,
      h1: p.h1,
      description: p.description,
      lang: p.lang,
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
  const header = "## Travel translation cluster (EN & ZH)";
  const section =
    `${header}\n\n` +
    translatorPages.map((p) => `- [${p.title}](${origin}/${p.file})\n  ${p.llmsSummary}`).join("\n") +
    "\n";
  if (out.includes(header)) {
    out = out.replace(new RegExp(`${header.replace(/[()]/g, "\\$&")}[\\s\\S]*?(?=\\n## |$)`), section.trimEnd());
  } else {
    out = out.trimEnd() + "\n\n" + section;
  }
  return out;
}

export async function applyCore4FocusTranslator20261223(siteDir) {
  const hashes = {};
  for (const asset of ["styles.css", "analytics.js", "script.js"]) {
    hashes[asset] = sha12(await readFile(path.join(siteDir, asset)));
  }

  let writtenNew = 0;
  for (const p of translatorPages) {
    const target = path.join(siteDir, p.file);
    const next = renderTranslatorPage(p, hashes);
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
    if (file === "index.html") after = updateEnglishHomepage(after);
    if (file === "zh-cn.html") after = updateChineseHomepage(after);
    after = applyTopicSiloCleanup(after, file);
    if (file === "guides.html") after = updateGuidesHub(after);
    if (file === "directory.html") after = updateDirectoryPage(after);
    if (after !== before) {
      await writeFile(full, after, "utf8");
      updatedHtml += 1;
    }
  }

  const allUrls = translatorPages.map((p) => `${origin}/${p.file}`);
  const enPages = translatorPages.filter((p) => p.lang === "en");
  const zhPages = translatorPages.filter((p) => p.lang === "zh-CN");
  const enUrls = enPages.map((p) => `${origin}/${p.file}`);
  const zhUrls = zhPages.map((p) => `${origin}/${p.file}`);

  const txtUpdates = [
    ["sitemap.txt", allUrls],
    ["sitemap-articles.txt", allUrls],
    ["sitemap-global.txt", enUrls],
    ["sitemap-cn.txt", zhUrls],
    ["sitemap-local.txt", zhUrls]
  ];
  for (const [txt, urls] of txtUpdates) {
    const p = path.join(siteDir, txt);
    const before = await readFile(p, "utf8");
    const after = appendUrlsToTxt(before, urls);
    if (after !== before) await writeFile(p, after, "utf8");
  }

  const xmlUpdates = [
    ["sitemap.xml", translatorPages],
    ["sitemap-articles.xml", translatorPages],
    ["sitemap-global.xml", enPages],
    ["sitemap-cn.xml", zhPages],
    ["sitemap-local.xml", zhPages]
  ];
  for (const [xml, items] of xmlUpdates) {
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

  console.log(`Core-4 focus & translator 2026-12-23: wrote ${writtenNew} new pages, updated ${updatedHtml} HTML files.`);
  return { writtenNew, updatedHtml };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const flag = process.argv.indexOf("--site-dir");
  const siteDir = path.resolve(flag >= 0 ? process.argv[flag + 1] : process.env.SITE_DIR ?? path.join(import.meta.dirname, ".."));
  await applyCore4FocusTranslator20261223(siteDir);
}
