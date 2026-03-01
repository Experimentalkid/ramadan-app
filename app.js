/**
 * RAMADAN - Main Application Logic
 * Handles UI interactions, tab switching, and app initialization
 */

// One-time migration: rename old localStorage keys
(function migrateStorageKeys() {
  const migrations = [
    ['ramdan_user_name', 'ramadan_user_name'],
    ['ramdan_device_id', 'ramadan_device_id'],
    ['ramdan_notif_5min', 'ramadan_notif_5min'],
    ['ramdan_notif_exact', 'ramadan_notif_exact'],
    ['ramdan_notif_asked', 'ramadan_notif_asked'],
    ['ramdan_notif_scheduled_date', 'ramadan_notif_scheduled_date'],
  ];
  migrations.forEach(([oldKey, newKey]) => {
    const val = localStorage.getItem(oldKey);
    if (val !== null && localStorage.getItem(newKey) === null) {
      localStorage.setItem(newKey, val);
      localStorage.removeItem(oldKey);
    }
  });
})();

const app = (function () {
  let currentTab = 'home';

  /**
   * Load user name from localStorage or redirect to login
   * @returns {Promise<string>}
   */
  async function loadUserName() {
    let name = localStorage.getItem("ramadan_user_name");

    if (!name) {
      window.location.href = "index.html";
      return "User";
    }

    applyUserName(name);
    return name;
  }

  /**
   * Apply user name to all elements with data-user-name or specific IDs
   * @param {string} name 
   */
  function applyUserName(name) {
    const headerName = document.getElementById('headerUserName');
    const profileName = document.getElementById('profileName');
    const displayName = document.getElementById('displayUserName');
    const greetingName = document.getElementById('greeting-name');

    if (headerName) headerName.textContent = name;
    if (profileName) profileName.textContent = name;
    if (displayName) displayName.textContent = name;
    if (greetingName) greetingName.textContent = name;
  }

  /**
   * Get user name from storage
   * @returns {string}
   */
  function getUserName() {
    return localStorage.getItem("ramadan_user_name") || "User";
  }

  /**
   * Hide main content sections (used during pre/post Ramadan and Eid)
   */
  function hideSections() {
    const ids = ['progressCard', 'countdownSection', 'suhurCountdownSection', 'timingCards', 'scheduleSection'];
    ids.forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.display = 'none';
    });
  }

  /**
   * Initialize navigation tabs
   */
  function initTabs() {
    const navButtons = document.querySelectorAll('.nav-btn');

    navButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const tabName = btn.dataset.tab;
        switchTab(tabName);
      });
    });
  }

  /**
   * Switch to specified tab
   * @param {string} tabName 
   */
  function switchTab(tabName) {
    if (tabName === currentTab && document.getElementById('tab-' + tabName).style.display !== 'none') return;

    const navButtons = document.querySelectorAll('.nav-btn');
    const panels = document.querySelectorAll('.tab-panel');

    navButtons.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tabName);
    });

    panels.forEach(panel => {
      panel.style.display = 'none';
    });

    const selectedPanel = document.getElementById('tab-' + tabName);
    if (selectedPanel) {
      selectedPanel.style.display = 'block';
    }

    currentTab = tabName;

    if (tabName === 'home' && !timer.isEidDay()) {
      timer.startCountdown();
    } else if (tabName === 'home') {
      timer.stopCountdown();
    }

    // Init prayer times when prayer tab is opened
    if (tabName === 'prayer' && typeof initPrayerTimes === 'function') {
      initPrayerTimes();
    }

    // Init tasbeeh when tasbeeh tab is opened
    if (tabName === 'tasbeeh' && typeof tasbeeh !== 'undefined') {
      tasbeeh.refresh();
    }

    // Refresh quran tab when opened
    if (tabName === 'quran' && typeof quran !== 'undefined') {
      quran.refresh();
    }

    // Update profile stats when profile tab is opened
    if (tabName === 'profile' && typeof tasbeeh !== 'undefined') {
      const stats = tasbeeh.getStats();
      const el1 = document.getElementById('profileTasbeehToday');
      const el2 = document.getElementById('profileTasbeehAllTime');
      const lang = (typeof currentLang !== 'undefined') ? currentLang : 'en';
      const L = LANGS[lang] || LANGS.en;
      if (el1) el1.innerHTML = `${stats.today} <span style="opacity:0.6;font-size:0.8em">${L.tasbeehs || 'Tasbeehs'}</span>`;
      if (el2) el2.innerHTML = `${stats.allTime} <span style="opacity:0.6;font-size:0.8em">${L.tasbeehs || 'Tasbeehs'}</span>`;
    }
  }

  /**
   * Render progress card with proper placeholders
   */
  function renderProgressCard() {
    const todayEntry = timer.getTodayEntry();
    if (!todayEntry) return;

    const day = todayEntry.day;
    const daysRemaining = 30 - day;
    const lang = currentLang || 'en';

    const dayText = (LANGS[lang].day_of || "Day {day} of 30").replace("{day}", day);
    const remainingText = (LANGS[lang].days_remaining || "{days} days remaining").replace("{days}", daysRemaining);

    const progressDayText = document.getElementById("progress-day-text");
    const progressRemainingText = document.getElementById("progress-remaining-text");
    const progressBarFill = document.getElementById("progress-bar-fill");

    if (progressDayText) progressDayText.textContent = dayText;
    if (progressRemainingText) progressRemainingText.textContent = remainingText;

    const percent = (day / 30) * 100;
    if (progressBarFill) progressBarFill.style.width = percent + "%";

    // Update Eid countdown pulse
    const eidCountdownPulse = document.getElementById('eidCountdownPulse');
    if (day >= 25) {
      const daysUntilEid = 30 - day + 1;
      if (eidCountdownPulse) {
        eidCountdownPulse.textContent = `Eid in ${daysUntilEid} days! 🎉`;
        eidCountdownPulse.style.display = 'block';
      }
    } else if (eidCountdownPulse) {
      eidCountdownPulse.style.display = 'none';
    }
  }

  /**
   * Update progress card with current Ramadan status
   */
  function updateProgressCard() {
    const progressTitle = document.getElementById('progressTitle');

    if (!progressTitle) return;

    const today = timer.getTodayEntry();

    if (timer.isEidDay()) {
      showEidScreen();
      return;
    }

    if (!today) {
      hideSections();
      if (timer.getISTDateString() < RAMADAN_START_DATE) {
        document.getElementById('preRamadanMessage').style.display = 'block';
      } else {
        document.getElementById('postEidMessage').style.display = 'block';
      }
      return;
    }

    // Use renderProgressCard for proper placeholder replacement
    renderProgressCard();
  }

  /**
   * Update today's timing cards
   */
  function updateTimingCards() {
    const today = timer.getTodayEntry();
    const suhurTimeEl = document.getElementById('suhurTimeCard');
    const iftarTimeEl = document.getElementById('iftarTimeCard');

    if (!today) return;

    // Hardcode: Suhur always AM, Iftar always PM
    const suhurFormatted = timer.formatTimeForCard(today.sahri, false);
    const iftarFormatted = timer.formatTimeForCard(today.iftar, true);

    if (suhurTimeEl) {
      suhurTimeEl.textContent = `${suhurFormatted.hours}:${String(suhurFormatted.minutes).padStart(2, '0')}`;
    }

    if (iftarTimeEl) {
      iftarTimeEl.textContent = `${iftarFormatted.hours}:${String(iftarFormatted.minutes).padStart(2, '0')}`;
    }

    // Update countdown time labels
    updateCountdownTimePlaceholders();
  }

  /**
   * Update countdown time labels with translations
   */
  function updateCountdownTimePlaceholders() {
    const today = timer.getTodayEntry();
    if (!today) return;

    const iftarTimeLabel = document.getElementById('iftarTimeLabel');
    const suhurTimeLabel = document.getElementById('suhurTimeLabel');

    if (iftarTimeLabel) {
      const timeStr = timer.formatTimeForCard(today.iftar, true).formatted;
      iftarTimeLabel.textContent = timeStr;
    }

    if (suhurTimeLabel) {
      const timeStr = timer.formatTimeForCard(today.sahri, false).formatted;
      suhurTimeLabel.textContent = timeStr;
    }
  }

  /**
   * Build the schedule table
   */
  function buildScheduleTable() {
    const tbody = document.getElementById('scheduleBody');
    if (!tbody) return;

    const todayStr = timer.getISTDateString();
    const todayBadge = t('today_badge');

    tbody.innerHTML = ramadanData.map(entry => {
      const isToday = entry.date === todayStr;
      const isPast = entry.date < todayStr;

      let rowClass = '';
      if (isToday) rowClass = 'today';
      else if (isPast) rowClass = 'past';

      const suhurFmt = timer.formatTimeForCard(entry.sahri, false);
      const iftarFmt = timer.formatTimeForCard(entry.iftar, true);

      return `
        <tr class="${rowClass}">
          <td class="day-num">
            ${entry.day}
            ${isToday ? `<span class="today-badge">${todayBadge}</span>` : ''}
          </td>
          <td class="date-text">${entry.dayName}</td>
          <td>${suhurFmt.formatted}</td>
          <td>${iftarFmt.formatted}</td>
        </tr>
      `;
    }).join('');
  }

  /**
   * Show Eid celebration screen
   */
  function showEidScreen() {
    const homeTab = document.getElementById('homeTab');
    const eidScreen = document.getElementById('eidScreen');

    if (homeTab) homeTab.style.display = 'none';
    if (eidScreen) {
      eidScreen.classList.add('visible');
      initEidConfetti();
    }
    hideSections();

    const eidMessage = document.getElementById('eidMessage');
    if (eidMessage) {
      eidMessage.textContent = `${getUserName()}, you completed Ramadan! 🌙`;
    }
  }

  /**
   * Initialize Eid confetti animation
   */
  function initEidConfetti() {
    const canvas = document.getElementById('eidCanvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    const particles = [];
    const numParticles = 80;

    for (let i = 0; i < numParticles; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 4 + 1,
        speedY: Math.random() * 1 + 0.5,
        speedX: (Math.random() - 0.5) * 0.5,
        color: Math.random() > 0.5 ? '#d4a843' : '#f0c96b',
        opacity: Math.random()
      });
    }

    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles.forEach(p => {
        p.y -= p.speedY;
        p.x += p.speedX;
        p.opacity += 0.01;

        if (p.y < -10) {
          p.y = canvas.height + 10;
          p.x = Math.random() * canvas.width;
        }

        if (p.opacity > 1) p.opacity = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.opacity;
        ctx.fill();
        ctx.globalAlpha = 1;
      });

      requestAnimationFrame(animate);
    }

    animate();
  }

  /**
   * Initialize accordion functionality
   */
  function initAccordions() {
    const accordionHeaders = document.querySelectorAll('.accordion-header');

    accordionHeaders.forEach(header => {
      header.addEventListener('click', () => {
        const card = header.parentElement;
        card.classList.toggle('active');
      });
    });
  }

  /**
   * Initialize profile settings
   */
  function initProfileSettings() {
    const editBtn = document.getElementById('editNameBtn');
    const displayName = document.getElementById('displayUserName');
    const notif5min = document.getElementById('notif5min');
    const notifExact = document.getElementById('notifExact');

    if (editBtn && displayName) {
      editBtn.addEventListener('click', () => {
        const currentName = displayName.textContent;
        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'name-edit-input';
        input.value = currentName;

        displayName.textContent = '';
        displayName.appendChild(input);
        input.focus();
        input.select();

        const saveName = async () => {
          const newName = input.value.trim();
          if (newName && newName.length >= 2) {
            try {
              await supabase.updateUserName(supabase.getDeviceId(), newName);
            } catch (err) {
              console.warn('Failed to update name in DB');
            }
            applyUserName(newName);
          }
          displayName.textContent = getUserName();
        };

        input.addEventListener('blur', saveName);
        input.addEventListener('keypress', (e) => {
          if (e.key === 'Enter') {
            input.blur();
          }
        });
      });
    }

    const prefs = supabase.getNotificationPrefs();
    if (notif5min) {
      notif5min.checked = prefs.pref5min;
      notif5min.addEventListener('change', async (e) => {
        try {
          await supabase.updateNotificationPrefs(
            supabase.getDeviceId(),
            e.target.checked,
            notifExact.checked
          );
        } catch (err) {
          console.warn('Failed to update prefs in DB');
        }
      });
    }

    if (notifExact) {
      notifExact.checked = prefs.prefExact;
      notifExact.addEventListener('change', async (e) => {
        try {
          await supabase.updateNotificationPrefs(
            supabase.getDeviceId(),
            notif5min.checked,
            e.target.checked
          );
        } catch (err) {
          console.warn('Failed to update prefs in DB');
        }
      });
    }
  }

  /**
   * Monitor online/offline status
   */
  function initNetworkStatus() {
    const offlineIndicator = document.getElementById('offlineIndicator');

    function updateStatus() {
      if (offlineIndicator) {
        offlineIndicator.classList.toggle('visible', !navigator.onLine);
      }
    }

    window.addEventListener('online', updateStatus);
    window.addEventListener('offline', updateStatus);
    updateStatus();
  }

  /**
   * Initialize the application
   */
  function init() {
    try {
      var appContainer = document.getElementById('appContainer');
      if (!appContainer) {
        console.warn('App container not found');
        return;
      }

      appContainer.classList.add('visible');

      // FIRST: Load user name (redirects to login if not found)
      var name = loadUserName();

      // Apply current language
      if (typeof applyLanguage === 'function') {
        applyLanguage(currentLang);
      }

      // Render progress card with correct placeholders
      renderProgressCard();

      // Start countdown
      timer.startHeaderClock();

      if (!timer.isEidDay()) {
        updateTimingCards();
        buildScheduleTable();
        timer.startCountdown();
        startSuhurCountdown();

        // Load prayer times for hijri date in header
        if (typeof initPrayerTimes === 'function') {
          initPrayerTimes();
        }
      } else {
        showEidScreen();
      }

      initTabs();
      initAccordions();
      initProfileSettings();
      initNetworkStatus();
      initCopyDuaButtons();

      // Init tasbeeh
      if (typeof tasbeeh !== 'undefined') {
        tasbeeh.init();
      }

      // Init quran
      if (typeof quran !== 'undefined') {
        quran.init();
      }
    } catch (err) {
      console.error('Init error:', err);
    }
  }

  /**
   * Callback when countdown reaches zero
   * @param {string} type - Countdown type
   */
  window.onCountdownComplete = function (type) {
    if (type === 'iftar' || type === 'sahri') {
      updateProgressCard();
      updateTimingCards();
    }
  };

  /**
   * Start Suhur countdown timer
   */
  let suhurInterval = null;

  function startSuhurCountdown() {
    if (suhurInterval) clearInterval(suhurInterval);
    updateSuhurCountdown();
    suhurInterval = setInterval(updateSuhurCountdown, 1000);
  }

  /**
   * Update Suhur countdown display
   */
  function updateSuhurCountdown() {
    const section = document.getElementById('suhurCountdownSection');
    const motivCard = document.getElementById('fastingMotivationCard');
    const label = document.getElementById('suhurCountdownLabel');
    const hoursEl = document.getElementById('suhurCountdownHours');
    const minutesEl = document.getElementById('suhurCountdownMinutes');
    const secondsEl = document.getElementById('suhurCountdownSeconds');
    const timeInfo = document.getElementById('suhurCountdownTimeInfo');

    if (!section || !label) return;

    const today = timer.getTodayEntry();
    if (!today) {
      section.style.display = 'none';
      if (motivCard) motivCard.style.display = 'none';
      return;
    }

    const now = timer.getISTNow();
    const suhurTime = timer.parseTimeToday(today.sahri, false); // AM
    const iftarTime = timer.parseTimeToday(today.iftar, true);  // PM

    // Check what state we're in
    const midnight = new Date(now);
    midnight.setHours(0, 1, 0, 0); // 12:01 AM

    if (now < midnight) {
      // Before midnight - hide both
      section.style.display = 'none';
      if (motivCard) motivCard.style.display = 'none';
    } else if (now >= midnight && now < suhurTime) {
      // After midnight, before suhur ends - show countdown
      section.style.display = 'block';
      if (motivCard) motivCard.style.display = 'none';
      label.textContent = t('time_until_suhur');

      const diff = suhurTime - now;
      if (diff > 0) {
        const hours = Math.floor(diff / 3600000);
        const minutes = Math.floor((diff % 3600000) / 60000);
        const seconds = Math.floor((diff % 60000) / 1000);

        if (hoursEl) hoursEl.textContent = String(hours).padStart(2, '0');
        if (minutesEl) minutesEl.textContent = String(minutes).padStart(2, '0');
        if (secondsEl) secondsEl.textContent = String(seconds).padStart(2, '0');

        const timeStr = timer.formatTimeForCard(today.sahri, false).formatted;
        if (timeInfo) timeInfo.innerHTML = `${t('suhur_ends_at').replace('{time}', timeStr)}`;
      }
    } else if (now >= suhurTime && now < iftarTime) {
      // DAYTIME: hide suhur section, show fasting motivation card
      section.style.display = 'none';
      if (motivCard) motivCard.style.display = 'flex';
    } else {
      // NIGHT (after iftar): hide both
      section.style.display = 'none';
      if (motivCard) motivCard.style.display = 'none';
    }
  }

  /**
   * Initialize copy dua buttons
   */
  function initCopyDuaButtons() {
    document.querySelectorAll('.copy-dua-btn').forEach(btn => {
      btn.addEventListener('click', function () {
        const duaType = this.getAttribute('data-dua');
        let text = '';

        if (duaType === 'iftar') {
          text = document.getElementById('duaIftarArabic').textContent;
        } else if (duaType === 'suhur') {
          text = document.getElementById('duaSuhurArabic').textContent;
        }

        navigator.clipboard.writeText(text).then(() => {
          const originalText = this.textContent;
          this.textContent = 'Copied! ✓';
          setTimeout(() => {
            this.textContent = originalText;
          }, 2000);
        });
      });
    });
  }

  return {
    init,
    loadUserName,
    applyUserName,
    switchTab,
    renderProgressCard,
    updateCountdownTimePlaceholders,
    buildScheduleTable
  };
})();

// Expose functions globally
window.loadUserName = app.loadUserName;
window.applyUserName = app.applyUserName;
window.switchTab = app.switchTab;
window.renderProgressCard = app.renderProgressCard;
window.updateCountdownTimePlaceholders = app.updateCountdownTimePlaceholders;
window.buildScheduleTable = app.buildScheduleTable;

// Dua card toggle (only one open at a time)
window.toggleDuaCard = function (card) {
  const allCards = document.querySelectorAll('.dua-card');
  const isExpanded = card.classList.contains('expanded');
  allCards.forEach(c => c.classList.remove('expanded'));
  if (!isExpanded) {
    card.classList.add('expanded');
  }
};

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', function () {
  try {
    app.init();
  } catch (e) {
    console.error('Init error:', e);
  }
});
