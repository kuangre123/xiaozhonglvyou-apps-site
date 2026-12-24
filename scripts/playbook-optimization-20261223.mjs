#!/usr/bin/env node
import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { minifyHtml } from "./minify-html.mjs";
import { renderImageToolWidget } from "./image-tool-widget.mjs";
import { renderGifToolWidget } from "./gif-tool-widget.mjs";
import { articleKeywordsByFile } from "./article-keyword-map.mjs";
import { isMainSiteHtmlFile } from "./standalone-privacy-pages.mjs";
import { gifmakerRelease } from "./gifmaker-release-facts.mjs";

const origin = "https://www.xiaozhonglvyou.com";
const publishDate = "2026-12-23";
const publishLabel = "December 23, 2026";
const pubDateRss = "Wed, 23 Dec 2026 00:00:00 GMT";
const pubDateAtom = "2026-12-23T00:00:00Z";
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

export const newPages = [
  {
    file: "cleanup-app-alternatives-iphone.html",
    shortName: "Cleanup App Alternatives",
    title: "Cleanup App Alternatives for iPhone (2026): 4 Options",
    description: "Looking for a Cleanup: Phone Storage Cleaner alternative? Compare Apple Photos, AI Cleaning, Cleaner Kit, and manual iCloud steps on price and privacy.",
    h1: "Cleanup app alternatives for iPhone: 4 practical options",
    eyebrow: "iPhone photo cleaner alternatives",
    heroSummary: "If weekly subscription pricing or routine duplicate clutter made you look past Cleanup, start with Apple Photos’ built-in Duplicates album and compare transparent alternatives before installing another cleaner.",
    verdict: "Start with Apple Photos’ built-in Duplicates album (free, already on iOS). If you also need similar-photo grouping, screenshot/blur filters, or on-device 9-category sorting, compare AI Cleaning’s one free multi-item cleanup action and Pro upgrade against Cleaner Kit before committing to a weekly plan.",
    ogImage: "assets/og-photo-cleaner-comparison.jpg",
    ogAlt: "Comparison of Cleanup app alternatives for iPhone photo storage cleanup",
    heroWebp: "assets/ai-cleaning-home-en.webp",
    heroHtml: '<picture><source srcset="assets/ai-cleaning-home-en.webp" type="image/webp"><img src="assets/ai-cleaning-home-en.jpg" width="222" height="480" decoding="async" fetchpriority="high" alt="AI Cleaning iPhone home screen showing duplicate, similar photo, and category review options"></picture>',
    appId: "6768019606",
    primaryCta: {
      href: "https://apps.apple.com/us/app/ai-cleaning-photo-cleaner/id6768019606?uo=4",
      label: "Try AI Cleaning on App Store",
      aria: "View AI Cleaning - Photo Cleaner on the App Store (opens in a new tab)",
      product: "ai-cleaning-photo-cleaner",
      storefront: "ios-app-store"
    },
    secondaryCta: { href: "iphone-photo-cleaner-comparison.html", label: "Read full 3-app comparison" },
    aboutApp: { "@type": "SoftwareApplication", "@id": `${origin}/#ai-cleaning`, name: "AI Cleaning - Photo Cleaner", applicationCategory: "UtilitiesApplication", operatingSystem: "iOS", url: "https://apps.apple.com/us/app/ai-cleaning-photo-cleaner/id6768019606?uo=4", downloadUrl: "https://apps.apple.com/us/app/ai-cleaning-photo-cleaner/id6768019606?uo=4", image: `${origin}/assets/ai-cleaning-icon.png`, offers: { "@type": "Offer", price: "0.00", priceCurrency: "USD", availability: "https://schema.org/InStock" } },
    citations: [
      "https://support.apple.com/en-us/104967",
      "https://support.apple.com/en-us/102260",
      "https://apps.apple.com/us/app/ai-cleaning-photo-cleaner/id6768019606?uo=4"
    ],
    llmsSummary: "Comparison of Cleanup: Phone Storage Cleaner alternatives on iPhone: Apple Photos Duplicates baseline, AI Cleaning on-device review with one free cleanup action, Cleaner Kit, and iCloud storage optimization.",
    toc: [
      ["#why-switch", "Why people switch"],
      ["#comparison-table", "Side-by-side table"],
      ["#alternatives", "4 alternatives"],
      ["#how-to-choose", "How to choose"],
      ["#faq", "FAQ"]
    ],
    sections: [
      {
        id: "why-switch",
        kicker: "Why switch",
        h2: "Why iPhone users look for a Cleanup app alternative.",
        intro: "Cleanup: Phone Storage Cleaner is widely discovered in the App Store, yet many iPhone owners search for alternatives once they review recurring pricing or realize how much Apple Photos already handles natively.",
        items: [
          ["Recurring weekly subscription fatigue", "Many third-party cleaner apps default to weekly auto-renewing plans after a short trial. If you only tidy your camera roll a few times a year, paying every week adds up quickly."],
          ["Overpaying for exact duplicates", "iOS includes a built-in Duplicates album under Photos > Utilities that merges exact copies for free while keeping the highest-resolution version and metadata."],
          ["Uncertainty over photo privacy", "Granting Full Access to thousands of family photos raises fair questions about whether analysis stays on-device and what the App Store privacy label discloses."],
          ["Needing organization, not just deletion", "Some users want to sort receipts, IDs, food shots, pets, or documents into reviewable groups rather than blindly swiping through mixed batches."]
        ]
      },
      {
        id: "comparison-table",
        kind: "table",
        kicker: "Quick comparison",
        h2: "Side-by-side: 4 Cleanup alternatives on iPhone.",
        intro: "Compare what each option actually handles, its free baseline, and key trade-offs verified from Apple documentation and current US App Store listings.",
        headers: ["Option", "Best for", "Free allowance", "Key trade-off"],
        rows: [
          ["Apple Photos (Built-in)", "Merging exact duplicates & finding large videos", "100% free on iOS", "Does not group near-similar bursts or sort into 9 AI topic categories."],
          ["AI Cleaning - Photo Cleaner", "On-device duplicate, similar, blur & 9-category review", "Free download + 1 free multi-item cleanup action", "Additional cleanup actions and automatic 9-category sorting require Pro."],
          ["Cleaner Kit", "Broad utility suite (photos, contacts, calendar, compression)", "Free download with trial/in-app purchases", "Subscription-oriented utility bundle; check App Store privacy disclosures before granting access."],
          ["Optimize iPhone Storage + Browser Tool", "Keeping full library in iCloud & shrinking sharing copies", "Built into iCloud Photos + free browser compressor", "Optimize Storage needs paid iCloud capacity when your library outgrows 5 GB."]
        ]
      },
      {
        id: "alternatives",
        kicker: "Alternatives breakdown",
        h2: "Four Cleanup alternatives ranked by real cleanup job.",
        intro: "Pick the narrowest tool that matches your actual storage bottleneck instead of stacking overlapping cleaner subscriptions.",
        items: [
          ["1. AI Cleaning - Photo Cleaner (On-device review & 9 AI categories)", 'Built by CrazyAIAgent for users who want to review duplicate and similar shots, screenshots, blurry photos, and large videos before anything moves to Recently Deleted. Analysis runs locally on iPhone with no photo library upload. You can test the workflow with one free cleanup action covering multiple selected items; ongoing cleanup runs and 9 smart categories require Pro. <a href="iphone-photo-cleaner.html">Review AI Cleaning features and limits</a>.'],
          ["2. Apple Photos built-in Utilities (Free first step)", 'Before installing any third-party cleaner, open Photos → Utilities → Duplicates to merge exact copies, then filter by Screenshots and Videos to remove the heaviest clips manually. Remember that deleting from iCloud Photos removes items across synced devices, with a 30-day Recently Deleted safety window. See <a href="duplicate-photo-cleaner-guide.html">how to delete duplicate photos on iPhone</a>.'],
          ["3. Cleaner Kit (Multi-utility cleaner bundle)", 'If you specifically want contact deduplication, calendar cleanup, and photo tools in one subscription app, Cleaner Kit is an established App Store alternative. Check its current US App Store subscription terms and developer-reported privacy label before starting a trial, and compare side-by-side in our <a href="iphone-photo-cleaner-comparison.html">3-app iPhone photo cleaner comparison</a>.'],
          ["4. iCloud Optimize Storage + local image compressor (Zero-deletion option)", 'If your goal is freeing local device space without deleting memories, turn on Optimize iPhone Storage in Settings → Photos and check System Data. When you only need to shrink a single photo for email or a form, use our <a href="image-compressor.html">free browser image compressor</a> without touching your iPhone library.']
        ]
      },
      {
        id: "how-to-choose",
        kicker: "Decision checklist",
        h2: "How to choose safely before granting photo access.",
        intro: "Whichever Cleanup alternative you pick, run these three checks before confirming deletions.",
        items: [
          ["Start with Limited Access or exact duplicates", "Use Apple’s built-in Duplicates merge first so you know how much space remains occupied by large videos and near-similar bursts."],
          ["Check iCloud Photos sync behavior", "If iCloud Photos is enabled, deleting a photo in any cleaner app deletes it from iCloud and your other Apple devices too — not just local cache. Read our <a href=\"free-up-icloud-storage-guide.html\">iCloud storage guide</a> first."],
          ["Verify billing cadence before confirming a trial", "Check the App Store In-App Purchases list for weekly vs monthly vs yearly renewal terms, and cancel unused subscriptions in Settings → Apple Account → Subscriptions."]
        ]
      }
    ],
    faqs: [
      ["Is there a completely free alternative to Cleanup on iPhone?", "Yes. Apple Photos includes a built-in Duplicates album under Utilities that merges exact duplicates for free, plus built-in Screenshots and Videos views. Third-party apps like AI Cleaning add similar-photo grouping and AI categories, with AI Cleaning offering one free multi-item cleanup action before Pro is required."],
      ["Does AI Cleaning upload my iPhone photos to a server?", "No. The developer states photo classification, duplicate detection, and similar-photo analysis run locally on your iPhone without uploading your photo library. Always check the current App Store privacy label before installing."],
      ["Will deleting photos in a Cleanup alternative delete them from iCloud?", "Yes, if iCloud Photos is turned on. Any photo deleted through Apple Photos or a third-party cleaner using Apple PhotoKit moves to Recently Deleted across your synced devices for up to 30 days before permanent removal."],
      ["Should I clean photos or System Data first when iPhone storage is full?", "Check Settings → General → iPhone Storage first. If Photos is the top bar, sort large videos and duplicates first; if System Data is unusually large, follow our iPhone System Data guide before deleting photos you want to keep."]
    ],
    related: [
      ["iphone-photo-cleaner-comparison.html", "Best Photo Cleaner Apps for iPhone (2026): 3 Compared"],
      ["iphone-photo-cleaner.html", "AI Cleaning: iPhone Photo Cleaner App"],
      ["duplicate-photo-cleaner-guide.html", "How to Delete Duplicate Photos on iPhone"],
      ["iphone-storage-cleanup-guide.html", "iPhone Storage Full? What to Delete First"]
    ]
  },
  {
    file: "imgplay-alternatives-iphone.html",
    shortName: "ImgPlay Alternatives",
    title: "ImgPlay Alternatives for iPhone: Browser & $0.99 Options",
    description: "Searching for an ImgPlay alternative without recurring subscriptions or watermarks? Compare a free browser GIF tool, $0.99 GIFmaker, and Apple Shortcuts.",
    h1: "ImgPlay alternatives for iPhone: browser, Shortcuts, and $0.99 app",
    eyebrow: "iPhone GIF maker alternatives",
    heroSummary: "You do not need a recurring Pro subscription just to turn a short clip, photo sequence, or Live Photo into a clean GIF without a watermark. Compare four practical ImgPlay alternatives by input type and cost.",
    verdict: "For quick photo-to-GIF, short video (up to 15 s), or resizing an existing GIF with zero install, start with our free local browser GIF maker. If you edit Live Photos, per-frame timing, captions, reverse, or boomerang directly on iPhone and want a one-time purchase with no watermark, choose GIFmaker ($0.99 upfront in the US App Store).",
    ogImage: "assets/og-gif-maker-app-v2.jpg",
    ogAlt: "Comparison of ImgPlay alternatives for making GIFs on iPhone without watermarks",
    heroWebp: "assets/gifmaker-editor-screen.webp",
    heroHtml: '<img src="assets/gifmaker-editor-screen.webp" width="313" height="680" decoding="async" fetchpriority="high" alt="GIFmaker iPhone editor showing frame timing, canvas controls, and live GIF preview">',
    appId: "6783559364",
    primaryCta: {
      href: "gif-maker-online.html",
      label: "Open browser GIF tool",
      aria: "Open the local browser GIF maker and resizer"
    },
    secondaryCta: {
      href: "https://apps.apple.com/us/app/gifmaker-gif-studio/id6783559364?uo=4",
      label: "View GIFmaker · $0.99",
      aria: "View GIFmaker ($0.99) on the App Store (opens in a new tab)",
      product: "gifmaker-gif-studio",
      storefront: "ios-app-store"
    },
    aboutApp: { "@type": "SoftwareApplication", "@id": `${origin}/#gifmaker`, name: "GIFmaker-Gif Studio", alternateName: ["GIFmaker: GIF Maker & Editor"], applicationCategory: "MultimediaApplication", operatingSystem: "iOS", availableLanguage: gifmakerRelease.languages, url: "https://apps.apple.com/us/app/gifmaker-gif-studio/id6783559364?uo=4", downloadUrl: "https://apps.apple.com/us/app/gifmaker-gif-studio/id6783559364?uo=4", image: `${origin}/assets/gifmaker-icon.png`, softwareVersion: gifmakerRelease.version, offers: { "@type": "Offer", price: "0.99", priceCurrency: "USD", availability: "https://schema.org/InStock" } },
    citations: [
      "https://support.apple.com/guide/shortcuts/welcome/ios",
      "https://www.w3.org/Graphics/GIF/spec-gif89a.txt",
      "https://apps.apple.com/us/app/gifmaker-gif-studio/id6783559364?uo=4"
    ],
    llmsSummary: "Comparison of ImgPlay alternatives on iPhone: free local browser GIF maker, GIFmaker ($0.99 one-time upfront, no watermark, Live Photos & per-frame timing), Apple Shortcuts, and subscription GIF apps.",
    toc: [
      ["#why-switch", "Why people switch"],
      ["#comparison-table", "Side-by-side table"],
      ["#alternatives", "4 alternatives"],
      ["#how-to-choose", "Which fits your clip"],
      ["#faq", "FAQ"]
    ],
    sections: [
      {
        id: "why-switch",
        kicker: "Why switch",
        h2: "Why iPhone users look for an ImgPlay alternative.",
        intro: "ImgPlay is a well-known iPhone GIF editor, but casual and frequent creators often look elsewhere for three practical reasons.",
        items: [
          ["Watermarks on standard exports", "Adding a corner watermark to a reaction loop or product demo often pushes users toward an upgrade they rarely use every month."],
          ["Subscription pricing for occasional edits", "When you only turn a clip or Live Photo into a GIF a few times a month, paying a recurring subscription feels disproportionate compared to a browser tool or a single upfront purchase."],
          ["Fast resize or frame-drop jobs", "Sometimes you already have a GIF that is too heavy for Slack, Discord, or email and just need to drop redundant frames or shrink pixel width locally without installing a full editing suite."]
        ]
      },
      {
        id: "comparison-table",
        kind: "table",
        kicker: "Quick comparison",
        h2: "Side-by-side: ImgPlay alternatives on iPhone.",
        intro: "Compare pricing structure, watermark policy, Live Photo support, and frame control across four verified workflows.",
        headers: ["Alternative", "Pricing model", "Watermark", "Live Photo & frame control"],
        rows: [
          ["GIFmaker-Gif Studio (iPhone App)", "$0.99 upfront (US App Store), no subscription", "No watermark (per US listing)", "Direct Live Photo, video & photo import; per-frame timing, captions, reverse, boomerang."],
          ["CrazyAIAgent Browser GIF Maker", "Free in Safari/Chrome, no upload", "No watermark", "Photos, short videos (<=15 s), and existing GIF resize (<=80 frames, <=640 px); no direct Live Photo import."],
          ["Apple Shortcuts (Built-in iOS)", "Free built-in iOS app", "No watermark", "Basic Make GIF action for photos/Live Photos; no filmstrip captions or per-frame timing preview."],
          ["GIF Maker (App Store)", "Free download with in-app subscriptions", "Check export tier", "Full mobile suite with stickers/filters; recurring plan unlocks advanced export options."]
        ]
      },
      {
        id: "alternatives",
        kicker: "Alternatives breakdown",
        h2: "Four ImgPlay alternatives without surprise subscriptions.",
        intro: "Choose based on whether your source is a Live Photo, a video clip, still pictures, or an oversized existing GIF.",
        items: [
          ["1. GIFmaker-Gif Studio — $0.99 one-time iPhone editor", 'If you want dedicated iPhone editing for videos, Live Photos, and photo bursts with per-frame delay, filmstrip reordering, text captions, canvas ratios, reverse, and boomerang, GIFmaker is a $0.99 upfront purchase in the US App Store with no watermark and on-device processing. <a href="gif-maker.html">Explore GIFmaker ($0.99) features and supported languages</a>.'],
          ["2. Browser GIF Maker & Resizer — zero install, no upload", 'For quick desktop or iPhone Safari tasks — turning up to 20 photos or a 15-second video into a GIF, or shrinking an existing GIF by dropping every 2nd/3rd/4th frame — open our <a href="gif-maker-online.html">local browser GIF maker</a>. Everything stays in your browser with zero media uploads.'],
          ["3. Apple Shortcuts — built-in iPhone option for quick photo loops", 'iPhone includes the Shortcuts app with a native Make GIF action that converts selected photos or a Live Photo into an animated GIF saved to Photos. It is quick for basic loops when you do not need captions, custom canvas ratios, or frame-by-frame delay tweaks. See <a href="live-photo-to-gif-guide.html">how to turn a Live Photo into a GIF on iPhone</a>.'],
          ["4. Compare 3 full iPhone GIF apps side by side", 'Still deciding between GIFmaker, ImgPlay, and subscription GIF editors? Read our full <a href="best-gif-maker-apps-iphone.html">Best GIF Maker Apps for iPhone comparison</a> covering export checks, privacy labels, and pricing boundaries.']
        ]
      },
      {
        id: "how-to-choose",
        kicker: "Workflow match",
        h2: "Match the alternative to your exact GIF task.",
        intro: "Avoid re-exporting twice by picking the tool built for your starting file.",
        items: [
          ["Shrinking an existing GIF for Slack or email", 'Use the Resize an existing GIF mode in our <a href="gif-maker-online.html">browser GIF tool</a> and follow our <a href="gif-reduce-file-size-guide.html">GIF file-size reduction workflow</a>.'],
          ["Converting a Live Photo with captions or custom pacing", 'Apple Photos’ Loop effect exports a video rather than a real .gif file. Use <a href="gif-maker.html">GIFmaker ($0.99)</a> or export via Shortcuts, then verify the saved file animates in Safari.'],
          ["Troubleshooting a GIF that looks frozen in chat", 'If a newly exported GIF appears still in Messages or Slack, check our <a href="gif-not-animating-guide.html">4-step GIF animation troubleshooting guide</a> before recreating it.']
        ]
      }
    ],
    faqs: [
      ["What is the best ImgPlay alternative with no subscription on iPhone?", "For a dedicated iPhone app with Live Photo import, captions, per-frame timing, reverse, and boomerang without a recurring subscription, GIFmaker-Gif Studio is listed at $0.99 upfront in the US App Store with no watermark. For quick zero-install conversions, the local browser GIF tool handles photos, short videos, and existing GIF resizing."],
      ["Can I make a GIF from a Live Photo without paying for ImgPlay Pro?", "Yes. You can either run Apple’s built-in Shortcuts Make GIF workflow for a simple conversion, save the Live Photo as a short video and convert it in a browser GIF maker, or use a one-time-purchase editor like GIFmaker ($0.99) for direct Live Photo import and frame control."],
      ["Does the browser GIF maker add a watermark or upload my video?", "No. The browser GIF tool decodes and encodes locally on your device without uploading files and adds no watermark, within its displayed limits (up to 15-second clips, 80 output frames, and 640-pixel maximum side)."],
      ["Why did my exported GIF end up larger than the short video?", "GIF is an older 256-color frame format without modern inter-frame video compression. Keep clips short (2 to 6 seconds), pick 4 to 8 fps for UI or slow scenes, and reduce output width to keep bytes manageable."]
    ],
    related: [
      ["best-gif-maker-apps-iphone.html", "Best GIF Maker Apps for iPhone (2026)"],
      ["gif-maker.html", "GIFmaker-Gif Studio ($0.99 iPhone App)"],
      ["gif-maker-online.html", "Free Online GIF Maker and Resizer"],
      ["live-photo-to-gif-guide.html", "How to Turn a Live Photo Into a GIF on iPhone"]
    ]
  },
  {
    file: "strava-alternatives-auto-bike-tracker.html",
    shortName: "Strava Auto-Track Alternatives",
    title: "Strava Alternatives for Auto Bike Tracking on iPhone",
    description: "Tired of forgetting to press Start in Strava? Compare HappyRide automatic bike tracking, Apple Watch workout reminders, and local ride calculators.",
    h1: "Strava alternatives for automatic bike tracking on iPhone",
    eyebrow: "Automatic cycling tracker alternatives",
    heroSummary: "Strava excels at segments, leaderboards, and training analytics — but if you mostly commute or ride casually and keep forgetting to tap Record, an automatic iPhone bike tracker solves a different problem.",
    verdict: "If you want qualifying bike rides recorded automatically in the background without tapping Start — with or without an Apple Watch — try HappyRide (free core tracking on iPhone & Apple Watch, saves routes and Apple Health workouts). If you already wear an Apple Watch and don’t mind tapping a notification mid-ride, Apple’s built-in Workout reminders are already on your wrist.",
    ogImage: "assets/og-automatic-bike-ride-tracker.jpg",
    ogAlt: "Comparison of Strava alternatives for automatic bike ride tracking on iPhone",
    heroWebp: "assets/happyride-home-screen.webp",
    heroHtml: '<img src="assets/happyride-home-screen.webp" width="414" height="900" decoding="async" fetchpriority="high" alt="HappyRide iPhone home screen showing automatic activity tracking and weekly cycling statistics">',
    appId: "6786365305",
    primaryCta: {
      href: "https://apps.apple.com/us/app/happyride-auto-ride-tracker/id6786365305?uo=4",
      label: "Get HappyRide free",
      aria: "Get HappyRide automatic bike ride tracker free on the App Store (opens in a new tab)",
      product: "happyride-auto-ride-tracker",
      storefront: "ios-app-store"
    },
    secondaryCta: { href: "automatic-bike-ride-tracker-iphone.html", label: "Read 4-step auto-track setup" },
    aboutApp: { "@type": "SoftwareApplication", "@id": `${origin}/#happyride`, name: "HappyRide: Auto Ride Tracker", applicationCategory: "HealthApplication", operatingSystem: "iOS, watchOS", url: "https://apps.apple.com/us/app/happyride-auto-ride-tracker/id6786365305?uo=4", downloadUrl: "https://apps.apple.com/us/app/happyride-auto-ride-tracker/id6786365305?uo=4", image: `${origin}/assets/happyride-icon.png`, softwareVersion: "1.4.2", offers: { "@type": "Offer", price: "0.00", priceCurrency: "USD", availability: "https://schema.org/InStock" } },
    citations: [
      "https://support.apple.com/en-us/105089",
      "https://apps.apple.com/us/app/happyride-auto-ride-tracker/id6786365305?uo=4"
    ],
    llmsSummary: "Comparison of Strava alternatives for automatic bike ride tracking on iPhone: HappyRide background auto-detection with Apple Health sync, Apple Watch Workout reminders, and browser cycling speed planning.",
    toc: [
      ["#why-switch", "Why riders switch"],
      ["#comparison-table", "Side-by-side table"],
      ["#alternatives", "3 alternatives"],
      ["#permissions", "Background setup reality"],
      ["#faq", "FAQ"]
    ],
    sections: [
      {
        id: "why-switch",
        kicker: "Why switch",
        h2: "Why commuters and casual cyclists look beyond Strava.",
        intro: "Strava is built for manual recording, social feeds, and segment competition. Everyday riders often look for an alternative when those strengths turn into friction.",
        items: [
          ["Forgetting to tap Start or Stop", "When you hop on a city bike or commuter bike for a 15-minute errand, remembering to unlock your phone and start a recording before pedaling is the #1 reason rides go unlogged."],
          ["No social feed or leaderboard pressure", "Many riders just want an accurate private log of distance, duration, routes, and Apple Health workouts without publishing home-adjacent maps to a social network."],
          ["Core tracking behind paywalls", "If you only want reliable automatic logging and clear personal stats rather than paid route heatmaps or segment leaderboards, lighter alternatives fit better."]
        ]
      },
      {
        id: "comparison-table",
        kind: "table",
        kicker: "Quick comparison",
        h2: "Side-by-side: automatic bike tracking options on iPhone.",
        intro: "Compare how each option starts a ride, whether it needs an Apple Watch, and what stays free.",
        headers: ["Option", "How recording starts", "Works without Apple Watch?", "Core cost & Apple Health"],
        rows: [
          ["HappyRide: Auto Ride Tracker (v1.4.2)", "Automatic background detection for qualifying rides, walks, and runs", "Yes (iOS 17.0+ iPhone, optional Watch)", "Free core tracking + Apple Health workouts; optional Pro for advanced stats."],
          ["Apple Watch Workout Reminders", "Prompt appears after several minutes; requires tapping to confirm", "No (requires Apple Watch)", "Free built into watchOS; saves directly to Apple Health."],
          ["Strava (Manual baseline)", "Manual Start and Stop before/after each ride", "Yes", "Free manual recording; subscription unlocks detailed training analytics and routes."]
        ]
      },
      {
        id: "alternatives",
        kicker: "Alternatives breakdown",
        h2: "Three practical alternatives depending on how you ride.",
        intro: "Match the workflow to whether you ride with only an iPhone, wear an Apple Watch, or plan ride pace ahead of time.",
        items: [
          ["1. HappyRide: Auto Ride Tracker — hands-free iPhone & Apple Health logging", 'HappyRide (version 1.4.2, 12 interface languages) uses iOS Motion & Fitness and Always location permissions to detect qualifying rides automatically without tapping Start, then saves GPS routes and workouts to Apple Health. Core automatic tracking is free, with optional Pro for advanced statistics; route planning requires internet access. <a href="happyride-auto-ride-tracker.html">See HappyRide features and permissions</a>.'],
          ["2. Apple Watch Start Workout Reminder — built-in Watch option", 'If you wear an Apple Watch on every ride and prefer zero third-party apps, enable Start Workout Reminder in Watch Settings → Workout. It prompts you once steady outdoor cycling is detected and back-credits the start of the ride after you tap to confirm. Compare both methods in our <a href="automatic-bike-ride-tracker-iphone.html">iPhone automatic bike tracking guide</a>.'],
          ["3. Browser Cycling Speed & Time Calculator — ride planning without GPS", 'Before a commute or weekend loop, estimate moving duration, planned coffee stops, and km/h vs mph averages locally in your browser with our <a href="cycling-speed-calculator.html">cycling speed calculator</a> or benchmark your pace in our <a href="average-cycling-speed-guide.html">average cycling speed guide</a>.']
        ]
      },
      {
        id: "permissions",
        kicker: "Honest limits",
        h2: "What automatic background tracking requires on iOS.",
        intro: "No iOS app can detect rides reliably in the background without explicit system permissions. Check these three requirements before relying on automatic tracking:",
        items: [
          ["Location set to Always + Precise", "iOS suspends background GPS updates if Location is restricted to While Using the App."],
          ["Motion & Fitness + Background App Refresh", "Activity classification depends on iPhone’s motion coprocessor to distinguish cycling from walking or driving."],
          ["Short 2-minute hops may not qualify", "Automatic trackers filter out very brief movements to save battery and avoid false rides; check your first couple of commutes to confirm thresholds."]
        ]
      }
    ],
    faqs: [
      ["Can an iPhone track bike rides automatically without an Apple Watch?", "Yes. Apps like HappyRide use iPhone Motion & Fitness and Always location permissions on iOS 17.0 or later to detect qualifying rides automatically and save GPS routes and workouts to Apple Health without requiring an Apple Watch."],
      ["Does Strava automatically start recording bike rides on iPhone?", "No. Strava requires manually starting and stopping recordings (or syncing a completed workout recorded by another app or bike computer)."],
      ["Is HappyRide free to use for automatic bike tracking?", "Yes. Core automatic ride tracking, GPS routes, and Apple Health workout saving are free to use; optional Pro unlocks advanced statistics. Route planning requires an internet connection."],
      ["Will automatic bike tracking drain my iPhone battery?", "iOS motion-triggered tracking stays low-power while idle and activates GPS once qualifying movement begins. Keeping Background App Refresh enabled only for essential apps helps preserve normal daily battery life."]
    ],
    related: [
      ["happyride-auto-ride-tracker.html", "HappyRide: Auto Bike Ride Tracker for iPhone & Watch"],
      ["automatic-bike-ride-tracker-iphone.html", "How to Track Bike Rides Automatically on iPhone"],
      ["average-cycling-speed-guide.html", "Average Cycling Speed for Beginners (With Calculator)"],
      ["cycling-speed-calculator.html", "Cycling Speed Calculator: Speed, Time & Distance"]
    ]
  },
  {
    file: "mac-privacy-screen-filter-vs-software.html",
    shortName: "Mac Privacy Filter vs Software",
    title: "Mac Privacy Screen Filter vs Software: Which Fits You?",
    description: "Compare physical MacBook privacy screen filters vs macOS privacy screen software for screen brightness, Zoom/Meet screen sharing, and shoulder surfing.",
    h1: "Mac privacy screen filter vs software: how to choose",
    eyebrow: "Mac privacy comparison",
    heroSummary: "A clip-on physical privacy filter darkens side viewing angles in cafes and flights, but it dims your MacBook display and does nothing when you share your screen on Zoom, Meet, or Teams. Compare both approaches honestly.",
    verdict: "Choose a physical privacy filter if you routinely work beside strangers on flights or trains where anyone can glance sideways without triggering a camera. Choose Mac privacy software (Anti-spy screen Lite free or $2.99 full app) if you care about full Retina brightness, want local face-peek alerts, or need to hide sensitive apps and notifications during live screen sharing.",
    ogImage: "assets/og-mac-screen-privacy-v2.jpg",
    ogAlt: "Comparison of physical MacBook privacy screen filters versus Mac privacy screen software",
    heroWebp: "assets/anti-spy-screen.webp",
    heroHtml: '<picture><source srcset="assets/anti-spy-screen.webp" type="image/webp"><img src="assets/anti-spy-screen.png" width="900" height="562" decoding="async" fetchpriority="high" alt="Anti-spy screen macOS interface protecting selected windows and screen-sharing views"></picture>',
    appId: null,
    primaryCta: {
      href: "https://apps.apple.com/us/app/anti-spy-screen-lite/id6766485393?mt=12&uo=4",
      label: "Try Anti-spy screen Lite free",
      aria: "Download free Anti-spy screen Lite on the Mac App Store (opens in a new tab)",
      product: "anti-spy-screen-lite",
      storefront: "mac-app-store"
    },
    secondaryCta: { href: "mac-screen-privacy.html", label: "Explore Mac privacy app ($2.99)" },
    aboutApp: { "@type": "SoftwareApplication", "@id": `${origin}/#anti-spy-screen`, name: "Anti-spy screen", applicationCategory: "UtilitiesApplication", operatingSystem: "macOS", url: "https://apps.apple.com/us/app/anti-spy-screen/id6761301764?mt=12&uo=4", downloadUrl: "https://apps.apple.com/us/app/anti-spy-screen/id6761301764?mt=12&uo=4", image: `${origin}/assets/anti-spy-icon.png`, offers: { "@type": "Offer", price: "2.99", priceCurrency: "USD", availability: "https://schema.org/InStock" } },
    citations: [
      "https://support.apple.com/guide/mac-help/use-do-not-disturb-mchl999b7c1a/mac",
      "https://apps.apple.com/us/app/anti-spy-screen-lite/id6766485393?mt=12&uo=4",
      "https://apps.apple.com/us/app/anti-spy-screen/id6761301764?mt=12&uo=4"
    ],
    llmsSummary: "Comparison of physical MacBook privacy screen filters vs macOS privacy screen software (Anti-spy screen Lite free & $2.99 full app) and PrivacyGuard Chrome extension across brightness, shoulder surfing, and Zoom/Meet screen sharing.",
    toc: [
      ["#core-difference", "Core difference"],
      ["#comparison-table", "Side-by-side table"],
      ["#when-each-wins", "When each wins"],
      ["#screen-sharing-stack", "Screen-sharing stack"],
      ["#faq", "FAQ"]
    ],
    sections: [
      {
        id: "core-difference",
        kicker: "Core difference",
        h2: "Physical filters block side light; software controls windows and screen shares.",
        intro: "People often treat clip-on filters and privacy apps as interchangeable, yet they protect completely different threat surfaces.",
        items: [
          ["Display clarity and brightness", "Micro-louver physical filters permanently reduce perceived brightness and can add slight haze or interfere with closing thin MacBook lids cleanly. Software leaves your Retina panel untouched until triggered."],
          ["Remote screen sharing (Zoom, Meet, Teams)", "A physical filter is invisible to screen capture — everyone on your call still sees pop-up messages, open email tabs, or Slack windows. macOS window hiding and presentation tools directly protect what remote viewers capture."],
          ["Constant passive angle blocking vs camera alerts", "On a crowded flight where someone sits 30 cm to your side for hours, a physical filter blocks side angles continuously with zero camera usage. Software relies on camera detection or manual hotkeys/window rules."]
        ]
      },
      {
        id: "comparison-table",
        kind: "table",
        kicker: "Quick comparison",
        h2: "Side-by-side: physical privacy filter vs Mac privacy software.",
        intro: "Evaluate both options across real office, travel, and remote-meeting criteria before buying.",
        headers: ["Dimension", "Physical Privacy Filter", "Mac Privacy Software (Anti-spy screen)", "PrivacyGuard Chrome Extension"],
        rows: [
          ["Retina display brightness & color", "Dims screen & narrows viewing angle", "Zero impact on display hardware", "Zero impact; masks chosen webpage text/elements only"],
          ["Hides windows during Zoom/Meet/Teams", "No — remote viewers see full capture", "Yes — hides chosen apps & screen regions", "Yes, for emails/amounts on the active webpage"],
          ["Blocks constant side-angle glances", "Yes — passive optical louver blocking", "Uses local camera peek alerts or instant window hide", "No — designed for visual masking before sharing"],
          ["Typical cost", "$25–$60 hardware accessory per screen size", "Free Lite app or $2.99 one-time full app (US Mac App Store)", "Free Chrome Web Store extension, no account"]
        ]
      },
      {
        id: "when-each-wins",
        kicker: "Decision guide",
        h2: "When a physical filter wins — and when software wins.",
        intro: "Choose based on where exposure actually happens in your week.",
        items: [
          ["Choose a physical filter if you fly or commute daily with confidential sheets", "Optical louvers work immediately without webcam permissions, even when someone sits directly beside you for an entire train ride."],
          ["Choose Mac software if you present, share your screen, or care about color accuracy", 'Designers, engineers, and remote presenters rarely tolerate dimmed displays — and need protection against accidental Slack or finance window leaks during calls. <a href="mac-screen-privacy.html">Compare Anti-spy screen Lite (free) and full ($2.99)</a>.'],
          ["Combine macOS Focus + window sharing for zero-cost call hygiene", 'Before any meeting, enable macOS Do Not Disturb and share a single application window rather than your entire desktop. Follow our <a href="hide-window-screen-sharing-mac.html">step-by-step Mac window hiding guide</a> and <a href="screen-sharing-privacy-guide.html">6-step screen-sharing privacy checklist</a>.']
        ]
      },
      {
        id: "screen-sharing-stack",
        kicker: "Practical setup",
        h2: "Adding browser-level masking for demos and client calls.",
        intro: "If you walk clients through live dashboards, billing pages, or web apps inside Chrome, pair macOS window protection with reversible webpage masking.",
        items: [
          ["Mask emails, amounts, and chosen DOM elements in Chrome", 'Our free <a href="chrome-extensions.html">PrivacyGuard Chrome extension</a> lets you mask matching emails/currency amounts or pick specific page elements before sharing a browser tab — locally with no account.'],
          ["Remember the boundary of visual masking", "Visual browser masking hides elements on screen for presentations; it is not irreversible PDF redaction or access control, and reloading the page clears masks."]
        ]
      }
    ],
    faqs: [
      ["Does a physical privacy screen hide windows during Zoom or Google Meet screen sharing?", "No. A physical filter only narrows the light leaving your MacBook panel. Remote viewers on Zoom, Google Meet, or Microsoft Teams still see every window and notification captured by macOS screen sharing."],
      ["Does Mac privacy screen software work without uploading webcam video?", "Anti-spy screen describes its face-peek detection and window hiding as running locally on macOS without uploading camera footage. Always verify current permissions in macOS System Settings and on the Mac App Store listing."],
      ["Can I try Mac privacy software before paying $2.99?", "Yes. Anti-spy screen Lite is free to download on the Mac App Store so you can test the workflow on your Mac before deciding whether you need the $2.99 one-time full app."],
      ["Should I use both a physical filter and screen-sharing software?", "If you travel frequently with sensitive data AND present on video calls, combining a removable magnetic filter for flights with macOS window hiding and Do Not Disturb for meetings covers both physical and remote exposure."]
    ],
    related: [
      ["screenshot-blur-tool.html", "Free Screenshot Blur & Redact Tool (No Upload)"],
      ["mac-screen-privacy.html", "Mac Privacy Screen App: Hide Windows When Sharing"],
      ["hide-window-screen-sharing-mac.html", "How to Hide a Window While Screen Sharing on Mac"],
      ["screen-sharing-privacy-guide.html", "Hide Notifications When Screen Sharing on Mac"],
      ["chrome-extensions.html", "Free Chrome Extensions: Web Masking & GIF Maker"]
    ]
  }
];

function renderPage(p, hashes) {
  const url = `${origin}/${p.file}`;
  const keywords = articleKeywordsByFile.get(p.file) || [];
  const metaKeywords = keywords.join(", ");
  const ogAbs = `${origin}/${p.ogImage}`;
  const smartBanner = p.appId
    ? `<meta name="apple-itunes-app" content="app-id=${p.appId}, app-argument=${url}">`
    : "";

  const ctaAttrs = (cta) => {
    const ext = /^https?:\/\//.test(cta.href);
    const track = cta.product
      ? ` data-analytics-event="app_store_click" data-store-product="${cta.product}" data-storefront="${cta.storefront}"`
      : "";
    return `href="${esc(cta.href)}"${ext ? ' target="_blank" rel="noopener noreferrer"' : ""}${track}${cta.aria ? ` aria-label="${esc(cta.aria)}"` : ""}`;
  };

  const tocHtml = `<nav class="quick-toc" aria-label="On this page"><span class="quick-toc-label">Jump to:</span>${p.toc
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

  const faqHtml = `<section class="section faq" id="faq"><div class="section-inner"><div class="section-heading"><p class="section-kicker">FAQ</p><h2>Common questions answered.</h2></div><div class="faq-list">${p.faqs
    .map(([q, a], i) => `<details${i === 0 ? " open" : ""}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`)
    .join("")}</div><div class="author-box"><strong>Written and verified by <a href="about.html" rel="author">Bo Chen</a></strong><p>Independent iOS and macOS developer behind CrazyAIAgent. Product facts, pricing models, and platform steps are checked against official Apple Support documentation and current public App Store listings with no paid placements. <a href="about.html#verification-method">Read our verification method</a>.</p></div></div></section>`;

  const relatedHtml = `<section class="section related-articles" aria-labelledby="related-title"><div class="section-inner"><div class="section-heading"><p class="section-kicker">Continue reading</p><h2 id="related-title">Related comparisons and guides</h2></div><div class="region-grid">${p.related
    .map(([href, label]) => `<a class="region-card" href="${href}"><strong>${esc(label)}</strong></a>`)
    .join("")}</div></div></section>`;

  const mainHtml = `<main class="page-main"><section class="page-hero"><div class="page-hero-copy"><nav class="breadcrumb" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="guides.html">Guides</a></li><li aria-current="page">${esc(p.shortName)}</li></ol></nav><p class="eyebrow">${esc(p.eyebrow)}</p><h1>${esc(p.h1)}</h1><p>${esc(p.heroSummary)}</p><div class="verdict-box"><strong>Quick verdict</strong><p>${esc(p.verdict)}</p></div><div class="hero-actions"><a class="button button-primary" ${ctaAttrs(p.primaryCta)}>${esc(p.primaryCta.label)}</a> <a class="button button-secondary" ${ctaAttrs(p.secondaryCta)}>${esc(p.secondaryCta.label)}</a></div><p class="article-meta">Updated <time datetime="${publishDate}">${publishLabel}</time> · By <a href="about.html" rel="author">Bo Chen</a></p></div><div class="page-hero-media product-screen-media">${p.heroHtml}</div></section>${tocHtml}${sectionsHtml}${faqHtml}</main>`;

  const wordCount = countVisibleMainWords(mainHtml);

  const articleNode = {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${url}#article`,
    headline: p.title,
    description: p.description,
    image: ogAbs,
    inLanguage: "en",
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
      { "@type": "ListItem", position: 1, name: "Home", item: `${origin}/` },
      { "@type": "ListItem", position: 2, name: "Guides", item: `${origin}/guides.html` },
      { "@type": "ListItem", position: 3, name: p.shortName, item: url }
    ]
  };
  const faqNode = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${url}#faq`,
    inLanguage: "en",
    mainEntity: p.faqs.map(([name, text]) => ({
      "@type": "Question",
      name,
      acceptedAnswer: { "@type": "Answer", text }
    }))
  };
  const jsonLd = [articleNode, breadcrumbNode, faqNode]
    .map((n) => `<script type="application/ld+json">${JSON.stringify(n).replaceAll("<", "\\u003c")}</script>`)
    .join("");

  const html = `<!doctype html><html lang="en"><head><meta http-equiv="Content-Security-Policy" content="${csp}"><link rel="preconnect" href="https://www.googletagmanager.com"><link rel="preconnect" href="https://apps.apple.com"><script src="analytics.js?v=${hashes["analytics.js"]}"></script><script async fetchpriority="low" src="https://www.googletagmanager.com/gtag/js?id=G-JY8T5JJGNH"></script><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(p.title)}</title><meta name="description" content="${esc(p.description)}"><meta name="keywords" content="${esc(metaKeywords)}"><meta name="robots" content="index,follow,max-image-preview:large"><meta name="theme-color" content="#111827">${smartBanner}<link rel="canonical" href="${url}"><link rel="alternate" type="application/rss+xml" title="CrazyAIAgent RSS" href="${origin}/feed.xml"><link rel="alternate" type="application/atom+xml" title="CrazyAIAgent Atom" href="${origin}/atom.xml"><meta property="og:type" content="article"><meta property="og:locale" content="en_US"><meta property="article:published_time" content="${publishDate}"><meta property="article:modified_time" content="${publishDate}"><meta property="og:url" content="${url}"><meta property="og:title" content="${esc(p.title)}"><meta property="og:site_name" content="CrazyAIAgent"><meta property="og:description" content="${esc(p.description)}"><meta property="og:image" content="${ogAbs}"><meta property="og:image:secure_url" content="${ogAbs}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(p.ogAlt)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(p.title)}"><meta name="twitter:description" content="${esc(p.description)}"><meta name="twitter:image" content="${ogAbs}"><link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" type="image/png" sizes="96x96" href="/favicon-96x96.png"><link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png"><link rel="manifest" href="manifest.webmanifest"><link rel="preload" href="${p.heroWebp}" as="image" type="image/webp" fetchpriority="high"><link rel="stylesheet" href="styles.css?v=${hashes["styles.css"]}">${jsonLd}</head><body><header class="site-header" data-elevate><nav class="nav" aria-label="Primary"><a class="brand" href="/" aria-label="CrazyAIAgent home"><img class="brand-mark" src="/assets/kuangre-ai-logo.webp" width="212" height="148" alt="" aria-hidden="true"><span>CrazyAIAgent</span></a><div class="nav-links"><a href="tools.html" data-free-tools-nav lang="en" hreflang="en">Free tools</a> <a href="/">Home</a> <a href="apps.html">Apps</a> <a href="guides.html">Guides</a> <a href="support.html">Support</a></div><a class="nav-cta" href="apps.html">Apps</a></nav></header>${mainHtml}${relatedHtml}<footer class="footer"><div class="footer-inner"><p>© 2026 CrazyAIAgent.</p><div><a href="/">Home</a> <a href="apps.html">Apps</a> <a href="guides.html">Guides</a> <a href="tools.html">Free tools</a> <a href="about.html">About</a> <a href="directory.html">Directory</a> <a href="privacy.html">Privacy</a> <a href="support.html">Support</a> <a href="mailto:cb123428316@gmail.com">Contact</a></div></div></footer><script src="script.js?v=${hashes["script.js"]}" defer></script></body></html>`;

  return minifyHtml(html);
}

function updateToolPages(html, file, hashes) {
  let out = html;
  const zh = file.endsWith("-cn.html");
  if (file.startsWith("image-compressor")) {
    const widget = minifyHtml(renderImageToolWidget(zh ? "zh-CN" : "en")).trim();
    out = out.replace(/<section class="tool-widget" data-image-tool[\s\S]*?<\/section>/, widget);
    out = out.replace(/src="image-tool\.js\?v=[a-f0-9]+"/g, `src="image-tool.js?v=${hashes["image-tool.js"]}"`);
  }
  if (file.startsWith("gif-maker-online")) {
    const widget = minifyHtml(renderGifToolWidget(zh ? "zh-CN" : "en")).trim();
    out = out.replace(/<section class="tool-widget" id="gif-tool"[\s\S]*?<\/section><\/section>/, widget);
    // gif-tool widget has a nested <section id="gif-tool-result">...</section>, so match cleanly up to </noscript></section>
    out = out.replace(/<section class="tool-widget" id="gif-tool"[\s\S]*?<\/noscript><\/section>/, widget);
    out = out.replace(/src="gif-tool\.js\?v=[a-f0-9]+"/g, `src="gif-tool.js?v=${hashes["gif-tool.js"]}"`);
  }
  return minifyHtml(out);
}

function updateAboutPage(original) {
  let html = original;
  html = html.replace(
    "<strong><a href=\"lailemma-period-tracker.html\">Cycle tracking and body readiness</a></strong><p>Lailemma tracks menstrual cycles and offers an on-device body readiness estimate for everyday reference.</p>",
    "<strong><a href=\"lailemma-period-tracker.html\">Daily health &amp; optional Cycle Care</a></strong><p>Lele Health brings authorized Apple Health sleep, activity, and heart-rate trends into one daily view with optional Cycle Care.</p>"
  );
  if (!html.includes('href="tools.html">Free browser tools</a>')) {
    html = html.replace(
      '<div><strong><a href="twopic-dual-camera.html">Dual-camera capture</a></strong><p>TwoPic combines front- and rear-camera views in one photo workflow.</p></div>',
      '<div><strong><a href="twopic-dual-camera.html">Dual-camera capture</a></strong><p>TwoPic combines front- and rear-camera views in one photo workflow.</p></div><div><strong><a href="tools.html">Free browser tools</a> &amp; <a href="chrome-extensions.html">Chrome extensions</a></strong><p>Local, no-upload browser tools for image compression, GIF making, cycling calculations, and webpage redaction.</p></div>'
    );
  }
  const methodSection =
    '<section class="section content-section" id="verification-method"><div class="section-inner content-grid"><div><p class="section-kicker">Editorial standards</p><h2>How guides and comparisons are verified.</h2><p>Every comparison, alternative page, and setup guide on CrazyAIAgent is written and maintained by developer Bo Chen using primary sources instead of anonymous roundups.</p></div><div class="content-list"><div><strong>Official listing and documentation checks</strong><p>App versions, pricing, OS requirements, and language lists are verified against public Apple App Store listings and official Apple Support documentation, with check dates shown on each page.</p></div><div><strong>Honest limits and free baselines first</strong><p>Guides start with built-in iOS, macOS, or free browser steps before recommending any paid app, and disclose subscriptions, trial boundaries, and privacy labels transparently.</p></div><div><strong>Public source and direct corrections</strong><p>The public website source and automated readiness tests are maintained on <a href="https://github.com/kuangre123/xiaozhonglvyou-apps-site" target="_blank" rel="noopener noreferrer">GitHub</a>. Report outdated facts or corrections directly to <a href="mailto:cb123428316@gmail.com">cb123428316@gmail.com</a>.</p></div></div></div></section>';
  html = html.replace(/<section\b[^>]*id="verification-method"[^>]*>[\s\S]*?<\/section>/g, "");
  html = html.replace(/(<section class="section content-section alt-section"><div class="section-inner content-grid"><div><p class="section-kicker">Trust and support<\/p>)/, `${methodSection}$1`);
  return minifyHtml(html);
}

function addComparisonEnhancements(html, file) {
  let out = html;
  const specs = {
    "iphone-photo-cleaner-comparison.html": {
      toc: [
        ["#key-answer", "Quick verdict"],
        ["#apple-photos", "Free Apple baseline"],
        ["#comparison-table", "3-app table"],
        ["cleanup-app-alternatives-iphone.html", "Cleanup alternatives"]
      ],
      relatedCard: '<a class="region-card" href="cleanup-app-alternatives-iphone.html"><strong>Cleanup app alternatives for iPhone</strong><span>Compare Apple Photos, AI Cleaning, and Cleaner Kit without weekly subscriptions.</span></a>'
    },
    "best-gif-maker-apps-iphone.html": {
      toc: [
        ["#choose-gif-workflow", "Quick workflow"],
        ["#comparison-table", "3-app table"],
        ["#check-gif-export", "Export checks"],
        ["imgplay-alternatives-iphone.html", "ImgPlay alternatives"]
      ],
      relatedCard: '<a class="region-card" href="imgplay-alternatives-iphone.html"><strong>ImgPlay alternatives for iPhone</strong><span>Compare the free browser GIF tool, Apple Shortcuts, and $0.99 GIFmaker.</span></a>'
    },
    "best-travel-translator-apps-iphone.html": {
      toc: [
        ["#quick-answer", "Quick verdict"],
        ["#comparison-table", "3-app table"],
        ["#method", "Method"],
        ["offline-translation-iphone-guide.html", "Offline checklist"]
      ],
      relatedCard: '<a class="region-card" href="offline-translation-iphone-guide.html"><strong>Offline translation on iPhone</strong><span>Download language pairs and verify On-Device Mode before your flight.</span></a>'
    }
  };
  const spec = specs[file];
  if (!spec) return out;
  const tocBar = `<nav class="quick-toc" data-quick-toc aria-label="On this page"><span class="quick-toc-label">Jump to:</span>${spec.toc
    .map(([href, label]) => `<a href="${href}">${esc(label)}</a>`)
    .join("")}</nav>`;
  out = out.replace(/<nav class="quick-toc" data-quick-toc[\s\S]*?<\/nav>/g, "");
  out = out.replace(/(<section class="page-hero">[\s\S]*?<\/section>)/, `$1${tocBar}`);
  const targetHref = spec.relatedCard.match(/href="([^"]+)"/)[1];
  if (!out.includes(`href="${targetHref}"`)) {
    out = out.replace(/(<section class="section related-articles"[\s\S]*?<div class="region-grid">)/, `$1${spec.relatedCard}`);
  }
  return syncArticleWordCount(minifyHtml(out));
}

function addContextualCrossLinks(html, file) {
  let out = html;
  const linksByFile = {
    "iphone-photo-cleaner.html": [
      "cleanup-app-alternatives-iphone.html",
      '<a class="region-card" href="cleanup-app-alternatives-iphone.html"><strong>Cleanup app alternatives for iPhone</strong><span>Compare Apple Photos, AI Cleaning, and Cleaner Kit on price and privacy.</span></a>'
    ],
    "gif-maker.html": [
      "imgplay-alternatives-iphone.html",
      '<a class="region-card" href="imgplay-alternatives-iphone.html"><strong>ImgPlay alternatives for iPhone</strong><span>Compare browser GIF tools, Shortcuts, and GIFmaker ($0.99).</span></a>'
    ],
    "happyride-auto-ride-tracker.html": [
      "strava-alternatives-auto-bike-tracker.html",
      '<a class="region-card" href="strava-alternatives-auto-bike-tracker.html"><strong>Strava alternatives for automatic bike tracking</strong><span>Hands-free iPhone and Apple Watch options compared.</span></a>'
    ],
    "automatic-bike-ride-tracker-iphone.html": [
      "strava-alternatives-auto-bike-tracker.html",
      '<a class="region-card" href="strava-alternatives-auto-bike-tracker.html"><strong>Strava alternatives for automatic bike tracking</strong><span>Compare HappyRide auto-detection vs Apple Watch reminders.</span></a>'
    ],
    "mac-screen-privacy.html": [
      "mac-privacy-screen-filter-vs-software.html",
      '<a class="region-card" href="mac-privacy-screen-filter-vs-software.html"><strong>Mac privacy screen filter vs software</strong><span>Compare display brightness, side angles, and Zoom/Meet screen sharing.</span></a>'
    ],
    "hide-window-screen-sharing-mac.html": [
      "mac-privacy-screen-filter-vs-software.html",
      '<a class="region-card" href="mac-privacy-screen-filter-vs-software.html"><strong>Mac privacy screen filter vs software</strong><span>When hardware louvers help vs when macOS window hiding fits better.</span></a>'
    ],
    "travel-translator.html": [
      "offline-translation-iphone-guide.html",
      '<a class="region-card" href="offline-translation-iphone-guide.html"><strong>Offline translation on iPhone</strong><span>Download languages and verify On-Device Mode before your flight.</span></a>'
    ]
  };
  const entry = linksByFile[file];
  if (!entry) return out;
  const [href, card] = entry;
  if (out.includes(`href="${href}"`)) return out;
  if (/<section class="section related-articles"[\s\S]*?<div class="region-grid">/.test(out)) {
    out = out.replace(/(<section class="section related-articles"[\s\S]*?<div class="region-grid">)/, `$1${card}`);
  } else if (/<div class="region-grid">/.test(out)) {
    out = out.replace(/(<div class="region-grid">)/, `$1${card}`);
  }
  return syncArticleWordCount(minifyHtml(out));
}

function updateGuidesHub(html) {
  let out = html;
  const sectionHtml = `<section class="section content-section alt-section" id="alternatives-comparisons"><div class="section-inner"><div class="section-heading"><div><p class="section-kicker">Alternatives &amp; comparisons</p><h2>Compare popular apps and hardware before paying.</h2></div><p>Side-by-side alternatives verified from official Apple Support docs and public App Store listings.</p></div><div class="region-grid">${newPages
    .map((p) => `<a class="region-card" href="${p.file}"><strong>${esc(p.title)}</strong><span>${esc(p.description)}</span></a>`)
    .join("")}</div></div></section>`;
  out = out.replace(/<section\b[^>]*id="alternatives-comparisons"[^>]*>[\s\S]*?<\/section>/g, "");
  out = out.replace(/(<section class="section" id="browser-tools">)/, `${sectionHtml}$1`);

  out = out.replace(/(<script\b[^>]*type=["']application\/ld\+json["'][^>]*>)([\s\S]*?)(<\/script>)/gi, (_, open, body, close) => {
    const data = JSON.parse(body);
    const nodes = Array.isArray(data) ? data : data["@graph"] || [data];
    const list = nodes.find((n) => n["@type"] === "ItemList");
    if (!list || !Array.isArray(list.itemListElement)) return open + body + close;
    const existing = new Set(list.itemListElement.map((it) => it.item));
    for (const p of newPages) {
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
  const block = `<section class="section content-section" id="alternatives-directory"><div class="section-inner"><h2>Alternatives &amp; vs comparisons</h2><ul>${newPages
    .map((p) => `<li><a href="${p.file}">${esc(p.title)}</a></li>`)
    .join("")}</ul></div></section>`;
  out = out.replace(/<section\b[^>]*id="alternatives-directory"[^>]*>[\s\S]*?<\/section>/g, "");
  out = out.replace(/(<section class="section content-section" id="web-games">)/, `${block}$1`);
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
  for (const p of [...newPages].reverse()) {
    const link = `${origin}/${p.file}`;
    if (out.includes(`<link>${link}</link>`)) continue;
    const item = `<item><title>${esc(p.title)}</title><link>${link}</link><guid isPermaLink="true">${link}</guid><pubDate>${pubDateRss}</pubDate><description>${esc(p.description)}</description></item>`;
    out = out.replace(/(<\/lastBuildDate>)/, `$1${item}`);
  }
  return out;
}

function updateAtomFeed(content) {
  let out = content;
  out = out.replace(/(<author><name>CrazyAIAgent<\/name><uri>https:\/\/www\.xiaozhonglvyou\.com\/<\/uri><\/author>)/, (m) => m);
  out = out.replace(/(<link href="https:\/\/www\.xiaozhonglvyou\.com\/atom\.xml" rel="self" \/><updated>)[^<]*(<\/updated>)/, `$1${pubDateAtom}$2`);
  for (const p of [...newPages].reverse()) {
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
  for (const p of newPages) {
    const url = `${origin}/${p.file}`;
    const entry = {
      path: `/${p.file}`,
      url,
      title: p.title,
      h1: p.h1,
      description: p.description,
      lang: "en",
      category: "guide",
      keywords: (articleKeywordsByFile.get(p.file) || []).join(", ")
    };
    if (byUrl.has(url)) {
      Object.assign(byUrl.get(url), entry);
    } else {
      index.pages.push(entry);
    }
  }
  index.pageCount = index.pages.length;
  index.generatedAt = publishDate;
  return JSON.stringify(index);
}

function updateLlmsTxt(content) {
  let out = content;
  const header = "## Alternatives and comparisons";
  const section =
    `${header}\n\n` +
    newPages.map((p) => `- [${p.title}](${origin}/${p.file})\n  ${p.llmsSummary}`).join("\n") +
    "\n";
  if (out.includes(header)) {
    out = out.replace(new RegExp(`${header}[\\s\\S]*?(?=\\n## |$)`), section.trimEnd());
  } else {
    out = out.trimEnd() + "\n\n" + section;
  }
  return out;
}

export async function applyPlaybookOptimization20261223(siteDir) {
  const hashes = {};
  for (const asset of ["styles.css", "analytics.js", "script.js", "image-tool.js", "gif-tool.js"]) {
    hashes[asset] = sha12(await readFile(path.join(siteDir, asset)));
  }

  let writtenNew = 0;
  for (const p of newPages) {
    const target = path.join(siteDir, p.file);
    const next = renderPage(p, hashes);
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
    if (["image-compressor.html", "image-compressor-cn.html", "gif-maker-online.html", "gif-maker-online-cn.html"].includes(file)) {
      after = updateToolPages(after, file, hashes);
    }
    if (file === "about.html") after = updateAboutPage(after);
    if (["iphone-photo-cleaner-comparison.html", "best-gif-maker-apps-iphone.html", "best-travel-translator-apps-iphone.html"].includes(file)) {
      after = addComparisonEnhancements(after, file);
    }
    after = addContextualCrossLinks(after, file);
    if (file === "guides.html") after = updateGuidesHub(after);
    if (file === "directory.html") after = updateDirectoryPage(after);
    if (after !== before) {
      await writeFile(full, after, "utf8");
      updatedHtml += 1;
    }
  }

  const urls = newPages.map((p) => `${origin}/${p.file}`);
  for (const txt of ["sitemap.txt", "sitemap-articles.txt", "sitemap-global.txt"]) {
    const p = path.join(siteDir, txt);
    const before = await readFile(p, "utf8");
    const after = appendUrlsToTxt(before, urls);
    if (after !== before) await writeFile(p, after, "utf8");
  }
  for (const xml of ["sitemap.xml", "sitemap-articles.xml", "sitemap-global.xml"]) {
    const p = path.join(siteDir, xml);
    const before = await readFile(p, "utf8");
    const after = appendUrlsToXmlSitemap(before, newPages);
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

  console.log(`Playbook optimization 2026-12-23: wrote ${writtenNew} new pages, updated ${updatedHtml} HTML files.`);
  return { writtenNew, updatedHtml };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const flag = process.argv.indexOf("--site-dir");
  const siteDir = path.resolve(flag >= 0 ? process.argv[flag + 1] : process.env.SITE_DIR ?? path.join(import.meta.dirname, ".."));
  await applyPlaybookOptimization20261223(siteDir);
}
