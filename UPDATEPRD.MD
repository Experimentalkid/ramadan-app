# 🌙 RAMADAN App — Full Update Prompt
## Complete Developer Brief for All Requested Changes

---

## CONTEXT & EXISTING APP OVERVIEW

This is a **PWA (Progressive Web App)** built with vanilla HTML/CSS/JavaScript, deployed on Netlify.
- **Files:** `index.html` (splash + login), `app.html` (main app), `data.js`, `timer.js`, `langs.js`, `supabase.js`, `prayertimes.js`, `app.js`, `style.css`, `sw.js`, `notifications.js`
- **Backend:** Supabase (with localStorage fallback for offline)
- **Languages:** English, Urdu (RTL), Hindi
- **Theme:** Dark green (`#071a12`) background, gold (`#d4a843`) accents, Cinzel + Amiri + Poppins fonts
- **Tabs:** Home, Prayer, Info, Profile (bottom nav)
- **Location:** Lilwa, India (IST timezone)

---

## CHANGE 1 — Fix "RAMDAN" Spelling to "RAMADAN" Everywhere

### Problem
The word "RAMADAN" is misspelled as "RAMDAN" in multiple places throughout the codebase.

### Files to Fix
Search and replace ALL instances of:
- `"RAMDAN"` → `"RAMADAN"` (case-sensitive in code strings)
- `"Ramdan"` → `"Ramadan"`
- `"ramdan"` → `"ramadan"` (in localStorage keys, variable names, CSS classes, IDs)

### Specific Locations to Fix

**`index.html`:**
- `<title>` tag: "RAMDAN" → "RAMADAN"
- `localStorage` keys: `'ramdan_device_id'` → `'ramadan_device_id'`, `'ramdan_user_name'` → `'ramadan_user_name'`
- `const DEVICE_ID_KEY = 'ramdan_device_id'` → `'ramadan_device_id'`
- `const USER_NAME_KEY = 'ramdan_user_name'` → `'ramadan_user_name'`
- `window.location.href = 'app.html'` — keep as-is

**`app.html`:**
- `<title>` tag: "RAMDAN" → "RAMADAN"
- `<meta name="description">` content

**`app.js`:**
- All `localStorage.getItem("ramdan_user_name")` → `"ramadan_user_name"`
- All `localStorage.setItem("ramdan_user_name", ...)` → `"ramadan_user_name"`
- All `localStorage.getItem("ramdan_notif_5min")` → `"ramadan_notif_5min"`
- All `localStorage.getItem("ramdan_notif_exact")` → `"ramadan_notif_exact"`

**`supabase.js`:**
- `const DEVICE_KEY = "ramdan_device_id"` → `"ramadan_device_id"`
- `const NAME_KEY = "ramdan_user_name"` → `"ramadan_user_name"`
- All localStorage references with `ramdan_` prefix → `ramadan_`

**`langs.js`:**
- `localStorage.getItem("app_language")` — this is fine, leave it
- Any string values that say "RAMDAN" → "RAMADAN"
- In `en`, `ur`, `hi` lang objects: check `app_version` values — `"RAMDAN v1.0"` → `"RAMADAN v1.0"`

**`sw.js`:**
- `const CACHE_NAME = 'ramdan-v3'` → `'ramadan-v3'` (also bump version to avoid stale cache)

**`manifest.json`:**
- `"name"`: any "RAMDAN" → "RAMADAN"
- `"short_name"`: "RAMADAN" (keep correct)

**`prayertimes.js`:**
- Cache keys: `"ramadan_prayer_cache"` — already correct, leave

> **IMPORTANT:** After renaming localStorage keys, add a **migration snippet** at the top of `app.js` that runs once on load to migrate old keys to new keys for existing users who already have data stored:
> ```javascript
> // One-time migration: rename old localStorage keys
> (function migrateStorageKeys() {
>   const migrations = [
>     ['ramdan_user_name',    'ramadan_user_name'],
>     ['ramdan_device_id',    'ramadan_device_id'],
>     ['ramdan_notif_5min',   'ramadan_notif_5min'],
>     ['ramdan_notif_exact',  'ramadan_notif_exact'],
>     ['ramdan_notif_asked',  'ramadan_notif_asked'],
>   ];
>   migrations.forEach(([oldKey, newKey]) => {
>     const val = localStorage.getItem(oldKey);
>     if (val !== null && localStorage.getItem(newKey) === null) {
>       localStorage.setItem(newKey, val);
>       localStorage.removeItem(oldKey);
>     }
>   });
> })();
> ```

---

## CHANGE 2 — New Splash Screen with Islamic Moon Animation

### Problem
Current splash screen uses a circular `<img>` logo. User wants it replaced with an animated Islamic crescent moon matching the aesthetic of the reference images (golden crescent moon, lanterns, stars, night sky, Ramadan Kareem style).

### Reference Images Description
From the uploaded images (images 10–13):
- **Purple/deep background** with glowing golden crescent moon
- **Hanging ornate lanterns** from the crescent
- **Stars and sparkle effects** scattered around
- **Arabic calligraphy** or "Ramadan Mubarak / Ramadan Kareem" text in gold
- **Luxury, ornate, jewel-like** aesthetic — NOT flat/minimal

### Implementation Requirements

**Replace the splash screen section in `index.html`** — the entire `<div class="splash-screen">` — with the following redesigned version:

#### HTML Structure (replace existing splash-screen div):
```html
<div class="splash-screen" id="splashScreen">
  <canvas class="stars-canvas" id="starsCanvas"></canvas>
  
  <div class="splash-content">
    <!-- SVG Islamic Crescent Moon (hand-crafted SVG, no image dependency) -->
    <div class="splash-moon-container">
      <svg class="islamic-crescent" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
        <!-- Outer glow circle -->
        <defs>
          <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#f0c96b" stop-opacity="0.3"/>
            <stop offset="100%" stop-color="#d4a843" stop-opacity="0"/>
          </radialGradient>
          <radialGradient id="moonFill" cx="40%" cy="40%" r="60%">
            <stop offset="0%" stop-color="#f5d98b"/>
            <stop offset="50%" stop-color="#d4a843"/>
            <stop offset="100%" stop-color="#a07820"/>
          </radialGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        
        <!-- Glow halo behind moon -->
        <circle cx="100" cy="100" r="90" fill="url(#moonGlow)"/>
        
        <!-- Islamic crescent shape (large circle minus smaller offset circle = crescent) -->
        <!-- Main moon body -->
        <path d="M100,25 
                 A75,75 0 1,1 100,175 
                 A55,75 0 1,0 100,25 Z" 
              fill="url(#moonFill)" 
              filter="url(#glow)"
              class="moon-body"/>
        
        <!-- Ornate pattern overlay on moon (Islamic geometric detail) -->
        <path d="M100,25 A75,75 0 1,1 100,175 A55,75 0 1,0 100,25 Z"
              fill="none" stroke="#f5d98b" stroke-width="0.5" opacity="0.4"/>
        
        <!-- Star inside crescent -->
        <g transform="translate(138, 80)" filter="url(#glow)">
          <polygon points="0,-12 3,-4 12,-4 5,2 8,11 0,6 -8,11 -5,2 -12,-4 -3,-4" 
                   fill="#f5d98b" class="crescent-star"/>
        </g>
        
        <!-- Hanging lantern from top of crescent -->
        <g transform="translate(78, 28)" class="lantern lantern-1">
          <!-- Chain -->
          <line x1="0" y1="0" x2="0" y2="18" stroke="#d4a843" stroke-width="1"/>
          <!-- Lantern body -->
          <ellipse cx="0" cy="20" rx="7" ry="4" fill="#d4a843" opacity="0.9"/>
          <rect x="-6" y="20" width="12" height="16" rx="2" fill="#c49030" opacity="0.9"/>
          <ellipse cx="0" cy="36" rx="7" ry="4" fill="#d4a843" opacity="0.9"/>
          <!-- Lantern glow -->
          <ellipse cx="0" cy="28" rx="4" ry="6" fill="#fff9e0" opacity="0.6"/>
          <!-- Lantern cap -->
          <polygon points="-8,20 8,20 4,14 -4,14" fill="#d4a843"/>
          <!-- Bottom tassel -->
          <line x1="0" y1="40" x2="0" y2="48" stroke="#d4a843" stroke-width="1"/>
          <circle cx="0" cy="50" r="2" fill="#d4a843"/>
        </g>
        
        <!-- Second lantern -->
        <g transform="translate(108, 22)" class="lantern lantern-2">
          <line x1="0" y1="0" x2="0" y2="25" stroke="#d4a843" stroke-width="1"/>
          <ellipse cx="0" cy="27" rx="9" ry="5" fill="#d4a843" opacity="0.9"/>
          <rect x="-8" y="27" width="16" height="22" rx="3" fill="#c49030" opacity="0.9"/>
          <ellipse cx="0" cy="49" rx="9" ry="5" fill="#d4a843" opacity="0.9"/>
          <ellipse cx="0" cy="38" rx="5" ry="7" fill="#fff9e0" opacity="0.6"/>
          <polygon points="-10,27 10,27 6,19 -6,19" fill="#d4a843"/>
          <line x1="0" y1="54" x2="0" y2="64" stroke="#d4a843" stroke-width="1"/>
          <circle cx="0" cy="66" r="3" fill="#d4a843"/>
        </g>
        
        <!-- Sparkle stars around the moon -->
        <g class="sparkles">
          <circle cx="35" cy="45" r="2" fill="#f5d98b" class="sparkle s1"/>
          <circle cx="165" cy="60" r="1.5" fill="#f5d98b" class="sparkle s2"/>
          <circle cx="50" cy="140" r="1" fill="#f5d98b" class="sparkle s3"/>
          <circle cx="170" cy="140" r="2" fill="#f5d98b" class="sparkle s4"/>
          <circle cx="25" cy="95" r="1.5" fill="#fff" class="sparkle s5"/>
          <circle cx="175" cy="95" r="1" fill="#fff" class="sparkle s6"/>
          <circle cx="90" cy="15" r="1.5" fill="#f5d98b" class="sparkle s7"/>
          <circle cx="150" cy="30" r="1" fill="#fff" class="sparkle s8"/>
        </g>
      </svg>
    </div>
    
    <!-- App Title -->
    <h1 class="splash-title">RAMADAN</h1>
    <p class="splash-subtitle">رمضان مبارك</p>
    <p class="splash-tagline">Lilwa, India 🌙</p>
    
    <!-- Loading dots -->
    <div class="splash-loading-dots">
      <span></span><span></span><span></span>
    </div>
  </div>
</div>
```

#### CSS for new splash (add to `style.css`, replace existing splash CSS):
```css
/* ═══════════════════════════════════════
   SPLASH SCREEN — Islamic Moon Theme
═══════════════════════════════════════ */
.splash-screen {
  position: fixed;
  inset: 0;
  background: radial-gradient(ellipse at center, #0a2518 0%, #071a12 50%, #030d09 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  transition: opacity 0.8s ease, visibility 0.8s ease;
}

.splash-screen.hidden {
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
}

.stars-canvas {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.splash-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  animation: splashFadeIn 1s ease forwards;
}

@keyframes splashFadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to   { opacity: 1; transform: translateY(0); }
}

/* Moon Container */
.splash-moon-container {
  width: 200px;
  height: 200px;
  animation: moonFloat 3s ease-in-out infinite, moonReveal 1.2s ease forwards;
}

@keyframes moonFloat {
  0%, 100% { transform: translateY(0px);  }
  50%       { transform: translateY(-8px); }
}

@keyframes moonReveal {
  from { opacity: 0; transform: scale(0.7) rotate(-10deg); }
  to   { opacity: 1; transform: scale(1) rotate(0deg); }
}

/* Moon body shimmer */
.moon-body {
  animation: moonShimmer 4s ease-in-out infinite;
}

@keyframes moonShimmer {
  0%, 100% { filter: brightness(1);   }
  50%       { filter: brightness(1.15); }
}

/* Star on crescent */
.crescent-star {
  animation: starPulse 2s ease-in-out infinite;
}

@keyframes starPulse {
  0%, 100% { transform: scale(1);   opacity: 1;   }
  50%       { transform: scale(1.2); opacity: 0.8; }
}

/* Lanterns swinging */
.lantern {
  transform-origin: top center;
}

.lantern-1 {
  animation: lanternSwing 3s ease-in-out infinite;
  animation-delay: 0s;
}

.lantern-2 {
  animation: lanternSwing 3.5s ease-in-out infinite;
  animation-delay: 0.5s;
}

@keyframes lanternSwing {
  0%, 100% { transform: rotate(-6deg); }
  50%       { transform: rotate(6deg);  }
}

/* Sparkle stars twinkling */
.sparkle { animation: twinkle 2s ease-in-out infinite; }
.s1 { animation-delay: 0.0s; }
.s2 { animation-delay: 0.3s; }
.s3 { animation-delay: 0.6s; }
.s4 { animation-delay: 0.9s; }
.s5 { animation-delay: 1.2s; }
.s6 { animation-delay: 1.5s; }
.s7 { animation-delay: 1.8s; }
.s8 { animation-delay: 2.1s; }

@keyframes twinkle {
  0%, 100% { opacity: 0.2; transform: scale(0.8); }
  50%       { opacity: 1;   transform: scale(1.3); }
}

/* Splash Title */
.splash-title {
  font-family: 'Cinzel', serif;
  font-size: 2.8rem;
  font-weight: 700;
  color: #d4a843;
  letter-spacing: 0.3em;
  text-shadow: 0 0 30px rgba(212,168,67,0.5), 0 0 60px rgba(212,168,67,0.2);
  margin: 0;
  animation: titleGlow 2s ease-in-out infinite;
}

@keyframes titleGlow {
  0%, 100% { text-shadow: 0 0 20px rgba(212,168,67,0.4); }
  50%       { text-shadow: 0 0 40px rgba(212,168,67,0.8), 0 0 80px rgba(212,168,67,0.3); }
}

.splash-subtitle {
  font-family: 'Amiri', serif;
  font-size: 1.4rem;
  color: rgba(240,201,107,0.8);
  margin: 0;
  direction: rtl;
}

.splash-tagline {
  font-family: 'Poppins', sans-serif;
  font-size: 0.8rem;
  color: rgba(255,255,255,0.4);
  letter-spacing: 0.1em;
  margin: 0;
}

/* Loading dots */
.splash-loading-dots {
  display: flex;
  gap: 8px;
  margin-top: 8px;
}

.splash-loading-dots span {
  width: 6px;
  height: 6px;
  background: #d4a843;
  border-radius: 50%;
  animation: dotPulse 1.2s ease-in-out infinite;
}

.splash-loading-dots span:nth-child(1) { animation-delay: 0s;   }
.splash-loading-dots span:nth-child(2) { animation-delay: 0.2s; }
.splash-loading-dots span:nth-child(3) { animation-delay: 0.4s; }

@keyframes dotPulse {
  0%, 100% { opacity: 0.3; transform: scale(0.8); }
  50%       { opacity: 1;   transform: scale(1.2); }
}
```

#### Stars Canvas Animation (update in `index.html` script):
The existing star canvas animation is good — keep it but increase star count to 80, and add occasional "shooting star" effect:
```javascript
// Add shooting star logic to existing initStarsAnimation():
function addShootingStar() {
  const x1 = Math.random() * canvas.width;
  const y1 = Math.random() * (canvas.height / 2);
  const length = 80 + Math.random() * 60;
  const angle  = Math.PI / 4;
  let progress = 0;

  const trail = setInterval(() => {
    ctx.beginPath();
    ctx.moveTo(x1 + progress * Math.cos(angle), y1 + progress * Math.sin(angle));
    progress += 8;
    ctx.lineTo(x1 + progress * Math.cos(angle), y1 + progress * Math.sin(angle));
    ctx.strokeStyle = `rgba(240,201,107,${0.8 - progress/length})`;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    if (progress > length) clearInterval(trail);
  }, 20);
}

// Trigger shooting stars randomly
setInterval(() => {
  if (Math.random() < 0.4) addShootingStar();
}, 3000);
```

---

## CHANGE 3 — Fix "Made with ❤️" in Profile

### Problem
The Profile tab shows: `"Made with for the community of Lilwa"` — the heart emoji `❤️` is missing.

### Root Cause
In `langs.js`, the translation for `made_with` key uses `❤️` character but something in the rendering strips it. The `data-lang-key` attribute replaces `textContent` which removes HTML entities.

### Fix — Two-part solution

**Part A: Fix `langs.js`** — ensure the emoji is in the string:
```javascript
// In all 3 language objects (en, ur, hi):
made_with: "Made with ❤️ for the community of Lilwa",  // en
made_with: "کمیونٹی لِلوا کے لیے ❤️ سے بنایا گیا",     // ur
made_with: "लिलवा समुदाय के लिए ❤️ के साथ बनाया गया", // hi
```

**Part B: Fix `app.html`** — change the element to NOT use `data-lang-key` (since the lang system overwrites it via `textContent` and may sanitize the emoji on some Android browsers). Instead hardcode it and update via JS:
```html
<!-- Replace this line in app.html: -->
<p class="profile-footer" id="madeWithText">Made with ❤️ for the community of Lilwa</p>
```

**Part C: Fix in `langs.js` `applyLanguage()` function** — add special handling:
```javascript
// Inside applyLanguage(), after the querySelectorAll loop:
const madeWithEl = document.getElementById('madeWithText');
if (madeWithEl) {
  madeWithEl.textContent = LANGS[lang].made_with;
}
```

**Part D: Fix CSS** — make the footer look more beautiful:
```css
.profile-footer {
  text-align: center;
  font-family: 'Poppins', sans-serif;
  font-size: 0.85rem;
  color: rgba(212, 168, 67, 0.7);
  padding: 20px 16px 32px;
  letter-spacing: 0.03em;
}

.profile-footer::before {
  content: '';
  display: block;
  width: 60px;
  height: 1px;
  background: linear-gradient(to right, transparent, #d4a843, transparent);
  margin: 0 auto 16px;
}
```

---

## CHANGE 4 — Tasbeeh Counter Feature (Full Integration)

### Overview
Build a complete **Tasbeeh (Digital Prayer Bead) Counter** feature and integrate it into the existing RAMADAN app. This is a guided, sequential dhikr counter with:
- SubhanAllah × 33
- Alhamdulillah × 33
- Allahu Akbar × 33
- La ilaha illallah × 1
- Completion celebration → restart prompt
- Progress saved to Supabase + localStorage
- Full English / Urdu / Hindi language support

---

### 4A — New Tab: "Tasbeeh" in Bottom Navigation

**Update `app.html` bottom nav:**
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
  <button class="nav-btn" onclick="switchTab('prayer')" data-tab="prayer">
    <span class="nav-icon">🕌</span>
    <span class="nav-label" data-lang-key="nav_prayer">Prayer</span>
  </button>
  <button class="nav-btn" onclick="switchTab('info')" data-tab="info">
    <span class="nav-icon">📖</span>
    <span class="nav-label" data-lang-key="nav_info">Info</span>
  </button>
  <button class="nav-btn" onclick="switchTab('profile')" data-tab="profile">
    <span class="nav-icon">👤</span>
    <span class="nav-label" data-lang-key="nav_profile">Profile</span>
  </button>
</nav>
```

**Add Tasbeeh tab panel in `app.html` main content (before closing `</main>`):**
```html
<!-- TASBEEH TAB -->
<div class="tab-panel" id="tab-tasbeeh" style="display:none;">
  <div id="tasbeeh-tab-content">
    <!-- Dynamically rendered by tasbeeh.js -->
  </div>
</div>
```

**Add Tasbeeh button in Home Tab** (add below the timing-cards section, before schedule):
```html
<!-- Tasbeeh Quick Launch Card (in home tab) -->
<div class="tasbeeh-launch-card" id="tasbeehLaunchCard" onclick="switchTab('tasbeeh')">
  <div class="tasbeeh-launch-icon">📿</div>
  <div class="tasbeeh-launch-text">
    <h3 data-lang-key="tasbeeh_launch_title">Daily Tasbeeh</h3>
    <p data-lang-key="tasbeeh_launch_subtitle">SubhanAllah • Alhamdulillah • Allahu Akbar</p>
  </div>
  <div class="tasbeeh-launch-arrow">›</div>
</div>
```

---

### 4B — Create New File: `tasbeeh.js`

This file manages all Tasbeeh logic. Create it fresh:

```javascript
/**
 * RAMADAN - Tasbeeh Counter
 * Guided dhikr counter: SubhanAllah×33, Alhamdulillah×33, AllahuAkbar×33, La ilaha illallah×1
 * Saves progress to Supabase + localStorage
 */

const tasbeeh = (function () {

  // ─── Dhikr Sequence ───────────────────────────────────────────────────────
  // This is the canonical sequence and target counts (from the Hadith - Sahih Muslim 597)
  const DHIKR_SEQUENCE = [
    {
      id:              'subhanallah',
      arabic:          'سُبْحَانَ اللّٰهِ',
      transliteration: 'SubhanAllah',
      meaning_key:     'dhikr_subhanallah_meaning',
      target:          33,
      color:           '#2ecc71',
      colorDark:       '#27ae60'
    },
    {
      id:              'alhamdulillah',
      arabic:          'اَلْحَمْدُ لِلّٰهِ',
      transliteration: 'Alhamdulillah',
      meaning_key:     'dhikr_alhamdulillah_meaning',
      target:          33,
      color:           '#3498db',
      colorDark:       '#2980b9'
    },
    {
      id:              'allahuakbar',
      arabic:          'اَللّٰهُ أَكْبَرُ',
      transliteration: 'Allahu Akbar',
      meaning_key:     'dhikr_allahuakbar_meaning',
      target:          33,
      color:           '#9b59b6',
      colorDark:       '#8e44ad'
    },
    {
      id:              'lailaha',
      arabic:          'لَا إِلٰهَ إِلَّا اللّٰهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلٰى كُلِّ شَيْءٍ قَدِيرٌ',
      transliteration: 'La ilaha illallahu wahdahu la sharika lahu, lahul-mulku wa lahul-hamdu wa Huwa \'ala kulli shay\'in Qadir',
      meaning_key:     'dhikr_lailaha_meaning',
      target:          1,
      color:           '#d4a843',
      colorDark:       '#b8922e'
    }
  ];

  // ─── State ────────────────────────────────────────────────────────────────
  let state = {
    phase:          'welcome',  // 'welcome' | 'bismillah' | 'counting' | 'complete'
    currentDhikrIndex: 0,
    currentCount:   0,
    totalToday:     0,          // total complete tasbeehs today
    allTimeTotal:   0,          // all time tasbeehs
    sessionCounts:  [0,0,0,0], // counts per dhikr in current tasbeeh round
  };

  const STORAGE_KEY    = 'ramadan_tasbeeh_data';
  const DEVICE_ID_KEY  = 'ramadan_device_id';

  // ─── Persistence ──────────────────────────────────────────────────────────

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      const today = timer.getISTDateString();
      state.allTimeTotal = saved.allTimeTotal || 0;
      state.totalToday   = (saved.lastDate === today) ? (saved.totalToday || 0) : 0;
    } catch (e) {
      console.warn('Tasbeeh load error', e);
    }
  }

  function saveProgress() {
    const today = timer.getISTDateString();
    const data  = {
      lastDate:     today,
      totalToday:   state.totalToday,
      allTimeTotal: state.allTimeTotal
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));

    // Save to Supabase (non-blocking)
    saveToSupabase(data).catch(e => console.warn('Supabase tasbeeh save failed:', e));
  }

  async function saveToSupabase(data) {
    const deviceId = localStorage.getItem(DEVICE_ID_KEY);
    if (!deviceId) return;

    // Use the existing supabase client if available
    // Table: tasbeeh_progress (device_id, total_today, all_time_total, last_date, updated_at)
    if (typeof supabase !== 'undefined' && supabase.getClient && supabase.getClient()) {
      const client = supabase.getClient();
      await client.from('tasbeeh_progress').upsert({
        device_id:      deviceId,
        total_today:    data.totalToday,
        all_time_total: data.allTimeTotal,
        last_date:      data.lastDate,
        updated_at:     new Date().toISOString()
      }, { onConflict: 'device_id' });
    }
  }

  // ─── Rendering ────────────────────────────────────────────────────────────

  function render() {
    const container = document.getElementById('tasbeeh-tab-content');
    if (!container) return;

    const lang = (typeof currentLang !== 'undefined') ? currentLang : 'en';
    const L    = LANGS[lang] || LANGS.en;

    switch (state.phase) {
      case 'welcome':   container.innerHTML = renderWelcome(L);    break;
      case 'bismillah': container.innerHTML = renderBismillah(L);  break;
      case 'counting':  container.innerHTML = renderCounting(L);   break;
      case 'complete':  container.innerHTML = renderComplete(L);   break;
    }

    attachHandlers();
  }

  // ─── Phase: Welcome ───────────────────────────────────────────────────────
  function renderWelcome(L) {
    const todayCount   = state.totalToday;
    const allTimeCount = state.allTimeTotal;

    return `
      <div class="tasbeeh-welcome">
        <!-- Header -->
        <div class="tasbeeh-header">
          <div class="tasbeeh-beads-icon">📿</div>
          <h2 class="tasbeeh-title">${L.tasbeeh_title || 'Daily Tasbeeh'}</h2>
          <p class="tasbeeh-hadith">${L.tasbeeh_hadith || '"Glory be to Allah, All praise is due to Allah, Allah is the Greatest"'}</p>
          <p class="tasbeeh-hadith-ref">— ${L.tasbeeh_hadith_ref || 'Sahih Muslim 597'}</p>
        </div>

        <!-- Today's Stats -->
        <div class="tasbeeh-stats-row">
          <div class="tasbeeh-stat-box">
            <span class="tasbeeh-stat-num">${todayCount}</span>
            <span class="tasbeeh-stat-label">${L.tasbeeh_today || 'Today'}</span>
          </div>
          <div class="tasbeeh-stat-divider"></div>
          <div class="tasbeeh-stat-box">
            <span class="tasbeeh-stat-num">${allTimeCount}</span>
            <span class="tasbeeh-stat-label">${L.tasbeeh_alltime || 'All Time'}</span>
          </div>
        </div>

        <!-- Dhikr Preview -->
        <div class="tasbeeh-sequence-preview">
          ${DHIKR_SEQUENCE.map((d, i) => `
            <div class="tasbeeh-preview-item">
              <span class="preview-dot" style="background:${d.color}"></span>
              <span class="preview-arabic">${d.transliteration}</span>
              <span class="preview-count">×${d.target}</span>
            </div>
          `).join('')}
        </div>

        <!-- Start Button -->
        <button class="tasbeeh-start-btn" id="tasbeehStartBtn">
          <span class="start-btn-arabic">بِسْمِ اللّٰهِ</span>
          <span class="start-btn-text">${L.tasbeeh_start || 'Begin Tasbeeh'}</span>
        </button>
      </div>
    `;
  }

  // ─── Phase: Bismillah ─────────────────────────────────────────────────────
  function renderBismillah(L) {
    return `
      <div class="tasbeeh-bismillah-screen">
        <div class="bismillah-content">
          <div class="bismillah-glow"></div>
          <p class="bismillah-arabic">بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ</p>
          <p class="bismillah-translation">${L.bismillah_meaning || 'In the name of Allah, the Most Gracious, the Most Merciful'}</p>
          <p class="bismillah-guide">${L.tasbeeh_bismillah_guide || 'Say Bismillah to begin your Tasbeeh'}</p>
          <button class="bismillah-btn" id="bismillahOkBtn">
            ${L.tasbeeh_begin || 'Begin 📿'}
          </button>
        </div>
      </div>
    `;
  }

  // ─── Phase: Counting ──────────────────────────────────────────────────────
  function renderCounting(L) {
    const dhikr    = DHIKR_SEQUENCE[state.currentDhikrIndex];
    const count    = state.currentCount;
    const target   = dhikr.target;
    const progress = target > 0 ? (count / target) : 0;
    const isLast   = state.currentDhikrIndex === DHIKR_SEQUENCE.length - 1;

    // SVG circular progress
    const radius      = 110;
    const circumference = 2 * Math.PI * radius;
    const strokeDash  = circumference - (progress * circumference);

    // Dot indicator for which dhikr we're on
    const dots = DHIKR_SEQUENCE.map((d, i) => `
      <span class="dhikr-dot ${i === state.currentDhikrIndex ? 'active' : ''} ${i < state.currentDhikrIndex ? 'done' : ''}"
            style="${i === state.currentDhikrIndex ? `background:${dhikr.color}` : ''}">
      </span>
    `).join('');

    return `
      <div class="tasbeeh-counting" style="--dhikr-color:${dhikr.color}; --dhikr-color-dark:${dhikr.colorDark}">
        
        <!-- Top bar: dots + back -->
        <div class="tasbeeh-top-bar">
          <button class="tasbeeh-back-btn" id="tasbeehBackBtn">‹</button>
          <div class="dhikr-dots">${dots}</div>
          <div style="width:36px"></div>
        </div>

        <!-- Arabic text card -->
        <div class="dhikr-text-card">
          <div class="dhikr-arabic-main">${dhikr.arabic}</div>
          <div class="dhikr-transliteration" style="color:${dhikr.color}">${dhikr.transliteration}</div>
          <div class="dhikr-meaning">${L[dhikr.meaning_key] || ''}</div>
        </div>

        <!-- Circular Progress Ring -->
        <div class="tasbeeh-ring-container">
          <svg class="tasbeeh-ring" viewBox="0 0 260 260">
            <defs>
              <filter id="ringGlow">
                <feGaussianBlur stdDeviation="4" result="blur"/>
                <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
              </filter>
            </defs>
            <!-- Background ring -->
            <circle cx="130" cy="130" r="${radius}" 
                    fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="12"/>
            <!-- Progress ring -->
            <circle cx="130" cy="130" r="${radius}"
                    fill="none"
                    stroke="${dhikr.color}"
                    stroke-width="12"
                    stroke-linecap="round"
                    stroke-dasharray="${circumference}"
                    stroke-dashoffset="${strokeDash}"
                    transform="rotate(-90 130 130)"
                    filter="url(#ringGlow)"
                    class="progress-ring-arc"
                    style="transition: stroke-dashoffset 0.3s ease"/>
            <!-- Count in center -->
            <text x="130" y="118" text-anchor="middle" 
                  font-family="Cinzel, serif" font-size="52" font-weight="700"
                  fill="${dhikr.color}" class="ring-count-text">${count}</text>
            <text x="130" y="150" text-anchor="middle"
                  font-family="Poppins, sans-serif" font-size="14"
                  fill="rgba(255,255,255,0.4)">of ${target}</text>
          </svg>
        </div>

        <!-- TAP BUTTON -->
        <button class="tasbeeh-tap-btn" id="tasbeehTapBtn" 
                style="background: radial-gradient(circle, ${dhikr.color}, ${dhikr.colorDark})">
          <span class="tap-label">${L.tap_to_count || 'Tap to'}</span>
          <span class="tap-count-word">${L.count_word || 'Count'}</span>
        </button>

        <!-- Haptic feedback message -->
        <p class="tasbeeh-count-msg" id="tasbeehMsg"></p>
        
      </div>
    `;
  }

  // ─── Phase: Complete ──────────────────────────────────────────────────────
  function renderComplete(L) {
    return `
      <div class="tasbeeh-complete">
        <div class="complete-glow"></div>
        
        <div class="complete-check">
          <svg viewBox="0 0 80 80" fill="none">
            <circle cx="40" cy="40" r="38" stroke="#2ecc71" stroke-width="3" opacity="0.3"/>
            <circle cx="40" cy="40" r="38" stroke="#2ecc71" stroke-width="3"
                    stroke-dasharray="239" stroke-dashoffset="0" class="check-circle-anim"/>
            <polyline points="22,40 34,52 58,28" stroke="#2ecc71" stroke-width="4" 
                      stroke-linecap="round" stroke-linejoin="round" class="check-mark-anim"/>
          </svg>
        </div>

        <h2 class="complete-title">${L.tasbeeh_complete_title || 'MashaAllah! 🌙'}</h2>
        <p class="complete-subtitle">${L.tasbeeh_complete_msg || 'You have completed one full Tasbeeh.'}</p>

        <!-- Stats -->
        <div class="complete-stats-card">
          <div class="complete-stat-row">
            <span class="cstat-icon">🔥</span>
            <span class="cstat-label">${L.tasbeeh_today || 'Today'}</span>
            <span class="cstat-value">${state.totalToday} ${L.tasbeehs || 'Tasbeehs'}</span>
          </div>
          <div class="complete-stat-row">
            <span class="cstat-icon">📿</span>
            <span class="cstat-label">${L.tasbeeh_alltime || 'All Time'}</span>
            <span class="cstat-value">${state.allTimeTotal} ${L.tasbeehs || 'Tasbeehs'}</span>
          </div>
        </div>

        <p class="complete-quote">${L.tasbeeh_complete_quote || '"His sins will be forgiven even if they are like the foam of the sea."'}</p>
        <p class="complete-quote-ref">— ${L.tasbeeh_hadith_ref || 'Sahih Muslim 597'}</p>

        <!-- Buttons -->
        <button class="tasbeeh-new-btn" id="tasbeehNewBtn">
          ${L.tasbeeh_new || '📿 Start New Tasbeeh'}
        </button>
        <button class="tasbeeh-home-btn" id="tasbeehHomeBtn">
          ${L.tasbeeh_go_home || 'View Progress'}
        </button>
      </div>
    `;
  }

  // ─── Event Handlers ───────────────────────────────────────────────────────

  function attachHandlers() {
    // Welcome → Bismillah
    const startBtn = document.getElementById('tasbeehStartBtn');
    if (startBtn) {
      startBtn.addEventListener('click', () => {
        state.phase         = 'bismillah';
        state.currentDhikrIndex = 0;
        state.currentCount  = 0;
        state.sessionCounts = [0,0,0,0];
        render();
      });
    }

    // Bismillah → Counting
    const bismillahBtn = document.getElementById('bismillahOkBtn');
    if (bismillahBtn) {
      bismillahBtn.addEventListener('click', () => {
        state.phase = 'counting';
        render();
      });
    }

    // Main tap button
    const tapBtn = document.getElementById('tasbeehTapBtn');
    if (tapBtn) {
      tapBtn.addEventListener('click', handleTap);
      // Also support keyboard spacebar
      document.addEventListener('keydown', handleKeyTap, { once: true });
    }

    // Back button (in counting phase → return to welcome)
    const backBtn = document.getElementById('tasbeehBackBtn');
    if (backBtn) {
      backBtn.addEventListener('click', () => {
        if (confirm('Reset current Tasbeeh?')) {
          state.phase = 'welcome';
          render();
        }
      });
    }

    // Complete → New
    const newBtn = document.getElementById('tasbeehNewBtn');
    if (newBtn) {
      newBtn.addEventListener('click', () => {
        state.phase             = 'bismillah';
        state.currentDhikrIndex = 0;
        state.currentCount      = 0;
        state.sessionCounts     = [0,0,0,0];
        render();
      });
    }

    // Complete → Home
    const homeBtn = document.getElementById('tasbeehHomeBtn');
    if (homeBtn) {
      homeBtn.addEventListener('click', () => {
        state.phase = 'welcome';
        render();
      });
    }
  }

  function handleKeyTap(e) {
    if (e.code === 'Space' && state.phase === 'counting') {
      e.preventDefault();
      handleTap();
    }
  }

  function handleTap() {
    if (state.phase !== 'counting') return;

    const dhikr = DHIKR_SEQUENCE[state.currentDhikrIndex];
    state.currentCount++;
    state.sessionCounts[state.currentDhikrIndex]++;

    // Haptic feedback (vibration API)
    if ('vibrate' in navigator) navigator.vibrate(30);

    // Animate tap button
    const tapBtn = document.getElementById('tasbeehTapBtn');
    if (tapBtn) {
      tapBtn.classList.add('tapped');
      setTimeout(() => tapBtn.classList.remove('tapped'), 150);
    }

    // Update the SVG count number (live update without full re-render)
    const countText = document.querySelector('.ring-count-text');
    if (countText) countText.textContent = state.currentCount;

    // Update the progress ring arc (live update)
    const arc = document.querySelector('.progress-ring-arc');
    if (arc) {
      const radius       = 110;
      const circumference = 2 * Math.PI * radius;
      const progress     = state.currentCount / dhikr.target;
      arc.setAttribute('stroke-dashoffset', circumference - (progress * circumference));
    }

    // Show messages at milestones
    const msgEl = document.getElementById('tasbeehMsg');
    if (msgEl) {
      const lang = (typeof currentLang !== 'undefined') ? currentLang : 'en';
      const L    = LANGS[lang] || LANGS.en;
      if (state.currentCount === Math.floor(dhikr.target / 2)) {
        msgEl.textContent = L.halfway_msg || 'Halfway there! 🌙';
        msgEl.classList.add('visible');
        setTimeout(() => msgEl.classList.remove('visible'), 1500);
      }
    }

    // Check if current dhikr is complete
    if (state.currentCount >= dhikr.target) {
      setTimeout(() => advanceDhikr(), 400);
    }
  }

  function advanceDhikr() {
    const nextIndex = state.currentDhikrIndex + 1;

    if (nextIndex >= DHIKR_SEQUENCE.length) {
      // Entire tasbeeh complete!
      state.totalToday++;
      state.allTimeTotal++;
      state.phase = 'complete';
      saveProgress();
      render();
    } else {
      // Move to next dhikr
      state.currentDhikrIndex = nextIndex;
      state.currentCount      = 0;
      render();
    }
  }

  // ─── Init ─────────────────────────────────────────────────────────────────

  function init() {
    loadProgress();
    state.phase = 'welcome';
    render();
  }

  function refresh() {
    // Called when tab is switched to tasbeeh
    if (state.phase === 'welcome' || state.phase === 'complete') {
      loadProgress(); // Refresh counts in case of changes
      render();
    } else {
      render(); // Re-render counting/bismillah with current state
    }
  }

  return { init, refresh, getStats: () => ({ today: state.totalToday, allTime: state.allTimeTotal }) };
})();

window.tasbeeh = tasbeeh;
```

---

### 4C — CSS for Tasbeeh (add to `style.css`)

```css
/* ═══════════════════════════════════════════════════
   TASBEEH COUNTER — Complete Styles
═══════════════════════════════════════════════════ */

/* ── Home Launch Card ── */
.tasbeeh-launch-card {
  display: flex;
  align-items: center;
  gap: 14px;
  background: linear-gradient(135deg, rgba(212,168,67,0.12), rgba(212,168,67,0.04));
  border: 1px solid rgba(212,168,67,0.25);
  border-radius: 16px;
  padding: 16px 18px;
  margin: 12px 16px;
  cursor: pointer;
  transition: all 0.2s ease;
  -webkit-tap-highlight-color: transparent;
}

.tasbeeh-launch-card:active {
  transform: scale(0.98);
  background: linear-gradient(135deg, rgba(212,168,67,0.2), rgba(212,168,67,0.08));
}

.tasbeeh-launch-icon { font-size: 2rem; }

.tasbeeh-launch-text { flex: 1; }
.tasbeeh-launch-text h3 {
  margin: 0;
  font-family: 'Cinzel', serif;
  font-size: 0.95rem;
  color: #d4a843;
  letter-spacing: 0.05em;
}
.tasbeeh-launch-text p {
  margin: 2px 0 0;
  font-size: 0.72rem;
  color: rgba(255,255,255,0.5);
}

.tasbeeh-launch-arrow {
  font-size: 1.5rem;
  color: #d4a843;
  opacity: 0.6;
}

/* ── Welcome Screen ── */
.tasbeeh-welcome {
  padding: 20px 16px 40px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  min-height: 80vh;
}

.tasbeeh-header { text-align: center; }

.tasbeeh-beads-icon { font-size: 3rem; margin-bottom: 8px; }

.tasbeeh-title {
  font-family: 'Cinzel', serif;
  font-size: 1.6rem;
  color: #d4a843;
  margin: 0 0 8px;
  letter-spacing: 0.1em;
}

.tasbeeh-hadith {
  font-family: 'Poppins', sans-serif;
  font-size: 0.8rem;
  color: rgba(255,255,255,0.5);
  font-style: italic;
  max-width: 280px;
  line-height: 1.5;
  margin: 0;
}

.tasbeeh-hadith-ref {
  font-size: 0.72rem;
  color: rgba(212,168,67,0.6);
  margin: 4px 0 0;
}

/* Stats Row */
.tasbeeh-stats-row {
  display: flex;
  align-items: center;
  gap: 0;
  background: rgba(255,255,255,0.04);
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 16px;
  padding: 16px 24px;
  width: 100%;
  max-width: 280px;
}

.tasbeeh-stat-box {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.tasbeeh-stat-num {
  font-family: 'Cinzel', serif;
  font-size: 2rem;
  font-weight: 700;
  color: #d4a843;
  line-height: 1;
}

.tasbeeh-stat-label {
  font-size: 0.7rem;
  color: rgba(255,255,255,0.4);
  text-transform: uppercase;
  letter-spacing: 0.1em;
}

.tasbeeh-stat-divider {
  width: 1px;
  height: 40px;
  background: rgba(255,255,255,0.1);
  margin: 0 16px;
}

/* Sequence Preview */
.tasbeeh-sequence-preview {
  width: 100%;
  max-width: 320px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  background: rgba(255,255,255,0.03);
  border-radius: 16px;
  padding: 16px;
  border: 1px solid rgba(255,255,255,0.06);
}

.tasbeeh-preview-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.preview-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
}

.preview-arabic {
  flex: 1;
  font-family: 'Poppins', sans-serif;
  font-size: 0.85rem;
  color: rgba(255,255,255,0.8);
}

.preview-count {
  font-family: 'Cinzel', serif;
  font-size: 0.8rem;
  color: rgba(212,168,67,0.7);
}

/* Start Button */
.tasbeeh-start-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  background: linear-gradient(135deg, #d4a843, #b8922e);
  border: none;
  border-radius: 50px;
  padding: 18px 48px;
  cursor: pointer;
  box-shadow: 0 8px 24px rgba(212,168,67,0.3);
  transition: all 0.2s ease;
  -webkit-tap-highlight-color: transparent;
}

.tasbeeh-start-btn:active {
  transform: scale(0.97);
  box-shadow: 0 4px 12px rgba(212,168,67,0.2);
}

.start-btn-arabic {
  font-family: 'Amiri', serif;
  font-size: 1.1rem;
  color: rgba(255,255,255,0.9);
}

.start-btn-text {
  font-family: 'Poppins', sans-serif;
  font-size: 0.85rem;
  font-weight: 600;
  color: #071a12;
  letter-spacing: 0.05em;
}

/* ── Bismillah Screen ── */
.tasbeeh-bismillah-screen {
  min-height: 80vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.bismillah-content {
  text-align: center;
  position: relative;
}

.bismillah-glow {
  position: absolute;
  top: -60px; left: 50%;
  transform: translateX(-50%);
  width: 200px; height: 200px;
  background: radial-gradient(circle, rgba(212,168,67,0.15) 0%, transparent 70%);
  pointer-events: none;
}

.bismillah-arabic {
  font-family: 'Amiri', serif;
  font-size: 1.8rem;
  color: #f0c96b;
  line-height: 1.6;
  direction: rtl;
  margin: 0 0 12px;
  text-shadow: 0 0 20px rgba(212,168,67,0.4);
}

.bismillah-translation {
  font-family: 'Poppins', sans-serif;
  font-size: 0.85rem;
  color: rgba(255,255,255,0.6);
  font-style: italic;
  margin: 0 0 24px;
}

.bismillah-guide {
  font-family: 'Poppins', sans-serif;
  font-size: 0.9rem;
  color: rgba(255,255,255,0.5);
  margin: 0 0 32px;
}

.bismillah-btn {
  background: linear-gradient(135deg, #d4a843, #b8922e);
  border: none;
  border-radius: 50px;
  padding: 16px 40px;
  font-family: 'Poppins', sans-serif;
  font-size: 1rem;
  font-weight: 600;
  color: #071a12;
  cursor: pointer;
  box-shadow: 0 8px 24px rgba(212,168,67,0.3);
  transition: all 0.2s ease;
  -webkit-tap-highlight-color: transparent;
}

.bismillah-btn:active { transform: scale(0.97); }

/* ── Counting Screen ── */
.tasbeeh-counting {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 100vh;
  padding: 0;
  background: linear-gradient(180deg, #071a12 0%, #030e08 100%);
}

.tasbeeh-top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 16px 16px 8px;
}

.tasbeeh-back-btn {
  width: 36px; height: 36px;
  border-radius: 50%;
  border: 1px solid rgba(255,255,255,0.15);
  background: rgba(255,255,255,0.05);
  color: rgba(255,255,255,0.7);
  font-size: 1.3rem;
  cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  -webkit-tap-highlight-color: transparent;
}

.dhikr-dots {
  display: flex;
  gap: 8px;
  align-items: center;
}

.dhikr-dot {
  width: 10px; height: 10px;
  border-radius: 50%;
  background: rgba(255,255,255,0.15);
  transition: all 0.3s ease;
}

.dhikr-dot.active {
  width: 28px;
  border-radius: 5px;
}

.dhikr-dot.done {
  background: rgba(46,204,113,0.5);
}

/* Arabic text card */
.dhikr-text-card {
  text-align: center;
  padding: 20px 24px 10px;
  width: 100%;
}

.dhikr-arabic-main {
  font-family: 'Amiri', serif;
  font-size: 2rem;
  color: #fff;
  direction: rtl;
  line-height: 1.7;
  text-shadow: 0 0 30px var(--dhikr-color, rgba(212,168,67,0.5));
  margin-bottom: 8px;
}

.dhikr-transliteration {
  font-family: 'Cinzel', serif;
  font-size: 1.1rem;
  font-weight: 600;
  letter-spacing: 0.05em;
  margin-bottom: 4px;
}

.dhikr-meaning {
  font-family: 'Poppins', sans-serif;
  font-size: 0.8rem;
  color: rgba(255,255,255,0.45);
  font-style: italic;
}

/* Circular Ring */
.tasbeeh-ring-container {
  width: min(75vw, 280px);
  height: min(75vw, 280px);
  position: relative;
  margin: 8px 0;
}

.tasbeeh-ring {
  width: 100%;
  height: 100%;
  overflow: visible;
}

.progress-ring-arc {
  transition: stroke-dashoffset 0.25s ease;
  filter: drop-shadow(0 0 8px var(--dhikr-color, #d4a843));
}

.ring-count-text {
  font-weight: 700;
}

/* Tap Button */
.tasbeeh-tap-btn {
  width: min(65vw, 220px);
  height: min(65vw, 220px);
  border-radius: 50%;
  border: none;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  box-shadow: 0 0 40px rgba(0,0,0,0.4), 0 0 20px var(--dhikr-color, rgba(212,168,67,0.3));
  margin: 16px 0;
  transition: transform 0.1s ease, box-shadow 0.1s ease;
  -webkit-tap-highlight-color: transparent;
  user-select: none;
}

.tasbeeh-tap-btn:active,
.tasbeeh-tap-btn.tapped {
  transform: scale(0.93);
  box-shadow: 0 0 20px rgba(0,0,0,0.3), 0 0 10px var(--dhikr-color, rgba(212,168,67,0.2));
}

.tap-label {
  font-family: 'Poppins', sans-serif;
  font-size: 0.85rem;
  color: rgba(255,255,255,0.8);
  font-weight: 400;
}

.tap-count-word {
  font-family: 'Poppins', sans-serif;
  font-size: 1.4rem;
  font-weight: 700;
  color: #fff;
  letter-spacing: 0.02em;
}

/* Message */
.tasbeeh-count-msg {
  font-family: 'Poppins', sans-serif;
  font-size: 0.85rem;
  color: #2ecc71;
  text-align: center;
  height: 24px;
  opacity: 0;
  transform: translateY(5px);
  transition: all 0.3s ease;
}

.tasbeeh-count-msg.visible {
  opacity: 1;
  transform: translateY(0);
}

/* ── Complete Screen ── */
.tasbeeh-complete {
  min-height: 80vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 32px 24px;
  gap: 20px;
  position: relative;
  text-align: center;
}

.complete-glow {
  position: absolute;
  top: 0; left: 50%;
  transform: translateX(-50%);
  width: 300px; height: 300px;
  background: radial-gradient(circle, rgba(46,204,113,0.1) 0%, transparent 70%);
  pointer-events: none;
}

.complete-check {
  width: 100px;
  height: 100px;
}

.check-circle-anim {
  stroke-dasharray: 239;
  stroke-dashoffset: 239;
  animation: drawCircle 0.6s ease forwards 0.1s;
}

.check-mark-anim {
  stroke-dasharray: 60;
  stroke-dashoffset: 60;
  animation: drawCheck 0.4s ease forwards 0.6s;
}

@keyframes drawCircle {
  to { stroke-dashoffset: 0; }
}
@keyframes drawCheck {
  to { stroke-dashoffset: 0; }
}

.complete-title {
  font-family: 'Cinzel', serif;
  font-size: 2rem;
  font-weight: 700;
  color: #d4a843;
  margin: 0;
  text-shadow: 0 0 30px rgba(212,168,67,0.4);
}

.complete-subtitle {
  font-family: 'Poppins', sans-serif;
  font-size: 0.9rem;
  color: rgba(255,255,255,0.6);
  margin: 0;
}

.complete-stats-card {
  width: 100%;
  max-width: 300px;
  background: rgba(255,255,255,0.04);
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 20px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.complete-stat-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.cstat-icon { font-size: 1.2rem; }

.cstat-label {
  flex: 1;
  font-family: 'Poppins', sans-serif;
  font-size: 0.85rem;
  color: rgba(255,255,255,0.5);
}

.cstat-value {
  font-family: 'Cinzel', serif;
  font-size: 0.9rem;
  font-weight: 600;
  color: #d4a843;
}

.complete-quote {
  font-family: 'Poppins', sans-serif;
  font-size: 0.78rem;
  color: rgba(255,255,255,0.4);
  font-style: italic;
  max-width: 280px;
  line-height: 1.6;
  margin: 0;
}

.complete-quote-ref {
  font-size: 0.72rem;
  color: rgba(212,168,67,0.5);
  margin: -14px 0 0;
}

.tasbeeh-new-btn {
  width: 100%;
  max-width: 300px;
  padding: 16px;
  border: none;
  border-radius: 50px;
  background: linear-gradient(135deg, #d4a843, #b8922e);
  font-family: 'Poppins', sans-serif;
  font-size: 1rem;
  font-weight: 600;
  color: #071a12;
  cursor: pointer;
  box-shadow: 0 8px 24px rgba(212,168,67,0.25);
  transition: all 0.2s;
  -webkit-tap-highlight-color: transparent;
}

.tasbeeh-new-btn:active { transform: scale(0.97); }

.tasbeeh-home-btn {
  width: 100%;
  max-width: 300px;
  padding: 14px;
  border: 1px solid rgba(255,255,255,0.15);
  border-radius: 50px;
  background: transparent;
  font-family: 'Poppins', sans-serif;
  font-size: 0.9rem;
  color: rgba(255,255,255,0.6);
  cursor: pointer;
  transition: all 0.2s;
  -webkit-tap-highlight-color: transparent;
}

.tasbeeh-home-btn:active { background: rgba(255,255,255,0.05); }
```

---

### 4D — Language Strings (add to `langs.js` in all 3 language objects)

#### English (`en`):
```javascript
// Navigation
nav_tasbeeh: "Tasbeeh",

// Home launch card
tasbeeh_launch_title: "Daily Tasbeeh",
tasbeeh_launch_subtitle: "SubhanAllah • Alhamdulillah • Allahu Akbar",

// Welcome screen
tasbeeh_title: "Daily Tasbeeh",
tasbeeh_hadith: '"SubhanAllah, Alhamdulillah, Allahu Akbar — 33 times each"',
tasbeeh_hadith_ref: "Sahih Muslim 597",
tasbeeh_today: "Today",
tasbeeh_alltime: "All Time",
tasbeehs: "Tasbeehs",
tasbeeh_start: "Begin Tasbeeh",

// Bismillah screen
bismillah_meaning: "In the name of Allah, the Most Gracious, the Most Merciful",
tasbeeh_bismillah_guide: "Say Bismillah to begin your Tasbeeh",
tasbeeh_begin: "Begin 📿",

// Dhikr meanings
dhikr_subhanallah_meaning: "Glory be to Allah",
dhikr_alhamdulillah_meaning: "All praise is due to Allah",
dhikr_allahuakbar_meaning: "Allah is the Greatest",
dhikr_lailaha_meaning: "None has the right to be worshipped but Allah alone, He has no partner...",

// Counting
tap_to_count: "Tap to",
count_word: "Count",
halfway_msg: "Halfway there! 🌙",

// Complete
tasbeeh_complete_title: "MashaAllah! 🌙",
tasbeeh_complete_msg: "You have completed one full Tasbeeh.",
tasbeeh_complete_quote: '"His sins will be forgiven even if they are like the foam of the sea."',
tasbeeh_new: "📿 Start New Tasbeeh",
tasbeeh_go_home: "View Progress",
```

#### Urdu (`ur`):
```javascript
nav_tasbeeh: "تسبیح",
tasbeeh_launch_title: "روزانہ تسبیح",
tasbeeh_launch_subtitle: "سبحان اللہ • الحمد للہ • اللہ اکبر",
tasbeeh_title: "روزانہ تسبیح",
tasbeeh_hadith: '"سبحان اللہ، الحمد للہ، اللہ اکبر — 33 مرتبہ"',
tasbeeh_hadith_ref: "صحیح مسلم 597",
tasbeeh_today: "آج",
tasbeeh_alltime: "کل",
tasbeehs: "تسبیحات",
tasbeeh_start: "تسبیح شروع کریں",
bismillah_meaning: "اللہ کے نام سے جو بڑا مہربان نہایت رحم والا ہے",
tasbeeh_bismillah_guide: "تسبیح شروع کرنے کے لیے بسم اللہ کہیں",
tasbeeh_begin: "شروع کریں 📿",
dhikr_subhanallah_meaning: "اللہ پاک ہے",
dhikr_alhamdulillah_meaning: "تمام تعریفیں اللہ کے لیے ہیں",
dhikr_allahuakbar_meaning: "اللہ سب سے بڑا ہے",
dhikr_lailaha_meaning: "اللہ کے سوا کوئی معبود نہیں، وہ اکیلا ہے...",
tap_to_count: "گنتی کے لیے",
count_word: "دبائیں",
halfway_msg: "آدھا راستہ! 🌙",
tasbeeh_complete_title: "ما شاء اللہ! 🌙",
tasbeeh_complete_msg: "آپ نے ایک مکمل تسبیح پڑھ لی۔",
tasbeeh_complete_quote: '"اس کے گناہ معاف کر دیے جائیں گے چاہے سمندر کی جھاگ جتنے ہوں۔"',
tasbeeh_new: "📿 نئی تسبیح شروع کریں",
tasbeeh_go_home: "پیشرفت دیکھیں",
```

#### Hindi (`hi`):
```javascript
nav_tasbeeh: "तस्बीह",
tasbeeh_launch_title: "दैनिक तस्बीह",
tasbeeh_launch_subtitle: "सुबहान अल्लाह • अलहमदुलिल्लाह • अल्लाहु अकबर",
tasbeeh_title: "दैनिक तस्बीह",
tasbeeh_hadith: '"सुबहान अल्लाह, अलहमदुलिल्लाह, अल्लाहु अकबर — 33 बार"',
tasbeeh_hadith_ref: "सहीह मुस्लिम 597",
tasbeeh_today: "आज",
tasbeeh_alltime: "कुल",
tasbeehs: "तस्बीहें",
tasbeeh_start: "तस्बीह शुरू करें",
bismillah_meaning: "अल्लाह के नाम से जो बड़ा मेहरबान निहायत रहम वाला है",
tasbeeh_bismillah_guide: "तस्बीह शुरू करने के लिए बिस्मिल्लाह कहें",
tasbeeh_begin: "शुरू करें 📿",
dhikr_subhanallah_meaning: "अल्लाह की पवित्रता है",
dhikr_alhamdulillah_meaning: "सभी प्रशंसा अल्लाह के लिए है",
dhikr_allahuakbar_meaning: "अल्लाह सबसे महान है",
dhikr_lailaha_meaning: "अल्लाह के अलावा कोई पूजा का अधिकारी नहीं...",
tap_to_count: "गिनने के लिए",
count_word: "दबाएं",
halfway_msg: "आधा हो गया! 🌙",
tasbeeh_complete_title: "माशाअल्लाह! 🌙",
tasbeeh_complete_msg: "आपने एक पूरी तस्बीह पूरी की।",
tasbeeh_complete_quote: '"उसके गुनाह माफ़ कर दिए जाएंगे चाहे समुद्र की झाग जितने हों।"',
tasbeeh_new: "📿 नई तस्बीह शुरू करें",
tasbeeh_go_home: "प्रगति देखें",
```

---

### 4E — Supabase Database Schema

Run this SQL in your Supabase SQL editor to create the tasbeeh progress table:

```sql
CREATE TABLE IF NOT EXISTS tasbeeh_progress (
  id             UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  device_id      TEXT UNIQUE NOT NULL,
  total_today    INTEGER DEFAULT 0,
  all_time_total INTEGER DEFAULT 0,
  last_date      TEXT,
  updated_at     TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security (optional but recommended)
ALTER TABLE tasbeeh_progress ENABLE ROW LEVEL SECURITY;

-- Allow anonymous reads/writes (since app uses anon key)
CREATE POLICY "Allow anon access" ON tasbeeh_progress
  FOR ALL USING (true) WITH CHECK (true);
```

Also expose `getClient()` in `supabase.js` so `tasbeeh.js` can access it:
```javascript
// Add to the return object in supabase.js:
return {
  // ... existing exports ...
  getClient: () => getClient()   // ADD THIS LINE
};
```

---

### 4F — Update `app.js` to Initialize Tasbeeh

**In `switchTab()` function**, add tasbeeh tab handling:
```javascript
// Inside switchTab(), after prayer tab handling:
if (tabName === 'tasbeeh' && typeof tasbeeh !== 'undefined') {
  tasbeeh.refresh();
}
```

**In `init()` function**, initialize tasbeeh on first load:
```javascript
// Add at end of init():
if (typeof tasbeeh !== 'undefined') {
  tasbeeh.init();
}
```

---

### 4G — Add Tasbeeh Progress in Profile Tab

**In `app.html` Profile tab**, add a Tasbeeh stats card between the Personal and App Info cards:
```html
<!-- Tasbeeh Progress Card (in profile tab) -->
<div class="settings-card" id="tasbeehProgressCard">
  <h3 class="settings-title" data-lang-key="tasbeeh_title">Daily Tasbeeh</h3>
  <div class="settings-row">
    <span class="settings-label" data-lang-key="tasbeeh_today">Today</span>
    <span class="settings-value" id="profileTasbeehToday">0 <span data-lang-key="tasbeehs">Tasbeehs</span></span>
  </div>
  <div class="settings-row">
    <span class="settings-label" data-lang-key="tasbeeh_alltime">All Time</span>
    <span class="settings-value" id="profileTasbeehAllTime">0 <span data-lang-key="tasbeehs">Tasbeehs</span></span>
  </div>
</div>
```

**In `app.js`**, update profile stats when tab switches:
```javascript
// Inside switchTab(), when tabName === 'profile':
if (tabName === 'profile' && typeof tasbeeh !== 'undefined') {
  const stats = tasbeeh.getStats();
  const el1   = document.getElementById('profileTasbeehToday');
  const el2   = document.getElementById('profileTasbeehAllTime');
  const lang  = (typeof currentLang !== 'undefined') ? currentLang : 'en';
  const L     = LANGS[lang] || LANGS.en;
  if (el1) el1.innerHTML = `${stats.today} <span style="opacity:0.6;font-size:0.8em">${L.tasbeehs || 'Tasbeehs'}</span>`;
  if (el2) el2.innerHTML = `${stats.allTime} <span style="opacity:0.6;font-size:0.8em">${L.tasbeehs || 'Tasbeehs'}</span>`;
}
```

---

### 4H — Add `tasbeeh.js` Script Tag to `app.html`

```html
<!-- Add BEFORE app.js script tag in app.html -->
<script src="tasbeeh.js"></script>
<script src="app.js"></script>
```

---

## FILE CHANGE SUMMARY

| File | Changes |
|------|---------|
| `index.html` | Fix all "RAMDAN" → "RAMADAN", localStorage key names, new splash screen HTML + JS |
| `app.html` | Fix title, add Tasbeeh nav button, Tasbeeh tab panel, home launch card, profile progress card, `<script src="tasbeeh.js">` |
| `data.js` | No changes needed |
| `timer.js` | No changes needed |
| `langs.js` | Fix "RAMDAN" in strings, fix `made_with` emoji, add all tasbeeh language strings (en + ur + hi) |
| `supabase.js` | Fix key names (ramdan_ → ramadan_), expose `getClient()` in return |
| `prayertimes.js` | No changes needed |
| `app.js` | Add storage key migration snippet, fix key names, add tasbeeh.init() and switchTab tasbeeh handling, profile stats update |
| `style.css` | Add splash screen CSS (Islamic moon), tasbeeh CSS (all screens), profile footer fix |
| `sw.js` | Add `tasbeeh.js` to cache list, bump cache name version |
| `tasbeeh.js` | **NEW FILE** — complete tasbeeh counter logic |
| `manifest.json` | Fix "RAMDAN" → "RAMADAN" |

---

## IMPLEMENTATION ORDER

1. **First:** Fix all "RAMADAN" spelling across all files (quick find-replace)
2. **Second:** Fix profile `made_with` ❤️ emoji (quick 3-line fix)
3. **Third:** Replace splash screen HTML + CSS (isolated change)
4. **Fourth:** Create `tasbeeh.js` (new file)
5. **Fifth:** Add tasbeeh CSS to `style.css`
6. **Sixth:** Add tasbeeh lang strings to `langs.js`
7. **Seventh:** Update `app.html` (nav, panels, home card, script tag)
8. **Eighth:** Update `app.js` (init, switchTab, profile)
9. **Ninth:** Run Supabase SQL schema
10. **Tenth:** Update `sw.js` cache list + version bump
11. **Deploy to Netlify**

---

## DESIGN NOTES & STYLE CONSISTENCY

- **All new UI must use existing color variables:** `#071a12` (bg), `#d4a843` (gold), `#f0c96b` (light gold), Cinzel + Amiri + Poppins fonts
- **Tasbeeh counting screen:** Full dark background, immersive, no distractions
- **Ring animation:** Smooth SVG stroke-dashoffset transition on every tap
- **Tap button:** Large, round, satisfying tactile feel — fills most of the lower half of screen
- **Haptic feedback:** `navigator.vibrate(30)` on every tap for mobile
- **RTL support:** All Arabic text must have `direction: rtl`, Urdu interface must flip layout properly
- **The completion screen** should feel like a genuine celebration — the checkmark draws itself (SVG animation), gold glow, MashaAllah text

---

*Generated from user screenshots, app code analysis, and reference images. All 4 changes are self-contained and non-breaking.*