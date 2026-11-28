// ═══════════════════════════════════════════════════════════════
// KisanSetu — Location Engine
// Geolocation API + Cascading Dropdowns + Pincode Search
// ═══════════════════════════════════════════════════════════════
"use strict";

const KSLocation = (() => {

  // ── State ────────────────────────────────────────────────────
  const loc = {
    state:    null,  // state name
    district: null,  // district name
    block:    null,  // block/tehsil name
    mandi:    null,  // nearby mandi
    method:   null,  // "geo" | "manual" | "pincode"
    lat:      null,
    lng:      null,
  };

  let onChangeCallback = null;

  // ── DOM refs ─────────────────────────────────────────────────
  const $ = id => document.getElementById(id);

  // ── Public: set change callback ──────────────────────────────
  function onLocationChange(fn) { onChangeCallback = fn; }

  // ── Trigger callback ─────────────────────────────────────────
  function fireChange() {
    KSUtils.lsSet("ks_location", { state: loc.state, district: loc.district, block: loc.block });
    if (typeof onChangeCallback === "function") onChangeCallback({ ...loc });
  }

  // ── Restore from localStorage ────────────────────────────────
  function restoreLocation() {
    const saved = KSUtils.lsGet("ks_location", null);
    if (saved && saved.district) {
      loc.state    = saved.state;
      loc.district = saved.district;
      loc.block    = saved.block;
      loc.method   = "manual";
      syncDropdownsFromLoc();
    }
  }

  // ── Build location panel UI ──────────────────────────────────
  function buildLocationPanel(lang) {
    const panel = $("location-panel");
    if (!panel) return;
    const isHi = lang === "hi";

    // State dropdown
    const stateSel = $("loc-state");
    if (stateSel) {
      stateSel.innerHTML = `<option value="">${isHi ? "— राज्य चुनें —" : "— Select State —"}</option>`;
      INDIA_LOCATIONS.states
        .slice().sort((a,b) => a.name.localeCompare(b.name))
        .forEach(s => {
          const opt = new Option(isHi ? s.nameHi : s.name, s.name);
          stateSel.appendChild(opt);
        });
      if (loc.state) stateSel.value = loc.state;
    }

    // District dropdown (populate if state is set)
    if (loc.state) populateDistrictDrop(loc.state, lang);
    if (loc.district) populateBlockDrop(loc.state, loc.district, lang);

    updateLocationBanner(lang);
  }

  function populateDistrictDrop(stateName, lang) {
    const sel = $("loc-district");
    if (!sel) return;
    const isHi = lang === "hi";
    const stateObj = INDIA_LOCATIONS.states.find(s => s.name === stateName);
    sel.innerHTML = `<option value="">${isHi ? "— जिला चुनें —" : "— Select District —"}</option>`;
    if (stateObj) {
      stateObj.districts.forEach(d => {
        const opt = new Option(isHi ? d.nameHi : d.name, d.name);
        sel.appendChild(opt);
      });
    }
    sel.appendChild(new Option(
      isHi ? "अपना जिला लिखें…" : "Enter my district…",
      "__custom"
    ));
    if (loc.district) sel.value = loc.district;
    if (loc.district && !Array.from(sel.options).some(opt => opt.value === loc.district)) {
      sel.add(new Option(loc.district, loc.district));
      sel.value = loc.district;
    }
    sel.disabled = false;
  }

  function populateBlockDrop(stateName, districtName, lang) {
    const sel = $("loc-block");
    if (!sel) return;
    const isHi = lang === "hi";
    const stateObj = INDIA_LOCATIONS.states.find(s => s.name === stateName);
    const dist     = stateObj?.districts.find(d => d.name === districtName);
    sel.innerHTML = `<option value="">${isHi ? "— ब्लॉक/तहसील चुनें —" : "— Select Block/Tehsil —"}</option>`;
    if (dist) dist.blocks.forEach(b => sel.appendChild(new Option(b, b)));
    sel.appendChild(new Option(
      isHi ? "अपना गाँव/ब्लॉक लिखें…" : "Enter my village/block…",
      "__custom"
    ));
    if (loc.block) sel.value = loc.block;
    if (loc.block && !Array.from(sel.options).some(opt => opt.value === loc.block)) {
      sel.add(new Option(loc.block, loc.block));
      sel.value = loc.block;
    }
    sel.disabled = false;
  }

  function syncDropdownsFromLoc() {
    const stateSel = $("loc-state");
    const distSel  = $("loc-district");
    const blockSel = $("loc-block");
    if (stateSel && loc.state)    stateSel.value = loc.state;
    if (distSel  && loc.district) distSel.value  = loc.district;
    if (blockSel && loc.block)    blockSel.value  = loc.block;
  }

  // ── Geolocation detect ───────────────────────────────────────
  function detectLocation(lang) {
    const btn    = $("btn-detect-loc");
    const status = $("loc-status");
    if (!btn) return;

    if (!("geolocation" in navigator)) {
      setStatus(status, lang === "hi"
        ? "❌ यह ब्राउज़र GPS को सपोर्ट नहीं करता। कृपया मैन्युअल चुनें।"
        : "❌ Geolocation not supported. Please select manually.", "error");
      return;
    }

    btn.disabled = true;
    btn.textContent = lang === "hi" ? "⏳ खोज रहे हैं…" : "⏳ Detecting…";
    setStatus(status, lang === "hi" ? "GPS से आपकी जगह पता की जा रही है…" : "Detecting your location via GPS…", "info");

    navigator.geolocation.getCurrentPosition(
      pos => {
        loc.lat    = pos.coords.latitude;
        loc.lng    = pos.coords.longitude;
        loc.method = "geo";
        // Reverse-geocode using a lookup table (offline-safe)
        const district = reverseGeoLookup(loc.lat, loc.lng);
        if (district) {
          const stateObj = INDIA_LOCATIONS.getStateForDistrict(district);
          loc.district = district;
          loc.state    = stateObj?.name || null;
          populateDistrictDrop(loc.state, lang);
          populateBlockDrop(loc.state, loc.district, lang);
          syncDropdownsFromLoc();
          setStatus(status, (lang === "hi"
            ? `✅ स्थान मिला: ${district}, ${stateObj?.nameHi || loc.state}`
            : `✅ Detected: ${district}, ${loc.state}`), "success");
          fireChange();
        } else {
          setStatus(status, lang === "hi"
            ? "⚠️ जिला नहीं मिला। कृपया मैन्युअल चुनें।"
            : "⚠️ District not found. Please select manually.", "warn");
        }
        btn.disabled = false;
        btn.textContent = lang === "hi" ? "📍 मेरी जगह पहचानें" : "📍 Detect My Location";
      },
      err => {
        const msgs = {
          1: lang === "hi" ? "❌ GPS अनुमति अस्वीकार की। कृपया मैन्युअल चुनें।" : "❌ Location permission denied. Please select manually.",
          2: lang === "hi" ? "❌ GPS सिग्नल नहीं मिला।" : "❌ Position unavailable.",
          3: lang === "hi" ? "❌ GPS टाइमआउट।" : "❌ Location timeout.",
        };
        setStatus(status, msgs[err.code] || "❌ Location error.", "error");
        btn.disabled = false;
        btn.textContent = lang === "hi" ? "📍 मेरी जगह पहचानें" : "📍 Detect My Location";
      },
      { timeout: 10000, maximumAge: 300000 }
    );
  }

  // ── Approximate reverse geocoding (bounding boxes) ──────────
  // Covers major district approximate lat/lng centers
  const GEO_LOOKUP = [
    { district:"Ludhiana",    lat:30.9, lng:75.85, r:0.6 },
    { district:"Amritsar",    lat:31.63,lng:74.87, r:0.6 },
    { district:"Karnal",      lat:29.69,lng:76.99, r:0.6 },
    { district:"Meerut",      lat:28.98,lng:77.71, r:0.6 },
    { district:"Agra",        lat:27.18,lng:78.00, r:0.6 },
    { district:"Nashik",      lat:20.00,lng:73.78, r:0.7 },
    { district:"Pune",        lat:18.52,lng:73.86, r:0.7 },
    { district:"Jaipur",      lat:26.91,lng:75.79, r:0.8 },
    { district:"Bharatpur",   lat:27.22,lng:77.49, r:0.6 },
    { district:"Indore",      lat:22.72,lng:75.86, r:0.7 },
    { district:"Bhopal",      lat:23.26,lng:77.41, r:0.7 },
    { district:"Guntur",      lat:16.30,lng:80.44, r:0.6 },
    { district:"Kolhapur",    lat:16.70,lng:74.24, r:0.6 },
    { district:"Shimla",      lat:31.10,lng:77.17, r:0.6 },
    { district:"Muzaffarnagar",lat:29.47,lng:77.70, r:0.6},
    { district:"Patna",       lat:25.59,lng:85.14, r:0.6 },
    { district:"Varanasi",    lat:25.32,lng:83.00, r:0.5 },
    { district:"Lucknow",     lat:26.85,lng:80.95, r:0.6 },
    { district:"New Delhi",   lat:28.61,lng:77.21, r:0.5 },
    { district:"Erode",       lat:11.34,lng:77.73, r:0.5 },
    { district:"Coimbatore",  lat:11.00,lng:76.96, r:0.5 },
    { district:"Bardhaman",   lat:23.23,lng:87.86, r:0.6 },
    { district:"Warangal",    lat:17.97,lng:79.60, r:0.5 },
    { district:"Dehradun",    lat:30.32,lng:78.03, r:0.5 },
    { district:"Raipur",      lat:21.25,lng:81.63, r:0.6 },
    { district:"Guwahati",    lat:26.14,lng:91.74, r:0.5 },
    { district:"Hissar",      lat:29.17,lng:75.72, r:0.5 },
    { district:"Patiala",     lat:30.33,lng:76.40, r:0.5 },
    { district:"Jalandhar",   lat:31.33,lng:75.58, r:0.5 },
    { district:"Bathinda",    lat:30.21,lng:74.95, r:0.5 },
    { district:"Belgaum",     lat:15.86,lng:74.50, r:0.5 },
    { district:"Davangere",   lat:14.46,lng:75.92, r:0.5 },
    { district:"Kolar",       lat:13.14,lng:78.13, r:0.5 },
    { district:"Nashik",      lat:20.00,lng:73.78, r:0.7 },
    { district:"Solapur",     lat:17.69,lng:75.90, r:0.6 },
    { district:"Kolhapur",    lat:16.70,lng:74.24, r:0.6 },
    { district:"Junagadh",    lat:21.52,lng:70.46, r:0.5 },
    { district:"Rajkot",      lat:22.30,lng:70.80, r:0.5 },
    { district:"Surat",       lat:21.17,lng:72.83, r:0.5 },
  ];

  function reverseGeoLookup(lat, lng) {
    let best = null, bestDist = Infinity;
    for (const g of GEO_LOOKUP) {
      const d = Math.sqrt((lat - g.lat) ** 2 + (lng - g.lng) ** 2);
      if (d < g.r && d < bestDist) { bestDist = d; best = g.district; }
    }
    return best;
  }

  // ── Pincode search ───────────────────────────────────────────
  async function searchByPincode(pin, lang) {
    const status = $("loc-status");
    setStatus(status, lang === "hi" ? "⏳ पिनकोड खोज रहे हैं…" : "Searching pincode…", "info");

    let result = null;
    try {
      const response = await fetch(`https://api.postalpincode.in/pincode/${encodeURIComponent(pin)}`);
      if (response.ok) {
        const data = await response.json();
        const postOffice = Array.isArray(data) ? data[0]?.PostOffice?.[0] : null;
        if (postOffice?.District && postOffice?.State) {
          result = { district: postOffice.District, state: postOffice.State };
        }
      }
    } catch {}

    if (!result) {
      const district = INDIA_LOCATIONS.lookupByPincode(pin.toString().trim());
      if (district) {
        const stateObj = INDIA_LOCATIONS.getStateForDistrict(district);
        result = { district, state: stateObj?.name || null };
      }
    }

    if (result) {
      const stateObj = INDIA_LOCATIONS.states.find(s =>
        s.name.toLowerCase() === String(result.state).toLowerCase()
        || s.nameHi === result.state
      );
      loc.district = result.district;
      loc.state = stateObj?.name || result.state;
      loc.method   = "pincode";
      populateDistrictDrop(loc.state, lang);
      populateBlockDrop(loc.state, loc.district, lang);
      syncDropdownsFromLoc();
      setStatus(status, (lang === "hi"
        ? `✅ पिनकोड ${pin}: ${result}, ${stateObj?.nameHi || loc.state}`
        : `✅ Pincode ${pin}: ${result}, ${loc.state}`), "success");
      fireChange();
    } else {
      setStatus(status, lang === "hi"
        ? `⚠️ पिनकोड ${pin} नहीं मिला। कृपया मैन्युअल जिला चुनें।`
        : `⚠️ Pincode ${pin} not found. Please select district manually.`, "warn");
    }
  }

  // ── Status helper ────────────────────────────────────────────
  function setStatus(el, msg, type) {
    if (!el) return;
    el.textContent = msg;
    el.className = "loc-status loc-status-" + type;
    el.classList.remove("hidden");
  }

  // ── Update location banner in header ─────────────────────────
  function updateLocationBanner(lang) {
    const banner = $("loc-banner");
    if (!banner) return;
    const isHi = lang === "hi";
    if (loc.district) {
      const stateObj = INDIA_LOCATIONS.getStateForDistrict(loc.district);
      const dName = isHi
        ? stateObj?.districts.find(d => d.name === loc.district)?.nameHi || loc.district
        : loc.district;
      const sName = isHi ? stateObj?.nameHi || loc.state : loc.state;
      banner.innerHTML = `📍 <strong>${dName}</strong>, ${sName}`;
      banner.classList.remove("hidden");
    } else {
      banner.innerHTML = isHi ? "📍 जिला चुनें" : "📍 Select Location";
      banner.classList.remove("hidden");
    }
  }

  // ── Attach listeners ─────────────────────────────────────────
  function attachListeners(lang) {
    const btnDetect = $("btn-detect-loc");
    if (btnDetect) {
      btnDetect.addEventListener("click", () => detectLocation(lang));
    }

    const stateSel = $("loc-state");
    if (stateSel) {
      stateSel.addEventListener("change", e => {
        loc.state    = e.target.value || null;
        loc.district = null;
        loc.block    = null;
        populateDistrictDrop(loc.state, lang);
        const distSel = $("loc-district");
        if (distSel) distSel.value = "";
        const blockSel = $("loc-block");
        if (blockSel) { blockSel.innerHTML = `<option value="">— ${lang==="hi"?"ब्लॉक/तहसील":"Block/Tehsil"} —</option>`; blockSel.disabled = true; }
      });
    }

    const distSel = $("loc-district");
    if (distSel) {
      distSel.addEventListener("change", e => {
        if (e.target.value === "__custom") {
          const custom = prompt(lang === "hi" ? "अपना जिला का नाम लिखें:" : "Enter your district name:");
          if (custom?.trim()) {
            loc.district = custom.trim();
            loc.block = null;
            populateDistrictDrop(loc.state, lang);
            updateLocationBanner(lang);
            fireChange();
          } else {
            e.target.value = loc.district || "";
          }
          return;
        }
        loc.district = e.target.value || null;
        loc.block    = null;
        populateBlockDrop(loc.state, loc.district, lang);
        updateLocationBanner(lang);
        if (loc.district) fireChange();
      });
    }

    const blockSel = $("loc-block");
    if (blockSel) {
      blockSel.addEventListener("change", e => {
        if (e.target.value === "__custom") {
          const custom = prompt(lang === "hi" ? "अपना गाँव या ब्लॉक का नाम लिखें:" : "Enter your village or block name:");
          if (custom?.trim()) {
            loc.block = custom.trim();
            populateBlockDrop(loc.state, loc.district, lang);
            fireChange();
          } else {
            e.target.value = loc.block || "";
          }
          return;
        }
        loc.block = e.target.value || null;
        if (loc.block) fireChange();
      });
    }

    const pinInput = $("loc-pincode");
    const pinBtn   = $("btn-pincode-search");
    if (pinBtn && pinInput) {
      pinBtn.addEventListener("click", () => {
        const pin = pinInput.value.trim();
        if (/^\d{6}$/.test(pin)) searchByPincode(pin, lang);
        else {
          const status = $("loc-status");
          setStatus(status, lang === "hi" ? "⚠️ 6 अंकों का पिनकोड डालें।" : "⚠️ Enter a valid 6-digit pincode.", "warn");
        }
      });
      pinInput.addEventListener("keydown", e => { if (e.key === "Enter") pinBtn.click(); });
    }
  }

  // ── Get current location ─────────────────────────────────────
  function getCurrent() { return { ...loc }; }

  // ── Refresh lang strings in dropdowns ────────────────────────
  function refreshLang(newLang) {
    buildLocationPanel(newLang);
    attachListeners(newLang);
  }

  return {
    buildLocationPanel, attachListeners, restoreLocation,
    detectLocation, searchByPincode,
    getCurrent, onLocationChange, refreshLang, updateLocationBanner,
  };
})();
