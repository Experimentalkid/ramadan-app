/**
 * RAMADAN App — Al-Qur'an Reader
 * API: al-quran-api-production.up.railway.app (your own Railway API)
 * Supports: Arabic, English, Urdu, French, Turkish, Indonesian
 * Features: Surah list, Read Arabic + Translation, Language selector, Bookmarks
 */

const quran = (function () {

  const BASE = 'https://al-quran-api-production.up.railway.app/api';

  // Translation language — default to English
  let translationLang = 'english';

  // ─── State ────────────────────────────────────────────────────────────────
  let state = {
    view:           'list',    // 'list' | 'read' | 'bookmarks'
    surahs:         [],        // all 114 surahs from index call
    currentSurah:   null,      // { id, name, transliteration, translation, type, total_verses, verses[] }
    bookmarks:      [],        // [{ surahId, verseId, arabic, translation, surahName }]
    loading:        false,
    error:          null,
  };

  const SURAHS_KEY   = 'ramadan_quran_surahs_v3';    // cache key for surah list (v3 = new API)
  const BOOKMARK_KEY = 'ramadan_quran_bookmarks';

  // ─── Cache migration (run once) ────────────────────────────────────────────
  (function clearOldQuranCache() {
    if (localStorage.getItem('ramadan_quran_migrated_v3')) return;
    // Clear old API caches
    localStorage.removeItem('ramadan_quran_surahs');
    localStorage.removeItem('ramadan_quran_chapters');
    for (let i = 1; i <= 114; i++) {
      localStorage.removeItem(`ramadan_quran_verses_${i}`);
      localStorage.removeItem(`ramadan_quran_surah_${i}_en`);
      localStorage.removeItem(`ramadan_quran_surah_${i}_ur`);
      localStorage.removeItem(`ramadan_quran_surah_${i}_transliteration`);
      localStorage.removeItem(`ramadan_quran_surah_${i}_fr`);
      localStorage.removeItem(`ramadan_quran_surah_${i}_tr`);
      localStorage.removeItem(`ramadan_quran_surah_${i}_id`);
    }
    // Migrate old bookmarks format if needed
    try {
      const raw = localStorage.getItem(BOOKMARK_KEY);
      if (raw) {
        const old = JSON.parse(raw);
        if (old.length && old[0].chapter !== undefined) {
          const migrated = old.map(b => ({
            surahId:     b.chapter,
            verseId:     b.verse,
            arabic:      b.arabic,
            translation: b.translation,
            surahName:   b.chapterName
          }));
          localStorage.setItem(BOOKMARK_KEY, JSON.stringify(migrated));
        }
      }
    } catch (_) {}
    localStorage.setItem('ramadan_quran_migrated_v3', '1');
  })();

  // ─── Language mapping ──────────────────────────────────────────────────────
  // Map old lang codes → your Railway API lang names
  const LANG_MAP = {
    'en':              'english',
    'ur':              'urdu',
    'fr':              'french',
    'tr':              'turkish',
    'id':              'indonesian',
    'transliteration': 'english', // fallback — your API doesn't have transliteration
    'english':         'english',
    'urdu':            'urdu',
    'french':          'french',
    'turkish':         'turkish',
    'indonesian':      'indonesian',
  };

  function toApiLang(lang) {
    return LANG_MAP[lang] || 'english';
  }

  // ─── Language auto-sync ────────────────────────────────────────────────────
  function syncTranslationLang() {
    const appLang = (typeof currentLang !== 'undefined') ? currentLang : 'en';
    if (appLang === 'ur') {
      translationLang = 'urdu';
    } else {
      translationLang = 'english';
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

    // GET /api/surah — returns { success, total, data: [...114 surahs] }
    const res  = await fetch(`${BASE}/surah`);
    if (!res.ok) throw new Error(`API error: ${res.status}`);
    const json = await res.json();

    // Map Railway API response → internal format
    // Railway returns: { number, name (Arabic), englishName, englishNameTranslation, numberOfAyahs, revelationType }
    state.surahs = json.data.map(s => ({
      id:              s.number,
      name:            s.name,                      // Arabic: "سُورَةُ ٱلْفَاتِحَةِ"
      transliteration: s.englishName,               // "Al-Faatiha"
      translation:     s.englishNameTranslation,    // "The Opening"
      type:            s.revelationType.toLowerCase(), // "meccan" | "medinan"
      total_verses:    s.numberOfAyahs,
    }));

    localStorage.setItem(SURAHS_KEY, JSON.stringify(state.surahs));
  }

  async function fetchSurahVerses(surahId) {
    const apiLang   = toApiLang(translationLang);
    const cacheKey  = `ramadan_quran_v3_${surahId}_${apiLang}`;
    const cached    = localStorage.getItem(cacheKey);

    if (cached) {
      const surahMeta = state.surahs.find(s => s.id === surahId) || {};
      state.currentSurah = { ...surahMeta, verses: JSON.parse(cached) };
      return;
    }

    // Fetch Arabic ayahs
    const arabicRes = await fetch(`${BASE}/ayah/surah/${surahId}`);
    if (!arabicRes.ok) throw new Error(`API error: ${arabicRes.status}`);
    const arabicJson = await arabicRes.json();

    // Fetch translation in chosen language
    const transRes  = await fetch(`${BASE}/translation/${surahId}/${apiLang}`);
    if (!transRes.ok) throw new Error(`Translation API error: ${transRes.status}`);
    const transJson = await transRes.json();

    // Merge Arabic + translation
    // arabicJson.data = [{ numberInSurah, text, ... }]
    // transJson.data.ayahs = [{ numberInSurah, text (translation), ... }]
    const transMap = {};
    if (transJson.data && transJson.data.ayahs) {
      transJson.data.ayahs.forEach(a => {
        transMap[a.numberInSurah] = a.text;
      });
    }

    const verses = arabicJson.data.map(a => ({
      id:          a.numberInSurah,
      arabic:      a.text,
      translation: transMap[a.numberInSurah] || '',
    }));

    localStorage.setItem(cacheKey, JSON.stringify(verses));

    const surahMeta = state.surahs.find(s => s.id === surahId) || {};
    state.currentSurah = {
      ...surahMeta,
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
              <option value="english"     ${translationLang === 'english'     ? 'selected' : ''}>🌐 English</option>
              <option value="urdu"        ${translationLang === 'urdu'        ? 'selected' : ''}>اردو Urdu</option>
              <option value="french"      ${translationLang === 'french'      ? 'selected' : ''}>🇫🇷 French</option>
              <option value="turkish"     ${translationLang === 'turkish'     ? 'selected' : ''}>🇹🇷 Turkish</option>
              <option value="indonesian"  ${translationLang === 'indonesian'  ? 'selected' : ''}>🇮🇩 Indonesian</option>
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

    const langLabels = {
      english: 'English', urdu: 'اردو', french: 'Français',
      turkish: 'Türkçe', indonesian: 'Indonesia',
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
        const container = document.getElementById('quran-tab-content');
        if (container) container.scrollTop = 0;
      });
    });

    document.getElementById('quranBackBtn')?.addEventListener('click', () => {
      state.view = 'list';
      render();
    });

    document.getElementById('qBookmarkToggle')?.addEventListener('click', () => {
      state.view = 'bookmarks';
      render();
    });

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

    document.getElementById('quranLangSelect')?.addEventListener('change', e => {
      translationLang = e.target.value;
      render();
    });

    document.getElementById('quranChangeLangBtn')?.addEventListener('click', () => {
      state.view = 'list';
      render();
      setTimeout(() => {
        const sel = document.getElementById('quranLangSelect');
        if (sel) sel.focus();
      }, 100);
    });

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
    syncTranslationLang();
    if (state.view === 'list' || state.view === 'bookmarks') {
      render();
    }
  }

  return { init, refresh };
})();

window.quran = quran;
