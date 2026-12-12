import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const decode = (s) => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const stripTags = (s) => decode(s.replace(/<[^>]*>/g, "")).replace(/\s+/g, " ").trim();
const pages = {
  "index.html": {
    "title": "Privacy-First iPhone & Mac Apps by CrazyAIAgent",
    "description": "Nine privacy-first iPhone and Mac apps: photo cleaner, GIF maker, travel translator, ride tracker and more, plus free browser tools.",
    "h1": "Private iPhone and Mac apps that each do one job well"
  },
  "apps.html": {
    "title": "All 9 iPhone & Mac Apps | CrazyAIAgent",
    "description": "Every CrazyAIAgent app in one place: photo cleanup, GIFs, translation, rides, health, Markdown notes, dual camera and Mac screen privacy.",
    "h1": "All CrazyAIAgent apps for iPhone and Mac"
  },
  "iphone-photo-cleaner.html": {
    "title": "iPhone Photo Cleaner App: Find Duplicates & Free Space",
    "description": "AI Cleaning finds duplicate and similar photos, screenshots, blurry shots and large videos on iPhone. Review before you delete. Photos stay on your device.",
    "h1": "iPhone photo cleaner: find duplicates and free up space"
  },
  "iphone-photo-cleaner-comparison.html": {
    "title": "Best Photo Cleaner Apps for iPhone (2026): 3 Compared",
    "description": "AI Cleaning, Cleanup and Cleaner Kit compared on duplicates, free limits, privacy and price, with Apple Photos as the free baseline.",
    "h1": "Best photo cleaner apps for iPhone, compared"
  },
  "private-ai-photo-cleaner.html": {
    "title": "Are Photo Cleaner Apps Safe? 5 Privacy Checks",
    "description": "Before giving a cleaner app your photo library, check five things: on-device AI, uploads, the App Store privacy label, tracking SDKs and deletion control.",
    "h1": "Are photo cleaner apps safe? 5 checks before you grant access"
  },
  "duplicate-photo-cleaner-guide.html": {
    "title": "How to Delete Duplicate Photos on iPhone (2026)",
    "description": "Use the built-in Duplicates album first, then an app for similar shots. Step-by-step, with what to keep and what is safe to delete.",
    "h1": "How to find and delete duplicate photos on iPhone"
  },
  "iphone-storage-cleanup-guide.html": {
    "title": "iPhone Storage Full? What to Delete First",
    "description": "See how much space photos and videos use, merge duplicates, keep originals in iCloud and clear the biggest items first without losing photos you want.",
    "h1": "iPhone storage full: what to delete first"
  },
  "gif-maker.html": {
    "title": "GIF Maker App for iPhone: Video & Live Photo to GIF",
    "description": "GIFmaker turns videos, photos and Live Photos into GIFs on iPhone, with per-frame timing, captions, reverse and boomerang.",
    "h1": "Make GIFs on iPhone from videos, photos and Live Photos"
  },
  "gif-maker-online.html": {
    "title": "Free Online GIF Maker and Resizer",
    "description": "Make a GIF from a video or images in your browser, or resize an existing GIF for chat, email or the web. No upload or signup.",
    "h1": "Free online GIF maker and resizer"
  },
  "make-gif-on-iphone-guide.html": {
    "title": "How to Make a GIF on iPhone in 5 Steps",
    "description": "Turn a video or Live Photo into a GIF on iPhone, with and without an app, and keep the file small enough to send.",
    "h1": "How to make a GIF on iPhone"
  },
  "best-gif-maker-apps-iphone.html": {
    "title": "Best GIF Maker Apps for iPhone (2026)",
    "description": "The GIF maker apps worth installing on iPhone, compared on video import, text, file size, watermarks and price.",
    "h1": "Best GIF maker apps for iPhone"
  },
  "travel-translator.html": {
    "title": "Travel Translator App for iPhone: Voice & Camera",
    "description": "Translate menus, signs and conversations on your trip with voice and camera translation and ready-made travel phrases.",
    "h1": "Translate menus, signs and conversations when you travel"
  },
  "best-travel-translator-apps-iphone.html": {
    "title": "Best Translator Apps for Travel on iPhone (2026)",
    "description": "Travel translator apps compared on camera translation, conversation mode, offline use and price.",
    "h1": "Best translator apps for travel on iPhone"
  },
  "happyride-auto-ride-tracker.html": {
    "title": "HappyRide: Auto Bike Ride Tracker for iPhone & Watch",
    "description": "HappyRide detects rides, walks and runs on its own and saves them to Apple Health, so you never forget to press start.",
    "h1": "HappyRide tracks your rides automatically"
  },
  "automatic-bike-ride-tracker-iphone.html": {
    "title": "How to Track Bike Rides Automatically on iPhone",
    "description": "Log bike rides without pressing start: compare Apple Workout reminders with HappyRide automatic tracking, with or without Apple Watch.",
    "h1": "How to track bike rides automatically on iPhone"
  },
  "cycling-speed-calculator.html": {
    "title": "Cycling Speed Calculator: Speed, Time & Distance",
    "description": "Work out average cycling speed, ride time or distance from the other two. Free, in your browser, km and miles.",
    "h1": "Cycling speed, time and distance calculator"
  },
  "mac-screen-privacy.html": {
    "title": "Mac Privacy Screen App: Hide Windows When Sharing",
    "description": "Anti-spy screen hides sensitive windows and notifications on your Mac during screen sharing, presentations and in open offices.",
    "h1": "Keep private windows hidden on your Mac"
  },
  "inkstone-markdown-notes.html": {
    "title": "Markdown Notes App for iPhone: Plain Files in iCloud",
    "description": "Inkstone writes plain Markdown files to iCloud Drive, with backlinks, search and export, so your notes stay yours.",
    "h1": "Markdown notes on iPhone, saved as plain files"
  },
  "lailemma-period-tracker.html": {
    "title": "Lele Health: Sleep, Activity & Heart Rate Journal",
    "description": "Lele Health brings your sleep, activity and heart-rate records into one daily view on iPhone, with a journal and optional Cycle Care.",
    "h1": "Your daily health records in one view"
  },
  "twopic-dual-camera.html": {
    "title": "Dual Camera App for iPhone: Front & Back at Once",
    "description": "TwoPic records the front and back cameras at the same time, in picture-in-picture or split screen.",
    "h1": "Shoot with the front and back cameras at once"
  },
  "image-compressor.html": {
    "title": "Free Image Compressor & Resizer (JPG, PNG, WebP)",
    "description": "Shrink and resize JPG, PNG and WebP images in your browser for email, websites and chat.",
    "h1": "Free image compressor and resizer"
  }
};

test("batch 2 pages carry the new title, meta description and H1", () => {
  for (const [file, want] of Object.entries(pages)) {
    const html = readFileSync(file, "utf8");
    assert.equal(decode(html.match(/<title>([\s\S]*?)<\/title>/)[1]), want.title, `${file} title`);
    assert.equal(decode(html.match(/<meta name="description" content="([^"]*)"/)[1]), want.description, `${file} description`);
    assert.equal(stripTags(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)[1]), want.h1, `${file} h1`);
    assert.ok(want.title.length <= 60, `${file} title length`);
    assert.ok(want.description.length <= 160, `${file} description length`);
  }
});

test("Simplified Chinese pages declare zh-CN to match their hreflang", () => {
  for (const file of ["iphone-photo-cleaner-cn.html", "travel-translator-cn.html", "mac-screen-privacy-cn.html", "ai-photo-classification-cn.html", "duplicate-photo-cleaner-cn.html", "ipad-photo-organizer-cn.html", "seedance-ai-tools-cn.html", "zh-cn.html"]) {
    assert.match(readFileSync(file, "utf8"), /<html lang="zh-CN"/, file);
  }
});

test("sitemaps no longer duplicate hreflang; the page heads carry it", () => {
  for (const file of ["sitemap.xml", "sitemap-cn.xml"]) {
    assert.doesNotMatch(readFileSync(file, "utf8"), /xhtml:link/, file);
  }
});
