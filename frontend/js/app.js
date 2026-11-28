// ═══════════════════════════════════════════════════════════════
// KisanSetu — Main Application
// ═══════════════════════════════════════════════════════════════
"use strict";

const KisanSetu = (() => {

  // ── State ────────────────────────────────────────────────────
  const state = {
    lang:         "en",         // "en" | "hi"
    activeTab:    "mandi",      // "mandi" | "calc" | "disease" | "weather"
    mandi: {
      search:    "",
      state:     "all",
      crop:      "all",
      district:  "all",
      savedIds:  new Set(),
    },
    calc: {
      crop:        "",
      qty:         50,
      transport:   120,
      prodCost:    0,
    },
    disease: {
      step:       1,
      crop:       "",
      part:       "",
      symptoms:   new Set(),
      results:    [],
    },
    weather: {
      district: "Nashik",
      sowingSeason: "Rabi",
    },
  };

  // ── DOM helpers ──────────────────────────────────────────────
  const $ = id => document.getElementById(id);
  const $$ = sel => document.querySelectorAll(sel);
  const t = key => KS_DATA.i18n[state.lang][key] || key;

  // ── Mode toggle (Simple / Detailed) ─────────────────────────
  const modeState = { simple: KSUtils.lsGet("ks_mode", "simple") === "simple" };

  function applyMode() {
    const dot   = $("mode-dot");
    const label = $("mode-label");
    const isHi  = state.lang === "hi";
    if (modeState.simple) {
      document.body.classList.add("simple-mode");
      if (dot)   dot.textContent   = "🏠";
      if (label) label.textContent = isHi ? "गाँव मोड" : "Village Mode";
    } else {
      document.body.classList.remove("simple-mode");
      if (dot)   dot.textContent   = "📊";
      if (label) label.textContent = isHi ? "शहर मोड" : "Analytics Mode";
    }
  }

  function toggleMode() {
    modeState.simple = !modeState.simple;
    KSUtils.lsSet("ks_mode", modeState.simple ? "simple" : "detail");
    applyMode();
    showToast(state.lang === "hi"
      ? (modeState.simple ? "गाँव मोड चालू" : "एनालिटिक्स मोड चालू")
      : (modeState.simple ? "Village Mode ON" : "Analytics Mode ON"));
    renderMandiTab();
  }

  // ── Schemes data ─────────────────────────────────────────────
  const SCHEMES = [
    { icon:"🌱", name:"PM-KISAN", nameHi:"पीएम-किसान", badge:"₹6,000/yr", badgeClass:"badge-green",
      desc:"Annual income support of ₹6,000 in 3 instalments of ₹2,000 for all land-holding farmer families.",
      descHi:"सभी किसान परिवारों को ₹6,000 सालाना, ₹2,000 × 3 किस्तों में।",
      link:"https://pmkisan.gov.in", q:"PM-KISAN scheme" },
    { icon:"🛡️", name:"PMFBY", nameHi:"पीएमएफबीवाई", badge:"Crop Insurance", badgeClass:"badge-blue",
      desc:"Crop insurance with 2% Kharif / 1.5% Rabi premium. Covers natural calamities, pests and diseases.",
      descHi:"2% खरीफ / 1.5% रबी प्रीमियम पर फसल बीमा। प्राकृतिक आपदा, कीट कवर।",
      link:"https://pmfby.gov.in", q:"crop insurance PMFBY" },
    { icon:"💳", name:"Kisan Credit Card", nameHi:"किसान क्रेडिट कार्ड", badge:"4% Interest", badgeClass:"badge-yellow",
      desc:"Collateral-free credit up to ₹3 lakh at 4% interest for seeds, fertilizers and equipment.",
      descHi:"बीज, खाद, उपकरण के लिए ₹3 लाख तक 4% ब्याज पर ऋण।",
      link:"https://www.nabard.org", q:"kisan credit card KCC" },
    { icon:"🌐", name:"e-NAM", nameHi:"ई-नाम", badge:"Online Market", badgeClass:"badge-green",
      desc:"National Agriculture Market — sell crops online via 1000+ e-mandis for transparent price discovery.",
      descHi:"1000+ ई-मंडियों पर ऑनलाइन बिक्री — उचित भाव पाएं।",
      link:"https://enam.gov.in", q:"enam online market" },
    { icon:"🧪", name:"Soil Health Card", nameHi:"मृदा स्वास्थ्य कार्ड", badge:"Free Test", badgeClass:"badge-blue",
      desc:"Free soil testing at government labs. Personalized nutrient and fertilizer recommendations.",
      descHi:"सरकारी प्रयोगशाला में मुफ्त मिट्टी परीक्षण और खाद सिफारिश।",
      link:"https://soilhealth.dac.gov.in", q:"soil health card" },
    { icon:"💧", name:"PM Krishi Sinchai", nameHi:"पीएम कृषि सिंचाई", badge:"55% Subsidy", badgeClass:"badge-yellow",
      desc:"Subsidy on micro-irrigation systems (drip/sprinkler). Har Khet Ko Pani scheme.",
      descHi:"टपक/फव्वारा सिंचाई पर 55% सब्सिडी। हर खेत को पानी।",
      link:"https://pmksy.gov.in", q:"PM Krishi Sinchai irrigation" },
  ];

  function renderSchemes() {
    const grid = $("schemes-grid");
    if (!grid) return;
    const isHi = state.lang === "hi";
    grid.innerHTML = SCHEMES.map(s => `
      <div class="scheme-card">
        <div class="scheme-icon">${s.icon}</div>
        <div class="scheme-name">${s.name}</div>
        <div class="scheme-name-hi">${s.nameHi}</div>
        <span class="badge ${s.badgeClass} scheme-badge">${s.badge}</span>
        <div class="scheme-desc">${isHi ? s.descHi : s.desc}</div>
        <button class="scheme-ask-btn bot-suggestion" data-q="${s.q}" data-qhi="${s.q}">
          🤖 ${isHi ? "बोट से पूछें" : "Ask Bot"}
        </button>
      </div>`).join("");

    // Wire ask-bot buttons
    grid.querySelectorAll(".scheme-ask-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        KisanBot.openBot();
        const loc = KSLocation.getCurrent();
        KisanBot.sendMessage(btn.dataset.q, loc);
      });
    });
  }

  // ── Location change handler ───────────────────────────────────
  function handleLocationChange(loc) {
    // Personalise weather pane
    if (loc.district) {
      state.weather.district = loc.district;
      const wSel = $("weather-district");
      if (wSel) {
        if (!Array.from(wSel.options).some(opt => opt.value === loc.district)) {
          wSel.appendChild(new Option(loc.district, loc.district));
        }
        wSel.value = loc.district;
      }
      if (KSUtils.lsGet("ks_weather_notifications", false)) scheduleWeatherNotification();
    }

    // Show recommended crops and nearby mandis
    const crops  = INDIA_LOCATIONS.getCropsForDistrict(loc.district);
    const mandis = INDIA_LOCATIONS.getNearbyMandis(loc.district);
    const wrap   = $("loc-crops-wrap");
    const cStrip = $("loc-crops-strip");
    const mStrip = $("loc-mandi-strip");
    if (wrap && crops.length) {
      wrap.classList.remove("hidden");
      if (cStrip) cStrip.innerHTML = crops.map(c => `<span class="loc-crop-pill">${c}</span>`).join("");
      if (mStrip) mStrip.innerHTML = mandis.map(m => `<span class="loc-mandi-pill">🏪 ${m}</span>`).join("");
    }

    // Filter mandi prices to this district if data exists
    const hasMandiData = KS_DATA.mandis.some(m => m.district === loc.district);
    if (hasMandiData) {
      state.mandi.district = loc.district;
      const distEl = $("filter-district");
      if (distEl) distEl.value = loc.district;
      showToast(state.lang === "hi"
        ? `${loc.district} की मंडी दरें दिखाई जा रही हैं`
        : `Showing mandi rates for ${loc.district}`);
    }

    KSLocation.updateLocationBanner(state.lang);
    if (state.activeTab === "mandi")   renderMandiTab();
    if (state.activeTab === "weather") renderWeatherTab();
  }

  // ── Init ─────────────────────────────────────────────────────
  function init() {
    loadSavedState();
    applyMode();
    buildUI();
    attachGlobalListeners();
    renderTicker();

    // Location engine
    KSLocation.buildLocationPanel(state.lang);
    KSLocation.attachListeners(state.lang);
    KSLocation.restoreLocation();
    KSLocation.onLocationChange(handleLocationChange);
    handleLocationChange(KSLocation.getCurrent());

    // AI Bot
    KisanBot.init(state.lang);

    // Farmer personal modules
    if (typeof KisanFarmer !== "undefined") {
      KisanFarmer.setLang(state.lang);
      KisanFarmer.renderTab("fasal");
    }

    switchTab("mandi");
    registerSW();
  }

  function loadSavedState() {
    const savedIds = KSUtils.lsGet("ks_saved_ids", []);
    state.mandi.savedIds = new Set(savedIds);
    const lang = KSUtils.lsGet("ks_lang", "en");
    state.lang = lang;
  }

  // ── Service Worker ───────────────────────────────────────────
  function registerSW() {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("../sw.js", { scope: "../" })
        .then(() => {
          const badge = $("offline-badge");
          if (badge) { badge.textContent = t("offlineReady"); badge.classList.add("ready"); }
        }).catch(() => {});
    }
  }

  // ── Build initial static UI ──────────────────────────────────
  function buildUI() {
    // Populate state filter
    const stateEl = $("filter-state");
    if (stateEl) {
      stateEl.innerHTML = `<option value="all">${t("allStates")}</option>`;
      KS_DATA.states.forEach(s => {
        const opt = new Option(s, s);
        stateEl.appendChild(opt);
      });
    }

    // Populate crop filter
    const cropEl = $("filter-crop");
    if (cropEl) {
      const crops = [...new Set(KS_DATA.mandis.map(m => m.crop))].sort();
      cropEl.innerHTML = `<option value="all">${t("allCrops")}</option>`;
      crops.forEach(c => cropEl.appendChild(new Option(c, c)));
    }

    // Populate district filter
    buildDistrictFilter("all");

    // Populate calc crop select
    const calcCropEl = $("calc-crop");
    if (calcCropEl) {
      const crops = [...new Set(KS_DATA.mandis.map(m => m.crop))].sort();
      calcCropEl.innerHTML = `<option value="">${t("calcCrop")}</option>`;
      crops.forEach(c => calcCropEl.appendChild(new Option(`${c}`, c)));
    }

    // Populate weather district
    const wDistEl = $("weather-district");
    if (wDistEl) {
      Object.keys(KS_DATA.weather).sort().forEach(d => {
        wDistEl.appendChild(new Option(d, d));
      });
      wDistEl.value = state.weather.district;
    }

    // Set language toggle text
    updateLangToggle();
    applyI18n();
  }

  function buildDistrictFilter(selectedState) {
    const el = $("filter-district");
    if (!el) return;
    const districts = selectedState === "all"
      ? [...new Set(KS_DATA.mandis.map(m => m.district))].sort()
      : [...new Set(KS_DATA.mandis.filter(m => m.state === selectedState).map(m => m.district))].sort();
    el.innerHTML = `<option value="all">${t("allDistricts")}</option>`;
    districts.forEach(d => el.appendChild(new Option(d, d)));
  }

  // ── i18n ─────────────────────────────────────────────────────
  function applyI18n() {
    // Translate all data-i18n elements
    document.querySelectorAll("[data-i18n]").forEach(el => {
      const key = el.dataset.i18n;
      el.textContent = t(key);
    });
    document.querySelectorAll("[data-i18n-ph]").forEach(el => {
      el.placeholder = t(el.dataset.i18nPh);
    });
    document.documentElement.lang = state.lang === "hi" ? "hi" : "en";
  }

  function updateLangToggle() {
    const btn = $("btn-lang");
    if (btn) btn.textContent = t("langToggle");
  }

  // ── Ticker ───────────────────────────────────────────────────
  function renderTicker() {
    const track = $("ticker-track");
    if (!track) return;
    // Sample top movers
    const items = KS_DATA.mandis.slice(0, 12).map(m => {
      const dir = KSUtils.trendDir(m.trend);
      const pct = KSUtils.trendPct(m.trend);
      const cls = dir === "rising" ? "ticker-up" : dir === "falling" ? "ticker-down" : "";
      const arrow = dir === "rising" ? "▲" : dir === "falling" ? "▼" : "●";
      const name = state.lang === "hi" ? m.cropHi : m.crop;
      return `<span class="ticker-item">
        <span>${name} · ${m.district}</span>
        <span class="ticker-price">${KSUtils.fmtINR(m.modal)}</span>
        <span class="${cls}">${arrow} ${pct > 0 ? "+" : ""}${pct}%</span>
      </span>`;
    });
    // Duplicate for seamless loop
    track.innerHTML = items.join("") + items.join("");
  }

  // ── Tab switching ────────────────────────────────────────────
  function switchTab(tabId) {
    state.activeTab = tabId;
    $$(".nav-tab").forEach(t => t.classList.remove("active"));
    const activeBtn = $(`tab-${tabId}`);
    if (activeBtn) activeBtn.classList.add("active");

    $$(".section-pane").forEach(p => p.classList.add("hidden"));
    const pane = $(`pane-${tabId}`);
    if (pane) pane.classList.remove("hidden");

    if (tabId === "mandi")   renderMandiTab();
    if (tabId === "calc")    renderCalcTab();
    if (tabId === "disease") renderDiseaseTab();
    if (tabId === "weather") renderWeatherTab();
    if (tabId === "schemes") renderSchemes();
    if (tabId === "farmer" && typeof KisanFarmer !== "undefined") {
      KisanFarmer.setLang(state.lang);
      KisanFarmer.renderTab("fasal");
    }
  }

  // ══════════════════════════════════════════════════════════════
  // MODULE 1: MANDI PRICES
  // ══════════════════════════════════════════════════════════════
  function getFilteredMandis() {
    const { search, state: st, crop, district } = state.mandi;
    return KS_DATA.mandis.filter(m => {
      if (st !== "all" && m.state !== st) return false;
      if (crop !== "all" && m.crop !== crop) return false;
      if (district !== "all" && m.district !== district) return false;
      if (search) {
        const hay = `${m.crop} ${m.cropHi} ${m.district} ${m.state}`.toLowerCase();
        if (!hay.includes(search.toLowerCase())) return false;
      }
      return true;
    });
  }

  function renderMandiTab() {
    const mandis = getFilteredMandis();
    const grid   = $("mandi-grid");
    const count  = $("mandi-count");
    if (!grid) return;

    if (count) count.textContent = `${mandis.length} mandi${mandis.length !== 1 ? "s" : ""}`;

    if (mandis.length === 0) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1">
          <div class="empty-icon">🌾</div>
          <h3>${t("noResults")}</h3>
          <p>${t("noResultsHint")}</p>
        </div>`;
      return;
    }

    grid.innerHTML = mandis.map(m => buildMandiCard(m)).join("");

    // Draw sparklines after DOM insertion
    requestAnimationFrame(() => {
      mandis.forEach(m => {
        const svgEl = $(`spark-${m.id}`);
        if (svgEl) {
          const dir = KSUtils.trendDir(m.trend);
          const color = dir === "rising" ? "#1a7a44" : dir === "falling" ? "#c62828" : "#f0a500";
          KSUtils.drawSparkline(svgEl, m.trend, color);
        }
      });
    });

    // Attach save + calc button events
    grid.querySelectorAll(".mc-save-btn").forEach(btn => {
      btn.addEventListener("click", () => toggleSave(btn.dataset.id));
    });
    grid.querySelectorAll(".mc-calc-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        state.calc.crop = btn.dataset.crop;
        switchTab("calc");
      });
    });
  }

  function buildMandiCard(m) {
    const dir     = KSUtils.trendDir(m.trend);
    const pct     = KSUtils.trendPct(m.trend);
    const tClass  = `trend-${dir}`;
    const tIcon   = dir === "rising" ? "▲" : dir === "falling" ? "▼" : "●";
    const tLabel  = dir === "rising" ? `${tIcon} +${pct}%` : dir === "falling" ? `${tIcon} ${pct}%` : `${tIcon} Stable`;
    const saved   = state.mandi.savedIds.has(m.id);
    const name    = state.lang === "hi" ? m.cropHi : m.crop;
    const nameAlt = state.lang === "hi" ? m.crop   : m.cropHi;
    const msp     = KS_DATA.msp[m.crop];
    let mspHtml   = "";
    if (msp && msp.price) {
      const diff = m.modal - msp.price;
      const cls  = diff >= 0 ? "mc-msp-above" : "mc-msp-below";
      const sign = diff >= 0 ? "+" : "";
      mspHtml = `<div class="mc-msp">MSP ${KSUtils.fmtINR(msp.price)} · <span class="${cls}">${sign}${KSUtils.fmtINR(diff)}</span></div>`;
    } else if (msp) {
      mspHtml = `<div class="mc-msp" style="color:var(--text-muted)">${t("noMsp")}</div>`;
    }

    return `
    <article class="mandi-card card-hover" aria-label="${name} at ${m.district}">
      <div class="mc-top">
        <div>
          <div class="mc-crop-name">${name}</div>
          <div class="mc-crop-hi">${nameAlt}</div>
          <div class="mc-district">📍 ${m.district}</div>
          <div class="mc-state">${m.state}</div>
        </div>
        <div>
          <span class="badge badge-green">${m.unit === "quintal" ? "Q" : m.unit}</span>
        </div>
      </div>
      <div class="mc-prices">
        <div>
          <div class="mc-modal">${KSUtils.fmtINR(m.modal)}</div>
          <div class="mc-unit">/quintal</div>
        </div>
        <div class="mc-range">
          <div>Min: ${KSUtils.fmtINR(m.min)}</div>
          <div>Max: ${KSUtils.fmtINR(m.max)}</div>
        </div>
      </div>
      ${mspHtml}
      <div class="mc-sparkline-wrap">
        <svg id="spark-${m.id}" class="mc-sparkline" aria-hidden="true"></svg>
        <span class="mc-trend-label ${tClass}">${tLabel}</span>
      </div>
      <div class="mc-actions">
        <button class="mc-save-btn ${saved ? "saved" : ""}" data-id="${m.id}" aria-label="Save ${name}">
          ${saved ? "★ " + t("saved") : "☆ " + t("saveCrop")}
        </button>
        <button class="mc-calc-btn" data-crop="${m.crop}" aria-label="Calculate profit for ${name}">
          🧮 Profit
        </button>
      </div>
    </article>`;
  }

  function toggleSave(id) {
    if (state.mandi.savedIds.has(id)) {
      state.mandi.savedIds.delete(id);
      showToast(state.lang === "hi" ? "हटाया गया" : "Removed from saved");
    } else {
      state.mandi.savedIds.add(id);
      showToast(state.lang === "hi" ? "सहेजा गया ★" : "Saved ★");
    }
    KSUtils.lsSet("ks_saved_ids", [...state.mandi.savedIds]);
    renderMandiTab();
  }

  // ══════════════════════════════════════════════════════════════
  // MODULE 2: PROFIT CALCULATOR
  // ══════════════════════════════════════════════════════════════
  function renderCalcTab() {
    // Set select to current state.calc.crop if set
    const sel = $("calc-crop");
    if (sel && state.calc.crop) sel.value = state.calc.crop;
    runCalculator();
  }

  function runCalculator() {
    const crop      = $("calc-crop")?.value || "";
    const qty       = parseFloat($("calc-qty")?.value) || 0;
    const transport = parseFloat($("calc-transport")?.value) || 0;
    const prodCost  = parseFloat($("calc-prodcost")?.value) || 0;
    const resultsEl = $("calc-results-area");
    if (!resultsEl) return;

    const v = KSUtils.validateCalcInput(crop, qty, transport);
    if (!v.valid) {
      resultsEl.innerHTML = `<div class="calc-hint-txt">${v.errors.join(" · ")}</div>`;
      return;
    }

    // Get all mandis for this crop, ranked by net profit
    const cropMandis = KS_DATA.mandis
      .filter(m => m.crop === crop)
      .map(m => ({
        ...m,
        profit: KSUtils.calcProfit(m, qty, transport, prodCost),
      }))
      .sort((a, b) => b.profit.net - a.profit.net);

    if (cropMandis.length === 0) {
      resultsEl.innerHTML = `<div class="calc-hint-txt">No mandi data for selected crop.</div>`;
      return;
    }

    const best = cropMandis[0];

    const rowsHtml = cropMandis.map((m, i) => {
      const p = m.profit;
      return `
        <div class="calc-mandi-row ${i === 0 ? "best" : ""}">
          <div class="calc-rank rank-${Math.min(i + 1, 3)}">${i + 1}</div>
          <div>
            <div class="cmr-name">${m.district}</div>
            <div class="cmr-state">${m.state} · ₹${KSUtils.fmtNum(m.modal)}/q</div>
          </div>
          <div class="cmr-profit">
            <div class="cmr-net">${KSUtils.fmtINR(Math.round(p.net))}</div>
            <div class="cmr-gross">Gross ${KSUtils.fmtINR(Math.round(p.gross))}</div>
          </div>
          ${i === 0 ? `<span class="cmr-best-badge">${t("calcBest")}</span>` : ""}
        </div>`;
    }).join("");

    // Profit breakdown bars for best mandi
    const bp  = best.profit;
    const max = bp.gross || 1;
    const profitBarsHtml = `
      <div class="profit-chart">
        <div class="profit-chart-title">Profit Breakdown — ${best.district}</div>
        ${buildProfitBar("Revenue", bp.gross, bp.gross, max, "#4caf50")}
        ${bp.prodTotal > 0 ? buildProfitBar("Prod Cost", bp.prodTotal, bp.prodTotal, max, "#ef5350") : ""}
        ${buildProfitBar("Transport", bp.transportTotal, bp.transportTotal, max, "#ff7043")}
        ${buildProfitBar("Net Profit", bp.net, bp.net, max, "#69f0ae")}
      </div>`;

    resultsEl.innerHTML = `
      <div class="calc-results-title">${t("calcBest")}: ${best.district}, ${best.state}</div>
      <div class="calc-mandis-list">${rowsHtml}</div>
      ${profitBarsHtml}`;
  }

  function buildProfitBar(label, value, absValue, max, color) {
    const pct = Math.max(4, Math.round((Math.abs(absValue) / Math.abs(max)) * 100));
    return `
      <div class="profit-bar-row">
        <span class="pb-label">${label}</span>
        <div class="pb-track">
          <div class="pb-fill" style="width:${pct}%;background:${color}">
            <span class="pb-val">${KSUtils.fmtINR(Math.round(Math.abs(value)))}</span>
          </div>
        </div>
      </div>`;
  }

  // ══════════════════════════════════════════════════════════════
  // MODULE 3: DISEASE WIZARD
  // ══════════════════════════════════════════════════════════════
  function renderDiseaseTab() {
    renderDiseaseStep();
  }

  function renderDiseaseStep() {
    const pane = $("pane-disease");
    if (!pane) return;
    const { step, crop, part, symptoms } = state.disease;

    // Update step indicators
    for (let i = 1; i <= 3; i++) {
      const el = $(`wizard-step-${i}`);
      if (!el) continue;
      el.classList.remove("active", "done");
      if (i === step) el.classList.add("active");
      if (i < step)  el.classList.add("done");
    }

    // Step 1 — Crop selection
    const cropPicker = $("disease-crop-picker");
    if (cropPicker) {
      const crops = [...new Set(KS_DATA.diseases.flatMap(d => d.crop === "all" ? ["All Crops"] : [d.crop]))];
      const uniqueCrops = [...new Set(KS_DATA.mandis.map(m => m.crop))];
      cropPicker.innerHTML = ["All Crops", ...uniqueCrops].map(c => {
        const icon = { "Wheat":"🌾","Rice":"🌾","Mustard":"🌿","Potato":"🥔","Tomato":"🍅","Sugarcane":"🌿","Onion":"🧅","Maize":"🌽","All Crops":"🌱" }[c] || "🌱";
        return `<button class="crop-btn ${crop === c ? "selected" : ""}" data-crop="${c}">
          <span class="btn-icon">${icon}</span>
          <span>${c}</span>
        </button>`;
      }).join("");

      cropPicker.querySelectorAll(".crop-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          state.disease.crop = btn.dataset.crop;
          state.disease.step = 2;
          state.disease.symptoms.clear();
          renderDiseaseStep();
        });
      });
    }

    // Step 2 — Affected part
    const partPicker = $("disease-part-picker");
    if (partPicker) {
      if (step >= 2) {
        partPicker.innerHTML = KS_DATA.symptomOptions.affectedPart.map(p => `
          <button class="part-btn ${part === p.value ? "selected" : ""}" data-part="${p.value}">
            <span class="btn-icon">${p.icon}</span>
            <span>${p.label}</span>
          </button>`).join("");
        partPicker.querySelectorAll(".part-btn").forEach(btn => {
          btn.addEventListener("click", () => {
            state.disease.part = btn.dataset.part;
            state.disease.step = 3;
            state.disease.symptoms.clear();
            renderDiseaseStep();
          });
        });
        partPicker.style.display = "flex";
      } else {
        partPicker.innerHTML = "";
        partPicker.style.display = "none";
      }
    }

    // Step 3 — Symptoms
    const symptomGrid = $("disease-symptom-grid");
    const diagnoseBtn = $("btn-diagnose");
    if (symptomGrid) {
      if (step >= 3 && part) {
        const opts = part === "stem" ? KS_DATA.symptomOptions.stemSymptoms
                   : part === "fruit" ? KS_DATA.symptomOptions.fruitSymptoms
                   : [...KS_DATA.symptomOptions.leafSymptoms];
        symptomGrid.innerHTML = opts.map(s => `
          <label class="symptom-check ${symptoms.has(s.value) ? "checked" : ""}">
            <input type="checkbox" value="${s.value}" ${symptoms.has(s.value) ? "checked" : ""} />
            ${s.label}
          </label>`).join("");
        symptomGrid.style.display = "grid";
        symptomGrid.querySelectorAll("input").forEach(cb => {
          cb.addEventListener("change", () => {
            if (cb.checked) state.disease.symptoms.add(cb.value);
            else state.disease.symptoms.delete(cb.value);
            cb.closest(".symptom-check").classList.toggle("checked", cb.checked);
          });
        });
        if (diagnoseBtn) diagnoseBtn.style.display = "flex";
      } else {
        symptomGrid.innerHTML = "";
        symptomGrid.style.display = "none";
        if (diagnoseBtn) diagnoseBtn.style.display = "none";
      }
    }

    // Clear result if back at early step
    if (step < 3) {
      const resultEl = $("disease-result");
      if (resultEl) resultEl.innerHTML = "";
    }
  }

  function runDiagnosis() {
    const { crop, part, symptoms } = state.disease;
    const cropFilter = crop === "All Crops" ? "all_pass" : crop;
    const matches = KSUtils.matchDiseases(KS_DATA.diseases, cropFilter, part, [...symptoms]);

    const resultEl = $("disease-result");
    if (!resultEl) return;

    if (matches.length === 0) {
      resultEl.innerHTML = `
        <div class="no-match-msg">
          <div style="font-size:2.5rem;margin-bottom:8px">🔍</div>
          <p>${state.lang === "hi" ? "कोई बीमारी नहीं मिली। अधिक लक्षण चुनें।" : "No matching disease found. Try selecting more symptoms."}</p>
        </div>`;
      return;
    }

    resultEl.innerHTML = matches.slice(0, 3).map((m, i) => buildDiseaseCard(m.disease, i, m.score)).join("");
    resultEl.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function buildDiseaseCard(d, rank, score) {
    const sevColor = { critical:"sev-critical", high:"sev-high", medium:"sev-medium", low:"sev-low" }[d.severity] || "";
    const sevLabel = KSUtils.cap(d.severity);
    const isHi     = state.lang === "hi";
    const name     = isHi ? d.nameHi : d.name;
    const desc     = isHi ? d.descriptionHi : d.description;
    const organic  = isHi ? d.organicTreatmentHi : d.organicTreatment;
    const chemical = isHi ? d.chemicalTreatmentHi : d.chemicalTreatment;
    const prevent  = isHi ? d.preventionTipHi : d.preventionTip;

    return `
    <div class="disease-result" style="margin-bottom:12px">
      <div class="dr-header">
        <span class="dr-icon">${d.icon}</span>
        <div>
          <div class="dr-name">${rank === 0 ? "✅ " : ""}${name}</div>
          <div class="dr-name-hi">${isHi ? d.name : d.nameHi}</div>
          <span class="badge badge-${d.severity}">${t("severity")}: ${sevLabel}</span>
          <span class="badge badge-grey" style="margin-left:4px">Match ${score}pt</span>
        </div>
      </div>
      <p class="dr-desc">${desc}</p>
      <div class="dr-treatment dr-treat-organic">
        <div class="dr-treat-header">🌿 ${t("organicTreat")}</div>
        <div class="dr-treat-body">${organic}</div>
      </div>
      <div class="dr-treatment dr-treat-chemical">
        <div class="dr-treat-header">🧪 ${t("chemicalTreat")}</div>
        <div class="dr-treat-body">${chemical}</div>
      </div>
      <div class="dr-treatment dr-treat-prevent">
        <div class="dr-treat-header">🛡️ ${t("prevention")}</div>
        <div class="dr-treat-body">${prevent}</div>
      </div>
    </div>`;
  }

  // ══════════════════════════════════════════════════════════════
  // MODULE 4: WEATHER & SOWING CALENDAR
  // ══════════════════════════════════════════════════════════════
  function updateWeatherNotifyButton() {
    const btn = $("btn-weather-notify");
    const label = $("weather-notify-label");
    const enabled = KSUtils.lsGet("ks_weather_notifications", false);
    if (label) label.textContent = enabled
      ? (state.lang === "hi" ? "Weather Alerts On" : "Weather Alerts On")
      : (state.lang === "hi" ? "मौसम अलर्ट चालू करें" : "Enable Weather Alerts");
    if (btn) btn.setAttribute("aria-pressed", enabled ? "true" : "false");
  }

  function scheduleWeatherNotification() {
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    const district = state.weather.district;
    const weather = KS_DATA.weather[district];
    if (!weather) return;

    const title = state.lang === "hi" ? `मौसम अलर्ट: ${district}` : `Weather Alert: ${district}`;
    const body = `${weather.icon} ${weather.condition}, ${weather.temp}°C. ${weather.alert ? weather.alert + ": " : ""}${weather.advisory}`;

    if ("serviceWorker" in navigator && navigator.serviceWorker.controller) {
      navigator.serviceWorker.ready.then(registration => {
        registration.showNotification(title, {
          body,
          tag: "kisansetu-weather",
        });
      }).catch(() => {});
    }
  }

  async function toggleWeatherNotifications() {
    if (!("Notification" in window)) {
      showToast(state.lang === "hi" ? "यह ब्राउज़र अलर्ट सपोर्ट नहीं करता" : "This browser does not support notifications");
      return;
    }
    const enabled = KSUtils.lsGet("ks_weather_notifications", false);
    if (enabled) {
      KSUtils.lsSet("ks_weather_notifications", false);
      updateWeatherNotifyButton();
      showToast(state.lang === "hi" ? "मौसम अलर्ट बंद" : "Weather alerts turned off");
      return;
    }

    const permission = Notification.permission === "granted"
      ? "granted"
      : await Notification.requestPermission();
    if (permission !== "granted") {
      showToast(state.lang === "hi" ? "अलर्ट अनुमति नहीं मिली" : "Notification permission denied");
      return;
    }
    KSUtils.lsSet("ks_weather_notifications", true);
    updateWeatherNotifyButton();
    scheduleWeatherNotification();
  }

  function renderWeatherTab() {
    renderWeatherCard();
    renderSowingCalendar();
    updateWeatherNotifyButton();
  }

  function renderWeatherCard() {
    const d = state.weather.district;
    const w = KS_DATA.weather[d] || {
      icon:"🌤️",
      condition: state.lang === "hi" ? "मौसम जानकारी उपलब्ध" : "Weather data available",
      temp:"--",
      humidity:"--",
      wind:"--",
      sprayOk:true,
      alert:"",
      advisory: state.lang === "hi"
        ? "इस स्थान के लिए सटीक मौसम जानकारी लोड हो रही है। सुबह या शाम छिड़काव सुरक्षित रखें।"
        : "Live weather details are loading for this location. Prefer spraying in the morning or evening."
    };
    const el = $("weather-card-content");
    if (!w || !el) return;

    const alertHtml = w.alert
      ? `<div class="wc-alert ${["Heat Advisory","Drought Watch"].includes(w.alert) ? "critical" : ""}">⚠️ ${w.alert} — ${w.advisory}</div>`
      : "";

    const sprayClass = w.sprayOk ? "spray-ok" : "spray-no";
    const sprayText  = w.sprayOk ? t("sprayOk") : t("sprayNotOk");
    const isHi       = state.lang === "hi";

    el.innerHTML = `
      ${alertHtml}
      <div class="wc-top">
        <div class="wc-emoji">${w.icon}</div>
        <div class="wc-info">
          <div class="wc-loc">📍 ${d}</div>
          <div class="wc-cond">${w.condition}</div>
          <div class="wc-temp">${w.temp}°C</div>
        </div>
        <div class="wc-humidity">
          <div class="wc-hum-label">${isHi ? "नमी" : "Humidity"}</div>
          <div class="wc-hum-val">${w.humidity}%</div>
          <div class="wc-hum-bar"><div class="wc-hum-fill" style="width:${w.humidity}%"></div></div>
        </div>
        <div class="wc-wind">
          <div class="wc-wind-label">${isHi ? "हवा" : "Wind"}</div>
          <div class="wc-wind-val">${w.wind} km/h</div>
        </div>
      </div>
      <div class="wc-spray-pill ${sprayClass}">${sprayText}</div>
      <div class="wc-advisory">
        <div class="wc-advisory-label">🌾 ${isHi ? "किसान सलाह" : "Farmer Advisory"}</div>
        ${w.advisory}
      </div>`;
  }

  function renderSowingCalendar() {
    const season = state.weather.sowingSeason;
    const crops  = KS_DATA.sowingCalendar.filter(c => c.season === season);
    const grid   = $("sowing-grid");
    if (!grid) return;

    const MONTHS = KSUtils.MONTHS_SHORT;
    const isHi   = state.lang === "hi";

    grid.innerHTML = crops.map(c => {
      const name    = isHi ? c.cropHi : c.crop;
      const nameAlt = isHi ? c.crop : c.cropHi;
      const waterIcon = { high:"💧💧💧", medium:"💧💧", low:"💧" }[c.waterReq] || "💧";

      // Month blocks
      const monthBlocks = MONTHS.map((m, i) => {
        const isSow     = c.sowingMonths.includes(i);
        const isHarvest = c.harvestMonths.includes(i);
        const cls = isSow ? "sc-sow" : isHarvest ? "sc-harvest" : "sc-other";
        const lbl = isSow ? m : isHarvest ? m : "";
        return `<span class="sc-month ${cls}" title="${isSow ? "Sow" : isHarvest ? "Harvest" : ""}">${m.charAt(0)}</span>`;
      }).join("");

      return `
      <div class="sowing-card" style="border-left:4px solid ${c.color}">
        <div class="sc-top">
          <div class="sc-dot" style="background:${c.color}"></div>
          <div>
            <div class="sc-name">${name}</div>
            <div class="sc-name-hi">${nameAlt}</div>
          </div>
        </div>
        <div class="sc-months">${monthBlocks}</div>
        <div class="sc-meta">
          <span>${waterIcon} ${KSUtils.cap(c.waterReq)}</span>
          <span>📦 ${c.expectedYield}</span>
        </div>
      </div>`;
    }).join("");

    // Legend
    const legendEl = $("sowing-legend");
    if (legendEl) {
      legendEl.innerHTML = `
        <span class="sc-month sc-sow" style="border-radius:4px;padding:3px 8px">Sow</span>
        <span class="sc-month sc-harvest" style="border-radius:4px;padding:3px 8px">Harvest</span>
        <span class="sc-month sc-other" style="border-radius:4px;padding:3px 8px">Off-season</span>`;
    }
  }

  // ══════════════════════════════════════════════════════════════
  // GLOBAL EVENT LISTENERS
  // ══════════════════════════════════════════════════════════════
  function attachGlobalListeners() {

    // ── Tab nav ────────────────────────────────────────────────
    $$(".nav-tab").forEach(btn => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });

    // ── Farmer sub-module nav ──────────────────────────────────
    $$(".farmer-subnav-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        $$(".farmer-subnav-btn").forEach(b => b.classList.remove("active"));
        $$(".fm-subpane").forEach(p => p.classList.add("hidden"));
        btn.classList.add("active");
        const pane = $(`pane-${btn.dataset.fsub}`);
        if (pane) pane.classList.remove("hidden");
        if (typeof KisanFarmer !== "undefined") {
          KisanFarmer.setLang(state.lang);
          KisanFarmer.renderTab(btn.dataset.fsub);
        }
      });
    });

    // ── Language toggle ────────────────────────────────────────
    const langBtn = $("btn-lang");
    if (langBtn) {
      langBtn.addEventListener("click", () => {
        state.lang = state.lang === "en" ? "hi" : "en";
        KSUtils.lsSet("ks_lang", state.lang);
        updateLangToggle();
        applyI18n();
        applyMode();
        KSLocation.refreshLang(state.lang);
        KisanBot.setLang(state.lang);
        renderTicker();
        switchTab(state.activeTab);
        showToast(state.lang === "hi" ? "हिंदी में बदला" : "Switched to English");
      });
    }

    // ── Mode toggle ────────────────────────────────────────────
    const modeBtn = $("btn-mode");
    if (modeBtn) modeBtn.addEventListener("click", toggleMode);

    // ── Simple mode search sync ────────────────────────────────
    const simpleSearch = $("mandi-search-simple");
    if (simpleSearch) {
      simpleSearch.addEventListener("input", KSUtils.debounce(e => {
        state.mandi.search = e.target.value;
        // Sync to main search if exists
        const mainSearch = $("mandi-search");
        if (mainSearch) mainSearch.value = e.target.value;
        renderMandiTab();
      }, 280));
    }

    // ── Mandi search ───────────────────────────────────────────
    const searchEl = $("mandi-search");
    if (searchEl) {
      searchEl.addEventListener("input", KSUtils.debounce(e => {
        state.mandi.search = e.target.value;
        renderMandiTab();
      }, 280));
    }

    // ── Mandi filters ──────────────────────────────────────────
    const stateEl = $("filter-state");
    if (stateEl) {
      stateEl.addEventListener("change", e => {
        state.mandi.state = e.target.value;
        state.mandi.district = "all";
        buildDistrictFilter(e.target.value);
        renderMandiTab();
      });
    }
    const cropEl = $("filter-crop");
    if (cropEl) {
      cropEl.addEventListener("change", e => { state.mandi.crop = e.target.value; renderMandiTab(); });
    }
    const distEl = $("filter-district");
    if (distEl) {
      distEl.addEventListener("change", e => { state.mandi.district = e.target.value; renderMandiTab(); });
    }

    // ── Calculator inputs ──────────────────────────────────────
    ["calc-crop","calc-qty","calc-transport","calc-prodcost"].forEach(id => {
      const el = $(id);
      if (el) el.addEventListener(el.tagName === "SELECT" ? "change" : "input",
        KSUtils.debounce(runCalculator, 300));
    });

    // ── Disease wizard ─────────────────────────────────────────
    const diagnoseBtn = $("btn-diagnose");
    if (diagnoseBtn) {
      diagnoseBtn.addEventListener("click", () => {
        if (state.disease.symptoms.size === 0) {
          showToast(state.lang === "hi" ? "कम से कम एक लक्षण चुनें" : "Select at least one symptom");
          return;
        }
        runDiagnosis();
      });
    }
    const resetBtn = $("btn-disease-reset");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        state.disease = { step: 1, crop: "", part: "", symptoms: new Set(), results: [] };
        $("disease-result").innerHTML = "";
        renderDiseaseStep();
      });
    }

    // ── Weather district ───────────────────────────────────────
    const wDistEl = $("weather-district");
    if (wDistEl) {
      wDistEl.addEventListener("change", e => {
        state.weather.district = e.target.value;
        renderWeatherCard();
      });
    }

    const weatherNotifyBtn = $("btn-weather-notify");
    if (weatherNotifyBtn) {
      weatherNotifyBtn.addEventListener("click", toggleWeatherNotifications);
    }

    // ── Sowing tabs ────────────────────────────────────────────
    $$(".sowing-tab").forEach(btn => {
      btn.addEventListener("click", () => {
        $$(".sowing-tab").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        state.weather.sowingSeason = btn.dataset.season;
        renderSowingCalendar();
      });
    });
  }

  // ── Toast ─────────────────────────────────────────────────────
  let toastTimer;
  function showToast(msg) {
    const el = $("ks-toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2500);
  }

  // ── Public API ────────────────────────────────────────────────
  return { init, showToast };
})();

document.addEventListener("DOMContentLoaded", KisanSetu.init);
