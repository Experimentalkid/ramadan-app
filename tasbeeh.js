/**
 * RAMADAN - Tasbeeh Counter
 * Guided dhikr counter: SubhanAllah×33, Alhamdulillah×33, AllahuAkbar×33, La ilaha illallah×1
 * Saves progress to localStorage + Supabase
 */

const tasbeeh = (function () {

    // ─── Dhikr Sequence ───────────────────────────────────────────────────────
    const DHIKR_SEQUENCE = [
        {
            id: 'subhanallah',
            arabic: 'سُبْحَانَ اللّٰهِ',
            transliteration: 'SubhanAllah',
            meaning_key: 'dhikr_subhanallah_meaning',
            target: 33,
            color: '#2ecc71',
            colorDark: '#27ae60'
        },
        {
            id: 'alhamdulillah',
            arabic: 'اَلْحَمْدُ لِلّٰهِ',
            transliteration: 'Alhamdulillah',
            meaning_key: 'dhikr_alhamdulillah_meaning',
            target: 33,
            color: '#3498db',
            colorDark: '#2980b9'
        },
        {
            id: 'allahuakbar',
            arabic: 'اَللّٰهُ أَكْبَرُ',
            transliteration: 'Allahu Akbar',
            meaning_key: 'dhikr_allahuakbar_meaning',
            target: 33,
            color: '#9b59b6',
            colorDark: '#8e44ad'
        },
        {
            id: 'lailaha',
            arabic: 'لَا إِلٰهَ إِلَّا اللّٰهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلٰى كُلِّ شَيْءٍ قَدِيرٌ',
            transliteration: "La ilaha illallahu wahdahu la sharika lahu, lahul-mulku wa lahul-hamdu wa Huwa 'ala kulli shay'in Qadir",
            meaning_key: 'dhikr_lailaha_meaning',
            target: 1,
            color: '#d4a843',
            colorDark: '#b8922e'
        }
    ];

    // ─── State ────────────────────────────────────────────────────────────────
    let state = {
        phase: 'welcome',
        currentDhikrIndex: 0,
        currentCount: 0,
        totalToday: 0,
        allTimeTotal: 0,
        sessionCounts: [0, 0, 0, 0],
    };

    const STORAGE_KEY = 'ramadan_tasbeeh_data';

    // ─── Persistence ──────────────────────────────────────────────────────────

    function loadProgress() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return;
            const saved = JSON.parse(raw);
            const today = timer.getISTDateString();
            state.allTimeTotal = saved.allTimeTotal || 0;
            state.totalToday = (saved.lastDate === today) ? (saved.totalToday || 0) : 0;
        } catch (e) {
            console.warn('Tasbeeh load error', e);
        }
    }

    function saveProgress() {
        const today = timer.getISTDateString();
        const data = {
            lastDate: today,
            totalToday: state.totalToday,
            allTimeTotal: state.allTimeTotal
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        saveToSupabase(data).catch(e => console.warn('Supabase tasbeeh save failed:', e));
    }

    async function saveToSupabase(data) {
        const deviceId = localStorage.getItem('ramadan_device_id');
        if (!deviceId) return;
        if (typeof supabase !== 'undefined' && supabase.getClient && supabase.getClient()) {
            const client = supabase.getClient();
            await client.from('tasbeeh_progress').upsert({
                device_id: deviceId,
                total_today: data.totalToday,
                all_time_total: data.allTimeTotal,
                last_date: data.lastDate,
                updated_at: new Date().toISOString()
            }, { onConflict: 'device_id' });
        }
    }

    // ─── Rendering ────────────────────────────────────────────────────────────

    function render() {
        const container = document.getElementById('tasbeeh-tab-content');
        if (!container) return;

        const lang = (typeof currentLang !== 'undefined') ? currentLang : 'en';
        const L = LANGS[lang] || LANGS.en;

        switch (state.phase) {
            case 'welcome': container.innerHTML = renderWelcome(L); break;
            case 'bismillah': container.innerHTML = renderBismillah(L); break;
            case 'counting': container.innerHTML = renderCounting(L); break;
            case 'complete': container.innerHTML = renderComplete(L); break;
        }

        attachHandlers();
    }

    // ─── Phase: Welcome ───────────────────────────────────────────────────────
    function renderWelcome(L) {
        return `
      <div class="tasbeeh-welcome">
        <div class="tasbeeh-header">
          <div class="tasbeeh-beads-icon">📿</div>
          <h2 class="tasbeeh-title">${L.tasbeeh_title || 'Daily Tasbeeh'}</h2>
          <p class="tasbeeh-hadith">${L.tasbeeh_hadith || '"Glory be to Allah, All praise is due to Allah, Allah is the Greatest"'}</p>
          <p class="tasbeeh-hadith-ref">— ${L.tasbeeh_hadith_ref || 'Sahih Muslim 597'}</p>
        </div>
        <div class="tasbeeh-stats-row">
          <div class="tasbeeh-stat-box">
            <span class="tasbeeh-stat-num">${state.totalToday}</span>
            <span class="tasbeeh-stat-label">${L.tasbeeh_today || 'Today'}</span>
          </div>
          <div class="tasbeeh-stat-divider"></div>
          <div class="tasbeeh-stat-box">
            <span class="tasbeeh-stat-num">${state.allTimeTotal}</span>
            <span class="tasbeeh-stat-label">${L.tasbeeh_alltime || 'All Time'}</span>
          </div>
        </div>
        <div class="tasbeeh-sequence-preview">
          ${DHIKR_SEQUENCE.map(d => `
            <div class="tasbeeh-preview-item">
              <span class="preview-dot" style="background:${d.color}"></span>
              <span class="preview-arabic">${d.transliteration}</span>
              <span class="preview-count">×${d.target}</span>
            </div>
          `).join('')}
        </div>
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
        const dhikr = DHIKR_SEQUENCE[state.currentDhikrIndex];
        const count = state.currentCount;
        const target = dhikr.target;
        const progress = target > 0 ? (count / target) : 0;

        const radius = 110;
        const circumference = 2 * Math.PI * radius;
        const strokeDash = circumference - (progress * circumference);

        const dots = DHIKR_SEQUENCE.map((d, i) => `
      <span class="dhikr-dot ${i === state.currentDhikrIndex ? 'active' : ''} ${i < state.currentDhikrIndex ? 'done' : ''}"
            style="${i === state.currentDhikrIndex ? `background:${dhikr.color}` : ''}">
      </span>
    `).join('');

        return `
      <div class="tasbeeh-counting" style="--dhikr-color:${dhikr.color}; --dhikr-color-dark:${dhikr.colorDark}">
        <div class="tasbeeh-top-bar">
          <button class="tasbeeh-back-btn" id="tasbeehBackBtn">‹</button>
          <div class="dhikr-dots">${dots}</div>
          <div style="width:36px"></div>
        </div>
        <div class="dhikr-text-card">
          <div class="dhikr-arabic-main">${dhikr.arabic}</div>
          <div class="dhikr-transliteration" style="color:${dhikr.color}">${dhikr.transliteration}</div>
          <div class="dhikr-meaning">${L[dhikr.meaning_key] || ''}</div>
        </div>
        <div class="tasbeeh-ring-container">
          <svg class="tasbeeh-ring" viewBox="0 0 260 260">
            <defs>
              <filter id="ringGlow">
                <feGaussianBlur stdDeviation="4" result="blur"/>
                <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
              </filter>
            </defs>
            <circle cx="130" cy="130" r="${radius}" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="12"/>
            <circle cx="130" cy="130" r="${radius}" fill="none" stroke="${dhikr.color}" stroke-width="12"
                    stroke-linecap="round" stroke-dasharray="${circumference}" stroke-dashoffset="${strokeDash}"
                    transform="rotate(-90 130 130)" filter="url(#ringGlow)"
                    class="progress-ring-arc" style="transition: stroke-dashoffset 0.3s ease"/>
            <text x="130" y="118" text-anchor="middle" font-family="Cinzel, serif" font-size="52" font-weight="700"
                  fill="${dhikr.color}" class="ring-count-text">${count}</text>
            <text x="130" y="150" text-anchor="middle" font-family="Poppins, sans-serif" font-size="14"
                  fill="rgba(255,255,255,0.4)">of ${target}</text>
          </svg>
        </div>
        <button class="tasbeeh-tap-btn" id="tasbeehTapBtn"
                style="background: radial-gradient(circle, ${dhikr.color}, ${dhikr.colorDark})">
          <span class="tap-label">${L.tap_to_count || 'Tap to'}</span>
          <span class="tap-count-word">${L.count_word || 'Count'}</span>
        </button>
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
        const startBtn = document.getElementById('tasbeehStartBtn');
        if (startBtn) {
            startBtn.addEventListener('click', () => {
                state.phase = 'bismillah';
                state.currentDhikrIndex = 0;
                state.currentCount = 0;
                state.sessionCounts = [0, 0, 0, 0];
                render();
            });
        }

        const bismillahBtn = document.getElementById('bismillahOkBtn');
        if (bismillahBtn) {
            bismillahBtn.addEventListener('click', () => {
                state.phase = 'counting';
                render();
            });
        }

        const tapBtn = document.getElementById('tasbeehTapBtn');
        if (tapBtn) {
            tapBtn.addEventListener('click', handleTap);
        }

        const backBtn = document.getElementById('tasbeehBackBtn');
        if (backBtn) {
            backBtn.addEventListener('click', () => {
                if (confirm('Reset current Tasbeeh?')) {
                    state.phase = 'welcome';
                    render();
                }
            });
        }

        const newBtn = document.getElementById('tasbeehNewBtn');
        if (newBtn) {
            newBtn.addEventListener('click', () => {
                state.phase = 'bismillah';
                state.currentDhikrIndex = 0;
                state.currentCount = 0;
                state.sessionCounts = [0, 0, 0, 0];
                render();
            });
        }

        const homeBtn = document.getElementById('tasbeehHomeBtn');
        if (homeBtn) {
            homeBtn.addEventListener('click', () => {
                state.phase = 'welcome';
                render();
            });
        }
    }

    function handleTap() {
        if (state.phase !== 'counting') return;

        const dhikr = DHIKR_SEQUENCE[state.currentDhikrIndex];
        state.currentCount++;
        state.sessionCounts[state.currentDhikrIndex]++;

        if ('vibrate' in navigator) navigator.vibrate(30);

        const tapBtn = document.getElementById('tasbeehTapBtn');
        if (tapBtn) {
            tapBtn.classList.add('tapped');
            setTimeout(() => tapBtn.classList.remove('tapped'), 150);
        }

        const countText = document.querySelector('.ring-count-text');
        if (countText) countText.textContent = state.currentCount;

        const arc = document.querySelector('.progress-ring-arc');
        if (arc) {
            const radius = 110;
            const circumference = 2 * Math.PI * radius;
            const progress = state.currentCount / dhikr.target;
            arc.setAttribute('stroke-dashoffset', circumference - (progress * circumference));
        }

        const msgEl = document.getElementById('tasbeehMsg');
        if (msgEl) {
            const lang = (typeof currentLang !== 'undefined') ? currentLang : 'en';
            const L = LANGS[lang] || LANGS.en;
            if (state.currentCount === Math.floor(dhikr.target / 2)) {
                msgEl.textContent = L.halfway_msg || 'Halfway there! 🌙';
                msgEl.classList.add('visible');
                setTimeout(() => msgEl.classList.remove('visible'), 1500);
            }
        }

        if (state.currentCount >= dhikr.target) {
            setTimeout(() => advanceDhikr(), 400);
        }
    }

    function advanceDhikr() {
        const nextIndex = state.currentDhikrIndex + 1;
        if (nextIndex >= DHIKR_SEQUENCE.length) {
            state.totalToday++;
            state.allTimeTotal++;
            state.phase = 'complete';
            saveProgress();
            render();
        } else {
            state.currentDhikrIndex = nextIndex;
            state.currentCount = 0;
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
        if (state.phase === 'welcome' || state.phase === 'complete') {
            loadProgress();
            render();
        } else {
            render();
        }
    }

    return { init, refresh, getStats: () => ({ today: state.totalToday, allTime: state.allTimeTotal }) };
})();

window.tasbeeh = tasbeeh;
