// ═══════════════════════════════════════════════════════════════
// KisanSetu — Utility Functions (pure, unit-testable)
// ═══════════════════════════════════════════════════════════════
"use strict";

const KSUtils = (() => {

  /** Format number as Indian locale currency string */
  function fmtINR(n) {
    if (typeof n !== "number" || isNaN(n)) return "—";
    return "₹" + n.toLocaleString("en-IN");
  }

  /** Format plain number with Indian grouping (no ₹) */
  function fmtNum(n) {
    if (typeof n !== "number" || isNaN(n)) return "—";
    return n.toLocaleString("en-IN");
  }

  /** Clamp a value between min and max */
  function clamp(val, min, max) {
    return Math.min(Math.max(val, min), max);
  }

  /** Debounce — returns a function that delays fn by ms */
  function debounce(fn, ms = 250) {
    let t;
    return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
  }

  /** Capitalize first letter */
  function cap(s) {
    return s ? s.charAt(0).toUpperCase() + s.slice(1) : "";
  }

  /**
   * Compute net profit for a given mandi entry.
   * @param {object} mandi       — mandi data object
   * @param {number} qty         — quantity in quintals
   * @param {number} transportCostPerQ — ₹ per quintal transport
   * @param {number} prodCostPerQ      — ₹ per quintal production cost (optional)
   * @returns {{ gross, transportTotal, prodTotal, net, netPerQ }}
   */
  function calcProfit(mandi, qty, transportCostPerQ = 0, prodCostPerQ = 0) {
    if (!mandi || qty <= 0) return null;
    const gross         = mandi.modal * qty;
    const transportTotal = transportCostPerQ * qty;
    const prodTotal      = prodCostPerQ * qty;
    const net            = gross - transportTotal - prodTotal;
    const netPerQ        = qty > 0 ? net / qty : 0;
    return { gross, transportTotal, prodTotal, net, netPerQ, qty, modal: mandi.modal };
  }

  /**
   * Determine trend direction from a 7-value array.
   * @returns {"rising"|"falling"|"stable"}
   */
  function trendDir(arr) {
    if (!arr || arr.length < 2) return "stable";
    const first = arr[0], last = arr[arr.length - 1];
    const change = ((last - first) / first) * 100;
    if (change > 1)  return "rising";
    if (change < -1) return "falling";
    return "stable";
  }

  /**
   * Calculate % change between first and last value in trend array.
   * @returns {number} percentage
   */
  function trendPct(arr) {
    if (!arr || arr.length < 2) return 0;
    const first = arr[0], last = arr[arr.length - 1];
    return parseFloat(((( last - first) / first) * 100).toFixed(1));
  }

  /**
   * Match diseases to selected symptoms and crop.
   * Returns sorted array of { disease, score }.
   */
  function matchDiseases(diseases, cropName, affectedPart, selectedSymptoms) {
    if (!selectedSymptoms || selectedSymptoms.length === 0) return [];
    return diseases
      .filter(d => d.crop === cropName || d.crop === "all")
      .map(d => {
        const symMatches = d.symptoms.filter(s => selectedSymptoms.includes(s)).length;
        const partMatch  = d.affectedPart === affectedPart ? 1 : 0;
        const score      = symMatches * 2 + partMatch;
        return { disease: d, score };
      })
      .filter(x => x.score > 0)
      .sort((a, b) => b.score - a.score);
  }

  /** Save data to localStorage with error handling */
  function lsSet(key, value) {
    return KSDatabase.set(key, value);
  }

  /** Load data from localStorage with error handling */
  function lsGet(key, fallback = null) {
    return KSDatabase.get(key, fallback);
  }

  /** Remove from localStorage */
  function lsRemove(key) {
    KSDatabase.remove(key);
  }

  /**
   * Draw a sparkline SVG into a container element.
   * @param {SVGElement} svgEl    — target <svg>
   * @param {number[]}  values   — data array
   * @param {string}    color    — stroke color
   * @param {boolean}   fill     — whether to fill under line
   */
  function drawSparkline(svgEl, values, color = "#2d9e5f", fill = true) {
    if (!svgEl || !values || values.length < 2) return;
    const W = svgEl.clientWidth  || 100;
    const H = svgEl.clientHeight || 36;
    const min = Math.min(...values), max = Math.max(...values);
    const range = max - min || 1;
    const pad   = 3;
    const pts   = values.map((v, i) => {
      const x = pad + (i / (values.length - 1)) * (W - pad * 2);
      const y = H - pad - ((v - min) / range) * (H - pad * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });

    svgEl.innerHTML = "";
    svgEl.setAttribute("viewBox", `0 0 ${W} ${H}`);

    if (fill) {
      const polyFill = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
      const fillPts  = `${pad},${H} ${pts.join(" ")} ${W - pad},${H}`;
      polyFill.setAttribute("points", fillPts);
      polyFill.setAttribute("fill",   color + "22");
      svgEl.appendChild(polyFill);
    }

    const poly = document.createElementNS("http://www.w3.org/2000/svg", "polyline");
    poly.setAttribute("points", pts.join(" "));
    poly.setAttribute("fill",         "none");
    poly.setAttribute("stroke",       color);
    poly.setAttribute("stroke-width", "2");
    poly.setAttribute("stroke-linejoin", "round");
    poly.setAttribute("stroke-linecap",  "round");
    svgEl.appendChild(poly);

    // End dot
    const lastPt = pts[pts.length - 1].split(",");
    const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    circle.setAttribute("cx", lastPt[0]);
    circle.setAttribute("cy", lastPt[1]);
    circle.setAttribute("r",  "3");
    circle.setAttribute("fill", color);
    svgEl.appendChild(circle);
  }

  /**
   * Draw an SVG bar chart for profit breakdown.
   * @param {SVGElement} svgEl
   * @param {Array<{label, value, color}>} bars
   */
  function drawBarChart(svgEl, bars) {
    if (!svgEl || !bars || bars.length === 0) return;
    const W = svgEl.clientWidth || 300;
    const H = svgEl.clientHeight || 120;
    const maxVal = Math.max(...bars.map(b => Math.abs(b.value))) || 1;
    const barW   = Math.floor((W - 40) / bars.length) - 8;
    const pad    = 20;

    svgEl.innerHTML = "";
    svgEl.setAttribute("viewBox", `0 0 ${W} ${H}`);

    bars.forEach((bar, i) => {
      const x    = pad + i * ((W - 40) / bars.length) + 4;
      const pct  = Math.abs(bar.value) / maxVal;
      const bH   = Math.max(2, pct * (H - 40));
      const y    = H - 20 - bH;

      const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      rect.setAttribute("x", x); rect.setAttribute("y", y);
      rect.setAttribute("width", barW); rect.setAttribute("height", bH);
      rect.setAttribute("fill", bar.color);
      rect.setAttribute("rx", "3");
      svgEl.appendChild(rect);

      const lbl = document.createElementNS("http://www.w3.org/2000/svg", "text");
      lbl.setAttribute("x", x + barW / 2);
      lbl.setAttribute("y", H - 4);
      lbl.setAttribute("text-anchor", "middle");
      lbl.setAttribute("font-size", "9");
      lbl.setAttribute("fill", "rgba(255,255,255,.65)");
      lbl.textContent = bar.label;
      svgEl.appendChild(lbl);

      const valLbl = document.createElementNS("http://www.w3.org/2000/svg", "text");
      valLbl.setAttribute("x", x + barW / 2);
      valLbl.setAttribute("y", y - 3);
      valLbl.setAttribute("text-anchor", "middle");
      valLbl.setAttribute("font-size", "8");
      valLbl.setAttribute("fill", "rgba(255,255,255,.8)");
      valLbl.textContent = "₹" + Math.round(Math.abs(bar.value) / 1000) + "k";
      svgEl.appendChild(valLbl);
    });
  }

  /** Validate calculator input fields. Returns {valid, errors} */
  function validateCalcInput(crop, qty, transportCost) {
    const errors = [];
    if (!crop)             errors.push("Select a crop first.");
    if (!qty || qty <= 0)  errors.push("Quantity must be greater than 0.");
    if (qty > 10000)       errors.push("Quantity seems too high (max 10,000 quintals).");
    if (transportCost < 0) errors.push("Transport cost cannot be negative.");
    if (transportCost > 2000) errors.push("Transport cost seems very high. Please verify.");
    return { valid: errors.length === 0, errors };
  }

  /** Month names short */
  const MONTHS_SHORT = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const MONTHS_HI    = ["जन","फर","मार","अप्र","मई","जून","जुल","अग","सित","अक्","नव","दिस"];

  return {
    fmtINR, fmtNum, clamp, debounce, cap,
    calcProfit, trendDir, trendPct,
    matchDiseases,
    lsSet, lsGet, lsRemove,
    drawSparkline, drawBarChart,
    validateCalcInput,
    MONTHS_SHORT, MONTHS_HI,
  };
})();
