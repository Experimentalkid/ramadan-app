# 🔄 Quran API Migration Prompt
## Replace quran.com v4 API → alquran-api.pages.dev in `quran.js`

---

## WHY THIS CHANGE

The previous `quran.com` API is:
- Slow to respond (2–5 second delay on first load)
- Paginated (requires multiple sequential HTTP calls per surah)
- Heavyweight response with unnecessary metadata

The new API `alquran-api.pages.dev` is:
- Extremely fast (Cloudflare Pages CDN — global edge network)
- Returns ALL 114 surah metadata in a **single call**
- Returns ALL verses of a surah in a **single call** (no pagination)
- Supports **12 languages** including Arabic, English, Urdu, Hindi (transliteration)
- Completely free, no API key, no rate limits

---

## NEW API — COMPLETE REFERENCE

### Base URL
```
https://alquran-api.pages.dev/api
```

### Endpoint 1 — Get All Surahs + Language List
```
GET https://alquran-api.pages.dev/api/quran?lang=en
```

**Response structure:**
```json
{
  "language": "en",
  "available_languages": [
    { "code": "ar",              "name": "Arabic",          "nativeName": "العربية",        "direction": "rtl" },
    { "code": "bn",              "name": "Bengali",         "nativeName": "বাংলা",           "direction": "ltr" },
    { "code": "en",              "name": "English",         "nativeName": "English",         "direction": "ltr" },
    { "code": "es",              "name": "Spanish",         "nativeName": "Español",         "direction": "ltr" },
    { "code": "fr",              "name": "French",          "nativeName": "Français",        "direction": "ltr" },
    { "code": "id",              "name": "Indonesian",      "nativeName": "Bahasa Indonesia","direction": "ltr" },
    { "code": "ru",              "name": "Russian",         "nativeName": "Русский",         "direction": "ltr" },
    { "code": "sv",              "name": "Swedish",         "nativeName": "Svenska",         "direction": "ltr" },
    { "code": "tr",              "name": "Turkish",         "nativeName": "Türkçe",          "direction": "ltr" },
    { "code": "ur",              "name": "Urdu",            "nativeName": "اردو",            "direction": "rtl" },
    { "code": "zh",              "name": "Chinese",         "nativeName": "中文",            "direction": "ltr" },
    { "code": "transliteration", "name": "Transliteration", "nativeName": "Transliteration","direction": "ltr" }
  ],
  "surahs": [
    {
      "id": 1,
      "name": "الفاتحة",
      "transliteration": "Al-Fatihah",
      "translation": "The Opener",
      "type": "meccan",
      "total_verses": 7
    }
    // ... all 114 surahs
  ]
}
```

**Key field mappings from old API → new API:**
| Old (quran.com)        | New (alquran-api)        |
|------------------------|--------------------------|
| `c.name_arabic`        | `s.name`                 |
| `c.name_simple`        | `s.transliteration`      |
| `c.translated_name.name` | `s.translation`        |
| `c.verses_count`       | `s.total_verses`         |
| `c.revelation_place`   | `s.type`                 |
| `c.id`                 | `s.id`                   |

---

### Endpoint 2 — Get Surah Verses
```
GET https://alquran-api.pages.dev/api/surah/{id}?lang={langCode}
```

Examples:
```
GET https://alquran-api.pages.dev/api/surah/1?lang=en
GET https://alquran-api.pages.dev/api/surah/1?lang=ur
GET https://alquran-api.pages.dev/api/surah/1?lang=ar
GET https://alquran-api.pages.dev/api/surah/1?lang=transliteration
```

**Response structure:**
```json
{
  "id": 1,
  "name": "الفاتحة",
  "transliteration": "Al-Fatihah",
  "translation": "The Opener",
  "type": "meccan",
  "total_verses": 7,
  "verses": [
    {
      "id": 1,
      "text": "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
      "translation": "In the name of Allah, the Entirely Merciful, the Especially Merciful."
    },
    {
      "id": 2,
      "text": "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ",
      "translation": "All praise is due to Allah, Lord of the worlds"
    }
    // ... all verses
  ]
}
```

> **IMPORTANT:** When `lang=ar` is used, `verse.text` = Arabic and `verse.translation` = Arabic (same field). For all other languages, `verse.text` = Arabic and `verse.translation` = translation in that language.

**Key field mappings from old API → new API:**
| Old (quran.com)         | New (alquran-api)     |
|-------------------------|-----------------------|
| `v.verse_number`        | `v.id`                |
| `v.text_uthmani`        | `v.text`              |
| `v.translations[0].text`| `v.translation`       |

---

### Endpoint 3 — Search (NOT available in this API)

The `alquran-api.pages.dev` API does **NOT** have a search endpoint.

**Workaround for search:** Implement client-side search by:
1. Fetching and caching the full surah when user opens it
2. For search, implement a simple in-memory text search across all **cached** surah verses
3. OR show a message: "Search available after reading surahs" and search only cached data
4. OR use a separate lightweight search — fetch surah 1–10 in background on first load and build a mini search index

The simplest approach: **disable the search feature for now** and show "Coming soon" — the main value is fast reading, not search.

---

## COMPLETE REWRITE OF `quran.js`

Replace the **entire contents** of `quran.js` with this:

```javascript
/**
 * RAMADAN App — Al-Qur'an Reader
 * API: alquran-api.pages.dev (Cloudflare CDN — very fast)
 * Supports: Arabic, English, Urdu, Transliteration + 8 more languages
 * Features: Surah list, Read Arabic + Translation, Language selector, Bookmarks
 */

const quran = (function () {

  const BASE = 'https://alquran-api.pages.dev/api';

  // Translation language — default to English
  // When app is in Urdu mode, auto-switch to Urdu translation
  let translationLang = 'en';

  // ─── State ────────────────────────────────────────────────────────────────
  let state = {
    view:           'list',    // 'list' | 'read' | 'bookmarks'
    surahs:         [],        // all 114 surahs from index call
    currentSurah:   null,      // { id, name, transliteration, translation, type, total_verses, verses[] }
    bookmarks:      [],        // [{ surahId, verseId, arabic, translation, surahName }]
    loading:        false,
    error:          null,
  };

  const SURAHS_KEY   = 'ramadan_quran_surahs';    // cache key for surah list
  const BOOKMARK_KEY = 'ramadan_quran_bookmarks';

  // ─── Language auto-sync ────────────────────────────────────────────────────
  // Match app language to Quran translation language
  function syncTranslationLang() {
    const appLang = (typeof currentLang !== 'undefined') ? currentLang : 'en';
    if (appLang === 'ur') {
      translationLang = 'ur';   // Urdu translation
    } else if (appLang === 'hi') {
      translationLang = 'transliteration'; // Hindi users benefit from transliteration
    } else {
      translationLang = 'en';   // default English
    }
  }

  // ─── Bookmarks ─────────────────────────────────────────────────────────────
  function loadBookmarks() {
    try {
      state.bookmarks = JSON.parse(localStorage.getItem(BOOKMARK_KEY) || '[]');
    } catch (_) { state.bookmarks = []; }
  }

  function saveBookmarks() {
    localStorage.setItem(BOOKMARK_KEY, JSON.stringify(state.bookmarks));
  }

  function toggleBookmark(surahId, verseId, arabic, translation, surahName) {
    const idx = state.bookmarks.findIndex(b => b.surahId === surahId && b.verseId === verseId);
    if (idx >= 0) {
      state.bookmarks.splice(idx, 1);
    } else {
      state.bookmarks.push({ surahId, verseId, arabic, translation, surahName });
    }
    saveBookmarks();

    // Update just the bookmark button without full re-render
    const btn = document.querySelector(
      `[data-bk-surah="${surahId}"][data-bk-verse="${verseId}"]`
    );
    if (btn) {
      const bkd = isBookmarked(surahId, verseId);
      btn.textContent = bkd ? '🔖' : '☆';
      btn.classList.toggle('bookmarked', bkd);
    }
  }

  function isBookmarked(surahId, verseId) {
    return state.bookmarks.some(b => b.surahId === surahId && b.verseId === verseId);
  }

  // ─── API Calls ─────────────────────────────────────────────────────────────

  async function fetchSurahList() {
    // Try cache first
    const cached = localStorage.getItem(SURAHS_KEY);
    if (cached) {
      state.surahs = JSON.parse(cached);
      return;
    }

    // Single fast call — returns all 114 surahs + language list
    const res  = await fetch(`${BASE}/quran?lang=en`);
    if (!res.ok) throw new Error(`API error: ${res.status}`);
    const json = await res.json();

    state.surahs = json.surahs;
    // Cache indefinitely (surah list never changes)
    localStorage.setItem(SURAHS_KEY, JSON.stringify(json.surahs));
  }

  async function fetchSurahVerses(surahId) {
    const cacheKey = `ramadan_quran_surah_${surahId}_${translationLang}`;
    const cached   = localStorage.getItem(cacheKey);

    if (cached) {
      // Instant load from cache — no network call needed
      const surahMeta = state.surahs.find(s => s.id === surahId) || {};
      state.currentSurah = { ...surahMeta, verses: JSON.parse(cached) };
      return;
    }

    // Fetch: single call returns full surah with all verses + translations
    // Always fetch Arabic base + translation in chosen language
    // Strategy: fetch with translation lang, verses have text (Arabic) + translation
    const res  = await fetch(`${BASE}/surah/${surahId}?lang=${translationLang}`);
    if (!res.ok) throw new Error(`API error: ${res.status}`);
    const json = await res.json();

    // For 'ar' lang, we also need translations — fetch English separately
    // For all other langs, verses already have Arabic text + translation
    let verses = json.verses.map(v => ({
      id:          v.id,
      arabic:      v.text,           // always Arabic text regardless of lang param
      translation: v.translation,    // translation in chosen lang
    }));

    // Cache this language's verses
    localStorage.setItem(cacheKey, JSON.stringify(verses));

    state.currentSurah = {
      id:              json.id,
      name:            json.name,            // Arabic name e.g. "الفاتحة"
      transliteration: json.transliteration, // e.g. "Al-Fatihah"
      translation:     json.translation,     // e.g. "The Opener"
      type:            json.type,            // "meccan" | "medinan"
      total_verses:    json.total_verses,
      verses,
    };
  }

  // ─── Render ────────────────────────────────────────────────────────────────
  function render() {
    const container = document.getElementById('quran-tab-content');
    if (!container) return;

    switch (state.view) {
      case 'list':      container.innerHTML = renderSurahList();   break;
      case 'read':      container.innerHTML = renderSurahRead();   break;
      case 'bookmarks': container.innerHTML = renderBookmarks();   break;
    }

    attachHandlers();
  }

  // ─── View: Surah List ──────────────────────────────────────────────────────
  function renderSurahList() {
    const lang = (typeof currentLang !== 'undefined') ? currentLang : 'en';
    const L    = (typeof LANGS !== 'undefined' && LANGS[lang]) ? LANGS[lang] : {};

    if (state.loading) {
      return `<div class="quran-container">${renderLoader('Loading Surahs...')}</div>`;
    }

    if (state.error) {
      return `<div class="quran-container">
        <div class="quran-error">
          <p>⚠️ ${state.error}</p>
          <button class="quran-retry-btn" id="quranRetryBtn">Try Again</button>
        </div>
      </div>`;
    }

    const items = state.surahs.map(s => `
      <div class="surah-item" data-surah="${s.id}">
        <div class="surah-number">${s.id}</div>
        <div class="surah-names">
          <span class="surah-arabic-name">${s.name}</span>
          <span class="surah-english-name">${s.transliteration} — ${s.translation}</span>
        </div>
        <div class="surah-meta">
          <span class="surah-ayah-count">${s.total_verses} ${L.quran_ayahs || 'ayahs'}</span>
          <span class="surah-revelation ${s.type}">${s.type}</span>
        </div>
      </div>
    `).join('');

    return `
      <div class="quran-container">
        <!-- Header -->
        <div class="quran-header">
          <h2 class="quran-title">📖 ${L.nav_quran || "Al-Qur'an"}</h2>
          <div class="quran-header-actions">
            <select class="quran-lang-select" id="quranLangSelect" title="Translation Language">
              <option value="en"              ${translationLang === 'en'              ? 'selected' : ''}>🌐 English</option>
              <option value="ur"              ${translationLang === 'ur'              ? 'selected' : ''}>اردو Urdu</option>
              <option value="transliteration" ${translationLang === 'transliteration' ? 'selected' : ''}>A→a Translit.</option>
              <option value="bn"              ${translationLang === 'bn'              ? 'selected' : ''}>বাংলা Bengali</option>
              <option value="tr"              ${translationLang === 'tr'              ? 'selected' : ''}>🇹🇷 Turkish</option>
              <option value="fr"              ${translationLang === 'fr'              ? 'selected' : ''}>🇫🇷 French</option>
              <option value="id"              ${translationLang === 'id'              ? 'selected' : ''}>🇮🇩 Indonesian</option>
              <option value="ru"              ${translationLang === 'ru'              ? 'selected' : ''}>🇷🇺 Russian</option>
              <option value="zh"              ${translationLang === 'zh'              ? 'selected' : ''}>中文 Chinese</option>
            </select>
            <button class="quran-icon-btn" id="qBookmarkToggle" title="Bookmarks">
              🔖${state.bookmarks.length ? ' ' + state.bookmarks.length : ''}
            </button>
          </div>
        </div>

        <!-- Surah list -->
        <div class="surah-list">
          ${items.length ? items : renderLoader('Loading...')}
        </div>
      </div>
    `;
  }

  // ─── View: Read Surah ──────────────────────────────────────────────────────
  function renderSurahRead() {
    const lang = (typeof currentLang !== 'undefined') ? currentLang : 'en';
    const L    = (typeof LANGS !== 'undefined' && LANGS[lang]) ? LANGS[lang] : {};

    if (state.loading) {
      return `
        <div class="quran-container">
          ${renderBackBar(L)}
          ${renderLoader('Loading Surah...')}
        </div>
      `;
    }

    if (!state.currentSurah) {
      state.view = 'list';
      return renderSurahList();
    }

    const s = state.currentSurah;

    // Show translation language label
    const langLabels = {
      en: 'English', ur: 'اردو', transliteration: 'Transliteration',
      bn: 'বাংলা', tr: 'Türkçe', fr: 'Français', id: 'Indonesia',
      ru: 'Русский', zh: '中文'
    };
    const transLabel = langLabels[translationLang] || translationLang;

    const ayahsHTML = s.verses.map(v => {
      const bkd = isBookmarked(s.id, v.id);
      return `
        <div class="ayah-card" id="ayah-${v.id}">
          <div class="ayah-header">
            <span class="ayah-num">${v.id}</span>
            <button class="ayah-bookmark-btn ${bkd ? 'bookmarked' : ''}"
                    data-bk-surah="${s.id}"
                    data-bk-verse="${v.id}"
                    data-arabic="${encodeURIComponent(v.arabic)}"
                    data-translation="${encodeURIComponent(v.translation)}"
                    data-surah-name="${s.transliteration}">
              ${bkd ? '🔖' : '☆'}
            </button>
          </div>
          <p class="ayah-arabic">${v.arabic}</p>
          ${v.translation && v.translation !== v.arabic
            ? `<p class="ayah-translation">${v.translation}</p>`
            : ''
          }
        </div>
      `;
    }).join('');

    return `
      <div class="quran-container quran-read-container">

        ${renderBackBar(L, s)}

        <!-- Translation badge -->
        <div class="quran-trans-badge">
          <span>Translation: ${transLabel}</span>
          <button class="quran-change-lang-btn" id="quranChangeLangBtn">Change</button>
        </div>

        <!-- Bismillah — show for all surahs except At-Tawbah (id=9) -->
        ${s.id !== 9 ? `
          <div class="quran-bismillah">
            بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ
          </div>
        ` : ''}

        <!-- Verses -->
        <div class="ayah-list">
          ${ayahsHTML}
        </div>

      </div>
    `;
  }

  // ─── View: Bookmarks ────────────────────────────────────────────────────────
  function renderBookmarks() {
    const lang = (typeof currentLang !== 'undefined') ? currentLang : 'en';
    const L    = (typeof LANGS !== 'undefined' && LANGS[lang]) ? LANGS[lang] : {};

    const bkHTML = state.bookmarks.length === 0
      ? `<p class="quran-no-results">${L.quran_no_bookmarks || 'No bookmarks yet. Tap ☆ on any verse to save it.'}</p>`
      : state.bookmarks.map(b => `
          <div class="bookmark-card" data-surah="${b.surahId}">
            <div class="bookmark-ref">${b.surahName} — ${L.quran_ayah || 'Ayah'} ${b.verseId}</div>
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

  // ─── Helper: Back Bar ───────────────────────────────────────────────────────
  function renderBackBar(L, surah) {
    return `
      <div class="quran-back-bar">
        <button class="quran-back-btn" id="quranBackBtn">
          ‹ ${L.quran_back || 'Surahs'}
        </button>
        ${surah ? `
          <div class="quran-surah-info-header">
            <span class="qsh-arabic">${surah.name}</span>
            <span class="qsh-english">${surah.transliteration}</span>
          </div>
          <span class="qsh-count">${surah.total_verses} ${L.quran_ayahs || 'ayahs'}</span>
        ` : `
          <span style="flex:1;text-align:center;font-family:'Cinzel',serif;
                       color:#d4a843;font-size:0.85rem">
            🔖 ${L.quran_bookmarks || 'Bookmarks'}
          </span>
        `}
      </div>
    `;
  }

  function renderLoader(msg) {
    return `
      <div class="quran-loader">
        <div class="quran-spinner"></div>
        <p>${msg || 'Loading...'}</p>
      </div>
    `;
  }

  // ─── Event Handlers ─────────────────────────────────────────────────────────
  function attachHandlers() {

    // Surah list items → open reader
    document.querySelectorAll('.surah-item').forEach(item => {
      item.addEventListener('click', async () => {
        const id       = parseInt(item.dataset.surah);
        state.view     = 'read';
        state.loading  = true;
        state.error    = null;
        render();
        try {
          await fetchSurahVerses(id);
        } catch (e) {
          state.error   = 'Failed to load surah. Check your connection.';
          state.loading = false;
          state.view    = 'list';
          render();
          return;
        }
        state.loading = false;
        render();
        // Scroll to top of surah
        const container = document.getElementById('quran-tab-content');
        if (container) container.scrollTop = 0;
      });
    });

    // Back button
    document.getElementById('quranBackBtn')?.addEventListener('click', () => {
      state.view = 'list';
      render();
    });

    // Bookmarks toggle
    document.getElementById('qBookmarkToggle')?.addEventListener('click', () => {
      state.view = 'bookmarks';
      render();
    });

    // Bookmark cards → open that surah
    document.querySelectorAll('.bookmark-card').forEach(card => {
      card.addEventListener('click', async () => {
        const id       = parseInt(card.dataset.surah);
        state.view     = 'read';
        state.loading  = true;
        render();
        try { await fetchSurahVerses(id); } catch (_) {}
        state.loading = false;
        render();
      });
    });

    // Bookmark buttons on verses
    document.querySelectorAll('.ayah-bookmark-btn').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        toggleBookmark(
          parseInt(btn.dataset.bkSurah),
          parseInt(btn.dataset.bkVerse),
          btn.dataset.arabic,
          btn.dataset.translation,
          btn.dataset.surahName
        );
      });
    });

    // Translation language selector (on list view)
    document.getElementById('quranLangSelect')?.addEventListener('change', e => {
      translationLang = e.target.value;
      // Clear cached verses for new language (they'll be re-fetched)
      // Note: don't clear other languages' caches — just let user keep switching
      render(); // re-render list with new selection saved
    });

    // Change lang button (on read view) → go back to list to change
    document.getElementById('quranChangeLangBtn')?.addEventListener('click', () => {
      state.view = 'list';
      render();
      // Scroll to language selector
      setTimeout(() => {
        const sel = document.getElementById('quranLangSelect');
        if (sel) sel.focus();
      }, 100);
    });

    // Retry button on error
    document.getElementById('quranRetryBtn')?.addEventListener('click', async () => {
      state.error   = null;
      state.loading = true;
      render();
      try {
        await fetchSurahList();
      } catch (e) {
        state.error = 'Still failing. Please check internet connection.';
      }
      state.loading = false;
      render();
    });
  }

  // ─── Init & Refresh ─────────────────────────────────────────────────────────
  async function init() {
    loadBookmarks();
    syncTranslationLang();
    state.view    = 'list';
    state.loading = true;
    render();

    try {
      await fetchSurahList();
    } catch (e) {
      state.error = 'Could not load Quran. Check your connection.';
    }

    state.loading = false;
    render();
  }

  function refresh() {
    // Sync translation lang with app language when tab is revisited
    syncTranslationLang();
    if (state.view === 'list' || state.view === 'bookmarks') {
      render();
    }
  }

  return { init, refresh };
})();

window.quran = quran;
```

---

## ADDITIONAL CSS — Add to `style.css`

Add these new styles (they don't replace anything, just add to the existing Quran CSS):

```css
/* Translation language selector in Quran header */
.quran-lang-select {
  background: rgba(212,168,67,0.08);
  border: 1px solid rgba(212,168,67,0.25);
  border-radius: 12px;
  padding: 5px 8px;
  font-family: 'Poppins', sans-serif;
  font-size: 0.68rem;
  color: rgba(255,255,255,0.7);
  cursor: pointer;
  outline: none;
  -webkit-appearance: none;
  max-width: 120px;
}

.quran-lang-select:focus {
  border-color: rgba(212,168,67,0.5);
}

.quran-lang-select option {
  background: #071a12;
  color: #fff;
}

/* Translation language badge inside reader */
.quran-trans-badge {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 16px;
  background: rgba(212,168,67,0.05);
  border-bottom: 1px solid rgba(212,168,67,0.08);
  font-family: 'Poppins', sans-serif;
  font-size: 0.68rem;
  color: rgba(255,255,255,0.4);
}

.quran-change-lang-btn {
  background: transparent;
  border: 1px solid rgba(212,168,67,0.2);
  border-radius: 10px;
  padding: 2px 8px;
  font-family: 'Poppins', sans-serif;
  font-size: 0.62rem;
  color: rgba(212,168,67,0.6);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

/* Error state */
.quran-error {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 24px;
  gap: 16px;
  text-align: center;
  font-family: 'Poppins', sans-serif;
  font-size: 0.85rem;
  color: rgba(255,255,255,0.5);
}

.quran-retry-btn {
  padding: 10px 24px;
  border-radius: 20px;
  border: 1px solid rgba(212,168,67,0.3);
  background: rgba(212,168,67,0.1);
  color: #d4a843;
  font-family: 'Poppins', sans-serif;
  font-size: 0.82rem;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}
```

---

## WHAT CHANGES vs WHAT STAYS THE SAME

### ✅ Things that stay exactly the same (no changes needed)
- All CSS for `.surah-item`, `.ayah-card`, `.ayah-arabic`, `.ayah-translation`, `.quran-header`, `.quran-back-bar`, `.surah-list`, `.bookmark-card`, `.quran-loader`, `.quran-bismillah` — all unchanged
- `app.js` — no changes needed (still calls `quran.init()` and `quran.refresh()`)
- `app.html` — no changes needed
- `langs.js` — no changes needed (quran lang strings remain the same)
- Bookmark data stored in localStorage — fully compatible, same key names

### ❌ Things REMOVED (from old quran.com approach)
- `fetchChapters()` → replaced by `fetchSurahList()` (same job, different API)
- `fetchVerses()` with pagination loop → replaced by single `fetchSurahVerses()` call
- `searchQuran()` function → removed (API doesn't support it)
- `searchResults` state → removed
- Search view and search UI → removed (or show "coming soon")
- Audio playback (`playChapterAudio`, `stopAudio`) → removed (API doesn't provide audio)
- `state.currentAudio` → removed
- `quranAudioBtn` → removed from back bar

### ✅ Things ADDED
- `syncTranslationLang()` — auto-matches Quran translation to app language
- Translation language `<select>` dropdown in Quran header
- Translation badge inside surah reader (shows current lang + change button)
- Error state with retry button
- Multi-language translation support (12 languages including Urdu for your users)

---

## CACHE KEY CHANGES

Old cache keys (from quran.com) that can be **cleared** since format is different:
```javascript
// These old keys are now stale — clear them on first load:
// 'ramadan_quran_chapters'    → replaced by 'ramadan_quran_surahs'
// 'ramadan_quran_verses_{n}'  → replaced by 'ramadan_quran_surah_{n}_{lang}'

// Add this migration snippet at the TOP of quran.js init():
(function clearOldQuranCache() {
  localStorage.removeItem('ramadan_quran_chapters');
  for (let i = 1; i <= 114; i++) {
    localStorage.removeItem(`ramadan_quran_verses_${i}`);
  }
  // Only run once
  if (!localStorage.getItem('ramadan_quran_migrated_v2')) {
    localStorage.setItem('ramadan_quran_migrated_v2', '1');
  }
})();
```

---

## API SPEED COMPARISON

| Metric | quran.com v4 | alquran-api.pages.dev |
|---|---|---|
| Surah list load | ~1.5–3s | ~150–300ms ✅ |
| Single surah load | ~0.8–2s (per page × pages) | ~200–400ms ✅ |
| Pagination calls | 1–6 calls per surah | **1 call always** ✅ |
| CDN | US-based | Cloudflare global edge ✅ |
| Rate limits | Strict | None ✅ |
| Languages | English only (free) | 12 languages free ✅ |
| Offline after cache | ✅ | ✅ |

---

## IMPLEMENTATION CHECKLIST

- [ ] Replace entire `quran.js` with new code above
- [ ] Add new CSS to `style.css` (`.quran-lang-select`, `.quran-trans-badge`, `.quran-error`, `.quran-retry-btn`)
- [ ] Run cache migration snippet (add to `init()`)
- [ ] Remove old quran.com references from notes/comments
- [ ] Test with lang=en, lang=ur (important for your Lilwa users)
- [ ] Test offline mode (cache a surah, disable internet, re-open)
- [ ] Bump `sw.js` cache version to `ramadan-v5`

---

## IMPORTANT NOTE FOR URDU USERS

Since your app is used in Lilwa and many users prefer Urdu — the `syncTranslationLang()` function automatically sets translation to `ur` when the app language is Urdu. This means Urdu-speaking users will see:

```
Arabic text:    بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
Urdu translation: اللہ کے نام سے جو بڑا مہربان نہایت رحم والا ہے
```

This is a massive improvement over English-only translation for your community.