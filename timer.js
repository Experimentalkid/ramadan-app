/**
 * RAMADAN - Timer Engine
 * Handles countdown logic, time calculations, and IST timezone
 */

const timer = (function () {
  let countdownInterval = null;
  let previousSeconds = -1;

  /**
   * Get current time in IST (UTC + 5:30)
   * @returns {Date} Current time in IST
   */
  function getISTNow() {
    const now = new Date();
    const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
    const ist = new Date(utc + (5.5 * 3600000));
    return ist;
  }

  /**
   * Get IST date as YYYY-MM-DD string
   * @returns {string} Date string in IST
   */
  function getISTDateString() {
    const ist = getISTNow();
    const year = ist.getFullYear();
    const month = String(ist.getMonth() + 1).padStart(2, '0');
    const day = String(ist.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  /**
   * Parse time string to Date object for today in IST
   * @param {string} timeString - Time in HH:MM format
   * @param {boolean} isPM - true for PM times (Iftar), false for AM (Sahri)
   * @returns {Date} Date object
   */
  function parseTimeToday(timeStr, isPM) {
    const ist = getISTNow();
    const [hours, minutes] = timeStr.split(':').map(Number);
    const date = new Date(ist);
    date.setHours(isPM ? hours + 12 : hours, minutes, 0, 0);
    return date;
  }

  /**
   * Format Date to 12-hour format
   * @param {Date} date - Date object
   * @returns {string} Formatted time like "6:00 PM"
   */
  function formatTime12h(date) {
    let h = date.getHours();
    const m = String(date.getMinutes()).padStart(2, '0');
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return `${h}:${m} ${ampm}`;
  }

  /**
   * Get today's Ramadan entry
   * @returns {Object|null} Today's timing data
   */
  function getTodayEntry() {
    const todayStr = getISTDateString();
    return ramadanData.find(entry => entry.date === todayStr) || null;
  }

  /**
   * Get next day's Ramadan entry (tomorrow)
   * @returns {Object|null} Next day's timing
   */
  function getNextDayEntry() {
    const ist = getISTNow();
    ist.setDate(ist.getDate() + 1);
    const yyyy = ist.getFullYear();
    const mm = String(ist.getMonth() + 1).padStart(2, '0');
    const dd = String(ist.getDate()).padStart(2, '0');
    const tomorrowStr = `${yyyy}-${mm}-${dd}`;
    return ramadanData.find(entry => entry.date === tomorrowStr) || null;
  }

  /**
   * Format number to 2 digits
   * @param {number} num 
   * @returns {string}
   */
  function formatDigits(num) {
    return String(num).padStart(2, '0');
  }

  /**
   * Update countdown display in DOM
   * @param {Object} countdown - Countdown components
   * @param {string} type - 'iftar' or 'sahri'
   * @param {Date} targetTime - Target Date object
   */
  function updateCountdownDisplay(countdown, type, targetTime) {
    const hoursEl = document.getElementById('countdownHours');
    const minutesEl = document.getElementById('countdownMinutes');
    const secondsEl = document.getElementById('countdownSeconds');
    const labelEl = document.getElementById('countdownLabel');
    const timeInfoEl = document.getElementById('countdownTimeInfo');
    const sectionEl = document.getElementById('countdownSection');
    const secondsBox = document.getElementById('secondsBox');

    if (!hoursEl) return;

    hoursEl.textContent = formatDigits(countdown.hours);
    minutesEl.textContent = formatDigits(countdown.minutes);
    secondsEl.textContent = formatDigits(countdown.seconds);

    if (type === 'iftar') {
      labelEl.textContent = '🌙 Time Until Iftar';
      labelEl.className = 'countdown-label iftar';
      sectionEl.className = 'countdown-section iftar-mode';
      timeInfoEl.innerHTML = `Iftar at <span class="time">${formatTime12h(targetTime)}</span>`;
    } else if (type === 'sahri') {
      labelEl.textContent = '☀️ Time Until Sahri';
      labelEl.className = 'countdown-label sahri';
      sectionEl.className = 'countdown-section sahri-mode';
      timeInfoEl.innerHTML = `Sahri ends at <span class="time">${formatTime12h(targetTime)}</span>`;
    }

    if (countdown.seconds !== previousSeconds && secondsBox) {
      secondsBox.style.animation = 'none';
      secondsBox.offsetHeight;
      secondsBox.style.animation = 'countdownTick 0.3s ease-out';
      previousSeconds = countdown.seconds;
    }
  }

  /**
   * Main countdown logic - runs every second
   */
  function tick() {
    const now = getISTNow();
    const todayEntry = getTodayEntry();

    // No Ramadan entry - hide countdown
    if (!todayEntry) {
      const sectionEl = document.getElementById('countdownSection');
      if (sectionEl) sectionEl.style.display = 'none';
      return;
    }

    // Show countdown section if hidden
    const sectionEl = document.getElementById('countdownSection');
    if (sectionEl) sectionEl.style.display = 'block';

    // Parse times
    const sahriTime = parseTimeToday(todayEntry.sahri, false); // AM
    const iftarTime = parseTimeToday(todayEntry.iftar, true);  // PM

    let targetTime;
    let type;

    if (now < iftarTime) {
      // PHASE 1 & 2: Before Iftar — count down to Iftar
      targetTime = iftarTime;
      type = 'iftar';
    } else {
      // PHASE 3: After Iftar — count down to NEXT day's Sahri
      const nextEntry = getNextDayEntry();
      if (!nextEntry) {
        // No next day - Ramadan might be over
        return;
      }
      const tomorrow = new Date(now);
      tomorrow.setDate(tomorrow.getDate() + 1);
      const [h, m] = nextEntry.sahri.split(':').map(Number);
      tomorrow.setHours(h, m, 0, 0);
      targetTime = tomorrow;
      type = 'sahri';
    }

    // Calculate difference
    const diff = targetTime - now;

    // If diff is negative or zero, show 0 and let next tick recalculate
    if (diff <= 0) {
      updateCountdownDisplay({ hours: 0, minutes: 0, seconds: 0 }, type, targetTime);
      return;
    }

    const hours = Math.floor(diff / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);

    updateCountdownDisplay({ hours, minutes, seconds }, type, targetTime);
  }

  /**
   * Start the countdown timer
   */
  function startCountdown() {
    if (countdownInterval) {
      clearInterval(countdownInterval);
    }

    tick();
    countdownInterval = setInterval(tick, 1000);
  }

  /**
   * Stop the countdown timer
   */
  function stopCountdown() {
    if (countdownInterval) {
      clearInterval(countdownInterval);
      countdownInterval = null;
    }
  }

  /**
   * Update live clock in header
   */
  function updateHeaderTime() {
    const timeEl = document.getElementById('headerTime');
    if (!timeEl) return;

    const ist = getISTNow();
    let hours = ist.getHours();
    const minutes = ist.getMinutes();
    const period = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;

    timeEl.textContent = `${displayHours}:${String(minutes).padStart(2, '0')} ${period}`;
  }

  /**
   * Start header clock
   */
  function startHeaderClock() {
    updateHeaderTime();
    setInterval(updateHeaderTime, 1000);
  }


  /**
   * Check if it's Eid day
   * @returns {boolean}
   */
  function isEidDay() {
    return getISTDateString() === EID_DATE;
  }

  /**
   * Format time for cards - hardcode AM for sahri, PM for iftar
   * @param {string} timeString - Time in HH:MM format
   * @param {boolean} isPM - true for PM (iftar), false for AM (sahri)
   * @returns {Object} Formatted time
   */
  function formatTimeForCard(timeString, isPM) {
    const [hours, minutes] = timeString.split(':').map(Number);
    const displayHours = hours % 12 || 12;
    const period = isPM ? 'PM' : 'AM';
    return {
      hours: displayHours,
      minutes: minutes,
      period: period,
      formatted: `${displayHours}:${String(minutes).padStart(2, '0')} ${period}`
    };
  }

  return {
    getISTNow,
    getISTDateString,
    parseTimeToday,
    formatTime12h,
    getTodayEntry,
    getNextDayEntry,
    startCountdown,
    stopCountdown,
    startHeaderClock,
    isEidDay,
    formatDigits,
    formatTimeForCard
  };
})();
