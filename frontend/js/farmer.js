// ═══════════════════════════════════════════════════════════════
// KisanSetu — Farmer Personal Modules
// 1. Fasal Register (Crop Records)
// 2. Kharch-Kamai (Expense & Income Tracker)
// 3. Bhaav Alert (Price Alerts)
// 4. Kisan Profile (Farm + Soil + Irrigation)
// 5. Khet Notes & Photo Log
// 6. Loan / Insurance Tracker
// 7. Vyapari Contact List (Traders)
// 8. Kisan Forum (Community Q&A)
// ═══════════════════════════════════════════════════════════════
"use strict";

const KisanFarmer = (() => {

  // ── Storage keys ─────────────────────────────────────────────
  const KEYS = {
    fasal:    "ks_fasal_register",
    market:   "ks_farmer_market",
    kharch:   "ks_kharch_kamai",
    alerts:   "ks_bhaav_alerts",
    profile:  "ks_kisan_profile",
    notes:    "ks_khet_notes",
    loans:    "ks_loans",
    contacts: "ks_vyapari",
    forum:    "ks_forum_posts",
  };

  // ── Helpers ──────────────────────────────────────────────────
  const $ = id => document.getElementById(id);
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const today = () => new Date().toISOString().split("T")[0];
  const fmtDate = d => { if (!d) return "—"; const dt = new Date(d); return dt.toLocaleDateString("en-IN", { day:"2-digit", month:"short", year:"numeric" }); };
  const fmtINR  = n => "₹" + (Number(n) || 0).toLocaleString("en-IN");
  const esc = value => String(value ?? "").replace(/[&<>"']/g, char => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  })[char]);
  let lang = "en";
  const L = (en, hi) => lang === "hi" ? hi : en;

  function setLang(l) { lang = l; }

  function save(key, data) { KSUtils.lsSet(key, data); }
  function load(key, def)  { return KSUtils.lsGet(key, def); }
  function toast(msg)      { if (typeof KisanSetu !== "undefined" && KisanSetu.showToast) KisanSetu.showToast(msg); }

  // ═══════════════════════════════════════════════════════════
  // 1. FASAL REGISTER
  // ═══════════════════════════════════════════════════════════
  const FASAL_CROPS = ["Wheat","Rice","Mustard","Potato","Tomato","Sugarcane","Onion","Maize","Cotton","Bajra","Jowar","Arhar Dal","Moong Dal","Groundnut","Soybean","Other"];
  const FASAL_CROPS_HI = ["गेहूँ","धान","सरसों","आलू","टमाटर","गन्ना","प्याज","मक्का","कपास","बाजरा","ज्वार","अरहर दाल","मूंग दाल","मूंगफली","सोयाबीन","अन्य"];

  function renderFasalRegister() {
    const pane = $("pane-fasal");
    if (!pane) return;
    const records = load(KEYS.fasal, []);

    pane.innerHTML = `
      <div class="fm-header">
        <h2 class="fm-title">🌾 ${L("Fasal Register","फसल रजिस्टर")}</h2>
        <p class="fm-sub">${L("Track every crop you grow — sowing to harvest","बुवाई से कटाई तक हर फसल का रिकॉर्ड")}</p>
      </div>

      <!-- Add form -->
      <div class="fm-card fm-form-card">
        <div class="fm-form-title">➕ ${L("Add New Crop","नई फसल जोड़ें")}</div>
        <div class="fm-form-grid">
          <div class="fm-field">
            <label>${L("Crop Name","फसल का नाम")}</label>
            <select id="fasal-crop" class="fm-input fm-sel">
              ${FASAL_CROPS.map((c,i) => `<option value="${c}">${lang==="hi"?FASAL_CROPS_HI[i]:c}</option>`).join("")}
            </select>
          </div>
          <div class="fm-field">
            <label>${L("Area (Acre)","क्षेत्रफल (एकड़)")}</label>
            <input id="fasal-area" type="number" step="0.1" min="0.1" class="fm-input" placeholder="e.g. 2.5" />
          </div>
          <div class="fm-field">
            <label>${L("Sowing Date","बुवाई की तारीख")}</label>
            <input id="fasal-sow" type="date" class="fm-input" value="${today()}" />
          </div>
          <div class="fm-field">
            <label>${L("Expected Harvest","अनुमानित कटाई")}</label>
            <input id="fasal-harvest" type="date" class="fm-input" />
          </div>
          <div class="fm-field">
            <label>${L("Seed Variety","बीज किस्म")}</label>
            <input id="fasal-variety" type="text" class="fm-input" placeholder="${L("e.g. HD-2967","जैसे HD-2967")}" />
          </div>
          <div class="fm-field">
            <label>${L("Notes","नोट")}</label>
            <input id="fasal-note" type="text" class="fm-input" placeholder="${L("Optional note","वैकल्पिक नोट")}" />
          </div>
        </div>
        <button class="fm-btn fm-btn-green" onclick="KisanFarmer.addFasal()">
          ✅ ${L("Save Crop Record","फसल सहेजें")}
        </button>
      </div>

      <!-- Records -->
      <div class="fm-list" id="fasal-list">
        ${records.length === 0 ? emptyState("🌱", L("No crop records yet","अभी कोई फसल नहीं"), L("Add your first crop above","ऊपर पहली फसल जोड़ें")) : records.map(r => fasalCard(r)).join("")}
      </div>`;
  }

  function fasalCard(r) {
    const daysLeft = r.harvest ? Math.ceil((new Date(r.harvest) - new Date()) / 86400000) : null;
    const status = daysLeft === null ? "" : daysLeft < 0 ? `<span class="fm-badge fm-badge-red">${L("Overdue","विलंबित")}</span>` : daysLeft === 0 ? `<span class="fm-badge fm-badge-yellow">${L("Harvest Today!","आज काटें!")}</span>` : `<span class="fm-badge fm-badge-green">${daysLeft}d left</span>`;
    const ci = FASAL_CROPS.indexOf(r.crop);
    const cropName = lang === "hi" && ci >= 0 ? FASAL_CROPS_HI[ci] : r.crop;
    return `
    <div class="fm-record-card">
      <div class="fm-rc-top">
        <div>
          <div class="fm-rc-title">${cropName}</div>
          <div class="fm-rc-sub">📐 ${r.area} ${L("acre","एकड़")} · ${r.variety || "—"}</div>
          <div class="fm-rc-sub">🌱 ${fmtDate(r.sowDate)} → 🌾 ${fmtDate(r.harvest)}</div>
          ${r.note ? `<div class="fm-rc-note">📝 ${r.note}</div>` : ""}
        </div>
        <div style="display:flex;flex-direction:column;align-items:flex-end;gap:4px">
          ${status}
          <button class="fm-icon-btn fm-del-btn" onclick="KisanFarmer.deleteFasal('${r.id}')" title="${L("Delete","हटाएं")}">🗑</button>
        </div>
      </div>
    </div>`;
  }

  function addFasal() {
    const crop    = $("fasal-crop")?.value;
    const area    = parseFloat($("fasal-area")?.value);
    const sowDate = $("fasal-sow")?.value;
    const harvest = $("fasal-harvest")?.value;
    const variety = $("fasal-variety")?.value?.trim();
    const note    = $("fasal-note")?.value?.trim();

    if (!crop || !area || area <= 0 || !sowDate) {
      toast(L("Fill crop, area and sowing date","फसल, क्षेत्र और बुवाई तारीख भरें")); return;
    }
    const records = load(KEYS.fasal, []);
    records.unshift({ id: uid(), crop, area, sowDate, harvest, variety, note, createdAt: today() });
    save(KEYS.fasal, records);
    toast(L("Crop record saved ✅","फसल रिकॉर्ड सहेजा ✅"));
    renderFasalRegister();
  }

  function deleteFasal(id) {
    if (!confirm(L("Delete this record?","यह रिकॉर्ड हटाएं?"))) return;
    const records = load(KEYS.fasal, []).filter(r => r.id !== id);
    save(KEYS.fasal, records);
    renderFasalRegister();
  }

  // ═══════════════════════════════════════════════════════════
  // FARMER MARKET — DEMO LOCAL LISTINGS
  // ═══════════════════════════════════════════════════════════
  function renderMarket() {
    const pane = $("pane-market");
    if (!pane) return;
    const listings = load(KEYS.market, []);

    pane.innerHTML = `
      <div class="fm-header">
        <h2 class="fm-title">🛒 ${L("Farmer Market","किसान बाजार")}</h2>
        <p class="fm-sub">${L("Add your produce and show it to nearby buyers","अपनी उपज जोड़ें और आसपास के खरीदारों को दिखाएं")}</p>
      </div>

      <div class="fm-card fm-form-card">
        <div class="fm-form-title">➕ ${L("Add Produce Listing","उपज की सूची जोड़ें")}</div>
        <div class="fm-form-grid">
          <div class="fm-field">
            <label>${L("Produce Name","उपज का नाम")}</label>
            <input id="market-name" type="text" list="market-produce-list" class="fm-input" placeholder="${L("Search or enter — Tomato, Apple, Wheat…","खोजें या लिखें — टमाटर, सेब, गेहूँ…")}" />
            <datalist id="market-produce-list">
              <option value="Vegetable / सब्जी"></option>
              <option value="Fruit / फल"></option>
              <option value="Tomato / टमाटर"></option>
              <option value="Potato / आलू"></option>
              <option value="Onion / प्याज"></option>
              <option value="Apple / सेब"></option>
              <option value="Banana / केला"></option>
              <option value="Mango / आम"></option>
              <option value="Wheat / गेहूँ"></option>
              <option value="Rice / धान"></option>
              <option value="Maize / मक्का"></option>
              <option value="Milk / दूध"></option>
              <option value="Flower / फूल"></option>
              <option value="Seed / बीज"></option>
              <option value="Any / अन्य"></option>
            </datalist>
          </div>
          <div class="fm-field">
            <label>${L("Quantity","मात्रा")}</label>
            <input id="market-qty" type="number" min="1" class="fm-input" placeholder="${L("Quantity","मात्रा")}" />
          </div>
          <div class="fm-field">
            <label>${L("Category","श्रेणी")}</label>
            <select id="market-category" class="fm-input fm-sel">
              <option value="vegetable">${L("Vegetable","सब्जी")}</option>
              <option value="fruit">${L("Fruit","फल")}</option>
              <option value="grain">${L("Grain / Crop","अनाज / फसल")}</option>
              <option value="dairy">${L("Dairy","डेयरी")}</option>
              <option value="flower">${L("Flower","फूल")}</option>
              <option value="seed">${L("Seed","बीज")}</option>
              <option value="other">${L("Any Other","कोई अन्य")}</option>
            </select>
          </div>
          <div class="fm-field">
            <label>${L("Unit","इकाई")}</label>
            <select id="market-unit" class="fm-input fm-sel">
              <option value="kg">kg / किलो</option>
              <option value="quintal">Quintal / क्विंटल</option>
              <option value="piece">Piece / नग</option>
              <option value="crate">Crate / क्रेट</option>
            </select>
          </div>
          <div class="fm-field">
            <label>${L("Price per unit (₹)","प्रति इकाई भाव (₹)")}</label>
            <input id="market-price" type="number" min="1" class="fm-input" placeholder="₹" />
          </div>
          <div class="fm-field">
            <label>${L("Village / District","गाँव / जिला")}</label>
            <input id="market-place" type="text" class="fm-input" placeholder="${L("Your location","अपना स्थान")}" />
          </div>
          <div class="fm-field">
            <label>${L("State","राज्य")}</label>
            <input id="market-state" type="text" list="india-state-list" class="fm-input" placeholder="${L("Search / enter state","राज्य खोजें / लिखें")}" />
            <datalist id="india-state-list">
              ${INDIA_LOCATIONS.states.map(s => `<option value="${esc(s.name)}">${esc(s.nameHi)}</option>`).join("")}
            </datalist>
          </div>
          <div class="fm-field">
            <label>${L("District","जिला")}</label>
            <input id="market-district" type="text" class="fm-input" placeholder="${L("Search / enter district","जिला खोजें / लिखें")}" />
          </div>
          <div class="fm-field">
            <label>${L("Pincode","पिनकोड")}</label>
            <input id="market-pincode" type="tel" inputmode="numeric" maxlength="6" class="fm-input" placeholder="6-digit pincode" />
          </div>
          <div class="fm-field">
            <label>${L("Mobile Number","मोबाइल नंबर")}</label>
            <input id="market-phone" type="tel" inputmode="tel" maxlength="10" class="fm-input" placeholder="10-digit number" />
          </div>
          <div class="fm-field" style="grid-column:1/-1">
            <label>${L("Produce Photo (optional)","उपज की फोटो")}</label>
            <input id="market-photo" type="file" accept="image/*" class="fm-input" />
          </div>
        </div>
        <button class="fm-btn fm-btn-green" onclick="KisanFarmer.addMarketListing()">
          ✅ ${L("Publish Listing","सूची प्रकाशित करें")}
        </button>
      </div>

      <div class="market-search-wrap">
        <input id="market-search" type="search" class="fm-input" placeholder="${L("Search produce, fruit or location…","फल, सब्जी या जगह खोजें…")}"
          oninput="KisanFarmer.searchMarket(this.value)" aria-label="${L("Search market listings","बाजार सूची खोजें")}" />
      </div>
      <div class="market-grid" id="market-list">
        ${listings.length === 0
          ? emptyState("🛒", L("No produce listed yet","अभी कोई उपज नहीं"), L("Add your first listing above","ऊपर अपनी पहली सूची जोड़ें"))
          : listings.map(marketListingCard).join("")}
      </div>`;

    if (typeof KSLocation !== "undefined") {
      const current = KSLocation.getCurrent();
      if (current.state && $("market-state")) $("market-state").value = current.state;
      if (current.district && $("market-district")) $("market-district").value = current.district;
    }
  }

  function marketListingCard(item) {
    const unitLabel = item.unit === "quintal" ? L("quintal","क्विंटल") : item.unit === "kg" ? L("kg","किग्रा") : item.unit === "piece" ? L("piece","नग") : L("crate","क्रेट");
    const categoryNames = {
      vegetable:L("Vegetable","सब्जी"), fruit:L("Fruit","फल"), grain:L("Grain / Crop","अनाज / फसल"),
      dairy:L("Dairy","डेयरी"), flower:L("Flower","फूल"), seed:L("Seed","बीज"), other:L("Any Other","कोई अन्य")
    };
    const categoryLabel = categoryNames[item.category] || "";
    const photo = item.photo
      ? `<img class="market-photo" src="${esc(item.photo)}" alt="${esc(item.name)}" />`
      : `<div class="market-photo market-photo-empty">🌾</div>`;

    return `
      <article class="market-card">
        ${photo}
        <div class="market-card-body">
          <div class="market-card-top">
            <h3>${esc(item.name)}</h3>
            <button class="fm-icon-btn fm-del-btn" onclick="KisanFarmer.deleteMarketListing('${item.id}')"
              title="${L("Delete","हटाएं")}">🗑</button>
          </div>
          <div class="market-price">${fmtINR(item.price)} <span>/ ${unitLabel}</span></div>
          ${categoryLabel ? `<div class="market-meta">🏷️ ${esc(categoryLabel)}</div>` : ""}
          <div class="market-meta">📦 ${item.qty} ${unitLabel}</div>
          <div class="market-meta">📍 ${esc(item.place || item.district || "—")}${item.state ? `, ${esc(item.state)}` : ""}${item.pincode ? ` · ${esc(item.pincode)}` : ""}</div>
          ${item.phone ? `<a class="market-call" href="tel:+91${item.phone}">📞 ${L("Call Farmer","किसान को कॉल करें")}</a>` : ""}
        </div>
      </article>`;
  }

  function addMarketListing() {
    const name = $("market-name")?.value?.trim();
    const category = $("market-category")?.value || "other";
    const qty = parseFloat($("market-qty")?.value);
    const unit = $("market-unit")?.value;
    const price = parseFloat($("market-price")?.value);
    const place = $("market-place")?.value?.trim();
    const state = $("market-state")?.value?.trim();
    const district = $("market-district")?.value?.trim();
    const pincode = $("market-pincode")?.value?.trim();
    const phone = $("market-phone")?.value?.trim();
    const photoFile = $("market-photo")?.files?.[0];

    if (!name || !qty || qty <= 0 || !price || price <= 0) {
      toast(L("Add produce name, quantity and price","उपज का नाम, मात्रा और भाव भरें"));
      return;
    }
    if (phone && !/^[6-9]\d{9}$/.test(phone)) {
      toast(L("Enter a valid 10-digit mobile number","सही 10-अंकों का मोबाइल नंबर भरें"));
      return;
    }
    if (pincode && !/^\d{6}$/.test(pincode)) {
      toast(L("Enter a valid 6-digit pincode","सही 6-अंकों का पिनकोड भरें"));
      return;
    }

    const saveListing = photo => {
      const listings = load(KEYS.market, []);
      listings.unshift({
        id: uid(), name, category, qty, unit, price, place, state, district, pincode, phone, photo,
        createdAt: today()
      });
      if (!save(KEYS.market, listings)) {
        toast(L("Photo or listing is too large","फोटो या सूची बहुत बड़ी है"));
        return;
      }
      toast(L("Listing published locally ✅","सूची स्थानीय रूप से प्रकाशित हुई ✅"));
      renderMarket();
    };

    if (photoFile) {
      if (photoFile.size > 1500000) {
        toast(L("Choose a photo smaller than 1.5 MB","1.5 MB से छोटी फोटो चुनें"));
        return;
      }
      const reader = new FileReader();
      reader.onload = () => saveListing(reader.result);
      reader.onerror = () => toast(L("Could not read photo","फोटो पढ़ नहीं सके"));
      reader.readAsDataURL(photoFile);
    } else {
      saveListing("");
    }
  }

  function deleteMarketListing(id) {
    if (!confirm(L("Delete this listing?","यह सूची हटाएं?"))) return;
    const listings = load(KEYS.market, []).filter(item => item.id !== id);
    save(KEYS.market, listings);
    toast(L("Listing deleted","सूची हटाई गई"));
    renderMarket();
  }

  function searchMarket(query) {
    const term = String(query || "").trim().toLowerCase();
    const listings = load(KEYS.market, []);
    const filtered = !term ? listings : listings.filter(item =>
      [item.name, item.category, item.place, item.state, item.district, item.pincode, item.unit]
        .some(value => String(value || "").toLowerCase().includes(term))
    );
    const list = $("market-list");
    if (!list) return;
    list.innerHTML = filtered.length
      ? filtered.map(marketListingCard).join("")
      : emptyState("🔍", L("No matching produce","कोई मेल खाती उपज नहीं"), L("Try another name or location","दूसरा नाम या जगह खोजें"));
  }

  // ═══════════════════════════════════════════════════════════
  // 2. KHARCH-KAMAI (EXPENSE & INCOME)
  // ═══════════════════════════════════════════════════════════
  const KHARCH_TYPES = [
    { v:"seed",       label:"Seeds / बीज",         icon:"🌱", type:"expense" },
    { v:"fertilizer", label:"Fertilizer / खाद",    icon:"🧪", type:"expense" },
    { v:"pesticide",  label:"Pesticide / कीटनाशक", icon:"💊", type:"expense" },
    { v:"irrigation", label:"Irrigation / सिंचाई",  icon:"💧", type:"expense" },
    { v:"labour",     label:"Labour / मजदूरी",      icon:"👷", type:"expense" },
    { v:"transport",  label:"Transport / ढुलाई",    icon:"🚛", type:"expense" },
    { v:"equipment",  label:"Equipment / उपकरण",    icon:"⚙️", type:"expense" },
    { v:"other_exp",  label:"Other Expense / अन्य", icon:"📦", type:"expense" },
    { v:"mandi_sale", label:"Mandi Sale / बिक्री",  icon:"💰", type:"income"  },
    { v:"subsidy",    label:"Subsidy / सब्सिडी",    icon:"🏛️", type:"income"  },
    { v:"other_inc",  label:"Other Income / अन्य आय",icon:"💵",type:"income"  },
  ];

  function renderKharch() {
    const pane = $("pane-kharch");
    if (!pane) return;
    const entries = load(KEYS.kharch, []);
    const totalExp = entries.filter(e => e.kind === "expense").reduce((s, e) => s + e.amount, 0);
    const totalInc = entries.filter(e => e.kind === "income").reduce((s, e)  => s + e.amount, 0);
    const profit   = totalInc - totalExp;
    const profitCls = profit >= 0 ? "fm-profit-pos" : "fm-profit-neg";

    pane.innerHTML = `
      <div class="fm-header">
        <h2 class="fm-title">💰 ${L("Kharch-Kamai","खर्च-कमाई")}</h2>
        <p class="fm-sub">${L("Track your farm expenses and income","खेती का खर्च और कमाई ट्रैक करें")}</p>
      </div>

      <!-- Summary cards -->
      <div class="fm-summary-row">
        <div class="fm-summary-card fm-s-income"><div class="fms-icon">📈</div><div class="fms-val">${fmtINR(totalInc)}</div><div class="fms-lbl">${L("Total Income","कुल आय")}</div></div>
        <div class="fm-summary-card fm-s-expense"><div class="fms-icon">📉</div><div class="fms-val">${fmtINR(totalExp)}</div><div class="fms-lbl">${L("Total Expense","कुल खर्च")}</div></div>
        <div class="fm-summary-card fm-s-profit"><div class="fms-icon">${profit>=0?"🏆":"⚠️"}</div><div class="fms-val ${profitCls}">${fmtINR(Math.abs(profit))}</div><div class="fms-lbl">${profit>=0?L("Net Profit","शुद्ध लाभ"):L("Net Loss","शुद्ध हानि")}</div></div>
      </div>

      <!-- Add entry -->
      <div class="fm-card fm-form-card">
        <div class="fm-form-title">➕ ${L("Add Entry","एंट्री जोड़ें")}</div>
        <div class="fm-form-grid">
          <div class="fm-field">
            <label>${L("Type","प्रकार")}</label>
            <select id="kk-type" class="fm-input fm-sel">
              <optgroup label="💸 Expenses">
                ${KHARCH_TYPES.filter(k=>k.type==="expense").map(k=>`<option value="${k.v}">${k.icon} ${k.label}</option>`).join("")}
              </optgroup>
              <optgroup label="💵 Income">
                ${KHARCH_TYPES.filter(k=>k.type==="income").map(k=>`<option value="${k.v}">${k.icon} ${k.label}</option>`).join("")}
              </optgroup>
            </select>
          </div>
          <div class="fm-field">
            <label>${L("Amount (₹)","राशि (₹)")}</label>
            <input id="kk-amount" type="number" min="1" class="fm-input" placeholder="₹" />
          </div>
          <div class="fm-field">
            <label>${L("Date","तारीख")}</label>
            <input id="kk-date" type="date" class="fm-input" value="${today()}" />
          </div>
          <div class="fm-field">
            <label>${L("Crop (optional)","फसल")}</label>
            <select id="kk-crop" class="fm-input fm-sel">
              <option value="">${L("All / General","सभी / सामान्य")}</option>
              ${FASAL_CROPS.map((c,i)=>`<option value="${c}">${lang==="hi"?FASAL_CROPS_HI[i]:c}</option>`).join("")}
            </select>
          </div>
          <div class="fm-field" style="grid-column:1/-1">
            <label>${L("Note","नोट")}</label>
            <input id="kk-note" type="text" class="fm-input" placeholder="${L("Optional detail","वैकल्पिक विवरण")}" />
          </div>
        </div>
        <button class="fm-btn fm-btn-green" onclick="KisanFarmer.addKharch()">
          ✅ ${L("Save Entry","एंट्री सहेजें")}
        </button>
      </div>

      <!-- Ledger -->
      <div class="fm-ledger" id="kk-ledger">
        ${entries.length === 0 ? emptyState("💰", L("No entries yet","अभी कोई एंट्री नहीं"), L("Add income or expense above","ऊपर खर्च या कमाई जोड़ें")) :
          entries.slice(0, 50).map(e => {
            const kt = KHARCH_TYPES.find(k => k.v === e.entryType) || { icon:"📌", label: e.entryType };
            const ci = FASAL_CROPS.indexOf(e.crop);
            const cropLabel = e.crop ? (lang==="hi"&&ci>=0 ? FASAL_CROPS_HI[ci] : e.crop) : "";
            return `
            <div class="fm-ledger-row ${e.kind==="income"?"fm-inc-row":"fm-exp-row"}">
              <span class="fm-ledger-icon">${kt.icon}</span>
              <div class="fm-ledger-info">
                <span class="fm-ledger-type">${kt.label.split("/")[lang==="hi"?1:0]?.trim() || kt.label}</span>
                ${cropLabel ? `<span class="fm-ledger-crop">${cropLabel}</span>` : ""}
                ${e.note ? `<span class="fm-ledger-note">${e.note}</span>` : ""}
                <span class="fm-ledger-date">${fmtDate(e.date)}</span>
              </div>
              <div class="fm-ledger-amt ${e.kind==="income"?"fm-amt-green":"fm-amt-red"}">
                ${e.kind==="income"?"+":"−"}${fmtINR(e.amount)}
              </div>
              <button class="fm-icon-btn" onclick="KisanFarmer.deleteKharch('${e.id}')">🗑</button>
            </div>`;
          }).join("")
        }
      </div>`;
  }

  function addKharch() {
    const entryType = $("kk-type")?.value;
    const amount    = parseFloat($("kk-amount")?.value);
    const date      = $("kk-date")?.value;
    const crop      = $("kk-crop")?.value;
    const note      = $("kk-note")?.value?.trim();

    if (!amount || amount <= 0 || !date) { toast(L("Enter amount and date","राशि और तारीख भरें")); return; }
    const kt   = KHARCH_TYPES.find(k => k.v === entryType);
    const kind = kt?.type || "expense";
    const entries = load(KEYS.kharch, []);
    entries.unshift({ id: uid(), entryType, kind, amount, date, crop, note, createdAt: today() });
    save(KEYS.kharch, entries);
    toast(L("Entry saved ✅","एंट्री सहेजी ✅"));
    renderKharch();
  }

  function deleteKharch(id) {
    if (!confirm(L("Delete this entry?","यह एंट्री हटाएं?"))) return;
    save(KEYS.kharch, load(KEYS.kharch, []).filter(e => e.id !== id));
    renderKharch();
  }

  // ═══════════════════════════════════════════════════════════
  // 3. BHAAV ALERT (PRICE ALERTS)
  // ═══════════════════════════════════════════════════════════
  function renderBhaavAlert() {
    const pane = $("pane-alerts");
    if (!pane) return;
    const alerts  = load(KEYS.alerts, []);
    // Check triggers
    const triggered = checkAlerts(alerts);

    pane.innerHTML = `
      <div class="fm-header">
        <h2 class="fm-title">🔔 ${L("Bhaav Alert","भाव अलर्ट")}</h2>
        <p class="fm-sub">${L("Get notified when mandi price crosses your target","जब मंडी भाव आपके लक्ष्य से ऊपर जाए, अलर्ट पाएं")}</p>
      </div>

      ${triggered.length > 0 ? `
      <div class="fm-alert-triggered">
        <div class="fm-alert-trigger-title">🎉 ${L("Price Target Reached!","भाव लक्ष्य पहुंचा!")}</div>
        ${triggered.map(a => `
          <div class="fm-triggered-row">
            <span>🌾 <strong>${a.crop}</strong> (${a.district}) — ${L("Current","अभी")}: <strong>${fmtINR(a.currentPrice)}/q</strong> ${a.type==="above"?"≥":"≤"} ${L("Your target","आपका लक्ष्य")}: ${fmtINR(a.targetPrice)}/q</span>
          </div>`).join("")}
      </div>` : ""}

      <!-- Add alert form -->
      <div class="fm-card fm-form-card">
        <div class="fm-form-title">➕ ${L("Set New Alert","नया अलर्ट सेट करें")}</div>
        <div class="fm-form-grid">
          <div class="fm-field">
            <label>${L("Crop","फसल")}</label>
            <select id="alert-crop" class="fm-input fm-sel">
              ${[...new Set(KS_DATA.mandis.map(m=>m.crop))].sort().map(c=>`<option value="${c}">${c}</option>`).join("")}
            </select>
          </div>
          <div class="fm-field">
            <label>${L("Target Price (₹/q)","लक्ष्य भाव (₹/q)")}</label>
            <input id="alert-price" type="number" min="100" class="fm-input" placeholder="e.g. 2300" />
          </div>
          <div class="fm-field">
            <label>${L("Alert When","अलर्ट कब")}</label>
            <select id="alert-type" class="fm-input fm-sel">
              <option value="above">${L("Price goes ABOVE target","भाव लक्ष्य से ऊपर जाए")}</option>
              <option value="below">${L("Price goes BELOW target","भाव लक्ष्य से नीचे जाए")}</option>
            </select>
          </div>
          <div class="fm-field">
            <label>${L("District (optional)","जिला")}</label>
            <select id="alert-district" class="fm-input fm-sel">
              <option value="any">${L("Any District","कोई भी जिला")}</option>
              ${[...new Set(KS_DATA.mandis.map(m=>m.district))].sort().map(d=>`<option value="${d}">${d}</option>`).join("")}
            </select>
          </div>
        </div>
        <button class="fm-btn fm-btn-green" onclick="KisanFarmer.addAlert()">
          🔔 ${L("Set Alert","अलर्ट सेट करें")}
        </button>
      </div>

      <!-- Alert list -->
      <div class="fm-list" id="alert-list">
        ${alerts.length === 0 ? emptyState("🔔", L("No alerts set","कोई अलर्ट नहीं"), L("Set a price target above","ऊपर भाव लक्ष्य सेट करें")) :
          alerts.map(a => {
            const current = KS_DATA.mandis.find(m => m.crop === a.crop && (a.district==="any" || m.district===a.district));
            const curPrice = current?.modal || null;
            const hit = curPrice ? (a.type==="above" ? curPrice >= a.targetPrice : curPrice <= a.targetPrice) : false;
            return `
            <div class="fm-record-card ${hit?"fm-card-hit":""}">
              <div class="fm-rc-top">
                <div>
                  <div class="fm-rc-title">🌾 ${a.crop} ${a.district!=="any"?`· ${a.district}`:""}</div>
                  <div class="fm-rc-sub">${L("Target","लक्ष्य")}: ${fmtINR(a.targetPrice)}/q · ${a.type==="above"?L("Sell when above","ऊपर जाने पर बेचें"):L("Buy when below","नीचे जाने पर खरीदें")}</div>
                  ${curPrice ? `<div class="fm-rc-sub">${L("Current","अभी")}: <strong>${fmtINR(curPrice)}/q</strong> ${hit ? "✅ "+L("TARGET HIT!","लक्ष्य पहुंचा!") : ""}</div>` : ""}
                </div>
                <button class="fm-icon-btn fm-del-btn" onclick="KisanFarmer.deleteAlert('${a.id}')">🗑</button>
              </div>
            </div>`;
          }).join("")
        }
      </div>`;
  }

  function checkAlerts(alerts) {
    return alerts.filter(a => {
      const match = KS_DATA.mandis.find(m => m.crop === a.crop && (a.district==="any" || m.district===a.district));
      if (!match) return false;
      a.currentPrice = match.modal;
      return a.type === "above" ? match.modal >= a.targetPrice : match.modal <= a.targetPrice;
    });
  }

  function addAlert() {
    const crop       = $("alert-crop")?.value;
    const targetPrice= parseFloat($("alert-price")?.value);
    const type       = $("alert-type")?.value;
    const district   = $("alert-district")?.value;
    if (!crop || !targetPrice || targetPrice < 100) { toast(L("Enter crop and valid target price","फसल और सही लक्ष्य भाव भरें")); return; }
    const alerts = load(KEYS.alerts, []);
    alerts.push({ id: uid(), crop, targetPrice, type, district, createdAt: today() });
    save(KEYS.alerts, alerts);
    toast(L("Alert set! ✅","अलर्ट सेट हुआ! ✅"));
    renderBhaavAlert();
  }

  function deleteAlert(id) {
    save(KEYS.alerts, load(KEYS.alerts, []).filter(a => a.id !== id));
    renderBhaavAlert();
  }

  // ═══════════════════════════════════════════════════════════
  // 4. KISAN PROFILE
  // ═══════════════════════════════════════════════════════════
  function renderKisanProfile() {
    const pane = $("pane-profile");
    if (!pane) return;
    const p = load(KEYS.profile, {});

    pane.innerHTML = `
      <div class="fm-header">
        <h2 class="fm-title">👤 ${L("Kisan Profile","किसान प्रोफाइल")}</h2>
        <p class="fm-sub">${L("Your farm details — used to personalise advice","आपके खेत की जानकारी — व्यक्तिगत सलाह के लिए")}</p>
      </div>
      <div class="fm-card fm-form-card">
        <div class="fm-form-grid">
          <div class="fm-field"><label>${L("Your Name","आपका नाम")}</label>
            <input id="pr-name" class="fm-input" placeholder="${L("Farmer's name","किसान का नाम")}" value="${p.name||""}" /></div>
          <div class="fm-field"><label>${L("Village","गाँव")}</label>
            <input id="pr-village" class="fm-input" placeholder="${L("Village name","गाँव का नाम")}" value="${p.village||""}" /></div>
          <div class="fm-field"><label>${L("Total Land (Acres)","कुल जमीन (एकड़)")}</label>
            <input id="pr-land" type="number" step="0.1" class="fm-input" placeholder="e.g. 5" value="${p.land||""}" /></div>
          <div class="fm-field"><label>${L("Soil Type","मिट्टी का प्रकार")}</label>
            <select id="pr-soil" class="fm-input fm-sel">
              <option value="">${L("Select","चुनें")}</option>
              ${[["alluvial",L("Alluvial / जलोढ़","जलोढ़")],["black",L("Black / काली","काली")],["red",L("Red / लाल","लाल")],["laterite",L("Laterite / लेटराइट","लेटराइट")],["sandy",L("Sandy / बलुई","बलुई")],["clayey",L("Clayey / चिकनी","चिकनी")]].map(([v,l])=>`<option value="${v}" ${p.soil===v?"selected":""}>${l}</option>`).join("")}
            </select></div>
          <div class="fm-field"><label>${L("Irrigation Type","सिंचाई प्रकार")}</label>
            <select id="pr-irr" class="fm-input fm-sel">
              <option value="">${L("Select","चुनें")}</option>
              ${[["canal",L("Canal / नहर","नहर")],["tubewell",L("Tubewell / नलकूप","नलकूप")],["drip",L("Drip / टपक","टपक")],["sprinkler",L("Sprinkler / फव्वारा","फव्वारा")],["rainwater",L("Rain-fed / वर्षा","वर्षा")]].map(([v,l])=>`<option value="${v}" ${p.irrigation===v?"selected":""}>${l}</option>`).join("")}
            </select></div>
          <div class="fm-field"><label>${L("Phone Number","मोबाइल नंबर")}</label>
            <input id="pr-phone" type="tel" class="fm-input" placeholder="10-digit mobile" value="${p.phone||""}" /></div>
          <div class="fm-field"><label>${L("Aadhaar / Kisan ID","आधार / किसान ID")}</label>
            <input id="pr-id" class="fm-input" placeholder="${L("Optional, stored locally only","वैकल्पिक, केवल डिवाइस पर")}" value="${p.kisanId||""}" /></div>
          <div class="fm-field"><label>${L("Bank Account (last 4 digits)","बैंक खाता (अंतिम 4 अंक)")}</label>
            <input id="pr-bank" type="text" maxlength="4" class="fm-input" placeholder="XXXX" value="${p.bank||""}" /></div>
        </div>
        <button class="fm-btn fm-btn-green" onclick="KisanFarmer.saveProfile()">
          💾 ${L("Save Profile","प्रोफाइल सहेजें")}
        </button>
      </div>

      ${p.name ? `
      <div class="fm-profile-summary">
        <div class="fm-ps-avatar">👨‍🌾</div>
        <div class="fm-ps-info">
          <div class="fm-ps-name">${p.name}</div>
          <div class="fm-ps-det">📍 ${p.village||L("Village not set","गाँव नहीं")} · 📐 ${p.land||"?"} ${L("acres","एकड़")}</div>
          <div class="fm-ps-det">🌱 ${p.soil||"—"} soil · 💧 ${p.irrigation||"—"} irrigation</div>
        </div>
      </div>` : ""}`;
  }

  function saveProfile() {
    const p = {
      name:      $("pr-name")?.value?.trim(),
      village:   $("pr-village")?.value?.trim(),
      land:      parseFloat($("pr-land")?.value) || "",
      soil:      $("pr-soil")?.value,
      irrigation:$("pr-irr")?.value,
      phone:     $("pr-phone")?.value?.trim(),
      kisanId:   $("pr-id")?.value?.trim(),
      bank:      $("pr-bank")?.value?.trim(),
      updatedAt: today(),
    };
    save(KEYS.profile, p);
    toast(L("Profile saved ✅","प्रोफाइल सहेजी ✅"));
    renderKisanProfile();
  }

  // ═══════════════════════════════════════════════════════════
  // 5. KHET NOTES & PHOTO LOG
  // ═══════════════════════════════════════════════════════════
  function renderKhetNotes() {
    const pane = $("pane-notes");
    if (!pane) return;
    const notes = load(KEYS.notes, []);

    pane.innerHTML = `
      <div class="fm-header">
        <h2 class="fm-title">📸 ${L("Khet Notes & Log","खेत नोट्स और लॉग")}</h2>
        <p class="fm-sub">${L("Daily field diary — photos, reminders, observations","रोज़ का खेत डायरी — फोटो, रिमाइंडर, अवलोकन")}</p>
      </div>
      <div class="fm-card fm-form-card">
        <div class="fm-form-title">➕ ${L("Add Note / Reminder","नोट / रिमाइंडर जोड़ें")}</div>
        <div class="fm-form-grid">
          <div class="fm-field">
            <label>${L("Type","प्रकार")}</label>
            <select id="note-type" class="fm-input fm-sel">
              <option value="observation">🔍 ${L("Observation","अवलोकन")}</option>
              <option value="spray">💊 ${L("Spray Reminder","छिड़काव रिमाइंडर")}</option>
              <option value="fertilizer">🧪 ${L("Fertilizer Task","खाद कार्य")}</option>
              <option value="irrigation">💧 ${L("Irrigation Note","सिंचाई नोट")}</option>
              <option value="harvest">🌾 ${L("Harvest Note","कटाई नोट")}</option>
              <option value="photo">📷 ${L("Photo Log","फोटो लॉग")}</option>
              <option value="general">📝 ${L("General","सामान्य")}</option>
            </select>
          </div>
          <div class="fm-field">
            <label>${L("Date","तारीख")}</label>
            <input id="note-date" type="date" class="fm-input" value="${today()}" />
          </div>
          <div class="fm-field" style="grid-column:1/-1">
            <label>${L("Note / Description","नोट / विवरण")}</label>
            <textarea id="note-text" class="fm-input fm-textarea" rows="3" placeholder="${L("What did you observe or plan to do?","आपने क्या देखा या करने की योजना है?")}"></textarea>
          </div>
          <div class="fm-field">
            <label>${L("Photo (optional)","फोटो (वैकल्पिक)")}</label>
            <input id="note-photo" type="file" accept="image/*" class="fm-input fm-file" />
            <div class="fm-file-hint">📷 ${L("Photo saved on device only","फोटो केवल डिवाइस पर")}</div>
          </div>
          <div class="fm-field">
            <label>${L("Crop (optional)","फसल")}</label>
            <select id="note-crop" class="fm-input fm-sel">
              <option value="">${L("General","सामान्य")}</option>
              ${FASAL_CROPS.map((c,i)=>`<option value="${c}">${lang==="hi"?FASAL_CROPS_HI[i]:c}</option>`).join("")}
            </select>
          </div>
        </div>
        <button class="fm-btn fm-btn-green" onclick="KisanFarmer.addNote()">
          💾 ${L("Save Note","नोट सहेजें")}
        </button>
      </div>

      <div class="fm-notes-grid" id="notes-grid">
        ${notes.length === 0 ? emptyState("📝", L("No notes yet","अभी कोई नोट नहीं"), L("Add your first field note above","ऊपर पहला नोट जोड़ें")) :
          notes.map(n => {
            const typeIcons = { observation:"🔍", spray:"💊", fertilizer:"🧪", irrigation:"💧", harvest:"🌾", photo:"📷", general:"📝" };
            const ci = FASAL_CROPS.indexOf(n.crop);
            const cropLabel = n.crop ? (lang==="hi"&&ci>=0?FASAL_CROPS_HI[ci]:n.crop) : "";
            return `
            <div class="fm-note-card">
              <div class="fm-note-top">
                <span class="fm-note-icon">${typeIcons[n.type]||"📝"}</span>
                <div>
                  <div class="fm-note-type">${n.type}</div>
                  <div class="fm-note-date">${fmtDate(n.date)} ${cropLabel?`· ${cropLabel}`:""}</div>
                </div>
                <button class="fm-icon-btn" onclick="KisanFarmer.deleteNote('${n.id}')" style="margin-left:auto">🗑</button>
              </div>
              <div class="fm-note-text">${n.text}</div>
              ${n.photoData ? `<img src="${n.photoData}" class="fm-note-photo" alt="Field photo" loading="lazy" />` : ""}
            </div>`;
          }).join("")
        }
      </div>`;

    // Photo preview
    const photoInput = $("note-photo");
    if (photoInput) {
      photoInput.addEventListener("change", () => {
        const file = photoInput.files[0];
        if (file && file.size > 2 * 1024 * 1024) {
          toast(L("Photo too large (max 2MB)","फोटो बहुत बड़ा है (अधिकतम 2MB)")); photoInput.value = ""; return;
        }
      });
    }
  }

  function addNote() {
    const type = $("note-type")?.value;
    const date = $("note-date")?.value;
    const text = $("note-text")?.value?.trim();
    const crop = $("note-crop")?.value;
    if (!text || !date) { toast(L("Enter note text and date","नोट और तारीख भरें")); return; }

    const photoInput = $("note-photo");
    const file = photoInput?.files?.[0];

    const save_note = (photoData) => {
      const notes = load(KEYS.notes, []);
      notes.unshift({ id: uid(), type, date, text, crop, photoData: photoData || null, createdAt: today() });
      save(KEYS.notes, notes);
      toast(L("Note saved ✅","नोट सहेजा ✅"));
      renderKhetNotes();
    };

    if (file) {
      const reader = new FileReader();
      reader.onload = e => save_note(e.target.result);
      reader.readAsDataURL(file);
    } else {
      save_note(null);
    }
  }

  function deleteNote(id) {
    if (!confirm(L("Delete this note?","यह नोट हटाएं?"))) return;
    save(KEYS.notes, load(KEYS.notes, []).filter(n => n.id !== id));
    renderKhetNotes();
  }

  // ═══════════════════════════════════════════════════════════
  // 6. LOAN / INSURANCE TRACKER
  // ═══════════════════════════════════════════════════════════
  function renderLoans() {
    const pane = $("pane-loans");
    if (!pane) return;
    const loans = load(KEYS.loans, []);
    const totalLoan = loans.filter(l=>l.kind==="loan").reduce((s,l)=>s+l.amount,0);
    const totalEmi  = loans.filter(l=>l.kind==="loan"&&l.emi).reduce((s,l)=>s+l.emi,0);

    pane.innerHTML = `
      <div class="fm-header">
        <h2 class="fm-title">🏦 ${L("Loan & Insurance Tracker","ऋण और बीमा ट्रैकर")}</h2>
        <p class="fm-sub">${L("Track KCC loans, crop insurance, and repayments","KCC ऋण, फसल बीमा और भुगतान ट्रैक करें")}</p>
      </div>

      <div class="fm-summary-row">
        <div class="fm-summary-card fm-s-expense"><div class="fms-icon">💳</div><div class="fms-val">${fmtINR(totalLoan)}</div><div class="fms-lbl">${L("Total Loan","कुल ऋण")}</div></div>
        <div class="fm-summary-card fm-s-income"><div class="fms-icon">📅</div><div class="fms-val">${fmtINR(totalEmi)}</div><div class="fms-lbl">${L("Monthly EMI","मासिक EMI")}</div></div>
      </div>

      <div class="fm-card fm-form-card">
        <div class="fm-form-title">➕ ${L("Add Loan / Insurance","ऋण / बीमा जोड़ें")}</div>
        <div class="fm-form-grid">
          <div class="fm-field"><label>${L("Type","प्रकार")}</label>
            <select id="loan-kind" class="fm-input fm-sel">
              <option value="loan">💳 ${L("Loan (KCC / Bank)","ऋण (KCC / बैंक)")}</option>
              <option value="insurance">🛡️ ${L("Crop Insurance (PMFBY)","फसल बीमा (PMFBY)")}</option>
              <option value="subsidy">🏛️ ${L("Subsidy Received","सब्सिडी मिली")}</option>
            </select></div>
          <div class="fm-field"><label>${L("Amount (₹)","राशि (₹)")}</label>
            <input id="loan-amount" type="number" class="fm-input" placeholder="₹" /></div>
          <div class="fm-field"><label>${L("Bank / Provider","बैंक / प्रदाता")}</label>
            <input id="loan-bank" class="fm-input" placeholder="${L("e.g. SBI, PMFBY","जैसे SBI, PMFBY")}" /></div>
          <div class="fm-field"><label>${L("Date Taken","तारीख")}</label>
            <input id="loan-date" type="date" class="fm-input" value="${today()}" /></div>
          <div class="fm-field"><label>${L("Due / Expiry Date","देय / समाप्ति तारीख")}</label>
            <input id="loan-due" type="date" class="fm-input" /></div>
          <div class="fm-field"><label>${L("Monthly EMI (₹)","मासिक EMI (₹)")}</label>
            <input id="loan-emi" type="number" class="fm-input" placeholder="${L("Optional","वैकल्पिक")}" /></div>
          <div class="fm-field"><label>${L("Crop Covered","फसल")}</label>
            <select id="loan-crop" class="fm-input fm-sel">
              <option value="">${L("General","सामान्य")}</option>
              ${FASAL_CROPS.map((c,i)=>`<option value="${c}">${lang==="hi"?FASAL_CROPS_HI[i]:c}</option>`).join("")}
            </select></div>
          <div class="fm-field"><label>${L("Notes","नोट")}</label>
            <input id="loan-note" class="fm-input" placeholder="${L("Optional","वैकल्पिक")}" /></div>
        </div>
        <button class="fm-btn fm-btn-green" onclick="KisanFarmer.addLoan()">
          💾 ${L("Save","सहेजें")}
        </button>
      </div>

      <div class="fm-list">
        ${loans.length === 0 ? emptyState("🏦", L("No loans tracked","कोई ऋण नहीं"), L("Add your KCC or insurance above","ऊपर KCC या बीमा जोड़ें")) :
          loans.map(l => {
            const daysLeft = l.due ? Math.ceil((new Date(l.due) - new Date()) / 86400000) : null;
            const dueBadge = daysLeft !== null ? (daysLeft < 0 ? `<span class="fm-badge fm-badge-red">${L("Overdue","विलंबित")} ${Math.abs(daysLeft)}d</span>` : daysLeft <= 30 ? `<span class="fm-badge fm-badge-yellow">${daysLeft}d left</span>` : `<span class="fm-badge fm-badge-green">${daysLeft}d left</span>`) : "";
            const icons = { loan:"💳", insurance:"🛡️", subsidy:"🏛️" };
            return `
            <div class="fm-record-card">
              <div class="fm-rc-top">
                <div>
                  <div class="fm-rc-title">${icons[l.kind]||"💰"} ${l.bank||l.kind} — ${fmtINR(l.amount)}</div>
                  <div class="fm-rc-sub">${fmtDate(l.date)} ${l.due?`→ Due: ${fmtDate(l.due)}`:""} ${l.emi?`· EMI ${fmtINR(l.emi)}`:""}</div>
                  ${l.note?`<div class="fm-rc-note">📝 ${l.note}</div>`:""}
                </div>
                <div style="display:flex;flex-direction:column;align-items:flex-end;gap:4px">
                  ${dueBadge}
                  <button class="fm-icon-btn fm-del-btn" onclick="KisanFarmer.deleteLoan('${l.id}')">🗑</button>
                </div>
              </div>
            </div>`;
          }).join("")
        }
      </div>`;
  }

  function addLoan() {
    const kind   = $("loan-kind")?.value;
    const amount = parseFloat($("loan-amount")?.value);
    const bank   = $("loan-bank")?.value?.trim();
    const date   = $("loan-date")?.value;
    const due    = $("loan-due")?.value;
    const emi    = parseFloat($("loan-emi")?.value) || 0;
    const crop   = $("loan-crop")?.value;
    const note   = $("loan-note")?.value?.trim();
    if (!amount || !date) { toast(L("Enter amount and date","राशि और तारीख भरें")); return; }
    const loans = load(KEYS.loans, []);
    loans.unshift({ id: uid(), kind, amount, bank, date, due, emi, crop, note });
    save(KEYS.loans, loans);
    toast(L("Saved ✅","सहेजा ✅"));
    renderLoans();
  }

  function deleteLoan(id) {
    if (!confirm(L("Delete this entry?","हटाएं?"))) return;
    save(KEYS.loans, load(KEYS.loans, []).filter(l => l.id !== id));
    renderLoans();
  }

  // ═══════════════════════════════════════════════════════════
  // 7. VYAPARI CONTACTS
  // ═══════════════════════════════════════════════════════════
  function renderVyapari() {
    const pane = $("pane-vyapari");
    if (!pane) return;
    const contacts = load(KEYS.contacts, []);

    // Seed with sample contacts
    const samples = contacts.length === 0 ? [
      { id:"s1", name:"Ramesh Yadav", role:"Trader", crop:"Wheat", district:"Ludhiana", phone:"98765-43210", note:"Buys 50+ quintals, pays same day", pinned:true },
      { id:"s2", name:"Suresh Kumar", role:"Transporter", crop:"All", district:"Meerut", phone:"87654-32109", note:"Truck available 6AM-8PM, ₹120/q", pinned:false },
      { id:"s3", name:"Kisan Seva Kendra", role:"Input Dealer", crop:"Fertilizer/Seeds", district:"Nashik", phone:"1800-180-1551", note:"Govt approved shop, subsidy seeds", pinned:true },
    ] : contacts;

    pane.innerHTML = `
      <div class="fm-header">
        <h2 class="fm-title">📞 ${L("Vyapari & Contacts","व्यापारी और संपर्क")}</h2>
        <p class="fm-sub">${L("Save buyer, trader, and transporter contacts","खरीदार, व्यापारी, वाहन संपर्क सहेजें")}</p>
      </div>
      <div class="fm-card fm-form-card">
        <div class="fm-form-title">➕ ${L("Add Contact","संपर्क जोड़ें")}</div>
        <div class="fm-form-grid">
          <div class="fm-field"><label>${L("Name","नाम")}</label>
            <input id="vy-name" class="fm-input" placeholder="${L("Contact name","नाम")}" /></div>
          <div class="fm-field"><label>${L("Role","भूमिका")}</label>
            <select id="vy-role" class="fm-input fm-sel">
              <option value="Trader">🤝 ${L("Trader / Buyer","व्यापारी / खरीदार")}</option>
              <option value="Transporter">🚛 ${L("Transporter","वाहन चालक")}</option>
              <option value="Input Dealer">🌱 ${L("Input Dealer","खाद-बीज दुकान")}</option>
              <option value="Commission Agent">📋 ${L("Commission Agent","आढ़तिया")}</option>
              <option value="Bank">🏦 ${L("Bank / Finance","बैंक / वित्त")}</option>
              <option value="Other">📌 ${L("Other","अन्य")}</option>
            </select></div>
          <div class="fm-field"><label>${L("Phone Number","फोन नंबर")}</label>
            <input id="vy-phone" type="tel" class="fm-input" placeholder="10-digit" /></div>
          <div class="fm-field"><label>${L("Crops / Specialty","फसल / विशेषता")}</label>
            <input id="vy-crop" class="fm-input" placeholder="${L("e.g. Wheat, All","जैसे गेहूँ, सभी")}" /></div>
          <div class="fm-field"><label>${L("District","जिला")}</label>
            <input id="vy-district" class="fm-input" placeholder="${L("District","जिला")}" /></div>
          <div class="fm-field"><label>${L("Notes","नोट")}</label>
            <input id="vy-note" class="fm-input" placeholder="${L("Rate, timing, etc.","दर, समय, आदि")}" /></div>
        </div>
        <button class="fm-btn fm-btn-green" onclick="KisanFarmer.addVyapari()">
          💾 ${L("Save Contact","संपर्क सहेजें")}
        </button>
      </div>

      <div class="fm-contacts-grid" id="contacts-grid">
        ${samples.map(c => `
          <div class="fm-contact-card ${c.pinned?"fm-pinned-card":""}">
            ${c.pinned?`<div class="fm-pin-badge">📌 ${L("Pinned","पिन")}</div>`:""}
            <div class="fm-ct-top">
              <div class="fm-ct-avatar">${roleIcon(c.role)}</div>
              <div class="fm-ct-info">
                <div class="fm-ct-name">${c.name}</div>
                <div class="fm-ct-role">${c.role}</div>
                ${c.district?`<div class="fm-ct-loc">📍 ${c.district}</div>`:""}
              </div>
              <button class="fm-icon-btn" onclick="KisanFarmer.deleteVyapari('${c.id}')" style="margin-left:auto">🗑</button>
            </div>
            ${c.crop?`<div class="fm-ct-crop">🌾 ${c.crop}</div>`:""}
            ${c.note?`<div class="fm-ct-note">💬 ${c.note}</div>`:""}
            <a href="tel:${c.phone}" class="fm-call-btn">📞 ${c.phone}</a>
          </div>`).join("")}
      </div>`;
  }

  function roleIcon(role) {
    return { "Trader":"🤝", "Transporter":"🚛", "Input Dealer":"🌱", "Commission Agent":"📋", "Bank":"🏦" }[role] || "👤";
  }

  function addVyapari() {
    const name     = $("vy-name")?.value?.trim();
    const role     = $("vy-role")?.value;
    const phone    = $("vy-phone")?.value?.trim();
    const crop     = $("vy-crop")?.value?.trim();
    const district = $("vy-district")?.value?.trim();
    const note     = $("vy-note")?.value?.trim();
    if (!name || !phone) { toast(L("Enter name and phone","नाम और नंबर भरें")); return; }
    const contacts = load(KEYS.contacts, []);
    // If first save, seed with samples first
    if (contacts.length === 0) {
      const seed = [
        { id:"s1", name:"Ramesh Yadav", role:"Trader", crop:"Wheat", district:"Ludhiana", phone:"98765-43210", note:"Buys 50+ quintals", pinned:true },
        { id:"s2", name:"Suresh Kumar", role:"Transporter", crop:"All", district:"Meerut", phone:"87654-32109", note:"Truck ₹120/q", pinned:false },
      ];
      contacts.push(...seed);
    }
    contacts.unshift({ id: uid(), name, role, phone, crop, district, note, pinned: false });
    save(KEYS.contacts, contacts);
    toast(L("Contact saved ✅","संपर्क सहेजा ✅"));
    renderVyapari();
  }

  function deleteVyapari(id) {
    if (id.startsWith("s")) { toast(L("Cannot delete sample contacts","सैंपल संपर्क नहीं हटा सकते")); return; }
    if (!confirm(L("Delete contact?","संपर्क हटाएं?"))) return;
    save(KEYS.contacts, load(KEYS.contacts, []).filter(c => c.id !== id));
    renderVyapari();
  }

  // ═══════════════════════════════════════════════════════════
  // 8. KISAN FORUM
  // ═══════════════════════════════════════════════════════════
  const FORUM_SEED = [
    { id:"f1", author:"Suresh (Nashik)", authorHi:"सुरेश (नासिक)", crop:"Onion", district:"Nashik", question:"प्याज का भाव इस महीने बहुत गिरा है, क्या करें?", questionEn:"Onion prices have fallen a lot this month, what should I do?", answers:[{a:"Storage mein rakh do 2-3 hafte, rate recover hoga.",aHi:"2-3 हफ्ते भंडारण में रखें, भाव ठीक होगा।",author:"Ramesh (Pune)"}], likes:12, time:"2 days ago" },
    { id:"f2", author:"Amit (Karnal)", authorHi:"अमित (करनाल)", crop:"Wheat", district:"Karnal", question:"Wheat mein yellow rust ka treatment kya hai organically?", questionEn:"What is the organic treatment for yellow rust in wheat?", answers:[{a:"Neem oil 5ml/L spray karo. 7 din mein fark dikhega.",aHi:"नीम तेल 5ml/L छिड़काव करें। 7 दिन में फर्क दिखेगा।",author:"KVK Expert"}], likes:8, time:"5 days ago" },
    { id:"f3", author:"Priya (Indore)", authorHi:"प्रिया (इंदौर)", crop:"Soybean", district:"Indore", question:"PM-KISAN ki 3rd installment kab aayegi?", questionEn:"When will the 3rd installment of PM-KISAN come?", answers:[{a:"pmkisan.gov.in par status check karo, 4 mahine mein aani chahiye.",aHi:"pmkisan.gov.in पर स्टेटस जांचें।",author:"Helpdesk"}], likes:15, time:"1 week ago" },
    { id:"f4", author:"Rajan (Jaipur)", authorHi:"रजन (जयपुर)", crop:"Mustard", district:"Jaipur", question:"Sarson mein powdery mildew zyada ho rahi hai, kya spray karein?", questionEn:"Powdery mildew is increasing in mustard, what to spray?", answers:[{a:"Triadimefon 25% WP @ 1g/L ya sulfur 80% WP 3g/L.",aHi:"ट्राइडाइमेफोन 25% @ 1g/L या सल्फर 80% @ 3g/L छिड़काव करें।",author:"Agri Officer"}], likes:6, time:"3 days ago" },
  ];

  function renderForum() {
    const pane = $("pane-forum");
    if (!pane) return;
    const myPosts = load(KEYS.forum, []);
    const all = [...myPosts, ...FORUM_SEED];

    pane.innerHTML = `
      <div class="fm-header">
        <h2 class="fm-title">🤝 ${L("Kisan Forum","किसान फोरम")}</h2>
        <p class="fm-sub">${L("Ask questions, share knowledge with nearby farmers","सवाल पूछें, पास के किसानों से ज्ञान साझा करें")}</p>
      </div>

      <!-- Ask question -->
      <div class="fm-card fm-form-card">
        <div class="fm-form-title">❓ ${L("Ask a Question","सवाल पूछें")}</div>
        <div class="fm-form-grid">
          <div class="fm-field"><label>${L("Your Name","आपका नाम")}</label>
            <input id="forum-author" class="fm-input" placeholder="${L("Name + District","नाम + जिला")}" /></div>
          <div class="fm-field"><label>${L("Crop","फसल")}</label>
            <select id="forum-crop" class="fm-input fm-sel">
              <option value="General">${L("General","सामान्य")}</option>
              ${FASAL_CROPS.map((c,i)=>`<option value="${c}">${lang==="hi"?FASAL_CROPS_HI[i]:c}</option>`).join("")}
            </select></div>
          <div class="fm-field" style="grid-column:1/-1"><label>${L("Your Question","आपका सवाल")}</label>
            <textarea id="forum-q" class="fm-input fm-textarea" rows="3" placeholder="${L("Write your question in Hindi or English…","हिंदी या अंग्रेजी में सवाल लिखें…")}"></textarea></div>
        </div>
        <button class="fm-btn fm-btn-green" onclick="KisanFarmer.addForumPost()">
          📤 ${L("Post Question","सवाल पोस्ट करें")}
        </button>
      </div>

      <!-- Posts -->
      <div class="fm-forum-list">
        ${all.map(p => `
          <div class="fm-forum-card">
            <div class="fm-fc-top">
              <span class="fm-fc-avatar">👨‍🌾</span>
              <div>
                <span class="fm-fc-author">${lang==="hi"?(p.authorHi||p.author):p.author}</span>
                <span class="fm-fc-meta">🌾 ${p.crop} · ${p.time||L("Just now","अभी")}</span>
              </div>
              <span class="fm-fc-likes">❤️ ${p.likes||0}</span>
            </div>
            <div class="fm-fc-q">${lang==="hi"?(p.question||p.questionEn):( p.questionEn||p.question)}</div>
            ${p.answers && p.answers.length > 0 ? `
              <div class="fm-fc-answers">
                ${p.answers.slice(0,2).map(a=>`
                  <div class="fm-fc-answer">
                    <span class="fm-fc-ans-icon">💬</span>
                    <div>
                      <div class="fm-fc-ans-text">${lang==="hi"?(a.aHi||a.a):a.a}</div>
                      <div class="fm-fc-ans-by">— ${a.author}</div>
                    </div>
                  </div>`).join("")}
              </div>` : `<div class="fm-fc-no-ans">💬 ${L("No answers yet — be the first!","अभी कोई जवाब नहीं")}</div>`}
            <div class="fm-fc-actions">
              <button class="fm-fc-btn" onclick="KisanFarmer.likePost('${p.id}')">❤️ ${L("Helpful","उपयोगी")}</button>
              <button class="fm-fc-btn" onclick="KisanFarmer.replyPrompt('${p.id}')">💬 ${L("Answer","जवाब दें")}</button>
            </div>
          </div>`).join("")}
      </div>`;
  }

  function addForumPost() {
    const author = $("forum-author")?.value?.trim();
    const crop   = $("forum-crop")?.value;
    const q      = $("forum-q")?.value?.trim();
    if (!q) { toast(L("Write your question first","पहले सवाल लिखें")); return; }
    const posts = load(KEYS.forum, []);
    posts.unshift({ id: uid(), author: author || L("Anonymous Farmer","गुमनाम किसान"), authorHi: author || "गुमनाम किसान", crop, question: q, questionEn: q, answers: [], likes: 0, time: L("Just now","अभी") });
    save(KEYS.forum, posts);
    toast(L("Question posted! ✅","सवाल पोस्ट हुआ! ✅"));
    renderForum();
  }

  function likePost(id) {
    const posts = load(KEYS.forum, []);
    const p = posts.find(x => x.id === id);
    if (p) { p.likes = (p.likes || 0) + 1; save(KEYS.forum, posts); renderForum(); }
    else toast(L("👍 Marked as helpful","👍 उपयोगी चिह्नित"));
  }

  function replyPrompt(id) {
    const r = prompt(L("Write your answer:","अपना जवाब लिखें:"));
    if (!r?.trim()) return;
    const posts = load(KEYS.forum, []);
    const p = posts.find(x => x.id === id);
    if (p) { p.answers = p.answers || []; p.answers.push({ a: r, aHi: r, author: L("You","आप") }); save(KEYS.forum, posts); }
    toast(L("Answer posted ✅","जवाब पोस्ट हुआ ✅"));
    renderForum();
  }

  // ═══════════════════════════════════════════════════════════
  // HELPERS
  // ═══════════════════════════════════════════════════════════
  function emptyState(icon, title, hint) {
    return `<div class="fm-empty"><div class="fm-empty-icon">${icon}</div><div class="fm-empty-title">${title}</div><div class="fm-empty-hint">${hint}</div></div>`;
  }

  // ── Render dispatcher ─────────────────────────────────────────
  function renderTab(tabId) {
    if (tabId === "fasal")   renderFasalRegister();
    if (tabId === "market")  renderMarket();
    if (tabId === "kharch")  renderKharch();
    if (tabId === "alerts")  renderBhaavAlert();
    if (tabId === "profile") renderKisanProfile();
    if (tabId === "notes")   renderKhetNotes();
    if (tabId === "loans")   renderLoans();
    if (tabId === "vyapari") renderVyapari();
    if (tabId === "forum")   renderForum();
  }

  return {
    setLang, renderTab,
    addFasal, deleteFasal,
    addMarketListing, deleteMarketListing, searchMarket,
    addKharch, deleteKharch,
    addAlert, deleteAlert,
    saveProfile,
    addNote, deleteNote,
    addLoan, deleteLoan,
    addVyapari, deleteVyapari,
    addForumPost, likePost, replyPrompt,
  };
})();
