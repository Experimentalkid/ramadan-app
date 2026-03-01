# 🌙 RAMADAN App — UI Redesign & Feature Expansion
## Complete Developer Prompt — Version 2.0

---

## DECISIONS SUMMARY (from user answers)

| Question | Answer |
|---|---|
| Suhur 00:00 fix | Show motivational fasting message instead |
| Quran features | Arabic text + translation, Search, Surah navigation, Bookmarks + Audio |
| Info tab fate | Replace Info tab with Al-Quran tab |
| Quran API | **quran.com API v4** (beautiful, has audio playback) |
| Language bar position | **Small compact bar BELOW the header** (separate sticky strip) |
| Shortcut cards layout | **Full width stacked** — Tasbeeh card full width, Quran card full width below it |

---

## CRITICAL RULE — NO BREAKING EXISTING CODE

- **DO NOT** change any timer logic, countdown calculations, or IST timezone handling
- **DO NOT** change localStorage key names (already fixed in v1)
- **DO NOT** change Supabase integration
- **DO NOT** change `data.js` ramadanData array
- **DO NOT** change `timer.js` internals
- **DO NOT** change `langs.js` existing translation keys
- Only ADD new keys, MODIFY HTML structure and CSS, ADD new JS files
- All existing features must continue to work identically

---

## CHANGE 1 — Home Page Layout Redesign

### 1A — New Header (Compact, Locked, Language Inside)

**Current problem:** Header is too tall, language bar floats separately above everything, wastes vertical space.

**New design:** Single compact sticky header with 3 rows all inside one `<header>` element:

```
Row 1: [رمضان مبارك]  [EN | اردو | हिं]   ← Arabic greeting LEFT, lang buttons RIGHT
Row 2: [Ramadan Mubarak, Ashraf]  [📍Lilwa  12:15 PM]  [10 Ramadān 1447 AH]
Row 3: [offline indicator — only shown when offline]
```

**HTML — Replace existing `<header class="app-header">` with:**
```html
<header class="app-header" id="appHeader">

  <!-- Row 1: Arabic greeting + Language switcher -->
  <div class="header-row-1">
    <span class="arabic-small" data-lang-key="arabic_greeting">رمضان مبارك</span>
    <div class="lang-bar-inline">
      <button class="lang-btn-sm active" onclick="applyLanguage('en')" data-lang="en">EN</button>
      <button class="lang-btn-sm" onclick="applyLanguage('ur')" data-lang="ur">اردو</button>
      <button class="lang-btn-sm" onclick="applyLanguage('hi')" data-lang="hi">हिं</button>
    </div>
  </div>

  <!-- Row 2: Name greeting + Location/Time + Hijri date -->
  <div class="header-row-2">
    <div class="header-left">
      <span class="welcome-text" data-lang-key="ramadan_mubarak">Ramadan Mubarak,</span>
      <span class="user-name" id="headerUserName">User</span>
    </div>
    <div class="header-center">
      <span class="header-location">📍 <span data-lang-key="location_label">Lilwa</span></span>
      <span class="header-time" id="headerTime">--:-- --</span>
    </div>
    <div class="header-right">
      <span id="hijri-date-display" class="hijri-date-value">— — —</span>
    </div>
  </div>

  <!-- Row 3: Offline indicator (hidden by default) -->
  <span class="offline-indicator" id="offlineIndicator">● Offline</span>

</header>
```

**Remove** the old `<div class="lang-bar" id="lang-bar">` entirely from `app.html` — it no longer exists as a separate element.

**CSS — New compact header + language strip styles (replace all existing `.app-header` CSS):**
```css
/* ── Header ── */
.app-header {
  position: sticky;
  top: 0;
  z-index: 100;
  background: linear-gradient(180deg, #071a12 0%, rgba(7,26,18,0.98) 100%);
  border-bottom: 1px solid rgba(212,168,67,0.12);
  padding: 8px 14px 6px;
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}

.header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.header-left {
  display: flex;
  flex-direction: column;
  flex: 1.2;
  min-width: 0;
}

.arabic-greeting {
  font-family: 'Amiri', serif;
  font-size: 0.75rem;
  color: rgba(212,168,67,0.65);
  direction: rtl;
  line-height: 1.2;
}

.header-name-row {
  display: flex;
  flex-direction: column;
}

.welcome-text {
  font-family: 'Cinzel', serif;
  font-size: 0.58rem;
  color: rgba(255,255,255,0.5);
  letter-spacing: 0.07em;
  white-space: nowrap;
}

.user-name {
  font-family: 'Cinzel', serif;
  font-size: 0.88rem;
  font-weight: 700;
  color: #d4a843;
  text-transform: capitalize;
  line-height: 1.15;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.header-center {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
  gap: 1px;
}

.header-location {
  font-family: 'Poppins', sans-serif;
  font-size: 0.58rem;
  color: rgba(255,255,255,0.4);
  letter-spacing: 0.04em;
}

.header-time {
  font-family: 'Rajdhani', monospace;
  font-size: 1.1rem;
  font-weight: 600;
  color: #d4a843;
  letter-spacing: 0.04em;
  line-height: 1;
}

.header-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  flex: 1;
  min-width: 0;
}

.hijri-date-value {
  font-family: 'Cinzel', serif;
  font-size: 0.58rem;
  color: rgba(212,168,67,0.55);
  text-align: right;
  letter-spacing: 0.02em;
  line-height: 1.4;
}

/* Offline indicator */
.offline-indicator {
  display: none;
  font-size: 0.62rem;
  color: #e74c3c;
  text-align: center;
  padding-top: 4px;
  letter-spacing: 0.04em;
}
.offline-indicator.visible { display: block; }

/* ── Language Strip (sits below header, also sticky) ── */
.lang-strip {
  position: sticky;
  top: 52px;           /* height of .app-header — adjust if header height changes */
  z-index: 99;
  background: rgba(5, 20, 12, 0.96);
  border-bottom: 1px solid rgba(212,168,67,0.1);
  display: flex;
  justify-content: center;
  gap: 8px;
  padding: 6px 0 7px;
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
}

.lang-btn-sm {
  padding: 4px 14px;
  border-radius: 20px;
  border: 1px solid rgba(212,168,67,0.25);
  background: transparent;
  color: rgba(255,255,255,0.5);
  font-family: 'Poppins', sans-serif;
  font-size: 0.68rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  -webkit-tap-highlight-color: transparent;
  letter-spacing: 0.03em;
}

.lang-btn-sm.active {
  background: rgba(212,168,67,0.18);
  border-color: #d4a843;
  color: #d4a843;
  font-weight: 600;
}

.lang-btn-sm:active {
  transform: scale(0.95);
}
```

**Update `langs.js` `applyLanguage()` function** — replace old lang-bar button selector:
```javascript
// Replace:
document.querySelectorAll(".lang-btn").forEach(btn => { ... });
// With:
document.querySelectorAll(".lang-btn-sm").forEach(btn => {
  btn.classList.toggle("active", btn.dataset.lang === lang);
});
```

---

### 1B — Compact Countdown Timers (Iftar + Suhur)

**Current problem:** Both countdown boxes are very tall, take up too much screen space. The Suhur box shows 00:00:00 during daytime which looks broken.

**Changes:**
- Make both countdown sections more compact (reduce digit box size, reduce padding)
- **Suhur section behavior:**
  - Before dawn (midnight → suhur time): show countdown normally ✅
  - During day (after suhur, before iftar): **HIDE the suhur section** and **show a motivational fasting card instead**
  - After iftar (night): show countdown to tomorrow's suhur normally ✅

**HTML — Replace suhur countdown section with:**
```html
<!-- Iftar Countdown -->
<div class="countdown-section" id="countdownSection">
  <div class="countdown-glow"></div>
  <p class="countdown-label iftar" id="countdownLabel">🌙 Time Until Iftar</p>
  <div class="countdown-display compact">
    <div class="countdown-digit-box">
      <span class="countdown-digit" id="countdownHours">00</span>
      <span class="countdown-label-small" data-lang-key="hours">Hrs</span>
    </div>
    <span class="countdown-separator">:</span>
    <div class="countdown-digit-box">
      <span class="countdown-digit" id="countdownMinutes">00</span>
      <span class="countdown-label-small" data-lang-key="minutes">Min</span>
    </div>
    <span class="countdown-separator">:</span>
    <div class="countdown-digit-box" id="secondsBox">
      <span class="countdown-digit" id="countdownSeconds">00</span>
      <span class="countdown-label-small" data-lang-key="seconds">Sec</span>
    </div>
  </div>
  <p class="countdown-time-info" id="countdownTimeInfo">
    Iftar at <span id="iftarTimeLabel">--:-- --</span>
  </p>
</div>

<!-- Suhur Countdown (pre-dawn only) -->
<div class="countdown-section suhur-mode" id="suhurCountdownSection" style="display:none;">
  <div class="countdown-glow suhur-glow"></div>
  <p class="countdown-label suhur" id="suhurCountdownLabel">☀️ Time Until Suhur Ends</p>
  <div class="countdown-display compact">
    <div class="countdown-digit-box">
      <span class="countdown-digit" id="suhurCountdownHours">00</span>
      <span class="countdown-label-small" data-lang-key="hours">Hrs</span>
    </div>
    <span class="countdown-separator">:</span>
    <div class="countdown-digit-box">
      <span class="countdown-digit" id="suhurCountdownMinutes">00</span>
      <span class="countdown-label-small" data-lang-key="minutes">Min</span>
    </div>
    <span class="countdown-separator">:</span>
    <div class="countdown-digit-box" id="suhurSecondsBox">
      <span class="countdown-digit" id="suhurCountdownSeconds">00</span>
      <span class="countdown-label-small" data-lang-key="seconds">Sec</span>
    </div>
  </div>
  <p class="countdown-time-info" id="suhurCountdownTimeInfo">
    Suhur ends at <span id="suhurTimeLabel">--:-- --</span>
  </p>
</div>

<!-- Fasting Motivation Card (shown during daytime instead of 00:00:00 suhur) -->
<div class="fasting-card" id="fastingMotivationCard" style="display:none;">
  <div class="fasting-card-icon">🌟</div>
  <p class="fasting-card-title" id="fastingCardTitle" data-lang-key="fasting_ongoing_title">Fast is Ongoing</p>
  <p class="fasting-card-msg" id="fastingCardMsg" data-lang-key="fasting_ongoing_msg">Stay strong — every moment of patience is rewarded.</p>
</div>
```

**CSS — Compact countdown + fasting card:**
```css
/* Compact countdown variant */
.countdown-display.compact {
  gap: 6px;
}

.countdown-display.compact .countdown-digit-box {
  padding: 10px 12px;
  min-width: 64px;
  border-radius: 12px;
}

.countdown-display.compact .countdown-digit {
  font-size: 2.2rem;
  line-height: 1;
}

.countdown-display.compact .countdown-label-small {
  font-size: 0.58rem;
  letter-spacing: 0.12em;
  margin-top: 3px;
}

.countdown-section {
  margin: 8px 12px;
  padding: 14px 12px 12px;
  border-radius: 18px;
}

.countdown-label {
  font-size: 0.85rem;
  margin-bottom: 10px;
}

.countdown-time-info {
  font-size: 0.78rem;
  margin-top: 8px;
}

/* Fasting Motivation Card */
.fasting-card {
  margin: 8px 12px;
  padding: 16px 20px;
  border-radius: 18px;
  background: linear-gradient(135deg, rgba(212,168,67,0.1), rgba(212,168,67,0.04));
  border: 1px solid rgba(212,168,67,0.2);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  text-align: center;
}

.fasting-card-icon {
  font-size: 1.8rem;
}

.fasting-card-title {
  font-family: 'Cinzel', serif;
  font-size: 0.95rem;
  color: #d4a843;
  margin: 0;
  letter-spacing: 0.05em;
}

.fasting-card-msg {
  font-family: 'Poppins', sans-serif;
  font-size: 0.78rem;
  color: rgba(255,255,255,0.5);
  font-style: italic;
  margin: 0;
  line-height: 1.5;
}
```

**`app.js` — Update `updateSuhurCountdown()` function logic:**
```javascript
function updateSuhurCountdown() {
  const section       = document.getElementById('suhurCountdownSection');
  const motivCard     = document.getElementById('fastingMotivationCard');
  const today         = timer.getTodayEntry();

  if (!section) return;
  if (!today) { section.style.display = 'none'; if(motivCard) motivCard.style.display = 'none'; return; }

  const now       = timer.getISTNow();
  const suhurTime = timer.parseTimeIST(today.sahri);
  const iftarTime = timer.parseTimeIST(today.iftar);
  const midnight  = new Date(now); midnight.setHours(0, 0, 0, 0);

  if (now >= midnight && now < suhurTime) {
    // PRE-DAWN: show suhur countdown
    section.style.display = 'block';
    if (motivCard) motivCard.style.display = 'none';
    // ... existing countdown update logic (hours/min/sec) stays the same ...

  } else if (now >= suhurTime && now < iftarTime) {
    // DAYTIME: hide suhur section, show fasting motivation card
    section.style.display = 'none';
    if (motivCard) motivCard.style.display = 'flex';

  } else {
    // NIGHT (after iftar): hide both — suhur countdown handled by main timer for tomorrow
    section.style.display = 'none';
    if (motivCard) motivCard.style.display = 'none';
  }
}
```

**Add to `langs.js` (all 3 languages):**
```javascript
// English
fasting_ongoing_title: "Fast is Ongoing 🌟",
fasting_ongoing_msg: "Stay strong — every moment of patience is rewarded.",

// Urdu
fasting_ongoing_title: "روزہ جاری ہے 🌟",
fasting_ongoing_msg: "ثابت قدم رہیں — ہر صبر کا لمحہ اجر ہے۔",

// Hindi
fasting_ongoing_title: "रोज़ा जारी है 🌟",
fasting_ongoing_msg: "मज़बूत रहें — सब्र का हर लम्हा अज्र से भरा है।",
```

---

### 1C — Compact Timing Cards (Suhur Ends / Iftar Time)

**Current problem:** Cards are large with too much padding. Keep them but make them smaller and tighter.

**CSS updates only (no HTML change needed):**
```css
.timing-cards {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin: 8px 12px;
}

.timing-card {
  padding: 12px 10px;
  border-radius: 16px;
  text-align: center;
}

.timing-icon {
  font-size: 1.4rem;
  margin-bottom: 4px;
}

.timing-title {
  font-size: 0.72rem;
  margin-bottom: 4px;
  color: rgba(255,255,255,0.6);
  letter-spacing: 0.04em;
}

.timing-time {
  font-size: 1.7rem;
  font-weight: 700;
  line-height: 1;
}

.timing-period {
  font-size: 0.7rem;
  margin-top: 2px;
  opacity: 0.6;
}
```

---

### 1D — Shortcut Cards (Tasbeeh + Quran) Full-Width Stacked

**Replace existing single `.tasbeeh-launch-card` with two full-width cards stacked vertically.** Each card spans the full width with a horizontal layout (icon left, text middle, arrow right) — making them large, tap-friendly, and easy to read on Android phones:

```html
<!-- Shortcut Cards — Full Width Stacked -->
<div class="shortcut-cards-stack" id="shortcutCardsStack">

  <!-- Tasbeeh Shortcut (full width) -->
  <div class="shortcut-card tasbeeh-shortcut" onclick="switchTab('tasbeeh')">
    <div class="shortcut-icon">📿</div>
    <div class="shortcut-text">
      <h4 class="shortcut-title" data-lang-key="tasbeeh_launch_title">Daily Tasbeeh</h4>
      <p class="shortcut-sub" data-lang-key="shortcut_tasbeeh_sub">SubhanAllah • Alhamdulillah • Allahu Akbar</p>
    </div>
    <span class="shortcut-arrow">›</span>
  </div>

  <!-- Al-Quran Shortcut (full width) -->
  <div class="shortcut-card quran-shortcut" onclick="switchTab('quran')">
    <div class="shortcut-icon">📖</div>
    <div class="shortcut-text">
      <h4 class="shortcut-title" data-lang-key="quran_launch_title">Al-Qur'an</h4>
      <p class="shortcut-sub" data-lang-key="shortcut_quran_sub">114 Surahs • Arabic + Translation + Audio</p>
    </div>
    <span class="shortcut-arrow">›</span>
  </div>

</div>
```

**CSS — full-width horizontal card style:**
```css
.shortcut-cards-stack {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 8px 12px;
}

.shortcut-card {
  display: flex;
  flex-direction: row;        /* horizontal: icon | text | arrow */
  align-items: center;
  gap: 14px;
  width: 100%;                /* full width */
  background: linear-gradient(135deg, rgba(212,168,67,0.09), rgba(212,168,67,0.03));
  border: 1px solid rgba(212,168,67,0.22);
  border-radius: 16px;
  padding: 16px 18px;
  cursor: pointer;
  transition: all 0.2s ease;
  -webkit-tap-highlight-color: transparent;
  position: relative;
  box-sizing: border-box;
}

.shortcut-card:active {
  transform: scale(0.98);
  background: linear-gradient(135deg, rgba(212,168,67,0.16), rgba(212,168,67,0.07));
}

/* Distinct accent colour per card */
.tasbeeh-shortcut {
  border-left: 3px solid rgba(212,168,67,0.5);
}

.quran-shortcut {
  border-left: 3px solid rgba(46,204,113,0.5);
}

.shortcut-icon {
  font-size: 2rem;
  flex-shrink: 0;
}

.shortcut-text {
  flex: 1;
  min-width: 0;
}

.shortcut-title {
  font-family: 'Cinzel', serif;
  font-size: 0.88rem;
  color: #d4a843;
  margin: 0 0 3px;
  letter-spacing: 0.04em;
}

.shortcut-sub {
  font-family: 'Poppins', sans-serif;
  font-size: 0.7rem;
  color: rgba(255,255,255,0.42);
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.shortcut-arrow {
  font-size: 1.4rem;
  color: rgba(212,168,67,0.45);
  flex-shrink: 0;
}
```

---

### 1E — Home Section Complete Order

The home tab content should be in exactly this order, top to bottom:

1. Progress card (Day X of 30 + progress bar)
2. Iftar countdown timer
3. Fasting motivation card OR Suhur countdown (based on time of day)
4. Timing tiles (Suhur Ends / Iftar Time) — side by side
5. **[NEW] Dua cards (Iftar + Suhur)** — moved from Info tab
6. **[NEW] Shortcut row (Tasbeeh + Quran)** — side by side
7. Ramadan Schedule table

---

## CHANGE 2 — Move Duas to Home, Replace Info with Quran Tab

### 2A — Move Dua Cards to Home Tab

**Cut the two `.dua-card` divs entirely from the Info tab** and **paste them into the Home tab** between the timing tiles (step 4) and the shortcut row (step 6).

**Make the dua cards more compact for home placement:**
```css
/* Dua cards in home context — more compact */
.dua-card {
  margin: 8px 12px;
  padding: 14px 14px;
  border-radius: 16px;
}

/* Collapsible dua cards — start collapsed, expand on tap */
.dua-card .dua-body {
  max-height: 0;
  overflow: hidden;
  transition: max-height 0.35s ease;
}

.dua-card.expanded .dua-body {
  max-height: 600px;
}

.dua-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.dua-card-chevron {
  font-size: 0.8rem;
  color: rgba(212,168,67,0.6);
  transition: transform 0.3s ease;
}

.dua-card.expanded .dua-card-chevron {
  transform: rotate(180deg);
}
```

**Update HTML for both dua cards** — wrap content in `.dua-body` div and add a toggle header:
```html
<div class="dua-card" id="duaIftarCard">
  <div class="dua-card-header" onclick="this.parentElement.classList.toggle('expanded')">
    <h3 class="dua-title" data-lang-key="dua_iftar_title">🌙 Dua at Iftar</h3>
    <span class="dua-card-chevron">▼</span>
  </div>
  <div class="dua-body">
    <!-- existing dua rows (Arabic, transliteration, meaning, copy button) stay exactly as-is -->
  </div>
</div>

<div class="dua-card" id="duaSuhurCard">
  <div class="dua-card-header" onclick="this.parentElement.classList.toggle('expanded')">
    <h3 class="dua-title" data-lang-key="dua_suhur_title">☀️ Dua at Suhur</h3>
    <span class="dua-card-chevron">▼</span>
  </div>
  <div class="dua-body">
    <!-- existing dua rows stay exactly as-is -->
  </div>
</div>
```

> The dua cards are now **collapsed by default** — user taps the header to expand. This saves vertical space while keeping the duas accessible.

### 2B — Info Tab: Remove Dua Cards, Keep Accordion Content

After moving the duas, the Info tab will contain ONLY:
- The `info-title` heading ("About RAMADAN")
- The 3 accordion cards (What is Ramadan, What is Suhur, What is Iftar)
- The Hadith card at bottom
- The decorative SVG footer

**The Info tab nav button label changes to "Info"** (no change needed, already "Info").

> **Note:** The Info tab stays in the nav — but now the Info tab nav item will be replaced by **Quran** tab. See Change 3 for the full nav restructure.

### 2C — Navigation Tab Order

**New bottom nav order (left to right):**
```
🏠 Home | 📿 Tasbeeh | 📖 Quran | 🕌 Prayer | 👤 Profile
```

**Why this order:** Home always first, Quran and Tasbeeh are the new main features in the middle, Prayer and Profile stay at the right.

**The old "Info" tab is removed from the nav** — its accordion content (What is Ramadan etc.) gets moved into the Profile tab as a collapsible "About" section at the bottom of the profile page.

**Updated `app.html` bottom nav:**
```html
<nav class="bottom-nav">
  <button class="nav-btn active" onclick="switchTab('home')" data-tab="home">
    <span class="nav-icon">🏠</span>
    <span class="nav-label" data-lang-key="nav_home">Home</span>
  </button>
  <button class="nav-btn" onclick="switchTab('tasbeeh')" data-tab="tasbeeh">
    <span class="nav-icon">📿</span>
    <span class="nav-label" data-lang-key="nav_tasbeeh">Tasbeeh</span>
  </button>
  <button class="nav-btn" onclick="switchTab('quran')" data-tab="quran">
    <span class="nav-icon">📖</span>
    <span class="nav-label" data-lang-key="nav_quran">Qur'an</span>
  </button>
  <button class="nav-btn" onclick="switchTab('prayer')" data-tab="prayer">
    <span class="nav-icon">🕌</span>
    <span class="nav-label" data-lang-key="nav_prayer">Prayer</span>
  </button>
  <button class="nav-btn" onclick="switchTab('profile')" data-tab="profile">
    <span class="nav-icon">👤</span>
    <span class="nav-label" data-lang-key="nav_profile">Profile</span>
  </button>
</nav>
```

**Add Quran tab panel in `app.html`:**
```html
<!-- QURAN TAB -->
<div class="tab-panel" id="tab-quran" style="display:none;">
  <div id="quran-tab-content">
    <!-- Dynamically rendered by quran.js -->
  </div>
</div>
```

---

## CHANGE 3 — New Al-Qur'an Section

### 3A — API Details

**Use: quran.com API v4** — the most beautiful Quran API, powers the official quran.com website. Free, no API key required for basic usage, includes audio recitation.

Base URL: `https://api.quran.com/api/v4`

Endpoints used:
```
GET /chapters
  → List all 114 chapters (surah name Arabic + English, verse count, revelation place)

GET /verses/by_chapter/{chapter_number}
    ?language=en
    &words=true
    &translations=131          ← 131 = Dr. Mustafa Khattab (The Clear Quran) — best English
    &fields=text_uthmani       ← Uthmani Arabic script
    &word_fields=text_uthmani,transliteration
    &per_page=286              ← max — fetch all verses in one call for short surahs
    &page=1
  → All verses for a surah with Arabic + English translation

GET /search?q={keyword}&size=20&page=1&language=en
  → Full-text search across all verses (English)

GET /chapter_recitations/7/{chapter_number}
  → Audio file URL for full surah recitation
    (recitation 7 = Mishary Rashid Alafasy — most popular reciter)

GET /recitations/7/by_chapter/{chapter_number}
  → Per-verse audio URLs (for verse-by-verse audio playback)
```

**Audio URLs format:** Audio files are served from:
`https://verses.quran.com/{reciter_path}/{chapter}/{verse}.mp3`
The exact path comes from the recitations endpoint response.

**Cache strategy:**
- Surah list: cached once with key `ramadan_quran_chapters`
- Each surah verses: cached with key `ramadan_quran_verses_{number}` — permanent cache
- Audio URLs: NOT cached (stream directly, saves localStorage space)
- Bookmarks: `ramadan_quran_bookmarks` array

### 3B — Create New File: `quran.js`

```javascript
/**
 * RAMADAN App — Al-Qur'an Reader
 * API: quran.com v4 (free, no key required)
 * Features: Surah list, Read Arabic + Translation, Audio playback, Search, Bookmarks
 */

const quran = (function () {

  const API    = 'https://api.quran.com/api/v4';
  const TRANS  = 131;    // Dr. Mustafa Khattab — The Clear Quran (best English)
  const RECITER = 7;     // Mishary Rashid Alafasy

  // ─── State ────────────────────────────────────────────────────────────────
  let state = {
    view:          'list',      // 'list' | 'read' | 'search' | 'bookmarks'
    chapters:      [],           // all 114 chapters from API
    currentChapter: null,        // { id, nameArabic, nameSimple, verses: [] }
    currentAudio:  null,         // HTMLAudioElement for playback
    playingVerse:  null,         // verse number currently playing
    searchResults: [],
    searchQuery:   '',
    bookmarks:     [],
    loading:       false,
  };

  const CHAPTERS_KEY  = 'ramadan_quran_chapters';
  const BOOKMARK_KEY  = 'ramadan_quran_bookmarks';

  // ─── Bookmarks ─────────────────────────────────────────────────────────────
  function loadBookmarks() {
    try { state.bookmarks = JSON.parse(localStorage.getItem(BOOKMARK_KEY) || '[]'); }
    catch (_) { state.bookmarks = []; }
  }

  function saveBookmarks() {
    localStorage.setItem(BOOKMARK_KEY, JSON.stringify(state.bookmarks));
  }

  function toggleBookmark(chapterId, verseNum, arabic, translation, chapterName) {
    const idx = state.bookmarks.findIndex(b => b.chapter === chapterId && b.verse === verseNum);
    if (idx >= 0) {
      state.bookmarks.splice(idx, 1);
    } else {
      state.bookmarks.push({ chapter: chapterId, verse: verseNum,
        arabic, translation, chapterName });
    }
    saveBookmarks();
    // Update just the bookmark button without full re-render
    const btn = document.querySelector(`[data-bk-chapter="${chapterId}"][data-bk-verse="${verseNum}"]`);
    if (btn) {
      const bkd = isBookmarked(chapterId, verseNum);
      btn.textContent = bkd ? '🔖' : '☆';
      btn.classList.toggle('bookmarked', bkd);
    }
  }

  function isBookmarked(chapterId, verseNum) {
    return state.bookmarks.some(b => b.chapter === chapterId && b.verse === verseNum);
  }

  // ─── API ──────────────────────────────────────────────────────────────────
  async function fetchChapters() {
    const cached = localStorage.getItem(CHAPTERS_KEY);
    if (cached) { state.chapters = JSON.parse(cached); return; }

    const res  = await fetch(`${API}/chapters?language=en`);
    const json = await res.json();
    state.chapters = json.chapters;
    localStorage.setItem(CHAPTERS_KEY, JSON.stringify(state.chapters));
  }

  async function fetchVerses(chapterNumber) {
    const cacheKey = `ramadan_quran_verses_${chapterNumber}`;
    const cached   = localStorage.getItem(cacheKey);

    if (cached) {
      const ch = state.chapters.find(c => c.id === chapterNumber) || {};
      state.currentChapter = { ...ch, verses: JSON.parse(cached) };
      return;
    }

    state.loading = true;
    render();

    // quran.com API returns paginated results — fetch all pages
    let allVerses = [];
    let page = 1;
    let totalPages = 1;

    do {
      const url = `${API}/verses/by_chapter/${chapterNumber}` +
        `?language=en&words=false&translations=${TRANS}` +
        `&fields=text_uthmani&per_page=50&page=${page}`;
      const res  = await fetch(url);
      const json = await res.json();

      json.verses.forEach(v => {
        allVerses.push({
          number:      v.verse_number,
          arabic:      v.text_uthmani,
          translation: v.translations?.[0]?.text?.replace(/<[^>]+>/g, '') || '',
          // Strip HTML tags from translation text
        });
      });

      totalPages = json.pagination?.total_pages || 1;
      page++;
    } while (page <= totalPages);

    // Cache the verses
    localStorage.setItem(cacheKey, JSON.stringify(allVerses));

    const ch = state.chapters.find(c => c.id === chapterNumber) || {};
    state.currentChapter = { ...ch, verses: allVerses };
    state.loading = false;
  }

  async function searchQuran(query) {
    if (!query || query.trim().length < 2) return;
    state.loading = true;
    render();

    try {
      const res  = await fetch(`${API}/search?q=${encodeURIComponent(query)}&size=25&page=1&language=en`);
      const json = await res.json();
      state.searchResults = json.search?.results || [];
    } catch (_) {
      state.searchResults = [];
    }

    state.loading = false;
    render();
  }

  // ─── Audio ─────────────────────────────────────────────────────────────────
  async function playChapterAudio(chapterNumber) {
    stopAudio();
    try {
      // Fetch chapter recitation URL
      const res  = await fetch(`${API}/chapter_recitations/${RECITER}/${chapterNumber}`);
      const json = await res.json();
      const url  = json.audio_file?.audio_url;
      if (!url) return;

      state.currentAudio = new Audio(url);
      state.currentAudio.play();
      state.currentAudio.onended = () => {
        state.playingVerse = null;
        updateAudioButton(false);
      };
      updateAudioButton(true);
    } catch (e) {
      console.warn('Audio fetch failed:', e);
    }
  }

  function stopAudio() {
    if (state.currentAudio) {
      state.currentAudio.pause();
      state.currentAudio = null;
    }
    state.playingVerse = null;
    updateAudioButton(false);
  }

  function updateAudioButton(playing) {
    const btn = document.getElementById('quranAudioBtn');
    if (btn) {
      btn.textContent = playing ? '⏹ Stop' : '▶ Play Surah';
      btn.classList.toggle('playing', playing);
    }
  }

  // ─── Render ────────────────────────────────────────────────────────────────
  function render() {
    const container = document.getElementById('quran-tab-content');
    if (!container) return;
    switch (state.view) {
      case 'list':      container.innerHTML = renderChapterList(); break;
      case 'read':      container.innerHTML = renderChapterRead(); break;
      case 'search':    container.innerHTML = renderSearch();      break;
      case 'bookmarks': container.innerHTML = renderBookmarks();   break;
    }
    attachHandlers();
  }

  // ─── View: Chapter List ────────────────────────────────────────────────────
  function renderChapterList() {
    const lang = typeof currentLang !== 'undefined' ? currentLang : 'en';
    const L    = LANGS[lang] || LANGS.en;

    const items = state.chapters.map(c => `
      <div class="surah-item" data-chapter="${c.id}">
        <div class="surah-number">${c.id}</div>
        <div class="surah-names">
          <span class="surah-arabic-name">${c.name_arabic}</span>
          <span class="surah-english-name">${c.name_simple} — ${c.translated_name?.name || ''}</span>
        </div>
        <div class="surah-meta">
          <span class="surah-ayah-count">${c.verses_count} ${L.quran_ayahs || 'ayahs'}</span>
          <span class="surah-revelation ${c.revelation_place}">${c.revelation_place}</span>
        </div>
      </div>
    `).join('');

    return `
      <div class="quran-container">
        <div class="quran-header">
          <h2 class="quran-title">📖 ${L.nav_quran || "Al-Qur'an"}</h2>
          <div class="quran-header-actions">
            <button class="quran-icon-btn" id="qSearchToggle">🔍</button>
            <button class="quran-icon-btn" id="qBookmarkToggle">🔖${state.bookmarks.length ? ' ' + state.bookmarks.length : ''}</button>
          </div>
        </div>
        <div class="surah-list">${state.loading ? renderLoader() : items}</div>
      </div>
    `;
  }

  // ─── View: Read Chapter ────────────────────────────────────────────────────
  function renderChapterRead() {
    const lang = typeof currentLang !== 'undefined' ? currentLang : 'en';
    const L    = LANGS[lang] || LANGS.en;

    if (state.loading) {
      return `<div class="quran-container">
        ${renderBackBar(L)}
        ${renderLoader()}
      </div>`;
    }

    const ch = state.currentChapter;
    if (!ch) return renderChapterList();

    const ayahsHTML = (ch.verses || []).map(v => {
      const bkd = isBookmarked(ch.id, v.number);
      return `
        <div class="ayah-card" id="ayah-${v.number}">
          <div class="ayah-header">
            <span class="ayah-num">${v.number}</span>
            <button class="ayah-bookmark-btn ${bkd ? 'bookmarked' : ''}"
                    data-bk-chapter="${ch.id}" data-bk-verse="${v.number}"
                    data-arabic="${encodeURIComponent(v.arabic)}"
                    data-translation="${encodeURIComponent(v.translation)}"
                    data-chapter-name="${ch.name_simple || ''}">
              ${bkd ? '🔖' : '☆'}
            </button>
          </div>
          <p class="ayah-arabic">${v.arabic}</p>
          <p class="ayah-translation">${v.translation}</p>
        </div>
      `;
    }).join('');

    return `
      <div class="quran-container quran-read-container">
        ${renderBackBar(L, ch)}
        ${ch.id !== 9 ? '<div class="quran-bismillah">بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ</div>' : ''}
        <div class="ayah-list">${ayahsHTML}</div>
      </div>
    `;
  }

  function renderBackBar(L, ch) {
    const isRead = !!ch;
    return `
      <div class="quran-back-bar">
        <button class="quran-back-btn" id="quranBackBtn">‹ ${L.quran_back || 'Surahs'}</button>
        ${isRead ? `
          <div class="quran-surah-info-header">
            <span class="qsh-arabic">${ch.name_arabic}</span>
            <span class="qsh-english">${ch.name_simple}</span>
          </div>
          <button class="quran-audio-btn" id="quranAudioBtn" data-chapter="${ch.id}">
            ▶ Play Surah
          </button>
        ` : `<span class="quran-view-title" style="flex:1;text-align:center;font-family:'Cinzel',serif;color:#d4a843;font-size:0.85rem">${L.quran_search_title || 'Search'}</span>`}
      </div>
    `;
  }

  // ─── View: Search ──────────────────────────────────────────────────────────
  function renderSearch() {
    const lang = typeof currentLang !== 'undefined' ? currentLang : 'en';
    const L    = LANGS[lang] || LANGS.en;

    const resultsHTML = state.loading ? renderLoader()
      : state.searchResults.length === 0
        ? `<p class="quran-no-results">${state.searchQuery ? (L.quran_no_results || 'No results found.') : (L.quran_search_hint || 'Type a word to search...')}</p>`
        : state.searchResults.map(r => `
            <div class="search-result-card" data-chapter="${r.verse_key?.split(':')[0]}">
              <div class="search-result-ref">${r.verse_key}</div>
              <p class="search-result-arabic">${r.text || ''}</p>
              <p class="search-result-translation">${r.translations?.[0]?.text?.replace(/<[^>]+>/g, '') || ''}</p>
            </div>
          `).join('');

    return `
      <div class="quran-container">
        ${renderBackBar(L)}
        <div class="quran-search-bar">
          <input type="text" class="quran-search-input" id="quranSearchInput"
                 placeholder="${L.quran_search_placeholder || 'Search verses...'}"
                 value="${state.searchQuery}" autofocus>
          <button class="quran-search-go" id="quranSearchGo">→</button>
        </div>
        <div class="search-results-list">${resultsHTML}</div>
      </div>
    `;
  }

  // ─── View: Bookmarks ────────────────────────────────────────────────────────
  function renderBookmarks() {
    const lang = typeof currentLang !== 'undefined' ? currentLang : 'en';
    const L    = LANGS[lang] || LANGS.en;

    const bkHTML = state.bookmarks.length === 0
      ? `<p class="quran-no-results">${L.quran_no_bookmarks || 'No bookmarks yet.'}</p>`
      : state.bookmarks.map(b => `
          <div class="bookmark-card" data-chapter="${b.chapter}">
            <div class="bookmark-ref">${b.chapterName} — ${L.quran_ayah || 'Ayah'} ${b.verse}</div>
            <p class="bookmark-arabic">${decodeURIComponent(b.arabic)}</p>
            <p class="bookmark-translation">${decodeURIComponent(b.translation)}</p>
          </div>
        `).join('');

    return `
      <div class="quran-container">
        ${renderBackBar(L)}
        <div class="bookmarks-list">${bkHTML}</div>
      </div>
    `;
  }

  function renderLoader() {
    return `<div class="quran-loader"><div class="quran-spinner"></div><p>Loading...</p></div>`;
  }

  // ─── Event Handlers ─────────────────────────────────────────────────────────
  function attachHandlers() {
    // Chapter list items
    document.querySelectorAll('.surah-item').forEach(item => {
      item.addEventListener('click', async () => {
        const num      = parseInt(item.dataset.chapter);
        state.view     = 'read';
        state.loading  = true;
        stopAudio();
        render();
        await fetchVerses(num);
        render();
      });
    });

    // Back button
    const backBtn = document.getElementById('quranBackBtn');
    if (backBtn) {
      backBtn.addEventListener('click', () => {
        stopAudio();
        state.view = 'list';
        render();
      });
    }

    // Audio play/stop
    const audioBtn = document.getElementById('quranAudioBtn');
    if (audioBtn) {
      audioBtn.addEventListener('click', () => {
        if (state.currentAudio && !state.currentAudio.paused) {
          stopAudio();
        } else {
          playChapterAudio(parseInt(audioBtn.dataset.chapter));
        }
      });
    }

    // Search toggle
    document.getElementById('qSearchToggle')?.addEventListener('click', () => {
      state.view = 'search';
      state.searchResults = [];
      render();
      setTimeout(() => document.getElementById('quranSearchInput')?.focus(), 100);
    });

    // Bookmarks toggle
    document.getElementById('qBookmarkToggle')?.addEventListener('click', () => {
      state.view = 'bookmarks';
      render();
    });

    // Search input
    const searchInput = document.getElementById('quranSearchInput');
    const searchGo    = document.getElementById('quranSearchGo');
    if (searchGo && searchInput) {
      const doSearch = async () => {
        state.searchQuery = searchInput.value.trim();
        await searchQuran(state.searchQuery);
      };
      searchGo.addEventListener('click', doSearch);
      searchInput.addEventListener('keypress', e => { if (e.key === 'Enter') doSearch(); });
    }

    // Search result cards
    document.querySelectorAll('.search-result-card, .bookmark-card').forEach(card => {
      card.addEventListener('click', async () => {
        const num      = parseInt(card.dataset.chapter);
        if (!num) return;
        state.view     = 'read';
        state.loading  = true;
        render();
        await fetchVerses(num);
        render();
      });
    });

    // Bookmark buttons
    document.querySelectorAll('.ayah-bookmark-btn').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        toggleBookmark(
          parseInt(btn.dataset.bkChapter),
          parseInt(btn.dataset.bkVerse),
          btn.dataset.arabic,
          btn.dataset.translation,
          btn.dataset.chapterName
        );
      });
    });
  }

  // ─── Init ──────────────────────────────────────────────────────────────────
  async function init() {
    loadBookmarks();
    state.view    = 'list';
    state.loading = true;
    render();
    await fetchChapters();
    state.loading = false;
    render();
  }

  function refresh() {
    if (state.view === 'list' || state.view === 'bookmarks') render();
  }

  return { init, refresh };
})();

window.quran = quran;
```

### 3C — CSS for Quran Section (add to `style.css`)

```css
/* ═══════════════════════════════════════════════
   AL-QUR'AN READER — Styles
═══════════════════════════════════════════════ */

.quran-container {
  display: flex;
  flex-direction: column;
  min-height: 80vh;
  padding-bottom: 80px; /* space for bottom nav */
}

/* Header */
.quran-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 16px 8px;
  border-bottom: 1px solid rgba(212,168,67,0.1);
  position: sticky;
  top: 0;
  background: #071a12;
  z-index: 10;
}

.quran-title {
  font-family: 'Cinzel', serif;
  font-size: 1.1rem;
  color: #d4a843;
  margin: 0;
  letter-spacing: 0.05em;
}

.quran-header-actions {
  display: flex;
  gap: 8px;
}

.quran-icon-btn {
  padding: 6px 10px;
  border-radius: 20px;
  border: 1px solid rgba(212,168,67,0.25);
  background: rgba(212,168,67,0.06);
  color: rgba(255,255,255,0.65);
  font-size: 0.8rem;
  cursor: pointer;
  transition: all 0.2s;
  -webkit-tap-highlight-color: transparent;
}

.quran-icon-btn.active {
  background: rgba(212,168,67,0.2);
  border-color: #d4a843;
  color: #d4a843;
}

/* Search bar */
.quran-search-bar {
  display: flex;
  gap: 8px;
  padding: 10px 16px;
  border-bottom: 1px solid rgba(255,255,255,0.06);
}

.quran-search-input {
  flex: 1;
  background: rgba(255,255,255,0.06);
  border: 1px solid rgba(212,168,67,0.2);
  border-radius: 12px;
  padding: 10px 14px;
  font-family: 'Poppins', sans-serif;
  font-size: 0.85rem;
  color: #fff;
  outline: none;
}

.quran-search-input::placeholder { color: rgba(255,255,255,0.3); }
.quran-search-input:focus { border-color: rgba(212,168,67,0.5); }

.quran-search-go {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  border: none;
  background: linear-gradient(135deg, #d4a843, #b8922e);
  color: #071a12;
  font-size: 1.1rem;
  font-weight: 700;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Surah List */
.surah-list {
  flex: 1;
}

.surah-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 13px 16px;
  border-bottom: 1px solid rgba(255,255,255,0.05);
  cursor: pointer;
  transition: background 0.15s;
  -webkit-tap-highlight-color: transparent;
}

.surah-item:active {
  background: rgba(212,168,67,0.06);
}

.surah-number {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 1px solid rgba(212,168,67,0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: 'Cinzel', serif;
  font-size: 0.75rem;
  font-weight: 600;
  color: #d4a843;
  flex-shrink: 0;
}

.surah-names {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.surah-arabic-name {
  font-family: 'Amiri', serif;
  font-size: 1.1rem;
  color: #fff;
  direction: rtl;
  text-align: right;
}

.surah-english-name {
  font-family: 'Poppins', sans-serif;
  font-size: 0.72rem;
  color: rgba(255,255,255,0.5);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.surah-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 3px;
  flex-shrink: 0;
}

.surah-ayah-count {
  font-family: 'Poppins', sans-serif;
  font-size: 0.65rem;
  color: rgba(255,255,255,0.4);
}

.surah-revelation {
  font-size: 0.6rem;
  padding: 2px 6px;
  border-radius: 8px;
  font-family: 'Poppins', sans-serif;
  font-weight: 500;
}

.surah-revelation.meccan {
  background: rgba(212,168,67,0.12);
  color: rgba(212,168,67,0.8);
}

.surah-revelation.medinan {
  background: rgba(52,152,219,0.12);
  color: rgba(52,152,219,0.8);
}

/* Back bar */
.quran-back-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  border-bottom: 1px solid rgba(212,168,67,0.1);
  position: sticky;
  top: 0;
  background: #071a12;
  z-index: 10;
}

.quran-back-btn {
  background: rgba(212,168,67,0.1);
  border: 1px solid rgba(212,168,67,0.25);
  border-radius: 20px;
  padding: 6px 14px;
  font-family: 'Poppins', sans-serif;
  font-size: 0.78rem;
  color: #d4a843;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  white-space: nowrap;
}

.quran-surah-info-header {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  min-width: 0;
}

.qsh-arabic {
  font-family: 'Amiri', serif;
  font-size: 0.95rem;
  color: #fff;
}

.qsh-english {
  font-family: 'Poppins', sans-serif;
  font-size: 0.65rem;
  color: rgba(255,255,255,0.45);
}

.qsh-count {
  font-family: 'Poppins', sans-serif;
  font-size: 0.65rem;
  color: rgba(212,168,67,0.6);
  white-space: nowrap;
  flex-shrink: 0;
}

.quran-view-title {
  flex: 1;
  font-family: 'Cinzel', serif;
  font-size: 0.85rem;
  color: #d4a843;
  text-align: center;
}

/* Bismillah */
.quran-bismillah {
  text-align: center;
  font-family: 'Amiri', serif;
  font-size: 1.4rem;
  color: rgba(212,168,67,0.85);
  direction: rtl;
  padding: 16px 20px;
  border-bottom: 1px solid rgba(212,168,67,0.1);
}

/* Ayah cards */
.ayah-list {
  padding: 0 0 20px;
}

.ayah-card {
  padding: 16px 16px 14px;
  border-bottom: 1px solid rgba(255,255,255,0.05);
}

.ayah-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.ayah-num {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: rgba(212,168,67,0.12);
  border: 1px solid rgba(212,168,67,0.25);
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: 'Cinzel', serif;
  font-size: 0.7rem;
  color: #d4a843;
}

.ayah-bookmark-btn {
  background: transparent;
  border: none;
  font-size: 1rem;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 8px;
  transition: background 0.2s;
  -webkit-tap-highlight-color: transparent;
  color: rgba(255,255,255,0.4);
}

.ayah-bookmark-btn.bookmarked { color: #d4a843; }
.ayah-bookmark-btn:active { background: rgba(212,168,67,0.1); }

.ayah-arabic {
  font-family: 'Amiri', serif;
  font-size: 1.35rem;
  color: #fff;
  direction: rtl;
  text-align: right;
  line-height: 2;
  margin: 0 0 10px;
}

.ayah-translation {
  font-family: 'Poppins', sans-serif;
  font-size: 0.78rem;
  color: rgba(255,255,255,0.5);
  line-height: 1.6;
  font-style: italic;
  margin: 0;
}

/* Search results */
.search-result-card, .bookmark-card {
  padding: 14px 16px;
  border-bottom: 1px solid rgba(255,255,255,0.05);
  cursor: pointer;
  transition: background 0.15s;
  -webkit-tap-highlight-color: transparent;
}

.search-result-card:active, .bookmark-card:active {
  background: rgba(212,168,67,0.06);
}

.search-result-ref, .bookmark-ref {
  font-family: 'Cinzel', serif;
  font-size: 0.7rem;
  color: #d4a843;
  margin-bottom: 8px;
  letter-spacing: 0.04em;
}

.search-result-arabic, .bookmark-arabic {
  font-family: 'Amiri', serif;
  font-size: 1.15rem;
  color: #fff;
  direction: rtl;
  text-align: right;
  line-height: 1.8;
  margin: 0 0 6px;
}

.search-result-translation, .bookmark-translation {
  font-family: 'Poppins', sans-serif;
  font-size: 0.75rem;
  color: rgba(255,255,255,0.5);
  font-style: italic;
  margin: 0;
  line-height: 1.5;
}

/* Audio Play Button */
.quran-audio-btn {
  padding: 6px 12px;
  border-radius: 20px;
  border: 1px solid rgba(46,204,113,0.4);
  background: rgba(46,204,113,0.08);
  color: rgba(46,204,113,0.85);
  font-family: 'Poppins', sans-serif;
  font-size: 0.72rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
  -webkit-tap-highlight-color: transparent;
  flex-shrink: 0;
}

.quran-audio-btn.playing {
  background: rgba(231,76,60,0.12);
  border-color: rgba(231,76,60,0.4);
  color: rgba(231,76,60,0.85);
}

.quran-audio-btn:active {
  transform: scale(0.95);
}

/* Loader */
.quran-loader {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  gap: 16px;
  color: rgba(255,255,255,0.4);
  font-family: 'Poppins', sans-serif;
  font-size: 0.85rem;
}

.quran-spinner {
  width: 36px;
  height: 36px;
  border: 3px solid rgba(212,168,67,0.15);
  border-top-color: #d4a843;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin { to { transform: rotate(360deg); } }

.quran-no-results {
  text-align: center;
  padding: 40px 24px;
  font-family: 'Poppins', sans-serif;
  font-size: 0.85rem;
  color: rgba(255,255,255,0.35);
  font-style: italic;
}
```

### 3D — Language Strings for Quran (add to `langs.js`)

```javascript
// English
nav_quran: "Qur'an",
quran_launch_title: "Al-Qur'an",
shortcut_quran_sub: "114 Surahs",
shortcut_tasbeeh_sub: "33×3 + 1",
quran_ayahs: "ayahs",
quran_ayah: "Ayah",
quran_back: "Surahs",
quran_search_placeholder: "Search verses in English...",
quran_search_title: "Search",
quran_bookmarks: "Bookmarks",
quran_no_results: "No results. Try another keyword.",
quran_no_bookmarks: "No bookmarks yet. Tap ☆ on any verse.",

// Urdu
nav_quran: "قرآن",
quran_launch_title: "القرآن الکریم",
shortcut_quran_sub: "۱۱۴ سورتیں",
shortcut_tasbeeh_sub: "۳۳×۳ + ۱",
quran_ayahs: "آیات",
quran_ayah: "آیت",
quran_back: "سورتیں",
quran_search_placeholder: "آیات تلاش کریں...",
quran_search_title: "تلاش",
quran_bookmarks: "بُک مارکس",
quran_no_results: "کوئی نتیجہ نہیں۔ دوسرا لفظ آزمائیں۔",
quran_no_bookmarks: "ابھی تک کوئی بُک مارک نہیں۔ ☆ دبائیں۔",

// Hindi
nav_quran: "क़ुरआन",
quran_launch_title: "अल-क़ुरआन",
shortcut_quran_sub: "११४ सूरतें",
shortcut_tasbeeh_sub: "३३×३ + १",
quran_ayahs: "आयतें",
quran_ayah: "आयत",
quran_back: "सूरतें",
quran_search_placeholder: "आयतें खोजें...",
quran_search_title: "खोज",
quran_bookmarks: "बुकमार्क",
quran_no_results: "कोई परिणाम नहीं। दूसरा शब्द आज़माएं।",
quran_no_bookmarks: "अभी कोई बुकमार्क नहीं। ☆ दबाएं।",
```

### 3E — Update `app.js` for Quran Tab

```javascript
// In switchTab() — add after prayer tab handling:
if (tabName === 'quran') {
  if (typeof quran !== 'undefined') {
    quran.refresh();
  }
}

// In init() — add at end alongside tasbeeh.init():
if (typeof quran !== 'undefined') {
  quran.init();
}
```

### 3F — Add Script Tag to `app.html`

```html
<!-- Add before app.js, after tasbeeh.js -->
<script src="quran.js"></script>
```

### 3G — Update `sw.js` Cache List

```javascript
const PRECACHE_URLS = [
  // ... existing entries ...
  "/quran.js",        // ADD
  "/tasbeeh.js",      // ADD if not already there
];
// Bump: const CACHE_NAME = "ramadan-v4";
```

---

## COMPLETE FILE CHANGE TABLE

| File | Change Type | What Changes |
|------|-------------|--------------|
| `app.html` | Modify | New compact header HTML, remove old lang-bar div, add fasting card, compact countdown HTML, shortcut row 2-col, dua cards in home (collapsed), Quran tab panel, updated nav (5 tabs), script tags for quran.js |
| `style.css` | Add + Modify | New header CSS, compact countdown CSS, fasting card CSS, shortcut row CSS, all Quran reader CSS |
| `app.js` | Modify | `updateSuhurCountdown()` logic update, switchTab quran case (+ stopAudio on tab switch), init quran, applyLanguage lang-btn-sm selector update |
| `langs.js` | Add | `fasting_ongoing_title`, `fasting_ongoing_msg`, all quran keys (en/ur/hi), `nav_quran`, shortcut sub labels |
| `quran.js` | **NEW** | Complete Quran reader module (~300 lines) |
| `sw.js` | Modify | Add quran.js to cache, bump version to `ramadan-v4` |

---

## HOME SECTION FINAL ORDER (Visual)

```
┌─────────────────────────────────────────────┐
│  رمضان مبارك           [EN] [اردو] [हिं]   │  ← Header Row 1
│  Ramadan Mubarak,  📍Lilwa  12:15 PM  9 Ram │  ← Header Row 2
├─────────────────────────────────────────────┤
│         Day 9 of 30  [████░░░░] 21 days     │  ← Progress card
├─────────────────────────────────────────────┤
│    🌙 Time Until Iftar  [05] [26] [44]      │  ← Iftar countdown
├─────────────────────────────────────────────┤
│    🌟 Fast is Ongoing                       │  ← Fasting card (daytime)
│    Stay strong — every moment...            │    OR Suhur countdown (pre-dawn)
├─────────────────────────────────────────────┤
│  ☀️ Suhur Ends     🌙 Iftar Time           │  ← Timing tiles (2 col)
│     5:10 AM            6:01 PM             │
├─────────────────────────────────────────────┤
│  🌙 Dua at Iftar              [▼ expand]   │  ← Dua cards (collapsed)
│  ☀️ Dua at Suhur              [▼ expand]   │
├─────────────────────────────────────────────┤
│  [📿 Daily Tasbeeh ──────────────────── ›]  │  ← Tasbeeh shortcut (full width)
  [📖 Al-Qur'an ──────────────────────── ›]  │  ← Quran shortcut (full width)
├─────────────────────────────────────────────┤
│  📅 Ramadan 2026 Schedule  Lilwa, India     │  ← Schedule table
│  Day  Date  Suhur  Iftar                   │
│  ...                                        │
└─────────────────────────────────────────────┘
```

---

## BOTTOM NAV FINAL ORDER

```
🏠 Home | 📿 Tasbeeh | 📖 Qur'an | 🕌 Prayer | 👤 Profile
```

---

## IMPORTANT NOTES FOR DEVELOPER

1. **Do not change any timer.js, data.js, or supabase.js** — only UI and new features
2. **The Quran API has CORS enabled** — direct browser fetch works fine, no proxy needed
3. **Surah caching:** each surah is ~50-150KB JSON, cache in localStorage with key `ramadan_quran_surah_{n}`. This means after first load, Quran works fully offline
4. **RTL handling for Quran:** Arabic text always has `direction:rtl`. When app is in Urdu mode, the surah list interface should also be RTL
5. **Dua cards collapse behavior:** Both dua cards start collapsed. Only one should be open at a time (clicking one closes the other) — implement this in the click handler
6. **The quran.com API** is free with no API key for basic endpoints. Rate limits are generous. If fetch fails, show a friendly error with a retry button and keep cached data visible
7. **Quran search** uses the quran.com `/search` endpoint which searches English translations. Make this clear in the placeholder text: "Search in English..."
8. **Audio:** Uses quran.com's chapter_recitations endpoint with Mishary Alafasy (reciter ID 7). Audio streams directly — no download. Stop audio when user navigates away from the Quran tab
9. **Multi-page fetch:** Some surahs have many verses — the code loops through paginated API responses to fetch all verses before displaying
8. **Bookmark storage** is local only (localStorage) — not synced to Supabase (no sensitive data, Quran is public)

---

*Generated from screenshots, user answers to clarifying questions, and full codebase analysis. All changes preserve existing functionality.*