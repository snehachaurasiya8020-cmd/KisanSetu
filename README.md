# 🌾 KisanSetu — किसानसेतु

**Production-grade AgriTech web app** for Indian farmers — from remote villages to metro cities.
Zero paid APIs · 100% static · GitHub Pages ready · Offline-first PWA.

---

## 🚀 Live Features

### 📊 Module 1 — Live Mandi Prices
- 37 mandi entries: Wheat, Rice, Mustard, Potato, Tomato, Sugarcane, Onion, Maize
- State → District cascading filters + live search
- 7-day SVG sparklines with rising/falling/stable indicators
- MSP (Minimum Support Price) comparison — ±₹ vs government floor
- ★ Save crops to localStorage — works offline
- 🧮 One-click jump to profit calculator

### 🧮 Module 2 — Net Profit & Transport Calculator
- Select crop + quantity + transport cost + production cost
- All mandis ranked by net return
- Best Mandi highlighted with 🏆 badge
- SVG bar chart: Revenue / Transport / Net breakdown
- Input validation with descriptive error messages

### 🩺 Module 3 — Crop Disease Wizard
- 3-step guided diagnosis: Crop → Affected Part → Symptoms
- 8 disease rules: Wheat Rust, Rice Blast, Tomato Blight, Aphids, Potato Late Blight, Sugarcane Stem Borer, Mustard Powdery Mildew, N-Deficiency
- Severity levels: Critical / High / Medium / Low
- Organic + Chemical treatment with dosage
- Full bilingual (EN + HI)

### 🌤️ Module 4 — Weather & Sowing Calendar
- 16 districts: temperature, humidity, wind, spray suitability
- Alert types: Heat Advisory, Rain Warning, Frost Advisory, Drought Watch
- Sowing calendar: 11 crops across Kharif / Rabi / Zaid

### 🏛️ Module 5 — Government Schemes
- PM-KISAN, PMFBY, KCC, e-NAM, Soil Health Card, PM Krishi Sinchai
- Ask Bot button on each scheme card
- Full bilingual descriptions

---

## 🆕 Upgrade v2 — New Features

### 📍 All-India Location Engine (`data/indiaLocations.js`)
- **28 States + 8 Union Territories** with districts, blocks/tehsils, mandis, recommended crops
- **One-tap "Detect My Location"** via Browser Geolocation API
  - Reverse geocoding via bounding-box lookup (offline-safe, no API key)
  - Graceful fallback: manual State → District → Block dropdowns
  - Permission-denied / no-GPS fallback with clear Hindi/English error messages
- **Pincode Search** — enter 6-digit pincode → auto-select state & district
- Personalization: shows recommended crops + nearby mandis for selected district
- Auto-filters mandi prices and weather to selected location
- Saves selected location to localStorage (persists across sessions)

### 🤖 Kisan Sahayak AI Bot (`js/bot.js`)
- **Floating bot button** (bottom-right) with panel
- **Zero-cost hybrid intent engine** — answers from local knowledge base:
  - Mandi prices (Wheat, Rice, Mustard, Tomato, Potato)
  - Fertilizer dosage (crop-specific)
  - Pest control guidance
  - Government schemes (PM-KISAN, PMFBY, KCC, e-NAM)
  - Weather advisory (location-aware)
  - Sowing calendar
  - Helpline numbers
  - Soil health & irrigation tips
- **Voice Input** (`SpeechRecognition` API, `hi-IN` + `en-IN`)
  - Mic button with pulsing red animation while listening
  - Transcript auto-fills input and sends
- **Read Aloud** (`SpeechSynthesis` API)
  - 🔊 speaker button on every bot reply
  - Language-aware voice (Hindi voice for HI, English for EN)
- **Quick suggestion chips** (8 common questions)
- **Bilingual** — full EN ↔ HI toggle synced with app language
- Chat history saved to localStorage (last 40 messages)
- Clear chat button

### 🏘️ Simple Mode / Analytics Mode Toggle
- **Simple Mode (गाँव मोड)** — village-first UX:
  - Extra-large touch targets (54px+ buttons)
  - Big fonts, large card prices (2rem modal price)
  - Hides sparklines, ticker strip, and complex analytics
  - Sticky bottom helpline bar: `1800-180-1551` (Free)
  - Simple search only (no multi-filter row)
- **Analytics Mode (शहर मोड)** — full power for traders/agents:
  - Multi-filter row (State + Crop + District)
  - 7-day sparklines and MSP comparison
  - Price ticker, production cost field, detail charts
- Mode saved to localStorage; default is Simple Mode

### 🌐 Language Toggle (EN ↔ HI)
- Synced across: mandi cards, bot responses, location dropdowns, scheme cards, disease wizard
- Devanagari font via system stack (`Noto Sans Devanagari`)
- Read-aloud voice switches language automatically

---

## 📁 File Structure

```
KisanSetu/
├── index.html              — Static hosting entry point
├── manifest.json           — PWA manifest
├── sw.js                   — Offline service worker
├── README.md
├── frontend/
│   ├── index.html          — App interface
│   ├── css/                — App styles
│   ├── data/               — Crop and location data
│   └── js/                 — App modules
├── backend/
│   └── server.js           — Node.js static web server
│
└── database/
    └── database.js         — Browser localStorage persistence adapter
```

The database adapter currently stores data in each user's browser with `localStorage`; this project does not use a server-side database.
The app has no npm dependencies.

## ▶️ Run locally

Install Node.js, then run:

```bash
node backend/server.js
```

Open `http://localhost:8080`. Set the `PORT` environment variable to use another port.

---

## 🌐 Deploy on GitHub Pages

```bash
git init
git add .
git commit -m "KisanSetu v2"
git remote add origin https://github.com/YOUR_USER/kisansetu.git
git push -u origin main
# Enable GitHub Pages → main branch → root /
```

App URL: `https://YOUR_USER.github.io/kisansetu/`

---

## 📱 PWA — Add to Home Screen
1. Open in Chrome on Android
2. Tap menu → "Add to Home Screen"
3. App installs offline-ready, works without internet

---

## ☎️ Farmer Helplines
| Helpline | Number |
|---|---|
| Kisan Call Centre | **1800-180-1551** (Free 24×7) |
| PM-KISAN | 155261 |
| Weather | 1800-180-1717 |
| Animal Husbandry | 1962 |
| Seed | 1800-420-1711 |

---

## ⚠️ Disclaimer
All prices are **mock/demo data** for illustration only. Not for actual trading or financial decisions. Government scheme details are summarized — always verify at official portals.

---

*Built with ❤️ for Indian farmers · किसानों के लिए बनाया गया*
