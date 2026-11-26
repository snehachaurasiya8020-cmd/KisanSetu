// ═══════════════════════════════════════════════════════════════
// KisanSetu — Kisan Sahayak AI Bot
// Bilingual (EN + HI) · Voice Input · Read Aloud
// Zero-cost hybrid intent engine using local knowledge base
// ═══════════════════════════════════════════════════════════════
"use strict";

const KisanBot = (() => {

  // ── State ────────────────────────────────────────────────────
  let lang        = "en";
  let isOpen      = false;
  let isListening = false;
  let recognition = null;
  let synth       = window.speechSynthesis || null;
  const history   = KSUtils.lsGet("ks_bot_history", []).slice(-20);

  // ── DOM refs ─────────────────────────────────────────────────
  const $ = id => document.getElementById(id);

  // ── Knowledge base intents ───────────────────────────────────
  const INTENTS = [
    // ── Mandi prices ──────────────────────────────────────────
    { id:"mandi_wheat",
      patterns: [/wheat.*price|gehu.*bhav|गेहूँ.*भाव|gehu.*rate|wheat.*rate/i],
      answer: (l, loc) => {
        const data = KS_DATA.mandis.filter(m => m.crop === "Wheat").slice(0,3);
        const rows = data.map(m => `${m.district} (${m.state}): ₹${m.modal.toLocaleString("en-IN")}/q`).join(", ");
        return l === "hi"
          ? `🌾 गेहूँ का आज का भाव:\n${rows}\nसभी भाव देखने के लिए "मंडी भाव" टैब खोलें।`
          : `🌾 Today's Wheat rates: ${rows}\nOpen the Mandi Prices tab for full list.`;
      }
    },
    { id:"mandi_rice",
      patterns: [/rice.*price|paddy.*rate|dhan.*bhav|dhaan.*rate|चावल.*भाव|धान.*भाव/i],
      answer: (l) => {
        const data = KS_DATA.mandis.filter(m => m.crop === "Rice").slice(0,3);
        const rows = data.map(m => `${m.district}: ₹${m.modal.toLocaleString("en-IN")}/q`).join(", ");
        return l === "hi"
          ? `🌾 धान का आज का भाव:\n${rows}`
          : `🌾 Today's Rice/Paddy rates: ${rows}`;
      }
    },
    { id:"mandi_tomato",
      patterns: [/tomato.*price|tamatar.*bhav|टमाटर.*भाव|tomato.*rate/i],
      answer: (l) => {
        const data = KS_DATA.mandis.filter(m => m.crop === "Tomato").slice(0,3);
        const rows = data.map(m => `${m.district}: ₹${m.modal.toLocaleString("en-IN")}/q`).join(", ");
        return l === "hi"
          ? `🍅 टमाटर का आज का भाव:\n${rows}\nटमाटर पर कोई MSP नहीं है।`
          : `🍅 Today's Tomato rates: ${rows}\nNote: No MSP for Tomato.`;
      }
    },
    { id:"mandi_mustard",
      patterns: [/mustard.*price|sarson.*bhav|सरसों.*भाव|mustard.*rate|sarson.*rate/i],
      answer: (l) => {
        const data = KS_DATA.mandis.filter(m => m.crop === "Mustard").slice(0,3);
        const rows = data.map(m => `${m.district}: ₹${m.modal.toLocaleString("en-IN")}/q`).join(", ");
        const msp  = KS_DATA.msp["Mustard"];
        return l === "hi"
          ? `🌿 सरसों का आज का भाव:\n${rows}\nMSP: ₹${msp.price.toLocaleString("en-IN")}/क्विंटल`
          : `🌿 Today's Mustard rates: ${rows}\nMSP: ₹${msp.price.toLocaleString("en-IN")}/quintal`;
      }
    },
    { id:"mandi_potato",
      patterns: [/potato.*price|aloo.*bhav|आलू.*भाव|potato.*rate/i],
      answer: (l) => {
        const data = KS_DATA.mandis.filter(m => m.crop === "Potato").slice(0,3);
        const rows = data.map(m => `${m.district}: ₹${m.modal.toLocaleString("en-IN")}/q`).join(", ");
        return l === "hi"
          ? `🥔 आलू का आज का भाव:\n${rows}\nआलू पर कोई MSP नहीं है।`
          : `🥔 Today's Potato rates: ${rows}\nNote: No MSP for Potato.`;
      }
    },

    // ── MSP ────────────────────────────────────────────────────
    { id:"msp",
      patterns: [/msp|minimum support price|न्यूनतम समर्थन मूल्य|samarthan mulya/i],
      answer: (l) => {
        const rows = Object.entries(KS_DATA.msp)
          .filter(([,v]) => v.price)
          .map(([k,v]) => `${k}: ₹${v.price.toLocaleString("en-IN")}/q`)
          .join("\n");
        return l === "hi"
          ? `🏛️ सरकारी MSP (2026-27):\n${rows}\nMSP के नीचे बिक्री न करें।`
          : `🏛️ Government MSP (2026-27):\n${rows}\nDo not sell below MSP.`;
      }
    },

    // ── Fertilizer dosage ──────────────────────────────────────
    { id:"fertilizer_wheat",
      patterns: [/wheat.*fertilizer|fertilizer.*wheat|gehu.*khad|गेहूँ.*खाद|urea.*wheat|wheat.*urea/i],
      answer: (l) => l === "hi"
        ? `🌾 गेहूँ के लिए खाद की मात्रा:\n• यूरिया: 65 kg/एकड़ (3 बार में)\n• DAP: 50 kg/एकड़ बुवाई के समय\n• MOP (पोटाश): 20 kg/एकड़\n• जिंक सल्फेट: 10 kg/एकड़ (जरूरत हो तो)\n\n💡 मिट्टी परीक्षण करवाएं और सिफारिश के अनुसार खाद डालें।`
        : `🌾 Wheat Fertilizer Dosage:\n• Urea: 65 kg/acre (3 splits)\n• DAP: 50 kg/acre at sowing\n• MOP (Potash): 20 kg/acre\n• Zinc Sulphate: 10 kg/acre if deficient\n\n💡 Always do soil testing for precise recommendations.`
    },
    { id:"fertilizer_rice",
      patterns: [/rice.*fertilizer|fertilizer.*rice|dhan.*khad|धान.*खाद|paddy.*fertilizer/i],
      answer: (l) => l === "hi"
        ? `🌾 धान के लिए खाद:\n• यूरिया: 55 kg/एकड़ (3 बार)\n• DAP: 50 kg/एकड़\n• MOP: 20 kg/एकड़\n• रोपाई से 15 दिन पहले हरी खाद करें।`
        : `🌾 Rice Fertilizer Dosage:\n• Urea: 55 kg/acre (3 splits)\n• DAP: 50 kg/acre\n• MOP: 20 kg/acre\n• Apply green manure 15 days before transplanting.`
    },
    { id:"fertilizer_general",
      patterns: [/fertilizer|khad|khadi|खाद|urea|dap|potash/i],
      answer: (l) => l === "hi"
        ? `🌱 खाद की जानकारी:\n• NPK 12:32:16 — सामान्य फसलों के लिए\n• यूरिया — नाइट्रोजन की कमी में\n• DAP — फास्फोरस की कमी में\n• पोटाश (MOP) — फल व जड़ फसलों के लिए\n\n💡 सबसे अच्छा: मिट्टी परीक्षण के बाद खाद डालें।`
        : `🌱 Fertilizer Guide:\n• NPK 12:32:16 — for most crops\n• Urea — for nitrogen boost\n• DAP — for phosphorus\n• Potash (MOP) — for root/fruit crops\n\n💡 Best: get a soil test before applying.`
    },

    // ── Pest control ───────────────────────────────────────────
    { id:"pest_aphid",
      patterns: [/aphid|mahu|माहू|louse|greenfly/i],
      answer: (l) => l === "hi"
        ? `🐛 माहू (Aphid) नियंत्रण:\n• जैविक: नीम तेल 5ml/L + साबुन 2ml/L\n• पीले चिपकने वाले जाल लगाएं\n• रासायनिक: इमिडाक्लोप्रिड 17.8% @ 0.5ml/L\n• ध्यान: फूल अवस्था में छिड़काव न करें`
        : `🐛 Aphid Control:\n• Organic: Neem oil 5ml/L + soap 2ml/L\n• Install yellow sticky traps\n• Chemical: Imidacloprid 17.8% SL @ 0.5ml/L\n• Note: Avoid spraying during flowering`
    },
    { id:"pest_general",
      patterns: [/pest|insect|kida|कीड़ा|कीट|bug|infestation|fungus|disease|blight|rust/i],
      answer: (l) => l === "hi"
        ? `🩺 फसल रोग/कीट सलाह:\nफसल चिकित्सक टैब खोलें — 3 चरण में:\n1️⃣ फसल चुनें\n2️⃣ प्रभावित भाग चुनें\n3️⃣ लक्षण चुनें\n→ रोग और उपचार मिलेगा।`
        : `🩺 For crop disease/pest advice:\nOpen the Crop Doctor tab — 3 easy steps:\n1️⃣ Select your crop\n2️⃣ Select affected plant part\n3️⃣ Select symptoms\n→ Get diagnosis and treatment.`
    },

    // ── Government schemes ─────────────────────────────────────
    { id:"scheme_pmkisan",
      patterns: [/pm.?kisan|pm kisan|प्रधानमंत्री किसान|पीएम किसान|pmkisan|6000|pm-kisan/i],
      answer: (l) => l === "hi"
        ? `🏛️ PM-KISAN योजना:\n• सालाना ₹6,000 (₹2,000 × 3 किस्त)\n• सभी भूमि-धारी किसानों को\n• पंजीकरण: pmkisan.gov.in\n• हेल्पलाइन: 155261 / 011-24300606\n• आधार-लिंक बैंक खाता जरूरी\n• eKYC करवाएं नहीं तो किस्त रुकेगी`
        : `🏛️ PM-KISAN Scheme:\n• ₹6,000/year (3 installments of ₹2,000)\n• All land-holding farmers eligible\n• Register at: pmkisan.gov.in\n• Helpline: 155261 / 011-24300606\n• Aadhaar-linked bank account required\n• Complete eKYC to avoid payment hold`
    },
    { id:"scheme_pmfby",
      patterns: [/pmfby|fasal bima|फसल बीमा|crop insurance|pradhan mantri fasal|insurance/i],
      answer: (l) => l === "hi"
        ? `🛡️ PMFBY (फसल बीमा):\n• खरीफ: 2% प्रीमियम | रबी: 1.5% | वाणिज्य: 5%\n• ओले, बाढ़, सूखे, कीट सभी कवर\n• पंजीकरण: pmfby.gov.in\n• बैंक/CSC/ऑनलाइन आवेदन करें\n• नजदीकी KCC बैंक में संपर्क करें\n• फसल नुकसान: 72 घंटे में सूचना दें`
        : `🛡️ PMFBY (Crop Insurance):\n• Premium: 2% Kharif | 1.5% Rabi | 5% Commercial\n• Covers hail, flood, drought, pests\n• Register at: pmfby.gov.in\n• Apply at bank/CSC/online\n• Crop loss: notify within 72 hours`
    },
    { id:"scheme_kcc",
      patterns: [/kcc|kisan credit card|किसान क्रेडिट कार्ड|credit card.*farmer|farm.*loan|kisaan credit/i],
      answer: (l) => l === "hi"
        ? `💳 किसान क्रेडिट कार्ड (KCC):\n• 4% ब्याज दर पर ₹3 लाख तक ऋण\n• बीज, खाद, कीटनाशक, उपकरण हेतु\n• नजदीकी बैंक/CSC/pmkisan.gov.in\n• जरूरी दस्तावेज: आधार, जमीन के कागज, खसरा\n• SMS बैंकिंग और RuPay कार्ड मिलता है`
        : `💳 Kisan Credit Card (KCC):\n• Loan up to ₹3 lakh @ 4% interest\n• For seeds, fertilizer, pesticides, equipment\n• Apply at bank/CSC/pmkisan.gov.in\n• Documents: Aadhaar, land records, Khasra\n• Get RuPay card + SMS banking`
    },
    { id:"scheme_enam",
      patterns: [/enam|e-nam|e nam|national.*market|rashtriya.*mandi|ई-नाम/i],
      answer: (l) => l === "hi"
        ? `🌐 e-NAM (ई-नाम) — राष्ट्रीय कृषि बाजार:\n• enam.gov.in पर पंजीकरण करें\n• ऑनलाइन बोली लगाकर बेहतर भाव पाएं\n• टोल-फ्री: 1800-270-0224\n• देशभर की 1000+ मंडियों से जुड़ें`
        : `🌐 e-NAM — National Agriculture Market:\n• Register at enam.gov.in\n• Get better prices via online bidding\n• Toll-free: 1800-270-0224\n• Access 1000+ mandis across India`
    },
    { id:"scheme_all",
      patterns: [/scheme|yojana|सरकारी योजना|government scheme|subsidy|sarkar/i],
      answer: (l) => l === "hi"
        ? `🏛️ किसानों के लिए सरकारी योजनाएं:\n1. PM-KISAN — ₹6,000/साल आय सहायता\n2. PMFBY — फसल बीमा\n3. KCC — 4% ब्याज पर ऋण\n4. e-NAM — ऑनलाइन मंडी\n5. PM-KMY — किसान पेंशन\n6. Soil Health Card — मिट्टी परीक्षण\n7. RKVY — कृषि विकास योजना\n\nकिसी एक का नाम पूछें, विस्तार से बताएंगे।`
        : `🏛️ Key Government Schemes for Farmers:\n1. PM-KISAN — ₹6,000/year income support\n2. PMFBY — Crop insurance\n3. KCC — Loan @ 4% interest\n4. e-NAM — Online mandi\n5. PM-KMY — Farmer pension\n6. Soil Health Card — Free soil testing\n7. RKVY — Agriculture development\n\nAsk about any specific scheme for details.`
    },

    // ── Weather ────────────────────────────────────────────────
    { id:"weather",
      patterns: [/weather|mausam|मौसम|rain|barish|बारिश|temperature|tapman|spray.*safe|chidkav/i],
      answer: (l, loc) => {
        const dist = loc?.district || "Nashik";
        const w = KS_DATA.weather[dist] || Object.values(KS_DATA.weather)[0];
        const spray = w.sprayOk ? (l === "hi" ? "✅ आज छिड़काव उचित है।" : "✅ Spraying safe today.") : (l === "hi" ? "❌ आज छिड़काव न करें।" : "❌ Avoid spraying today.");
        return l === "hi"
          ? `🌤️ ${dist} का मौसम:\n${w.icon} ${w.condition} · ${w.temp}°C\nनमी: ${w.humidity}% · हवा: ${w.wind} km/h\n${w.alert ? `⚠️ ${w.alert}` : ""}\n📋 सलाह: ${w.advisory}\n${spray}`
          : `🌤️ Weather for ${dist}:\n${w.icon} ${w.condition} · ${w.temp}°C\nHumidity: ${w.humidity}% · Wind: ${w.wind} km/h\n${w.alert ? `⚠️ ${w.alert}` : ""}\n📋 Advisory: ${w.advisory}\n${spray}`;
      }
    },

    // ── Sowing calendar ────────────────────────────────────────
    { id:"sowing",
      patterns: [/sow|buwai|बुवाई|plant.*when|kab.*laga|kharif|rabi|zaid|season|mosum/i],
      answer: (l) => {
        const now = new Date().getMonth(); // 0=Jan
        const inSeason = KS_DATA.sowingCalendar.filter(c => c.sowingMonths.includes(now));
        const names = inSeason.map(c => l === "hi" ? c.cropHi : c.crop).join(", ");
        return l === "hi"
          ? `📅 इस महीने बुवाई योग्य फसलें:\n${names || "इस माह कोई मुख्य फसल नहीं"}\n\nबुवाई कैलेंडर के लिए "मौसम और बुवाई" टैब खोलें।`
          : `📅 Crops suitable to sow this month:\n${names || "No major crops this month"}\n\nOpen Weather & Sowing tab for full calendar.`;
      }
    },

    // ── Helpline ───────────────────────────────────────────────
    { id:"helpline",
      patterns: [/helpline|help|toll.?free|call|phone|number|contact|kisan call|1800/i],
      answer: (l) => l === "hi"
        ? `📞 किसान हेल्पलाइन नंबर:\n• किसान कॉल सेंटर: 1800-180-1551 (निःशुल्क)\n• PM-KISAN: 155261\n• मौसम: 1800-180-1717\n• मृदा स्वास्थ्य: 1800-180-1551\n• बीज: 1800-420-1711\n• पशु: 1962\n📱 Kisan Suvidha App: Google Play पर उपलब्ध`
        : `📞 Farmer Helpline Numbers:\n• Kisan Call Centre: 1800-180-1551 (Free)\n• PM-KISAN: 155261\n• Weather: 1800-180-1717\n• Soil Health: 1800-180-1551\n• Seeds: 1800-420-1711\n• Animal: 1962\n📱 Kisan Suvidha App: Available on Google Play`
    },

    // ── Soil health ────────────────────────────────────────────
    { id:"soil",
      patterns: [/soil|mitti|मिट्टी|soil test|soil health|mitti parikshan|soil card|ph/i],
      answer: (l) => l === "hi"
        ? `🌱 मिट्टी परीक्षण:\n• नजदीकी KVK (कृषि विज्ञान केंद्र) में जाएं\n• सरकारी प्रयोगशाला में मुफ्त परीक्षण\n• soilhealth.dac.gov.in पर कार्ड देखें\n• pH 6.5-7.5 अच्छी फसल के लिए उचित है\n• जैविक खाद से मिट्टी सुधारें`
        : `🌱 Soil Health:\n• Visit nearest KVK for free soil testing\n• Check soil health card at soilhealth.dac.gov.in\n• Ideal pH: 6.5-7.5 for most crops\n• Use organic matter to improve soil\n• Test every 3 years`
    },

    // ── Water irrigation ───────────────────────────────────────
    { id:"irrigation",
      patterns: [/irrigation|drip|sprinkler|paani|पानी|sinchai|सिंचाई|water.*crop/i],
      answer: (l) => l === "hi"
        ? `💧 सिंचाई सलाह:\n• टपक सिंचाई (Drip) से 40-50% पानी बचाएं\n• फव्वारा (Sprinkler) — गेहूँ, सब्जियों के लिए\n• PM Krishi Sichai Yojana — 55% सब्सिडी\n• सुबह या शाम को सिंचाई करें, दोपहर नहीं\n• ड्रिप सिस्टम पर 90% तक सब्सिडी उपलब्ध`
        : `💧 Irrigation Tips:\n• Drip irrigation saves 40-50% water\n• Sprinkler — good for wheat and vegetables\n• PM Krishi Sichai Yojana — 55% subsidy\n• Irrigate early morning or evening, not noon\n• Up to 90% subsidy on drip systems available`
    },

    // ── Profit calculator ──────────────────────────────────────
    { id:"profit",
      patterns: [/profit|labh|लाभ|income|amdani|आमदनी|calculator|calculate|how much.*earn|kitna.*milega/i],
      answer: (l) => l === "hi"
        ? `🧮 लाभ कैलकुलेटर:\nलाभ कैलकुलेटर टैब खोलें:\n• फसल चुनें\n• क्विंटल भरें\n• परिवहन लागत भरें\n→ सबसे अच्छी मंडी दिखाएंगे।`
        : `🧮 Use the Profit Calculator tab:\n• Select your crop\n• Enter quantity in quintals\n• Enter transport cost\n→ We'll show the best mandi for maximum profit.`
    },

    // ── Greeting ───────────────────────────────────────────────
    { id:"greeting",
      patterns: [/^(hello|hi|namaste|नमस्ते|नमस्कार|helo|jai kisan|jai kisaan|ram ram|sat sri akal)/i],
      answer: (l) => l === "hi"
        ? `🙏 नमस्ते! मैं किसान सहायक हूँ।\n\nआप पूछ सकते हैं:\n• गेहूँ का भाव\n• खाद की मात्रा\n• फसल बीमा\n• मौसम\n• PM-KISAN\n• फसल रोग\n• मिट्टी परीक्षण`
        : `🙏 Hello! I'm Kisan Sahayak, your farming assistant.\n\nYou can ask me about:\n• Mandi prices (wheat, rice, tomato...)\n• Fertilizer dosage\n• Crop insurance (PMFBY)\n• PM-KISAN scheme\n• Weather advisory\n• Crop diseases\n• Soil health`
    },

    // ── Fallback ───────────────────────────────────────────────
    { id:"fallback",
      patterns: [/.*/],
      answer: (l) => l === "hi"
        ? `🤔 मुझे समझ नहीं आया। कृपया सरल शब्दों में पूछें।\n\nउदाहरण:\n• "गेहूँ का भाव"\n• "PM-KISAN क्या है"\n• "टमाटर में कीड़े"\n• "आज मौसम कैसा है"`
        : `🤔 I didn't understand that. Please rephrase.\n\nTry asking:\n• "wheat price today"\n• "what is PM-KISAN"\n• "tomato pest control"\n• "weather today"`
    },
  ];

  // ── Intent matching ──────────────────────────────────────────
  function matchIntent(query) {
    for (const intent of INTENTS) {
      for (const pattern of intent.patterns) {
        if (pattern.test(query)) return intent;
      }
    }
    return INTENTS[INTENTS.length - 1]; // fallback
  }

  // ── Generate reply ───────────────────────────────────────────
  function getReply(query, currentLoc) {
    const intent = matchIntent(query);
    const reply  = typeof intent.answer === "function"
      ? intent.answer(lang, currentLoc)
      : intent.answer;
    return { text: reply, intentId: intent.id };
  }

  // ── Render chat message ──────────────────────────────────────
  function renderMessage(text, role, id) {
    const chatEl = $("bot-messages");
    if (!chatEl) return;

    const div = document.createElement("div");
    div.className = `bot-msg bot-msg-${role}`;
    div.id = id || "";

    const bubble = document.createElement("div");
    bubble.className = "bot-bubble";
    bubble.textContent = text;

    if (role === "bot") {
      const speakBtn = document.createElement("button");
      speakBtn.className = "bot-speak-btn";
      speakBtn.title = lang === "hi" ? "सुनें" : "Read Aloud";
      speakBtn.innerHTML = "🔊";
      speakBtn.addEventListener("click", () => speak(text));

      const row = document.createElement("div");
      row.style.cssText = "display:flex;align-items:flex-start;gap:6px";
      row.appendChild(bubble);
      row.appendChild(speakBtn);
      div.appendChild(row);
    } else {
      div.appendChild(bubble);
    }

    chatEl.appendChild(div);
    chatEl.scrollTop = chatEl.scrollHeight;
    return div;
  }

  function renderTyping() {
    const chatEl = $("bot-messages");
    if (!chatEl) return null;
    const div = document.createElement("div");
    div.className = "bot-msg bot-msg-bot bot-typing";
    div.id = "bot-typing";
    div.innerHTML = `<div class="bot-bubble"><span class="dot"></span><span class="dot"></span><span class="dot"></span></div>`;
    chatEl.appendChild(div);
    chatEl.scrollTop = chatEl.scrollHeight;
    return div;
  }

  // ── Send message ─────────────────────────────────────────────
  function sendMessage(query, currentLoc) {
    if (!query.trim()) return;
    renderMessage(query, "user");

    const typingEl = renderTyping();
    setTimeout(() => {
      typingEl?.remove();
      const { text, intentId } = getReply(query, currentLoc);
      renderMessage(text, "bot");
      history.push({ role: "user", text: query });
      history.push({ role: "bot",  text, intentId });
      KSUtils.lsSet("ks_bot_history", history.slice(-40));
    }, 480 + Math.random() * 320);
  }

  // ── Speech Synthesis (Read Aloud) ────────────────────────────
  function speak(text) {
    if (!synth) return;
    synth.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang  = lang === "hi" ? "hi-IN" : "en-IN";
    utter.rate  = 0.9;
    utter.pitch = 1;
    synth.speak(utter);
  }

  // ── Speech Recognition (Voice Input) ────────────────────────
  function startVoice() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const micBtn = $("bot-mic-btn");
    if (!SpeechRecognition) {
      renderMessage(lang === "hi"
        ? "❌ इस ब्राउज़र में आवाज़ इनपुट उपलब्ध नहीं है।"
        : "❌ Voice input not supported in this browser. Try Chrome.", "bot");
      return;
    }

    if (isListening) {
      recognition?.stop();
      return;
    }

    recognition = new SpeechRecognition();
    recognition.lang        = lang === "hi" ? "hi-IN" : "en-IN";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      isListening = true;
      if (micBtn) { micBtn.classList.add("listening"); micBtn.title = lang === "hi" ? "सुन रहे हैं…" : "Listening…"; }
    };

    recognition.onresult = e => {
      const transcript = e.results[0][0].transcript;
      const input = $("bot-input");
      if (input) input.value = transcript;
      const loc = typeof KSLocation !== "undefined" ? KSLocation.getCurrent() : null;
      sendMessage(transcript, loc);
    };

    recognition.onerror = e => {
      isListening = false;
      if (micBtn) { micBtn.classList.remove("listening"); micBtn.title = lang === "hi" ? "बोलें" : "Voice"; }
      if (e.error !== "no-speech") {
        renderMessage(lang === "hi"
          ? "❌ आवाज़ नहीं मिली। फिर कोशिश करें।"
          : "❌ No voice detected. Please try again.", "bot");
      }
    };

    recognition.onend = () => {
      isListening = false;
      if (micBtn) { micBtn.classList.remove("listening"); micBtn.title = lang === "hi" ? "बोलें" : "Voice"; }
    };

    recognition.start();
  }

  // ── Open / Close bot ─────────────────────────────────────────
  function openBot() {
    isOpen = true;
    const panel = $("bot-panel");
    const fab   = $("bot-fab");
    if (panel) panel.classList.remove("hidden");
    if (fab)   fab.setAttribute("aria-expanded", "true");

    // Show welcome message if empty
    const chatEl = $("bot-messages");
    if (chatEl && chatEl.children.length === 0) {
      const welcome = lang === "hi"
        ? `🙏 नमस्ते! मैं किसान सहायक हूँ।\nमंडी भाव, खाद, बीमा, मौसम, PM-KISAN — सब पूछ सकते हैं!`
        : `🙏 Hello! I'm Kisan Sahayak.\nAsk me about mandi prices, fertilizer, weather, government schemes, crop diseases and more!`;
      renderMessage(welcome, "bot");
    }
    $("bot-input")?.focus();
  }

  function closeBot() {
    isOpen = false;
    const panel = $("bot-panel");
    const fab   = $("bot-fab");
    if (panel) panel.classList.add("hidden");
    if (fab)   fab.setAttribute("aria-expanded", "false");
    if (synth)  synth.cancel();
  }

  // ── Attach listeners ─────────────────────────────────────────
  function attachListeners() {
    const fab       = $("bot-fab");
    const closeBtn  = $("bot-close-btn");
    const sendBtn   = $("bot-send-btn");
    const micBtn    = $("bot-mic-btn");
    const input     = $("bot-input");
    const clearBtn  = $("bot-clear-btn");

    if (fab)      fab.addEventListener("click", () => isOpen ? closeBot() : openBot());
    if (closeBtn) closeBtn.addEventListener("click", closeBot);
    if (sendBtn)  sendBtn.addEventListener("click", () => {
      const q = input?.value?.trim();
      if (q) { const loc = typeof KSLocation !== "undefined" ? KSLocation.getCurrent() : null; sendMessage(q, loc); if (input) input.value = ""; }
    });
    if (micBtn)   micBtn.addEventListener("click", startVoice);
    if (input) {
      input.addEventListener("keydown", e => {
        if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendBtn?.click(); }
      });
    }
    if (clearBtn) clearBtn.addEventListener("click", () => {
      const chatEl = $("bot-messages");
      if (chatEl) chatEl.innerHTML = "";
      KSUtils.lsRemove("ks_bot_history");
      openBot(); // re-show welcome
    });

    // Suggested questions
    document.querySelectorAll(".bot-suggestion").forEach(btn => {
      btn.addEventListener("click", () => {
        const q = btn.dataset.q;
        const loc = typeof KSLocation !== "undefined" ? KSLocation.getCurrent() : null;
        if (q) { openBot(); sendMessage(q, loc); }
      });
    });
  }

  // ── Restore history ──────────────────────────────────────────
  function restoreHistory() {
    if (history.length > 0) {
      history.forEach(msg => renderMessage(msg.text, msg.role === "user" ? "user" : "bot"));
    }
  }

  // ── Set language ─────────────────────────────────────────────
  function setLang(newLang) {
    lang = newLang;
    const hdr = $("bot-header-title");
    if (hdr) hdr.textContent = newLang === "hi" ? "🌾 किसान सहायक" : "🌾 Kisan Sahayak";
    const ph = $("bot-input");
    if (ph) ph.placeholder = newLang === "hi" ? "यहाँ टाइप करें या बोलें…" : "Type or speak your question…";
    // Update suggestion buttons
    document.querySelectorAll(".bot-suggestion").forEach(btn => {
      const qHi = btn.dataset.qhi;
      const qEn = btn.dataset.q;
      if (newLang === "hi" && qHi) { btn.textContent = qHi; btn.dataset.q = qHi; }
      if (newLang === "en" && qEn) { btn.textContent = qEn; btn.dataset.q = qEn; }
    });
  }

  // ── Init ─────────────────────────────────────────────────────
  function init(initialLang) {
    lang = initialLang || "en";
    attachListeners();
    // Restore chat history (optional — only if same session)
    // restoreHistory();
    setLang(lang);
  }

  return { init, openBot, closeBot, sendMessage, speak, setLang, getReply };
})();
