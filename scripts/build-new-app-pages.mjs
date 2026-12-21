import { readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { leleHealthRelease } from "./lele-health-release-facts.mjs";

const siteDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const origin = "https://www.xiaozhonglvyou.com";
const assetVersions = {};
for (const [asset, file] of [["analytics", "analytics.js"], ["styles", "styles.css"], ["script", "script.js"]]) {
  assetVersions[asset] = createHash("sha256")
    .update(await readFile(path.join(siteDir, file)))
    .digest("hex")
    .slice(0, 12);
}
const lailemmaLanguages = [
  ["en", "lailemma-period-tracker.html", "English"],
  ["zh-CN", "lailemma-period-tracker-cn.html", "简体中文"],
  ["ja-JP", "lailemma-period-tracker-ja.html", "日本語"],
  ["de-DE", "lailemma-period-tracker-de.html", "Deutsch"],
  ["tr-TR", "lailemma-period-tr.html", "Türkçe"]
];

const labels = {
  en: { nav: "Primary", apps: "Apps", guides: "Guides", support: "Support", breadcrumb: "Breadcrumb", home: "Home", newTab: "opens in a new tab", screen: "Real product screen", preview: "Body Readiness screens", inside: "Inside the app", faq: "Common questions", before: "Before you download", directory: "Directory", privacy: "Privacy", checked: "Product details checked" },
  "zh-CN": { nav: "主导航", apps: "全部应用", guides: "使用指南", support: "支持", breadcrumb: "路径", home: "首页", newTab: "在新标签页打开", screen: "真实产品画面", preview: "身体准备度新版截图", inside: "应用截图", faq: "常见问题", before: "下载前先确认", directory: "网站目录", privacy: "隐私" },
  "ja-JP": { nav: "主なナビゲーション", apps: "アプリ", guides: "ガイド", support: "サポート", breadcrumb: "現在地", home: "ホーム", newTab: "新しいタブで開く", screen: "実際の画面", preview: "身体コンディションの画面", inside: "アプリの画面", faq: "よくある質問", before: "ダウンロード前に確認", directory: "サイトマップ", privacy: "プライバシー" },
  "de-DE": { nav: "Hauptnavigation", apps: "Apps", guides: "Ratgeber", support: "Support", breadcrumb: "Pfad", home: "Startseite", newTab: "öffnet einen neuen Tab", screen: "Produktansicht", preview: "Ansichten der Körperbereitschaft", inside: "In der App", faq: "Häufige Fragen", before: "Vor dem Download", directory: "Verzeichnis", privacy: "Datenschutz" },
  "tr-TR": { nav: "Ana gezinme", apps: "Uygulamalar", guides: "Rehberler", support: "Destek", breadcrumb: "Sayfa yolu", home: "Ana sayfa", newTab: "yeni sekmede açılır", screen: "Gerçek ürün ekranı", preview: "Body Readiness ekranları", inside: "Uygulama içinden", faq: "Sık sorulan sorular", before: "İndirmeden önce", directory: "Dizin", privacy: "Gizlilik" }
};

const products = [
  {
    file: "lailemma-period-tracker.html",
    lang: "en",
    ogLocale: "en_US",
    title: "Lele Health: Sleep, Activity & Heart Rate Journal",
    description: "Lele Health brings your sleep, activity and heart-rate records into one daily view on iPhone, with a journal and optional Cycle Care.",
    keywords: "Lele Health, Laleme, Lailemma, iPhone health tracker, Apple Health trends, readiness estimate, daily health journal, Cycle Care",
    kicker: "Daily health · iPhone and iPad",
    heading: "Your daily health records in one view",
    lead: "Lele Health, previously listed as Laleme and Lailemma, brings the health data you authorize into one place. Review sleep, activity, heart rate and body measurements, follow trends, and keep a daily journal. Cycle Care is an optional section.",
    icon: "lailemma-icon.webp",
    screenshots: [
      { file: "lailemma-readiness-home.webp", alt: "Earlier developer-supplied Chinese-language Laleme screen with a Body Readiness card", caption: "Earlier developer-supplied Chinese-language screen: a daily estimate. Not a version 2.1.0 interface preview." },
      { file: "lailemma-readiness-detail.webp", alt: "Earlier Chinese-language readiness view showing contributing health signals", caption: "Earlier developer-supplied Chinese-language screen: contributing signals. The current layout may differ." },
      { file: "lailemma-readiness-snapshot.webp", alt: "Earlier Chinese-language Health screen with a daily snapshot, cycle chart and metrics entry", caption: "Earlier developer-supplied Chinese-language screen: health context and cycle information. Cycle Care is optional in version 2.1.0." },
      { file: "lailemma-readiness-all-metrics.webp", alt: "Earlier Chinese-language list of health indicators grouped by category", caption: "Earlier developer-supplied Chinese-language screen: health categories. Available records depend on your data and permissions." }
    ],
    previewLabel: `App Store release ${leleHealthRelease.version}`,
    status: "The US, Egypt, Malaysia and Poland App Store records checked on October 23, 2026 list Lele Health 2.1.0. The screenshots below come from the earlier Chinese-language product presentation; they are not a new 2.1.0 interface preview. Listed interface languages are English, German, Japanese, Korean and Simplified Chinese.",
    checkedAt: leleHealthRelease.checkedDate,
    storeUrl: "https://apps.apple.com/us/app/id6775935474?uo=4",
    storeProduct: "lailemma-period-fertility",
    storeCountry: "us",
    storeLabel: "Get Lele Health on App Store",
    appName: leleHealthRelease.name,
    appCategory: "HealthApplication",
    operatingSystem: "iOS, iPadOS",
    softwareRequirements: `iOS ${leleHealthRelease.minimumIOS} or later`,
    softwareVersion: leleHealthRelease.version,
    price: "0",
    currency: "USD",
    appDescription: "Everyday health tracking with authorized Apple Health records, trends and a daily journal. Cycle Care is optional; readiness is an on-device wellness estimate, not an Apple score or medical diagnosis.",
    alternate: { file: "lailemma-period-tracker-cn.html", label: "简体中文", lang: "zh-CN" },
    sections: [
      {
        kicker: "Your daily overview",
        heading: "Review the health data you allow",
        intro: "Connect Apple Health to review available sleep, activity, heart-rate and body-measurement records on your device. What appears depends on the records available and the categories you authorize.",
        items: [
          ["Home overview", "Bring readiness, steps, sleep, resting heart rate, HRV, active energy and exercise time into a daily view, using the data available to the app."],
          ["Categories and individual records", "Browse health metrics by category and open individual records to see the information behind an overview."],
          ["Trends and a journal", "Review changes across 7, 30 or 90 days. Add your mood, symptoms and notes to a daily journal for personal context."]
        ]
      },
      {
        kicker: "Optional Cycle Care",
        heading: "Open cycle tools when you want them",
        intro: "Cycle Care is an optional area reached from the bottom of Home. The everyday health overview and journal are not limited to period tracking.",
        items: [
          ["Records and reminders", "Use the optional section for period records, predicted dates and reminders."],
          ["Cycle context", "Fertility tools and cycle analysis are available within Cycle Care. Their estimates are for personal reference and are not a medical diagnosis."],
          ["Choose your workflow", "Start with the health categories and journal you need; enter Cycle Care separately when those records are relevant to you."]
        ]
      },
      {
        kicker: "Permissions and estimates",
        heading: "Keep the data and its interpretation in context",
        intro: "The App Store description states that records stay local and health analysis runs on your device. Apple Health access is permission-based; review the categories you choose to share.",
        items: [
          ["A wellness estimate", "Readiness is Lele Health's daily wellness estimate. It is not an Apple readiness score and does not diagnose a condition."],
          ["Before downloading", "The checked version requires iOS 17.0 or later. Apple lists English, German, Japanese, Korean and Simplified Chinese; an English product page does not add other interface languages."],
          ["Current local listing", "Check your regional App Store for availability, compatibility and purchase conditions before installing. The October 23 check confirms public store records, not a device test of every screen."]
        ]
      }
    ],
    faqs: [
      ["Is Lele Health only a period tracker?", "No. Version 2.1.0 is presented as an everyday health tracker with authorized Apple Health records, trends and a daily journal. Cycle Care is optional and opens separately from Home."],
      ["Which release was checked?", "The public US, Egypt, Malaysia and Poland App Store records checked on October 23, 2026 list Lele Health 2.1.0. Check your local listing for newer updates and availability."],
      ["Does Lele Health calculate an Apple readiness score?", "No. Readiness is the app's on-device daily wellness estimate, not an Apple score or a medical diagnosis."],
      ["Are the screenshots from version 2.1.0?", "The images are developer-supplied Chinese-language screens from the earlier product presentation. They illustrate previous views and are not presented as a new 2.1.0 interface preview."],
      ["Which languages and permissions should I check?", "Apple lists English, German, Japanese, Korean and Simplified Chinese. Choose the Apple Health categories you want to authorize, and review current requirements in your local App Store."]
    ]
  },
  {
    "file": "lailemma-period-tracker-cn.html",
    "updatedAt": "2026-12-21",
    "lang": "zh-CN",
    "ogLocale": "zh_CN",
    "title": "Lele Health（来了么）｜睡眠、活动、心率与日常健康记录",
    "description": "Lele Health（曾用名 Laleme、来了么）整合已授权的 Apple 健康记录，查看睡眠、活动、心率、趋势和健康日记，提供可选周期关怀。",
    "keywords": "Lele Health, 来了么, Laleme, Lailemma, Apple健康, 睡眠记录, 心率记录, 健康日记, 身体准备度, 周期记录",
    "kicker": "日常健康 · iPhone、iPad 和 Apple Watch",
    "heading": "把睡眠、活动、心率和健康日记放在一起",
    "lead": "Lele Health 是面向日常健康记录的应用，曾用名 Laleme、Lailemma（来了么）。授权连接 Apple 健康后，可以查看可用的睡眠、活动、心率、身体测量数据和变化趋势，记录每日状态。周期关怀为可选功能。",
    "icon": "lailemma-icon.webp",
    "screenshots": [
      {
        "file": "lailemma-readiness-home.webp",
        "width": 520,
        "height": 1125,
        "alt": "早期来了么中文首页身体准备度界面",
        "caption": "开发者提供的较早中文界面示例：身体准备度。当前布局可能变化。"
      },
      {
        "file": "lailemma-readiness-detail.webp",
        "width": 520,
        "height": 1125,
        "alt": "早期身体准备度贡献信号界面",
        "caption": "较早界面示例：睡眠、HRV 等可用信号。"
      },
      {
        "file": "lailemma-readiness-snapshot.webp",
        "width": 520,
        "height": 1125,
        "alt": "早期日常健康快照与周期信息",
        "caption": "较早界面示例：健康快照与周期记录。"
      },
      {
        "file": "lailemma-readiness-all-metrics.webp",
        "width": 520,
        "height": 1125,
        "alt": "早期健康指标分类列表",
        "caption": "较早界面示例：健康指标分类。"
      }
    ],
    "previewLabel": "产品信息",
    "status": "Lele Health 已采用日常健康优先的产品定位。下方为开发者提供的早期中文截图，当前界面可能变化；中国大陆区商店可用性尚未重新确认，请按账户地区核对。",
    "visualTitle": "早期中文界面示例",
    "storeUrl": "https://apps.apple.com/us/app/id6775935474?uo=4",
    "storeProduct": "lailemma-period-fertility",
    "storeCountry": "us",
    "storeLabel": "查看美国区 App Store",
    "appName": "Lele Health",
    "entityName": "Lele Health",
    "identityFile": "lailemma-period-tracker.html",
    "alternateName": [
      "Laleme",
      "Lailemma",
      "来了么"
    ],
    "appCategory": "HealthApplication",
    "operatingSystem": "iOS, iPadOS, watchOS",
    "softwareRequirements": "iOS 17.0 或更高版本",
    "appDescription": "Lele Health（曾用名 Laleme、来了么）整合已授权的 Apple 健康记录，查看睡眠、活动、心率、趋势和健康日记，提供可选周期关怀。",
    "sections": [
      {
        "kicker": "日常健康",
        "heading": "每天查看自己的健康记录",
        "intro": "按你主动授权的 Apple 健康数据查看可用指标。显示内容取决于设备、记录和权限。",
        "items": [
          [
            "首页概览",
            "汇总睡眠、步数、静息心率、HRV、运动时间等可用数据，查看每日状态。"
          ],
          [
            "趋势记录",
            "查看 7、30 或 90 天的变化，浏览类别和单条记录。"
          ],
          [
            "健康日记",
            "记录心情、症状及每日笔记，帮助回顾日常状态。"
          ]
        ]
      },
      {
        "kicker": "设备配合",
        "heading": "Apple Watch 和周期关怀",
        "intro": "可选功能可以根据个人的设备及记录需求开启。",
        "items": [
          [
            "手表伴侣",
            "公开商店说明提供手表端可用健康指标和趋势查看。具体数据依赖设备、用户授权和同步。"
          ],
          [
            "周期关怀",
            "从首页中的独立入口使用经期记录、预测日期、提醒及周期分析。"
          ],
          [
            "本机分析",
            "商店说明指出记录保存在本机，健康分析在设备上运行。"
          ]
        ]
      },
      {
        "kicker": "功能边界",
        "heading": "身体准备度如何理解？",
        "intro": "身体准备度是应用基于可用授权数据生成的日常状态估算。",
        "items": [
          [
            "个体数据",
            "需要足够且可用的健康记录，缺少数据时不应将其当作已测量的信息。"
          ],
          [
            "日常参考",
            "结果用于日常健康记录和回顾，不能作为医疗诊断或运动安全判断。"
          ],
          [
            "安装前核对",
            "公开商店记录列出 iOS 17 或以上、简体中文及其他语言支持。当前兼容性和地区可用性以所在地区 App Store 为准。"
          ]
        ]
      }
    ],
    "faqs": [
      [
        "Lele Health 和来了么是同一个应用吗？",
        "是同一个应用的不同阶段名称。Lele Health 曾用名 Laleme、Lailemma（来了么），目前以日常健康记录为主要定位。"
      ],
      [
        "Lele Health 可以记录哪些健康信息？",
        "用户授权后可查看可用的睡眠、活动、心率和身体测量记录，以及趋势和日记。实际数据取决于设备及权限。"
      ],
      [
        "周期记录必须开启吗？",
        "周期关怀为可选功能，可以按自己的需求使用。"
      ],
      [
        "身体准备度是 Apple 官方分数吗？",
        "身体准备度由 Lele Health 根据可用授权数据估算，仅作日常参考；它不是 Apple 官方评分，也不能替代医疗诊断。"
      ],
      [
        "中国大陆区可以下载吗？",
        "本次未核实该地区当前可用性，请以 Apple 账户所在地区的商店显示为准。"
      ]
    ]
  },
  {
    file: "lailemma-period-tracker-ja.html",
    checkedAt: "2026-09-29",
    historicalNote: "このページは2026年9月29日に確認した2.0.7の紹介です。Lele Health 2.1.0の日常の健康管理と任意のCycle CareについてはEnglishページをご覧ください。",
    lang: "ja-JP",
    ogLocale: "ja_JP",
    title: "Laleme 生理日管理・妊活アプリ | 体調推定 2.0.7",
    description: "Laleme（旧Lailemma）で生理日と症状を記録。2.0.7では許可したAppleヘルスケアデータから身体コンディションを端末上で推定します。",
    keywords: "生理日管理アプリ, 生理周期 記録 iPhone, 排卵日 目安, 身体コンディション 推定, Laleme, Lailemma",
    kicker: "生理周期の記録 · iPhoneとiPad",
    heading: "Lalemeで生理周期と体調を記録する",
    lead: "生理日、症状、排卵の目安を一か所で確認できます。2.0.7では許可したヘルスケアデータを端末上で分析し、身体コンディションを推定します。",
    icon: "lailemma-icon.webp",
    screenshots: [
      { file: "lailemma-readiness-home.webp", alt: "中国語UIの今日の画面に表示された身体コンディション推定", caption: "開発者提供の画面。画像の表示言語は中国語です。" },
      { file: "lailemma-readiness-detail.webp", alt: "睡眠、心拍変動、周期の段階を説明する中国語UIの詳細画面", caption: "睡眠や心拍変動など、推定に使われた信号の内訳。" },
      { file: "lailemma-readiness-snapshot.webp", alt: "今日の健康スナップショット、周期チャート、全指標への入口を示す中国語UI", caption: "開発者提供の中国語UI。今日の健康データと周期チャートを表示します。" },
      { file: "lailemma-readiness-all-metrics.webp", alt: "バイタル、睡眠、活動に分類されたAppleヘルスケア指標の中国語一覧", caption: "開発者提供の中国語UI。利用可能な健康指標の一覧です。" }
    ],
    previewLabel: "公開版2.0.7で利用可能",
    status: "日本のApp StoreはLaleme 2.0.7を掲載しています。掲載画像は開発者提供の中国語UIで、実際のアプリ表示言語は日本語、英語、ドイツ語、簡体字中国語、韓国語です。",
    storeUrl: "https://apps.apple.com/jp/app/laleme-%E5%81%A5%E5%BA%B7%E8%A8%98%E9%8C%B2/id6775935474?uo=4",
    storeProduct: "lailemma-period-fertility",
    storeCountry: "jp",
    storeLabel: "日本のApp StoreでLalemeを見る",
    appName: "Laleme - 健康記録",
    appCategory: "HealthApplication",
    operatingSystem: "iOS, iPadOS",
    softwareRequirements: "iOS 17.0以降",
    softwareVersion: "2.0.7",
    price: "0",
    currency: "JPY",
    appDescription: "生理周期、症状、排卵の目安を記録。公開版2.0.7には端末上で計算する身体コンディション推定が含まれます。",
    sections: [
      {
        kicker: "現在の公開版",
        heading: "周期と毎日の変化をまとめて確認",
        intro: "日本のApp Storeの説明には、生理予測、排卵の目安、日々の症状記録、妊娠関連の表示、任意のAppleヘルスケア連携が掲載されています。予測値は医療上の判断には使わないでください。",
        items: [
          ["生理日と症状", "経血量、気分、症状、体温を記録し、周期の変化を振り返れます。"],
          ["妊活の目安", "排卵日や妊娠しやすい時期の推定を予定の参考にできます。避妊や診断の根拠にはなりません。"],
          ["言語とデータ", "App Storeの対応言語には日本語が含まれます。ヘルスケアへのアクセスは任意で、許可した項目を設定で管理できます。"]
        ]
      },
      {
        kicker: "公開版2.0.7の機能",
        heading: "身体コンディション推定の読み方",
        intro: "公開版2.0.7では、許可済みで実際に取得できる睡眠、心拍変動、安静時心拍数、手首温度、血中酸素、活動量、周期の段階などを参考に、その日の状態を端末上で推定します。掲載画像は中国語UIで撮影されています。",
        items: [
          ["数字だけに頼らない", "画面には0〜100の推定値と、睡眠や心拍変動などの寄与を一緒に表示します。"],
          ["Apple公式のスコアではない", "このアプリが端末上で計算した目安です。Appleが提供する準備度スコアではありません。"],
          ["健康上の注意", "病気の診断、運動可否の決定、医療相談の代わりには使えません。"]
        ]
      }
    ],
    faqs: [
      ["今ダウンロードすると身体コンディション機能を使えますか？", "はい。日本のApp Storeで公開中の2.0.7に含まれます。利用前に最新のストア情報をご確認ください。"],
      ["日本語の画面で使えますか？", "はい。App Storeの対応言語に日本語が含まれます。このページの掲載画像は中国語UIで撮影されたものです。"]
    ]
  },
  {
    file: "lailemma-period-tracker-de.html",
    checkedAt: "2026-09-29",
    historicalNote: "Diese Seite beschreibt Version 2.0.7 mit Stand vom 29. September 2026. Die aktuelle englische Seite erklärt Lele Health 2.1.0 für den Gesundheitsalltag und das optionale Cycle Care.",
    lang: "de-DE",
    ogLocale: "de_DE",
    title: "Laleme Zyklus-App | Körperbereitschaft Version 2.0.7",
    description: "Laleme (früher Lailemma) dokumentiert Zyklus und Symptome. Version 2.0.7 schätzt Körperbereitschaft auf dem Gerät anhand freigegebener Health-Daten.",
    keywords: "Zyklus App iPhone, Periode dokumentieren, Eisprung Schätzung, Körperbereitschaft, Laleme, Lailemma",
    kicker: "Zyklus dokumentieren · iPhone und iPad",
    heading: "Laleme: Zyklus, Symptome und Körperbereitschaft",
    lead: "Halte Periode und tägliche Symptome fest und sieh Schätzungen zum fruchtbaren Fenster. Version 2.0.7 ergänzt eine tägliche Schätzung der Körperbereitschaft aus freigegebenen Health-Daten.",
    icon: "lailemma-icon.webp",
    screenshots: [
      { file: "lailemma-readiness-home.webp", alt: "Körperbereitschaft auf der Lailemma-Startseite mit chinesischer Oberfläche", caption: "Vom Entwickler bereitgestellte Ansicht; die abgebildete Oberfläche ist chinesisch." },
      { file: "lailemma-readiness-detail.webp", alt: "Detailansicht mit Beiträgen von Schlaf, Herzfrequenzvariabilität und Zyklusphase in chinesischer Oberfläche", caption: "Die Schätzung erläutert Schlaf, HRV und weitere verfügbare Signale." },
      { file: "lailemma-readiness-snapshot.webp", alt: "Chinesische Health-Ansicht mit Tagesübersicht, Zyklusdiagramm und Link zu allen Messwerten", caption: "Vom Entwickler bereitgestellte Ansicht mit chinesischer Oberfläche: Tagesübersicht und Zyklusdiagramm." },
      { file: "lailemma-readiness-all-metrics.webp", alt: "Chinesische Liste verfügbarer Health-Messwerte für Vitalzeichen, Schlaf und Aktivität", caption: "Vom Entwickler bereitgestellte Ansicht mit chinesischer Oberfläche: gruppierte Health-Messwerte." }
    ],
    previewLabel: "In der öffentlichen Version 2.0.7 verfügbar.",
    status: "Der deutsche App Store führt Laleme in Version 2.0.7. Die vom Entwickler bereitgestellten Bilder zeigen eine chinesische Oberfläche; die App-Sprachliste enthält Deutsch, Englisch, vereinfachtes Chinesisch, Japanisch und Koreanisch.",
    storeUrl: "https://apps.apple.com/de/app/laleme-gesundheit/id6775935474?uo=4",
    storeProduct: "lailemma-period-fertility",
    storeCountry: "de",
    storeLabel: "Laleme im deutschen App Store ansehen",
    appName: "Laleme - Gesundheit",
    appCategory: "HealthApplication",
    operatingSystem: "iOS, iPadOS",
    softwareRequirements: "iOS 17.0 oder neuer",
    softwareVersion: "2.0.7",
    price: "0",
    currency: "EUR",
    appDescription: "Zyklus, Symptome und Eisprung-Schätzungen dokumentieren. Version 2.0.7 enthält eine auf dem Gerät berechnete Schätzung der Körperbereitschaft.",
    sections: [
      {
        kicker: "Schon verfügbar",
        heading: "Zyklusdaten mit Alltagseinträgen verbinden",
        intro: "Der deutsche App Store beschreibt Periodenvorhersagen, geschätzte Eisprungtage, Symptomprotokolle, Schwangerschaftsansichten und eine optionale Verbindung mit Apple Health. Vorhersagen sind keine medizinischen Feststellungen.",
        items: [
          ["Periode und Symptome", "Blutung, Stimmung, Beschwerden und Temperatur festhalten und Entwicklungen im Zeitverlauf vergleichen."],
          ["Fruchtbares Fenster", "Geschätzte Tage zur Planung nutzen, aber nicht als zuverlässige Verhütungsmethode oder Diagnose verstehen."],
          ["Sprache und Berechtigungen", "Deutsch steht in Apples Sprachliste. Der Zugriff auf Health-Daten ist optional und lässt sich in iOS verwalten."]
        ]
      },
      {
        kicker: "In Version 2.0.7 verfügbar",
        heading: "Was die Körperbereitschaft erklärt",
        intro: "Version 2.0.7 schätzt den Tageszustand anhand tatsächlich verfügbarer, freigegebener Signale wie Schlaf, Herzfrequenzvariabilität, Ruhepuls, Handgelenktemperatur, Blutsauerstoff, Aktivität und Zyklusphase auf dem Gerät. Die Screenshots zeigen eine chinesische Oberfläche.",
        items: [
          ["Schätzung mit Gründen", "Die Ansicht zeigt einen Wert von 0 bis 100 und den Beitrag einzelner Signale, statt nur eine Zahl auszugeben."],
          ["Kein Apple-Score", "Die Berechnung stammt von Lailemma und erfolgt auf dem Gerät. Sie ist kein offizieller Apple-Bereitschaftswert."],
          ["Keine medizinische Aussage", "Der Wert dient der alltäglichen Orientierung und ersetzt weder eine Diagnose noch ärztlichen Rat."]
        ]
      }
    ],
    faqs: [
      ["Ist Körperbereitschaft bereits im App Store verfügbar?", "Ja. Der deutsche App Store führt Version 2.0.7 mit dieser Funktion. Prüfe vor dem Download die aktuellen Versionshinweise."],
      ["Ist die App auf Deutsch nutzbar?", "Ja, Deutsch ist in der Sprachliste enthalten. Die Bilder auf dieser Seite wurden mit einer chinesischen Oberfläche aufgenommen."]
    ]
  },
  {
    file: "lailemma-period-tr.html",
    checkedAt: "2026-09-29",
    historicalNote: "Bu sayfa, 29 Eylül 2026 tarihinde kontrol edilen 2.0.7 sürümünü anlatır. Günlük sağlık takibi ve isteğe bağlı Cycle Care sunan Lele Health 2.1.0 için English sayfasına bakın.",
    lang: "tr-TR",
    ogLocale: "tr_TR",
    title: "Laleme Döngü Takibi ve Body Readiness Tahmini | 2.0.7",
    description: "Laleme (eski adı Lailemma) ile döngü ve belirtileri kaydedin. 2.0.7, izin verilen Apple Health verilerinden cihaz üzerinde günlük Body Readiness tahmini sunar.",
    keywords: "adet takip uygulaması, regl takibi iPhone, döngü takibi, yumurtlama takibi, Body Readiness, Laleme, Lailemma",
    kicker: "Döngü takibi · iPhone ve iPad",
    heading: "Laleme: döngü takibi ve Body Readiness tahmini",
    lead: "Regl dönemini, belirtileri ve günlük sağlık sinyallerini tek yerde kaydedin. Sürüm 2.0.7, izin verdiğiniz Apple Health verilerinden günlük Body Readiness tahminini cihaz üzerinde hesaplar.",
    icon: "lailemma-icon.webp",
    screenshots: [
      { file: "lailemma-readiness-home.webp", alt: "Çince arayüzlü Laleme ekranında günlük Body Readiness tahmini", caption: "Geliştiricinin sağladığı ekran görüntüsü Çince arayüzden alınmıştır." },
      { file: "lailemma-readiness-detail.webp", alt: "Uyku, HRV ve döngü evresinin günlük tahmine katkılarını gösteren Çince ekran", caption: "Ayrıntı ekranı tahmine katkı sağlayan mevcut sinyalleri açıklar." },
      { file: "lailemma-readiness-snapshot.webp", alt: "Günlük sağlık özeti, döngü grafiği ve tüm ölçümlere bağlantı içeren Çince Sağlık ekranı", caption: "Geliştiricinin sağladığı Çince arayüz: günlük sağlık özeti ve döngü grafiği." },
      { file: "lailemma-readiness-all-metrics.webp", alt: "Yaşamsal bulgular, uyku ve aktivite olarak gruplanmış Apple Health ölçümlerinin Çince listesi", caption: "Geliştiricinin sağladığı Çince arayüz: kullanılabilir sağlık ölçümlerinin listesi." }
    ],
    previewLabel: "2.0.7 sürümünde kullanılabilir",
    status: "Türkiye App Store, Laleme'yi 2.0.7 sürümüyle listeliyor. Uygulama dil listesinde Türkçe yer almıyor; ekran görüntüleri Çince arayüzü gösteriyor. Bu tahmin Apple Readiness puanı veya tıbbi tavsiye değildir.",
    storeUrl: "https://apps.apple.com/tr/app/laleme-health-tracker/id6775935474?uo=4",
    storeProduct: "lailemma-period-fertility",
    storeCountry: "tr",
    storeLabel: "Türkiye App Store'da Laleme",
    appName: "Laleme - Health Tracker",
    appCategory: "HealthApplication",
    operatingSystem: "iOS, iPadOS",
    softwareRequirements: "iOS 17.0 veya üzeri",
    softwareVersion: "2.0.7",
    price: "0",
    currency: "TRY",
    appDescription: "Döngü, belirtiler ve yumurtlama tahminlerini kaydedin. 2.0.7 sürümü, izin verilen sağlık sinyallerinden cihaz üzerinde Body Readiness tahmini sunar.",
    sections: [
      {
        kicker: "Günlük sağlık kaydı",
        heading: "Döngü bilgilerini günlük kayıtlarla birlikte inceleyin",
        intro: "Türkiye App Store açıklaması regl tahmini, yumurtlama takibi, günlük belirtiler, döngü uyarıları ve isteğe bağlı Apple Health bağlantısından söz eder. Tahminler tıbbi değerlendirme değildir.",
        items: [
          ["Döngü ve belirtiler", "Akış, ruh hali, belirtiler ve sıcaklık kayıtlarını ekleyip zaman içindeki değişimleri gözden geçirin."],
          ["Doğurganlık ve gebelik görünümleri", "Yumurtlama tahminleri, doğurganlık zamanlaması ve gebelik haftası bilgilerini planlama desteği olarak değerlendirin; klinik sonuç olarak kullanmayın."],
          ["Hatırlatmalar", "2.0.7; beklenen regl gününde ve 6-10. günlerde kayıt hatırlatmaları sunar. Açık kalan regl kaydı 10. günde otomatik sona erer."]
        ]
      },
      {
        kicker: "Sürüm 2.0.7",
        heading: "Body Readiness tahminini bağlamıyla okuyun",
        intro: "İzin verildiğinde uyku, HRV, dinlenik kalp hızı, bilek sıcaklığı, kan oksijeni, aktivite ve döngü evresi gibi mevcut sinyaller cihazda değerlendirilir. Eksik ölçümler varmış gibi gösterilmez.",
        items: [
          ["Uygulamaya ait tahmin", "Gösterilen değer Laleme'nin kendi tahminidir; Apple Readiness puanı değildir."],
          ["Cihaz üzerinde değerlendirme", "Geliştirici açıklaması, sağlık analizinin cihazda yapıldığını ve kayıtların sunuculara yüklenmediğini belirtir."],
          ["Tıbbi sınır", "Sonuç yalnızca günlük referans içindir; hastalık tanısı koymaz, egzersiz uygunluğunu belirlemez ve sağlık uzmanı tavsiyesinin yerini almaz."]
        ]
      }
    ],
    faqs: [
      ["Laleme Türkçe arayüz sunuyor mu?", "Türkiye App Store'daki dil listesi İngilizce, Basitleştirilmiş Çince, Almanca, Japonca ve Koreceyi kapsıyor; Türkçe arayüz listelenmiyor. Bu sayfa Türkçe ürün bilgisi sunar."],
      ["Body Readiness Apple'ın resmi puanı mı?", "Hayır. Laleme'nin izin verilen sağlık sinyallerinden cihaz üzerinde hesapladığı günlük tahmindir; Apple puanı veya tıbbi değerlendirme değildir."],
      ["Regl kaydı açık kalırsa ne olur?", "Sürüm 2.0.7, bitiş kaydı yapılmamış açık regl dönemini 10. günde otomatik olarak tamamlar; isterseniz kaydı ayrıca inceleyebilirsiniz."]
    ]
  },
  {
    file: "inkstone-markdown-notes.html",
    lang: "en",
    ogLocale: "en_US",
    title: "Markdown Notes App for iPhone: Plain Files in iCloud",
    description: "Inkstone writes plain Markdown files to iCloud Drive, with backlinks, search and export, so your notes stay yours.",
    keywords: "Markdown notes iPhone, plain Markdown files, iCloud Drive notes, wiki links, Inkstone",
    kicker: "Markdown writing · iPhone",
    heading: "Markdown notes on iPhone, saved as plain files",
    lead: "Inkstone keeps each note as an ordinary .md file. When iCloud Drive syncing is enabled and available, the same folder can be opened on a Mac or in another editor. Your notes are not locked in a database.",
    icon: "inkstone-icon.webp",
    socialImage: "og-inkstone-notes.jpg",
    socialImageAlt: "Inkstone Notes Markdown with its real iPhone editor, Markdown files in iCloud Drive, wiki links, backlinks and PDF or HTML export",
    screenshots: [{ file: "inkstone-editor-screen.webp", width: 520, height: 1130, alt: "Inkstone Notes Markdown editor showing links, task lists and rich-text copy controls", caption: "The iPhone editor works directly with Markdown files." }],
    storeUrl: "https://apps.apple.com/us/app/inkstone-notes-markdown/id6810287923?uo=4",
    storeProduct: "inkstone-notes-markdown",
    storeCountry: "us",
    storeLabel: "Open Inkstone on App Store",
    appName: "Inkstone Notes Markdown",
    appCategory: "ProductivityApplication",
    operatingSystem: "iOS",
    softwareRequirements: "iOS 18.0 or later",
    softwareVersion: "1.0.1",
    checkedAt: "2026-10-03",
    price: "0.99",
    currency: "USD",
    appDescription: "Markdown writing app with plain files in iCloud Drive, wiki links, backlinks, offline formulas and diagrams, and PDF or HTML export.",
    sections: [
      {
        kicker: "File ownership",
        heading: "Your notes remain plain Markdown",
        intro: "A folder of .md files is the source of truth. Find it in Files on iPhone, or in Finder on a Mac when the notes sync through iCloud Drive. Local-only notes do not automatically appear on another device.",
        items: [
          ["Connected notes", "Use [[note title]] links, backlinks and rename-aware links to navigate a growing collection."],
          ["Writing tools", "Syntax highlighting, live preview, outlines, inline tags, daily notes and full-text search stay close to the editor."],
          ["Publish or hand off", "Copy with one of eight typesetting styles or export PDF and HTML with embedded images."]
        ]
      },
      {
        kicker: "Connected writing",
        heading: "Keep an index, notes and tasks connected",
        intro: "A project can have an overview, separate meeting notes and a daily log. Link the notes together while keeping each one as an ordinary Markdown file.",
        items: [
          ["Start with an overview", "Write the project's purpose in an index note and add links such as [[Meeting Notes]] and [[Tasks]]. An unwritten link can become a new note; backlinks show which notes point to the one you are reading."],
          ["Capture details in smaller notes", "Keep decisions in meeting notes, dated progress in daily notes and checklists in task notes. Tick tasks in the preview, follow the outline or use full-text search when the collection grows."],
          ["Share a document or keep the source", "Use the .md files when another person or editor needs the source. For readers who need a finished document, copy styled rich text or export PDF or HTML with images included."]
        ]
      },
      {
        id: "inkstone-export-options",
        kicker: "Export choices",
        heading: "Export Markdown from iPhone as PDF or HTML",
        intro: "Choose a rendered document for readers, styled text for a publishing composer, or the original files for another Markdown editor. Each option preserves different parts of the note.",
        items: [
          ["PDF with pictures", "Open the note, open the More menu and choose Export as PDF. In version 1.0.1 the PDF is named after the note and includes available image attachments. Save or share it from the system share sheet, then check the resulting file before sending it."],
          ["Standalone HTML", "Choose Export as HTML in the same menu for a rendered HTML document with available attached images embedded. It is a publishing copy, not the original editable Markdown source; how it is saved depends on the receiving app."],
          ["Styled copy", "Choose a Publishing style in More, then use Copy Styled in the bottom bar. Paste into an editor that accepts rich text and check its headings and images: the receiving editor can change the formatting."],
          ["Original Markdown files", "Use Files to copy the original .md file when another editor needs the source. Keep the attachments folder and its relative paths with notes that contain pictures. More > Share Markdown sends source text, not a .md file or an attachment bundle."]
        ]
      },
      {
        kicker: "Offline rendering",
        heading: "Formulas and diagrams without a web service",
        intro: "KaTeX and Mermaid are bundled for local rendering. The App Store privacy label says the developer does not collect data from this app.",
        items: [
          ["Requirements", "Inkstone is an iPhone app requiring iOS 18.0 or later; the interface is available in English and Simplified Chinese."],
          ["PDF export", "Version 1.0.1 fixes exported PDFs so the file is named after the note and includes pictures from the note. The same release improves editing responsiveness in notes with large photos."],
          ["Store price and download size", "The US App Store lists Version 1.0.1 at $0.99 with an 8.7 MB download size, checked on 3 October 2026. Price and download size may vary by storefront."]
        ]
      }
    ],
    faqs: [
      ["Are Inkstone notes locked in its own database?", "No. Notes are ordinary Markdown files that can be opened or edited by other tools. Cross-device access requires the notes to be in the synced iCloud Drive folder; local-only notes stay on that device."],
      ["Can I use Inkstone's editor on a Mac?", "The current App Store listing is for iPhone. When your notes sync through iCloud Drive, you can access the same Markdown files on a Mac and edit them with another app; this is not a native Inkstone Mac editor."],
      ["Do formulas and diagrams need an internet connection?", "KaTeX and Mermaid are bundled and render locally. Availability and syncing of the note files themselves depend on iCloud Drive, your device settings and your connection."],
      ["Which format should I use to share a note?", "Use Files for the original .md file and its referenced image attachments. The Share Markdown menu sends source text, not a file bundle. Use Copy Styled for a rich-text composer, or PDF and HTML for rendered documents, and inspect the result in the receiving app."],
      ["How do I export a Markdown note as PDF on iPhone?", "Open the note in Inkstone, open More and choose Export as PDF. Save or send the result using the system share sheet. Version 1.0.1 names the PDF after the note and includes available attached pictures; reopen the result to check it before sharing."],
      ["Will wiki links still open my other notes in an export?", "No. PDF and HTML exports and the bottom copy controls turn wiki links into display text rather than links into your note collection. Keep the original .md files and referenced notes together for an editor that supports their wiki-link syntax. A rendered document is not a portable linked vault."]
    ]
  },
  {
    file: "twopic-dual-camera.html",
    lang: "en",
    ogLocale: "en_US",
    title: "TwoPic Dual Camera: Front and Back at Once",
    description: "Capture both iPhone cameras with TwoPic. Use picture-in-picture or split layouts for photos and video. Check iPhone compatibility and UI language.",
    keywords: "dual camera iPhone, front and back camera, picture in picture camera, TwoPic",
    kicker: "Dual-camera capture · iPhone",
    heading: "Shoot with the front and back cameras at once",
    lead: "Use the front and back iPhone cameras at the same time, then save one photo or video to your library. Switch between picture-in-picture, top-and-bottom and left-and-right layouts while framing.",
    icon: "twopic-icon.webp",
    screenshots: [{ file: "twopic-pip-screen.webp", alt: "TwoPic live front and back camera view with picture-in-picture layout", caption: "Live dual-camera framing in picture-in-picture mode." }],
    storeUrl: "https://apps.apple.com/us/app/twopic-dual-camera/id6800405096?uo=4",
    storeProduct: "twopic-dual-camera",
    storeCountry: "us",
    storeLabel: "Open TwoPic on App Store",
    appName: "TwoPic Dual Camera",
    appCategory: "MultimediaApplication",
    operatingSystem: "iOS",
    softwareRequirements: "iOS 18.0 or later; iPhone XS or newer for simultaneous dual-camera capture",
    softwareVersion: "1.1.3",
    checkedAt: "2026-09-30",
    price: "0.99",
    currency: "USD",
    appDescription: "Simultaneous iPhone front and back camera capture with picture-in-picture or split layouts for photos and video.",
    sections: [
      {
        kicker: "Capture",
        heading: "Three layouts, one moment",
        intro: "Both camera feeds stay live. In picture-in-picture mode, tap the small window to switch which camera fills the frame.",
        items: [
          ["Photo and video", "Shoot either format and save the result directly to the system Photos library."],
          ["Framing controls", "Choose supported camera pairs, recording quality and microphone direction for your device."],
          ["Device check", "Simultaneous capture requires an A12-class iPhone XS or newer and iOS 18.0 or later. The app reports unsupported hardware on launch."]
        ]
      },
      {
        kicker: "Two viewpoints",
        heading: "Choose a layout for the moment",
        intro: "Frame the scene and your reaction together before capturing. The choice of layout determines how much space each viewpoint gets in the saved photo or video.",
        items: [
          ["Picture in picture", "Keep the scene large and your reaction in the inset. Tap the small window to swap the main and secondary cameras when the explanation or reaction should fill the frame."],
          ["Top and bottom", "Give the two live views separate horizontal halves. This suits a composition where the scene and the person both need prominent space instead of a small inset."],
          ["Left and right", "Arrange the two views side by side. Check both halves while framing so a face, sign or other important detail is not cut off by the split."]
        ]
      },
      {
        kicker: "Before you buy",
        heading: "Check the interface language and price",
        intro: "The current app interface is Simplified Chinese, even though this product description is in English. The US App Store listed an upfront $0.99 price on 30 September 2026; prices vary by region.",
        items: [
          ["Film Grain and Vintage Tone", "Version 1.1.3 refines these looks for photos and videos: stronger grain and a more faded vintage tone. Compare the live views before deciding which look suits the capture."],
          ["Privacy", "The App Store listing says TwoPic has no network access and the developer does not collect data; captures stay in your Photos library."],
          ["No automatic editing claim", "TwoPic captures both perspectives at once. The page does not promise automatic post-production or cloud syncing."]
        ]
      }
    ],
    faqs: [
      ["Does TwoPic require a newer iPhone?", "Yes. Simultaneous front and back camera capture requires an iPhone XS or later with an A12-class chip and iOS 18.0 or later."],
      ["Is the TwoPic app interface available in English?", "Not in the current version checked on 30 September 2026. Its interface is in Simplified Chinese, although the App Store description is translated."],
      ["Does TwoPic save both camera views together?", "Yes. The chosen layout combines the front and back views in one photo or video and saves the result to the system Photos library."],
      ["Which permissions does TwoPic need?", "Camera access enables capture, microphone access enables recorded audio, and Photos permission enables saving captures. You can manage these permissions in iOS Settings."]
    ]
  },
  {
    "file": "twopic-dual-camera-cn.html",
    "updatedAt": "2026-12-21",
    "lang": "zh-CN",
    "ogLocale": "zh_CN",
    "title": "TwoPic 双摄同拍｜iPhone 前后摄像头同时拍照录像",
    "description": "用 TwoPic 同时调用 iPhone 前后摄像头，支持画中画、上下分屏和左右分屏，将所见景象与自己的反应合成照片或视频。",
    "keywords": "iPhone前后摄像头同时拍摄, 双摄同拍, 前后双摄, 双摄录像, 画中画相机, TwoPic",
    "kicker": "双摄同拍 · iPhone",
    "heading": "iPhone 前后摄像头同时拍照和录像",
    "lead": "TwoPic 让前置和后置摄像头同时取景，把现场景象和拍摄者放进同一张照片或同一段视频。选择画中画、上下分屏或左右分屏，拍摄完成后保存到系统相册。",
    "icon": "twopic-icon.webp",
    "screenshots": [
      {
        "file": "twopic-pip-screen.webp",
        "width": 520,
        "height": 1125,
        "alt": "TwoPic 双摄同拍画中画实时取景界面",
        "caption": "真实产品界面：前后摄像头同时取景，画中画布局。"
      }
    ],
    "previewLabel": "产品信息",
    "status": "中国区 App Store 产品说明列出简体中文界面。双摄取景需要支持多摄像头采集的设备；购买前可在商店核对当前价格和兼容性。",
    "visualTitle": "应用界面",
    "storeUrl": "https://apps.apple.com/cn/app/twopic-%E5%8F%8C%E6%91%84%E5%90%8C%E6%8B%8D/id6800405096?uo=4",
    "storeProduct": "twopic-dual-camera",
    "storeCountry": "cn",
    "storeLabel": "在中国区 App Store 查看 TwoPic",
    "appName": "TwoPic 双摄同拍",
    "entityName": "TwoPic Dual Camera",
    "identityFile": "twopic-dual-camera.html",
    "alternateName": [
      "TwoPic 双摄同拍",
      "TwoPic"
    ],
    "appCategory": "MultimediaApplication",
    "operatingSystem": "iOS",
    "softwareRequirements": "iOS 18.0 或更高版本；双摄取景需要支持的 iPhone XS 或更新机型",
    "appDescription": "用 TwoPic 同时调用 iPhone 前后摄像头，支持画中画、上下分屏和左右分屏，将所见景象与自己的反应合成照片或视频。",
    "sections": [
      {
        "kicker": "适用场景",
        "heading": "什么场景适合双摄同拍？",
        "intro": "旅行、探店、开箱、现场讲解时，可以一边呈现实际景象，一边保留自己的表情或讲解。",
        "items": [
          [
            "画中画",
            "让景象占据主要画面，人物置于小窗。点击小窗可交换主次画面。"
          ],
          [
            "上下分屏",
            "两路画面分别占据上、下区域，方便同时呈现现场与人物。"
          ],
          [
            "左右分屏",
            "两路画面并排，适合需要均衡展示两个视角的场景。"
          ]
        ]
      },
      {
        "kicker": "拍摄流程",
        "heading": "如何在 iPhone 上同时使用前后摄像头？",
        "intro": "先确认设备兼容性，再授权相机，选择布局并检查两路实时画面。",
        "items": [
          [
            "选择布局",
            "在取景时切换画中画、上下分屏或左右分屏。"
          ],
          [
            "拍照或录像",
            "选择支持的摄像头组合，可按设备调整画质和录音麦克风方位。"
          ],
          [
            "检查成片",
            "拍摄结果直接进入系统相册，保存后可以按需要继续编辑或分享。"
          ]
        ]
      },
      {
        "kicker": "下载前确认",
        "heading": "设备、权限与隐私",
        "intro": "双摄同时采集依赖硬件能力。",
        "items": [
          [
            "设备要求",
            "中国区商店说明要求 iPhone XS 或更新机型及 iOS 18.0 或以上。具体组合由机型决定，不支持的设备会收到提示。"
          ],
          [
            "相机与相册权限",
            "相机用于取景，麦克风用于录音，相册权限用于保存拍摄内容。可在系统设置中管理。"
          ],
          [
            "本机处理",
            "开发者在 App Store 说明 TwoPic 无需网络、无数据收集，照片和视频保存在系统相册。"
          ]
        ]
      }
    ],
    "faqs": [
      [
        "iPhone 可以同时调用前置和后置摄像头吗？",
        "支持同时采集的机型可以。TwoPic 要求 iPhone XS 或更新机型及 iOS 18.0 或以上，具体摄像头组合请以设备检测结果为准。"
      ],
      [
        "TwoPic 支持同时拍视频吗？",
        "支持照片和录像，按所选画中画或分屏布局同时记录两个视角并将成片保存至相册。"
      ],
      [
        "TwoPic 支持中文吗？",
        "中国区 App Store 说明其当前界面为简体中文。"
      ],
      [
        "拍摄的照片和视频会上传吗？",
        "开发者在 App Store 标注应用无需网络且不收集数据，拍摄结果保存在系统相册。"
      ]
    ]
  },
  {
    "file": "inkstone-markdown-notes-cn.html",
    "updatedAt": "2026-12-21",
    "lang": "zh-CN",
    "ogLocale": "zh_CN",
    "title": "Inkstone Notes｜iPhone Markdown 笔记、iCloud 同步与 PDF 导出",
    "description": "Inkstone 将笔记保存为普通 .md 文件，支持 iCloud Drive、双向链接、离线 Mermaid 和 KaTeX、全文搜索及 PDF/HTML 导出。",
    "keywords": "iPhone Markdown笔记, Markdown编辑器, iCloud笔记, 双向链接笔记, Mermaid, Markdown导出PDF, Inkstone",
    "kicker": "轻量写作 · iPhone",
    "heading": "iPhone Markdown 笔记，直接保存为 .md 文件",
    "lead": "Inkstone 将每篇笔记保存为普通 Markdown 文件，支持在 iPhone 端写作、链接和检索。当笔记保存在已启用且可用的 iCloud Drive 文件夹时，可以在 Mac 上用其他 Markdown 编辑器继续查看或编辑。",
    "icon": "inkstone-icon.webp",
    "socialImage": "og-inkstone-notes.jpg",
    "socialImageAlt": "Inkstone Markdown 笔记与真实 iPhone 编辑器",
    "screenshots": [
      {
        "file": "inkstone-editor-screen.webp",
        "width": 520,
        "height": 1130,
        "alt": "Inkstone Markdown 编辑器的链接、任务清单与富文本复制界面",
        "caption": "真实产品界面：在 iPhone 上编辑 Markdown 文件。"
      }
    ],
    "previewLabel": "产品信息",
    "status": "中国区 App Store 产品说明列出 iOS 18.0 或以上及简体中文、英语界面。当前价格与兼容性请以商店页面为准。",
    "visualTitle": "应用界面",
    "storeUrl": "https://apps.apple.com/cn/app/inkstone-notes-markdown/id6810287923?uo=4",
    "storeProduct": "inkstone-markdown-notes",
    "storeCountry": "cn",
    "storeLabel": "在中国区 App Store 查看 Inkstone",
    "appName": "Inkstone Notes Markdown",
    "entityName": "Inkstone Notes Markdown",
    "identityFile": "inkstone-markdown-notes.html",
    "alternateName": [
      "Inkstone"
    ],
    "appCategory": "ProductivityApplication",
    "operatingSystem": "iOS",
    "softwareRequirements": "iOS 18.0 或更高版本",
    "appDescription": "Inkstone 将笔记保存为普通 .md 文件，支持 iCloud Drive、双向链接、离线 Mermaid 和 KaTeX、全文搜索及 PDF/HTML 导出。",
    "sections": [
      {
        "kicker": "文件和同步",
        "heading": "Markdown 笔记如何在 iPhone 和 Mac 之间使用？",
        "intro": "把需要同步的笔记放在 iCloud Drive 文件夹中，启用同步后可以在 iPhone 的「文件」和 Mac 的 Finder 中打开。",
        "items": [
          [
            "普通文件",
            "每篇笔记使用 .md 格式，可用其他编辑器打开；保存或迁移附图时需要保留相关附件。"
          ],
          [
            "跨设备访问",
            "iCloud Drive 开启并完成同步后，可访问同一文件夹。仅保存在本机的笔记不会自动出现在其他设备。"
          ],
          [
            "双向链接",
            "输入 [[笔记标题]] 建立链接，通过反向链接找到引用当前笔记的文档，也可以创建尚不存在的笔记。"
          ]
        ]
      },
      {
        "kicker": "写作场景",
        "heading": "用 Markdown 管理工作笔记",
        "intro": "将项目索引、会议记录、每日进度和待办事项写成独立文件，通过链接串联。",
        "items": [
          [
            "写作与检索",
            "支持语法高亮、实时预览、大纲、标签、每日笔记和全文搜索。"
          ],
          [
            "公式和图表",
            "内置 KaTeX 和 Mermaid，公式与图表可在设备上渲染。"
          ],
          [
            "任务清单",
            "在预览中勾选任务，利用文件夹和链接管理多个项目。"
          ]
        ]
      },
      {
        "kicker": "分享与交付",
        "heading": "Markdown 笔记如何导出 PDF 与 HTML？",
        "intro": "打开笔记，选择对应导出或排版复制功能，导出后检查图片和阅读效果。",
        "items": [
          [
            "PDF、HTML",
            "导出阅读用的排版文档，支持把可用图片附件带入导出的文件。"
          ],
          [
            "富文本",
            "适合将排版后的内容粘贴至支持富文本的编辑器，粘贴后应检查格式。"
          ],
          [
            "源文件",
            "如需继续编辑或迁移链接关系，可通过系统「文件」复制原始 .md 文件和其相关附件。渲染后的 PDF、HTML 不等同于完整的双向链接笔记库。"
          ]
        ]
      }
    ],
    "faqs": [
      [
        "Inkstone 的笔记是什么文件格式？",
        "每篇笔记是普通 Markdown（.md）文件，可用其他兼容编辑器打开。"
      ],
      [
        "是否可以在 Mac 上打开 iPhone 的笔记？",
        "当文件夹保存在 iCloud Drive 且同步已启用、可用时，可从 Mac 的 Finder 访问文件并用其他编辑器编辑。"
      ],
      [
        "Mermaid 图表和数学公式可以离线预览吗？",
        "内置 Mermaid 和 KaTeX，可在设备上渲染。文件同步仍依赖 iCloud Drive 的可用性和连接。"
      ],
      [
        "如何将 Markdown 笔记发给别人？",
        "可以导出 PDF 或 HTML，复制排版后的富文本，或从系统「文件」分享原始 .md 和相关附件。"
      ],
      [
        "Inkstone 支持哪些语言？",
        "中国区 App Store 记录显示界面支持简体中文和英语，要求 iOS 18.0 或以上。"
      ]
    ]
  }
];

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function itemList(items) {
  return items.map(([title, body]) => `<div><strong>${escapeHtml(title)}</strong><p>${escapeHtml(body)}</p></div>`).join("\n");
}

function schemaFor(page) {
  const canonical = `${origin}/${page.file}`;
  const primaryScreenshot = page.screenshots[0];
  const appEntityId = `${origin}/${page.identityFile ?? page.file}#app`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage", "@id": `${canonical}#page`, url: canonical, name: page.title,
        description: page.description, inLanguage: page.lang,
        ...(page.updatedAt ? { dateModified: page.updatedAt } : {}),
        ...(primaryScreenshot ? { primaryImageOfPage: {
          "@type": "ImageObject", url: `${origin}/assets/${primaryScreenshot.file}`,
          width: primaryScreenshot.width ?? 520, height: primaryScreenshot.height ?? 1125,
          caption: primaryScreenshot.alt
        } } : {}),
        isPartOf: { "@id": `${origin}/#website` }, publisher: { "@id": `${origin}/#publisher` },
        mainEntity: { "@id": appEntityId }
      },
      {
        "@type": "SoftwareApplication", "@id": appEntityId, name: page.entityName ?? page.appName,
        ...(page.file.startsWith("lailemma") ? { alternateName: ["Lailemma", "Lailemma - Period & Fertility", "Laleme", "Laleme - Health Tracker", "来了么"] } : page.alternateName ? { alternateName: page.alternateName } : {}),
        applicationCategory: page.appCategory, operatingSystem: page.operatingSystem,
        softwareRequirements: page.softwareRequirements, softwareVersion: page.softwareVersion,
        url: page.storeUrl, downloadUrl: page.storeUrl, description: page.appDescription,
        image: `${origin}/assets/${page.icon}`,
        ...(page.screenshots.length ? { screenshot: page.screenshots.map((shot) => `${origin}/assets/${shot.file}`) } : {}),
        ...(page.price !== undefined ? { offers: { "@type": "Offer", price: page.price, priceCurrency: page.currency, availability: "https://schema.org/InStock" } } : {})
      },
      {
        "@type": "BreadcrumbList", "@id": `${canonical}#breadcrumb`, name: page.appName, numberOfItems: 3,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${origin}/` },
          { "@type": "ListItem", position: 2, name: "Apps", item: `${origin}/apps.html` },
          { "@type": "ListItem", position: 3, name: page.appName, item: canonical }
        ]
      },
      {
        "@type": "FAQPage",
        mainEntity: page.faqs.map(([question, answer]) => ({
          "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer }
        }))
      }
    ]
  };
}

function render(page) {
  const canonical = `${origin}/${page.file}`;
  const socialImageUrl = `${origin}/assets/${page.socialImage ?? "og-default.png"}`;
  const socialImageAlt = page.socialImageAlt ?? `${page.appName} by CrazyAIAgent`;
  const ui = labels[page.lang] ?? labels.en;
  const appId = page.storeUrl.match(/\/id(\d+)/)?.[1];
  if (!appId) throw new Error(`${page.file}: App Store ID missing`);
  const schema = JSON.stringify(schemaFor(page)).replace(/</g, "\\u003c");
  const isLailemma = page.file.startsWith("lailemma");
  const isInkstone = page.file.startsWith("inkstone-markdown-notes");
  const productLanguages = isLailemma
    ? lailemmaLanguages
    : page.file.startsWith("twopic-dual-camera")
      ? [["en", "twopic-dual-camera.html", "English"], ["zh-CN", "twopic-dual-camera-cn.html", "简体中文"]]
      : [["en", "inkstone-markdown-notes.html", "English"], ["zh-CN", "inkstone-markdown-notes-cn.html", "简体中文"]];
  const defaultLanguagePage = productLanguages[0][1];
  const alternates = `\n${productLanguages.map(([lang, file]) => `<link rel="alternate" hreflang="${lang}" href="${origin}/${file}">`).join("\n")}
<link rel="alternate" hreflang="x-default" href="${origin}/${defaultLanguagePage}">`;
  const screenshotMarkup = page.screenshots.map((shot) => `<figure><img src="assets/${shot.file}" width="${shot.width ?? 520}" height="${shot.height ?? 1125}" loading="${isInkstone ? "eager" : "lazy"}" ${isInkstone ? 'fetchpriority="high"' : ""} decoding="async" alt="${escapeHtml(shot.alt)}"><figcaption>${escapeHtml(shot.caption)}</figcaption></figure>`).join("\n");
  const heroScreensMarkup = isInkstone ? `<div class="notes-app-hero-visual" aria-labelledby="new-app-screen-title"><p class="section-kicker">${ui.screen}</p><h2 id="new-app-screen-title">${ui.inside}</h2><div class="new-app-screens">${screenshotMarkup}</div></div>` : "";
  const visualSectionMarkup = isInkstone ? "" : `<section class="section new-app-visual" aria-labelledby="new-app-screen-title"><div class="section-inner"><p class="section-kicker">${ui.screen}</p><h2 id="new-app-screen-title">${page.visualTitle ?? (page.status ? ui.preview : ui.inside)}</h2><div class="new-app-screens">${screenshotMarkup}</div></div></section>`;
  const sectionMarkup = page.sections.map((section, index) => `<section class="section content-section${index % 2 ? " alt-section" : ""}"${section.id ? ` id="${escapeHtml(section.id)}"` : ""}><div class="section-inner content-grid"><div><p class="section-kicker">${escapeHtml(section.kicker)}</p><h2>${escapeHtml(section.heading)}</h2><p>${escapeHtml(section.intro)}</p></div><div class="content-list">${itemList(section.items)}</div></div></section>`).join("\n");
  const faqMarkup = page.faqs.map(([question, answer]) => `<details><summary>${escapeHtml(question)}</summary><p>${escapeHtml(answer)}</p></details>`).join("\n");
  const languageLinks = productLanguages.filter(([, file]) => file !== page.file).map(([lang, file, name]) => `<a href="${file}" lang="${lang}" hreflang="${lang}">${escapeHtml(name)}</a>`).join("");
  const statusMarkup = page.status ? `<p class="new-app-status"><strong>${escapeHtml(page.previewLabel)}</strong> ${page.historicalNote ? `${escapeHtml(page.historicalNote)} ` : ""}${escapeHtml(page.status)}</p>` : "";
  const productMeta = page.checkedAt ? `<p class="article-meta"><a href="about.html">CrazyAIAgent</a> · <span>Version ${escapeHtml(page.softwareVersion)}</span> · ${ui.checked ?? ({"zh-CN":"产品信息核对日期","ja-JP":"製品情報確認日","de-DE":"Produktdaten geprüft","tr-TR":"Ürün bilgileri kontrol edildi"}[page.lang] ?? "Product details checked")} <time datetime="${page.checkedAt}">${new Date(`${page.checkedAt}T00:00:00Z`).toLocaleDateString(page.lang, { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })}</time></p>` : page.updatedAt ? `<p class="article-meta"><a href="about.html">CrazyAIAgent</a> · 页面更新于 <time datetime="${page.updatedAt}">${new Date(`${page.updatedAt}T00:00:00Z`).toLocaleDateString(page.lang, { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })}</time></p>` : "";
  return `<!doctype html>
<html lang="${page.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; base-uri 'self'; object-src 'none'; img-src 'self' https: data:; script-src 'self' https://www.googletagmanager.com; script-src-attr 'none'; style-src 'self'; style-src-attr 'none'; connect-src 'self' https://www.googletagmanager.com https://www.google-analytics.com https://*.google-analytics.com https://analytics.google.com; form-action 'none'; upgrade-insecure-requests">
<link rel="preconnect" href="https://www.googletagmanager.com">
<link rel="preconnect" href="https://apps.apple.com">
<script src="analytics.js?v=${assetVersions.analytics}"></script>
<script async fetchpriority="low" src="https://www.googletagmanager.com/gtag/js?id=G-JY8T5JJGNH"></script>
<title>${escapeHtml(page.title)}</title>
<meta name="description" content="${escapeHtml(page.description)}">
<meta name="keywords" content="${escapeHtml(page.keywords)}">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta name="theme-color" content="#111827">
<meta name="apple-itunes-app" content="app-id=${appId}, app-argument=${canonical}">
<link rel="canonical" href="${canonical}">${alternates}
<link rel="alternate" type="application/rss+xml" title="CrazyAIAgent RSS" href="${origin}/feed.xml">
<link rel="alternate" type="application/atom+xml" title="CrazyAIAgent Atom" href="${origin}/atom.xml">
<meta property="og:type" content="website"><meta property="og:locale" content="${page.ogLocale}">
<meta property="og:url" content="${canonical}"><meta property="og:title" content="${escapeHtml(page.title)}">
<meta property="og:site_name" content="CrazyAIAgent"><meta property="og:description" content="${escapeHtml(page.description)}">
<meta property="og:image" content="${socialImageUrl}"><meta property="og:image:secure_url" content="${socialImageUrl}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${escapeHtml(socialImageAlt)}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escapeHtml(page.title)}">
<meta name="twitter:description" content="${escapeHtml(page.description)}"><meta name="twitter:image" content="${socialImageUrl}"><meta name="twitter:image:alt" content="${escapeHtml(socialImageAlt)}">
<link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" type="image/png" sizes="96x96" href="/favicon-96x96.png">
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png"><link rel="manifest" href="manifest.webmanifest">
<link rel="stylesheet" href="styles.css?v=${assetVersions.styles}">
<script type="application/ld+json">${schema}</script>
</head>
<body>
<header class="site-header" data-elevate><nav class="nav" aria-label="${ui.nav}"><a class="brand" href="/" aria-label="CrazyAIAgent home"><img class="brand-mark" src="/assets/kuangre-ai-logo.png" width="212" height="148" alt="" aria-hidden="true"><span>CrazyAIAgent</span></a><div class="nav-links"><a href="apps.html">${ui.apps}</a><a href="guides.html">${ui.guides}</a><a href="support.html">${ui.support}</a></div></nav></header>
<main class="new-app-page ${page.file.startsWith("lailemma") ? "health-app" : page.file.startsWith("inkstone") ? "notes-app" : "camera-app"}">
<section class="page-hero new-app-intro"><div class="section-inner${isInkstone ? " notes-app-hero-inner" : ""}">${isInkstone ? '<div class="notes-app-hero-copy">' : ""}
<nav class="breadcrumb" aria-label="${ui.breadcrumb}"><ol><li><a href="/">${ui.home}</a></li><li><a href="apps.html">${ui.apps}</a></li><li aria-current="page">${escapeHtml(page.appName)}</li></ol></nav>
<div class="new-app-title"><img src="assets/${page.icon}" width="112" height="112" fetchpriority="${isInkstone ? "low" : "high"}" decoding="async" alt="${escapeHtml(page.appName)} icon"><div><p class="section-kicker">${escapeHtml(page.kicker)}</p><h1>${escapeHtml(page.heading)}</h1></div></div>
<p class="new-app-lead">${escapeHtml(page.lead)}</p>${statusMarkup}${productMeta}
<div class="hero-actions"><a class="button button-primary" href="${page.storeUrl}" target="_blank" rel="noopener noreferrer" data-analytics-event="app_store_click" data-store-product="${page.storeProduct}" data-storefront="ios-app-store" data-store-country="${page.storeCountry}" aria-label="${escapeHtml(page.storeLabel)} (${ui.newTab})">${escapeHtml(page.storeLabel)}</a>${languageLinks}</div>
${isInkstone ? "</div>" : ""}${heroScreensMarkup}</div></section>
${visualSectionMarkup}
${sectionMarkup}
<section class="section content-section new-app-faq"><div class="section-inner"><p class="section-kicker">${ui.faq}</p><h2>${ui.before}</h2><div class="faq-list">${faqMarkup}</div></div></section>
</main>
<footer class="footer"><div class="footer-inner"><p>© 2026 CrazyAIAgent.</p><div><a href="/">${ui.home}</a><a href="apps.html">${ui.apps}</a><a href="directory.html">${ui.directory}</a>${languageLinks}<a href="privacy.html">${ui.privacy}</a><a href="support.html">${ui.support}</a></div></div></footer>
<script src="script.js?v=${assetVersions.script}" defer></script>
</body>
</html>\n`;
}

let changed = 0;
for (const page of products) {
  const file = path.join(siteDir, page.file);
  const html = render(page);
  const current = await readFile(file, "utf8").catch(() => "");
  if (current !== html) {
    await writeFile(file, html);
    changed += 1;
  }
}
console.log(`New app pages ready: ${products.length}; updated: ${changed}`);
