(function () {
  "use strict";
  var widget = document.querySelector("[data-phrase-tool]");
  if (!widget) return;

  var zh = /^zh(?:-|$)/i.test(document.documentElement.lang || "");
  var LANGUAGES = {
    ja: { en: "Japanese", zh: "日语", native: "日本語", header: "旅行カード · 日本語" },
    ko: { en: "Korean", zh: "韩语", native: "한국어", header: "여행 카드 · 한국어" },
    fr: { en: "French", zh: "法语", native: "Français", header: "Carte Voyage · Français" },
    es: { en: "Spanish", zh: "西班牙语", native: "Español", header: "Tarjeta de Viaje · Español" },
    th: { en: "Thai", zh: "泰语", native: "ภาษาไทย", header: "การ์ดเดินทาง · ภาษาไทย" },
    de: { en: "German", zh: "德语", native: "Deutsch", header: "Reisekarte · Deutsch" },
    it: { en: "Italian", zh: "意大利语", native: "Italiano", header: "Scheda Viaggio · Italiano" }
  };

  var SCENARIOS = {
    allergy: { en: "Food Allergies & Dietary", zh: "食物过敏与饮食忌口" },
    restaurant: { en: "Restaurant Ordering", zh: "餐厅点餐与结账" },
    hotel: { en: "Hotel & Luggage", zh: "酒店入住与行李" },
    transport: { en: "Airport & Taxi", zh: "机场、打车与退税" }
  };

  var PHRASES = [
    // Allergy & Dietary
    {
      id: "no-peanuts",
      scenario: "allergy",
      en: "I have a peanut / nut allergy. Please do not use peanuts or nut oil.",
      zh: "我对花生和坚果过敏，请不要放花生或坚果油。",
      t: {
        ja: ["ピーナッツ・ナッツ類のアレルギーがあります。使用しないでください。", "Pīnattsu / nattsu-rui no arerugī ga arimasu."],
        ko: ["땅콩과 견과류 알레르기가 있습니다. 넣지 말아 주세요.", "Ttangkong-gwa gyeongwaryu allereugiga isseumnida."],
        fr: ["Je suis allergique aux arachides et aux noix. Merci de ne pas en utiliser.", ""],
        es: ["Soy alérgico a los cacahuetes y frutos secos. Por favor, no los utilice.", ""],
        th: ["ฉันแพ้ถั่วลิสงและถั่วเปลือกแข็ง กรุณาอย่าใส่ถั่วหรือน้ำมันถั่ว", "Chan phae thua lisong lae thua plueak khaeng."],
        de: ["Ich bin allergisch gegen Erdnüsse und Nüsse. Bitte verwenden Sie keine.", ""],
        it: ["Sono allergico ad arachidi e frutta a guscio. Per favore non usarli.", ""]
      }
    },
    {
      id: "no-shellfish",
      scenario: "allergy",
      en: "I am allergic to shellfish (shrimp, crab, oysters, clams).",
      zh: "我对甲壳类和贝类海鲜（虾、蟹、贝壳）过敏。",
      t: {
        ja: ["甲殻類・貝類（えび・かに・貝）のアレルギーがあります。", "Kōkakurui / kairui (ebi, kani, kai) no arerugī ga arimasu."],
        ko: ["갑각류와 조개류(새우, 게, 조개) 알레르기가 있습니다.", "Gapgangnyu-wa jogaeryu allereugiga isseumnida."],
        fr: ["Je suis allergique aux crustacés et coquillages (crevettes, crabe, huîtres).", ""],
        es: ["Soy alérgico al marisco (gambas, cangrejo, almejas, ostras).", ""],
        th: ["ฉันแพ้อาหารทะเลประเภทกุ้ง ปู หอย กรุณาอย่าใส่", "Chan phae ahan thale praphet kung, pu, hoi."],
        de: ["Ich bin allergisch gegen Schalentiere (Garnelen, Krabben, Muscheln).", ""],
        it: ["Sono allergico a crostacei e molluschi (gamberi, granchio, vongole).", ""]
      }
    },
    {
      id: "no-pork",
      scenario: "allergy",
      en: "I do not eat pork or lard (including pork broth).",
      zh: "我不吃猪肉和猪油（包括猪骨高汤）。",
      t: {
        ja: ["豚肉とラード（豚骨スープを含む）は食べられません。", "Butaniku to rādo (tonkotsu sūpu o fukumu) wa taberaremasen."],
        ko: ["돼지고기와 돼지기름(돼지 육수 포함)은 먹지 않습니다.", "Dwaejigogi-wa dwaejigireum-eun meokji anseumnida."],
        fr: ["Je ne mange pas de porc ni de saindoux (bouillon de porc inclus).", ""],
        es: ["No como cerdo ni manteca de cerdo (incluido caldo de cerdo).", ""],
        th: ["ฉันไม่ทานหมูและน้ำมันหมู (รวมถึงน้ำซุปกระดูกหมู)", "Chan mai than mu lae namman mu."],
        de: ["Ich esse kein Schweinefleisch und kein Schweineschmalz.", ""],
        it: ["Non mangio maiale né strutto (incluso brodo di maiale).", ""]
      }
    },
    {
      id: "vegetarian",
      scenario: "allergy",
      en: "I am vegetarian. No meat, fish, or fish broth (dashi).",
      zh: "我吃素，不吃肉、鱼和鱼高汤。",
      t: {
        ja: ["ベジタリアンです。肉・魚・魚介だしは食べられません。", "Bejitarian desu. Niku, sakana, gyokai dashi wa taberaremasen."],
        ko: ["채식주의자입니다. 고기, 생선, 멸치 육수는 먹지 않습니다.", "Chaesikjuuija-imnida. Gogi, saengseon-eun meokji anseumnida."],
        fr: ["Je suis végétarien(ne) : pas de viande, de poisson ni de bouillon de poisson.", ""],
        es: ["Soy vegetariano/a: sin carne, sin pescado ni caldo de pescado.", ""],
        th: ["ฉันทานมังสวิรัติ ไม่ทานเนื้อสัตว์ ปลา และน้ำปลา", "Chan than mangsawirat, mai than nuea sat lae nam pla."],
        de: ["Ich bin Vegetarier: kein Fleisch, kein Fisch und keine Fischbrühe.", ""],
        it: ["Sono vegetariano/a: niente carne, pesce né brodo di pesce.", ""]
      }
    },
    {
      id: "no-spicy",
      scenario: "allergy",
      en: "No chili or spicy seasoning, please.",
      zh: "请不要放辣椒，免辣。",
      t: {
        ja: ["辛くしないでください（唐辛子なしでお願いします）。", "Karaku shinaide kudasai (tōgarashi nashi de onegaishimasu)."],
        ko: ["맵지 않게 해주세요 (고추 빼주세요).", "Maepji anke haejuseyo (gochu ppaejuseyo)."],
        fr: ["Sans piment et pas épicé, s’il vous plaît.", ""],
        es: ["Sin picante, por favor.", ""],
        th: ["ไม่เผ็ดครับ/ค่ะ ไม่ใส่พริกเลย", "Mai phet khrap/kha, mai sai phrik loei."],
        de: ["Bitte nicht scharf und ohne Chili.", ""],
        it: ["Non piccante e senza peperoncino, per favore.", ""]
      }
    },
    // Restaurant
    {
      id: "table-two",
      scenario: "restaurant",
      en: "A table for two, please. Do you have a menu with photos?",
      zh: "请问有两位座位吗？有带图片的菜单吗？",
      t: {
        ja: ["2名です。写真付きのメニューはありますか？", "Ni-mei desu. Shashin-tsuki no menyū wa arimasu ka?"],
        ko: ["두 명입니다. 사진이 있는 메뉴판이 있나요?", "Du myeong-imnida. Sajin-i inneun menyupan-i innayo?"],
        fr: ["Une table pour deux, s’il vous plaît. Avez-vous une carte avec photos ?", ""],
        es: ["Una mesa para dos, por favor. ¿Tienen carta con fotos?", ""],
        th: ["โต๊ะสำหรับสองท่านครับ/ค่ะ มีเมนูที่มีรูปภาพไหม", "To samrap song than. Mi menu thi mi rupphap mai?"],
        de: ["Einen Tisch für zwei Personen, bitte. Haben Sie eine Speisekarte mit Fotos?", ""],
        it: ["Un tavolo per due, per favore. Avete un menu con foto?", ""]
      }
    },
    {
      id: "recommend",
      scenario: "restaurant",
      en: "What is your most popular local dish?",
      zh: "请问店里最推荐的招牌菜是什么？",
      t: {
        ja: ["一番おすすめの人気メニューは何ですか？", "Ichiban osusume no ninki menyū wa nan desu ka?"],
        ko: ["가장 추천하는 대표 메뉴가 무엇인가요?", "Gajang chucheonhaneun daepyo menyuga mueosingayo?"],
        fr: ["Quel est votre plat local le plus recommandé ?", ""],
        es: ["¿Cuál es el plato más recomendado de la casa?", ""],
        th: ["เมนูแนะนำที่อร่อยที่สุดของร้านคืออะไร", "Menu naenam thi aroi thisut khong ran khue arai?"],
        de: ["Welches lokale Gericht empfehlen Sie besonders?", ""],
        it: ["Qual è il vostro piatto tipico più consigliato?", ""]
      }
    },
    {
      id: "bill-card",
      scenario: "restaurant",
      en: "Check, please. Can I pay by credit card?",
      zh: "请结账。请问可以刷信用卡吗？",
      t: {
        ja: ["お会計をお願いします。クレジットカードは使えますか？", "Okaikei o onegaishimasu. Kurejitto kādo wa tsukaemasu ka?"],
        ko: ["계산해 주세요. 신용카드로 결제할 수 있나요?", "Gyesanhae juseyo. Sinyongkadeuro gyeoljehal su innayo?"],
        fr: ["L’addition, s’il vous plaît. Puis-je payer par carte bancaire ?", ""],
        es: ["La cuenta, por favor. ¿Se puede pagar con tarjeta?", ""],
        th: ["เช็กบิลด้วยครับ/ค่ะ จ่ายด้วยบัตรเครดิตได้ไหม", "Chek bin duai. Chai duai bat khredit dai mai?"],
        de: ["Die Rechnung, bitte. Kann ich mit Kreditkarte zahlen?", ""],
        it: ["Il conto, per favore. Posso pagare con carta di credito?", ""]
      }
    },
    // Hotel
    {
      id: "checkin",
      scenario: "hotel",
      en: "Hello, I have a reservation and would like to check in.",
      zh: "您好，我已预订房间，想办理入住。",
      t: {
        ja: ["こんにちは、予約しています。チェックインをお願いします。", "Konnichiwa, yoyaku shite imasu. Chekku-in o onegaishimasu."],
        ko: ["안녕하세요, 예약했습니다. 체크인 부탁드립니다.", "Annyeonghaseyo, yeyakhaesseumnida. Chekeuin butakdeurimnida."],
        fr: ["Bonjour, j’ai une réservation et je souhaite faire le check-in.", ""],
        es: ["Hola, tengo una reserva y me gustaría hacer el check-in.", ""],
        th: ["สวัสดีครับ/ค่ะ ฉันจองห้องพักไว้แล้ว ขอเช็กอินหน่อย", "Sawatdi, chan chong hongphak wai laeo. Kho chek-in noi."],
        de: ["Hallo, ich habe eine Reservierung und möchte einchecken.", ""],
        it: ["Salve, ho una prenotazione e vorrei fare il check-in.", ""]
      }
    },
    {
      id: "luggage",
      scenario: "hotel",
      en: "Can I store my luggage here until check-in / after checkout?",
      zh: "请问可以在入住前 / 退房后把行李暂存这里吗？",
      t: {
        ja: ["チェックイン前・チェックアウト後に荷物を預けられますか？", "Nimotsu o azukeraremasu ka?"],
        ko: ["체크인 전이나 체크아웃 후에 짐을 맡길 수 있나요?", "Jim-eul matgil su innayo?"],
        fr: ["Puis-je laisser mes bagages en consigne avant le check-in ou après le départ ?", ""],
        es: ["¿Puedo guardar mi equipaje antes del check-in o después del check-out?", ""],
        th: ["ขอฝากกระเป๋าไว้ก่อนเช็กอินหรือหลังเช็กเอาต์ได้ไหม", "Kho fak krapao wai dai mai?"],
        de: ["Kann ich mein Gepäck vor dem Check-in oder nach dem Check-out unterstellen?", ""],
        it: ["Posso lasciare i bagagli in deposito prima del check-in o dopo il check-out?", ""]
      }
    },
    // Transport
    {
      id: "taxi-address",
      scenario: "transport",
      en: "Please take me to this address. Thank you!",
      zh: "请送我去下面这个地址，谢谢！",
      t: {
        ja: ["こちらの住所までお願いします。ありがとうございます。", "Kochira no jūsho made onegaishimasu."],
        ko: ["이 주소로 가 주세요. 감사합니다.", "I jusoro ga juseyo. Gamsahamnida."],
        fr: ["Veuillez m’emmener à cette adresse, s’il vous plaît. Merci !", ""],
        es: ["Por favor, lléveme a esta dirección. ¡Gracias!", ""],
        th: ["กรุณาพาไปที่อยู่นี้ด้วยครับ/ค่ะ ขอบคุณครับ/ค่ะ", "Karuna pha pai thiyu ni duai."],
        de: ["Bitte bringen Sie mich zu dieser Adresse. Vielen Dank!", ""],
        it: ["Per favore mi porti a questo indirizzo. Grazie!", ""]
      }
    },
    {
      id: "tax-free",
      scenario: "transport",
      en: "Is tax-free shopping available with a passport?",
      zh: "请问持护照可以办理免税（退税）吗？",
      t: {
        ja: ["パスポートで免税手続きはできますか？", "Pasupōto de menzei tetsuzuki wa dekimasu ka?"],
        ko: ["여권으로 면세(택스프리) 혜택을 받을 수 있나요?", "Yeogwoneuro myeonse hyetaegeul badeul su innayo?"],
        fr: ["La détaxe est-elle disponible avec mon passeport ?", ""],
        es: ["¿Tienen compras libres de impuestos (Tax-Free) con pasaporte?", ""],
        th: ["ซื้อสินค้าปลอดภาษี (Tax-Free) ด้วยพาสปอร์ตได้ไหม", "Sue sinkha plot phasi duai phatsapot dai mai?"],
        de: ["Ist Tax-Free-Shopping mit meinem Reisepass möglich?", ""],
        it: ["È disponibile il servizio Tax-Free con passaporto?", ""]
      }
    }
  ];

  var langSelect = widget.querySelector("[data-phrase-lang]");
  var scenarioSelect = widget.querySelector("[data-phrase-scenario]");
  var listHost = widget.querySelector("[data-phrase-list]");
  var noteInput = widget.querySelector("[data-phrase-note]");
  var generateBtn = widget.querySelector("[data-phrase-generate]");
  var sampleBtn = widget.querySelector("[data-phrase-sample]");
  var fullscreenBtn = widget.querySelector("[data-phrase-fullscreen]");
  var statusEl = widget.querySelector("[data-phrase-status]");
  var errorEl = widget.querySelector("[data-phrase-error]");
  var previewSection = widget.querySelector("[data-phrase-result]");
  var cardStage = widget.querySelector("[data-phrase-card]");
  var pngImg = widget.querySelector("[data-phrase-png]");
  var downloadLink = widget.querySelector("[data-phrase-download]");
  var convertBlock = widget.querySelector("[data-tool-convert]");
  var modal = widget.querySelector("[data-phrase-modal]");
  var modalCard = widget.querySelector("[data-phrase-modal-card]");
  var modalClose = widget.querySelector("[data-phrase-modal-close]");

  var selectedIds = new Set(["no-peanuts", "no-shellfish", "no-spicy"]);
  var activeUrl = null;

  function telemetry(event, fields) {
    if (typeof window.trackAnalyticsEvent === "function") {
      try {
        window.trackAnalyticsEvent(event, Object.assign({ tool: "travel_phrase_cards" }, fields || {}));
      } catch (_) {}
    }
  }

  function setStatus(msg) { statusEl.textContent = msg; }
  function setError(msg) { errorEl.textContent = msg || ""; errorEl.hidden = !msg; }

  function renderChecklist() {
    var scenario = scenarioSelect.value;
    var lang = langSelect.value;
    listHost.textContent = "";
    PHRASES.filter(function (p) { return scenario === "all" || p.scenario === scenario; }).forEach(function (p) {
      var label = document.createElement("label");
      label.className = "phrase-option";
      var box = document.createElement("input");
      box.type = "checkbox";
      box.value = p.id;
      box.checked = selectedIds.has(p.id);
      box.addEventListener("change", function () {
        if (box.checked) {
          if (selectedIds.size >= 6) {
            box.checked = false;
            setError(zh ? "单张卡片最多选 6 句，以保证现场清晰大字展示。" : "Select up to 6 phrases per card so the text stays large and readable.");
            return;
          }
          selectedIds.add(p.id);
          setError("");
        } else {
          selectedIds.delete(p.id);
        }
      });
      var textWrap = document.createElement("span");
      textWrap.className = "phrase-option-text";
      var strong = document.createElement("strong");
      strong.textContent = zh ? p.zh : p.en;
      var small = document.createElement("small");
      small.textContent = p.t[lang][0];
      textWrap.appendChild(strong);
      textWrap.appendChild(small);
      label.appendChild(box);
      label.appendChild(textWrap);
      listHost.appendChild(label);
    });
  }

  function wrapCanvasText(ctx, text, maxWidth) {
    var words = /\s/.test(text) ? text.split(/\s+/) : text.split("");
    var sep = /\s/.test(text) ? " " : "";
    var lines = [];
    var current = "";
    for (var i = 0; i < words.length; i += 1) {
      var candidate = current ? current + sep + words[i] : words[i];
      if (ctx.measureText(candidate).width > maxWidth && current) {
        lines.push(current);
        current = words[i];
      } else {
        current = candidate;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  function renderHtmlCard(target, langKey, picked, note) {
    var meta = LANGUAGES[langKey];
    target.textContent = "";
    var head = document.createElement("div");
    head.className = "phrase-card-head";
    var badge = document.createElement("span");
    badge.className = "phrase-card-badge";
    badge.textContent = meta.header;
    head.appendChild(badge);
    target.appendChild(head);

    var list = document.createElement("div");
    list.className = "phrase-card-items";
    picked.forEach(function (p) {
      var item = document.createElement("div");
      item.className = "phrase-card-item";
      var foreign = document.createElement("p");
      foreign.className = "phrase-card-foreign";
      foreign.textContent = p.t[langKey][0];
      item.appendChild(foreign);
      if (p.t[langKey][1]) {
        var pron = document.createElement("p");
        pron.className = "phrase-card-pron";
        pron.textContent = p.t[langKey][1];
        item.appendChild(pron);
      }
      var gloss = document.createElement("p");
      gloss.className = "phrase-card-gloss";
      gloss.textContent = zh ? p.zh : p.en;
      item.appendChild(gloss);
      list.appendChild(item);
    });
    target.appendChild(list);

    if (note) {
      var noteBox = document.createElement("div");
      noteBox.className = "phrase-card-note";
      var noteLabel = document.createElement("strong");
      noteLabel.textContent = zh ? "备注 / 目的地地址" : "Note / Hotel or Destination";
      var noteBody = document.createElement("p");
      noteBody.textContent = note;
      noteBox.appendChild(noteLabel);
      noteBox.appendChild(noteBody);
      target.appendChild(noteBox);
    }
  }

  function buildPng(langKey, picked, note) {
    var meta = LANGUAGES[langKey];
    var width = 1080;
    var height = Math.max(1180, 340 + picked.length * 185 + (note ? 170 : 0));
    var canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    var ctx = canvas.getContext("2d");

    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = "#065f46";
    ctx.fillRect(0, 0, width, 168);

    ctx.fillStyle = "#ecfdf5";
    ctx.font = "700 44px -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Hiragino Sans', sans-serif";
    ctx.fillText(meta.header, 64, 96);
    ctx.fillStyle = "#a7f3d0";
    ctx.font = "500 26px -apple-system, BlinkMacSystemFont, 'PingFang SC', sans-serif";
    ctx.fillText(zh ? "本地生成 · 展示给店员或司机即可" : "Show this screen to restaurant staff, hotel desk, or driver", 64, 140);

    var y = 228;
    picked.forEach(function (p) {
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 2;
      var foreignFont = "700 38px -apple-system, BlinkMacSystemFont, 'Hiragino Sans', 'Malgun Gothic', sans-serif";
      ctx.font = foreignFont;
      var fLines = wrapCanvasText(ctx, p.t[langKey][0], width - 176);
      var pronText = p.t[langKey][1] || "";
      var glossFont = "500 26px -apple-system, BlinkMacSystemFont, 'PingFang SC', sans-serif";
      ctx.font = glossFont;
      var gLines = wrapCanvasText(ctx, zh ? p.zh : p.en, width - 176);
      var boxH = 54 + fLines.length * 50 + (pronText ? 34 : 0) + gLines.length * 36 + 24;

      ctx.fillRect(56, y, width - 112, boxH);
      ctx.strokeRect(56, y, width - 112, boxH);
      ctx.fillStyle = "#047857";
      ctx.fillRect(56, y, 10, boxH);

      var ty = y + 52;
      ctx.fillStyle = "#0f172a";
      ctx.font = foreignFont;
      fLines.forEach(function (line) {
        ctx.fillText(line, 92, ty);
        ty += 50;
      });
      if (pronText) {
        ctx.fillStyle = "#047857";
        ctx.font = "500 24px -apple-system, BlinkMacSystemFont, sans-serif";
        ctx.fillText(pronText, 92, ty);
        ty += 34;
      }
      ctx.fillStyle = "#475569";
      ctx.font = glossFont;
      gLines.forEach(function (line) {
        ctx.fillText(line, 92, ty);
        ty += 36;
      });
      y += boxH + 22;
    });

    if (note) {
      ctx.fillStyle = "#fefce8";
      ctx.strokeStyle = "#fde047";
      ctx.fillRect(56, y, width - 112, 128);
      ctx.strokeRect(56, y, width - 112, 128);
      ctx.fillStyle = "#854d0e";
      ctx.font = "700 26px -apple-system, BlinkMacSystemFont, 'PingFang SC', sans-serif";
      ctx.fillText(zh ? "地址 / 补充备注" : "Destination / Custom Note", 86, y + 44);
      ctx.fillStyle = "#0f172a";
      ctx.font = "600 30px -apple-system, BlinkMacSystemFont, 'PingFang SC', sans-serif";
      ctx.fillText(note.slice(0, 64), 86, y + 92);
    }

    ctx.fillStyle = "#64748b";
    ctx.font = "500 22px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText("Created locally on xiaozhonglvyou.com · CrazyAIAgent", 64, height - 34);

    return new Promise(function (resolve, reject) {
      canvas.toBlob(function (blob) {
        if (!blob) reject(new Error("Canvas export unavailable"));
        else resolve({ blob: blob, width: width, height: height });
      }, "image/png");
    });
  }

  function generateCard(sourceMode) {
    var picked = PHRASES.filter(function (p) { return selectedIds.has(p.id); });
    if (!picked.length) {
      setError(zh ? "请至少勾选 1 句常用语或过敏提示。" : "Select at least one phrase before generating your card.");
      return;
    }
    setError("");
    var langKey = langSelect.value;
    var note = (noteInput.value || "").trim().slice(0, 80);

    renderHtmlCard(cardStage, langKey, picked, note);
    renderHtmlCard(modalCard, langKey, picked, note);
    previewSection.hidden = false;
    if (convertBlock) convertBlock.hidden = false;

    buildPng(langKey, picked, note).then(function (out) {
      if (activeUrl) URL.revokeObjectURL(activeUrl);
      activeUrl = URL.createObjectURL(out.blob);
      pngImg.src = activeUrl;
      pngImg.width = out.width;
      pngImg.height = out.height;
      downloadLink.href = activeUrl;
      downloadLink.download = "travel-card-" + langKey + ".png";
      downloadLink.hidden = false;
      var kb = (out.blob.size / 1024).toFixed(1);
      setStatus(
        zh
          ? "已本地生成 " + LANGUAGES[langKey].zh + " 旅行卡片（" + picked.length + " 句 · " + out.width + "×" + out.height + " PNG · " + kb + " KiB），可直接全屏展示或保存到相册。"
          : "Generated " + LANGUAGES[langKey].en + " card locally (" + picked.length + " phrases · " + out.width + "×" + out.height + " PNG · " + kb + " KiB). Save to Photos or open full-screen view."
      );
      telemetry("tool_success", { mode: sourceMode || "manual", language: langKey, count: picked.length });
    }).catch(function () {
      setError(zh ? "当前浏览器未能导出 PNG，但仍可直接截屏或使用全屏展示。" : "PNG export failed in this browser, though the full-screen card view still works.");
    });
  }

  langSelect.addEventListener("change", renderChecklist);
  scenarioSelect.addEventListener("change", renderChecklist);
  generateBtn.addEventListener("click", function () { generateCard("manual"); });

  if (sampleBtn) {
    sampleBtn.addEventListener("click", function () {
      langSelect.value = "ja";
      scenarioSelect.value = "allergy";
      selectedIds = new Set(["no-peanuts", "no-shellfish", "no-spicy"]);
      noteInput.value = zh ? "Shinjuku Granbell Hotel（新宿格蘭貝爾酒店）" : "Shinjuku Granbell Hotel, Tokyo";
      renderChecklist();
      generateCard("sample");
    });
  }

  if (fullscreenBtn && modal && modalClose) {
    fullscreenBtn.addEventListener("click", function () {
      modal.hidden = false;
      modalClose.focus();
    });
    modalClose.addEventListener("click", function () {
      modal.hidden = true;
      fullscreenBtn.focus();
    });
  }

  renderChecklist();
  setStatus(zh ? "选择目的地语言与场景，或点击上方示例按钮一键预览。" : "Choose a destination language and phrases, or click the sample button to preview immediately.");
})();
