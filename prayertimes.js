/**
 * Prayer Times API Integration
 * AlAdhan API — Lilwa, India coordinates
 * Falls back to localStorage cache if offline
 */

const PRAYER_API_URL =
  "https://api.aladhan.com/v1/timings" +
  "?latitude=26.4499&longitude=80.3319&method=1";

const PRAYER_CACHE_KEY = "prayer_times_cache";
const HIJRI_CACHE_KEY = "hijri_date_cache";
const CACHE_DATE_KEY = "prayer_cache_date";

/**
 * Convert 24h "HH:MM" to 12h "H:MM AM/PM"
 */
function to12h(time24) {
  if (!time24) return "--:--";
  const [h, m] = time24.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  return `${h12}:${String(m).padStart(2, "0")} ${ampm}`;
}

/**
 * Fetch today's prayer times
 */
async function fetchPrayerTimes() {
  const todayIST = timer.getISTDateString();
  const cachedDate = localStorage.getItem(CACHE_DATE_KEY);

  if (cachedDate === todayIST) {
    const cached = localStorage.getItem(PRAYER_CACHE_KEY);
    const hijri = localStorage.getItem(HIJRI_CACHE_KEY);
    if (cached) {
      return {
        timings: JSON.parse(cached),
        hijri: hijri ? JSON.parse(hijri) : null,
        fromCache: true
      };
    }
  }

  try {
    const response = await fetch(PRAYER_API_URL, {
      signal: AbortSignal.timeout(8000)
    });
    if (!response.ok) throw new Error("API error");

    const json = await response.json();
    const timings = json.data.timings;
    const hijri = json.data.date.hijri;

    localStorage.setItem(PRAYER_CACHE_KEY, JSON.stringify(timings));
    localStorage.setItem(HIJRI_CACHE_KEY, JSON.stringify(hijri));
    localStorage.setItem(CACHE_DATE_KEY, todayIST);

    return { timings, hijri, fromCache: false };

  } catch (err) {
    console.log("Prayer API failed, using cache:", err.message);

    const cached = localStorage.getItem(PRAYER_CACHE_KEY);
    const hijri = localStorage.getItem(HIJRI_CACHE_KEY);

    if (cached) {
      return {
        timings: JSON.parse(cached),
        hijri: hijri ? JSON.parse(hijri) : null,
        fromCache: true
      };
    }
    return null;
  }
}

/**
 * Render Hijri date in the header
 */
function renderHijriDate(hijri, lang) {
  if (!hijri) return;
  const monthName = (lang === "ur" || lang === "hi")
    ? hijri.month.ar
    : hijri.month.en;
  const hijriStr = `${hijri.day} ${monthName} ${hijri.year} AH`;
  const el = document.getElementById("hijri-date-display");
  if (el) el.textContent = hijriStr;
}

/**
 * Get next prayer name and time from current IST time
 */
function getNextPrayer(timings) {
  const now = timer.getISTNow();
  const prayers = [
    { key: "prayer_fajr", time: timings.Fajr },
    { key: "prayer_dhuhr", time: timings.Dhuhr },
    { key: "prayer_asr", time: timings.Asr },
    { key: "prayer_maghrib", time: timings.Maghrib },
    { key: "prayer_isha", time: timings.Isha },
  ];

  for (const prayer of prayers) {
    const [h, m] = prayer.time.split(":").map(Number);
    const pTime = new Date(now);
    pTime.setHours(h, m, 0, 0);
    if (now < pTime) return { ...prayer, date: pTime };
  }
  return { key: "prayer_fajr", time: timings.Fajr };
}

/**
 * Render full prayer times tab content
 */
function renderPrayerTab(timings, hijri, fromCache, lang) {
  const prayerContent = document.getElementById("prayer-tab-content");
  if (!prayerContent) return;

  if (!timings) {
    prayerContent.innerHTML = `
      <div class="prayer-no-data">
        <p>⚠️ Prayer times unavailable.</p>
        <p>Please connect to internet once to load times.</p>
      </div>`;
    return;
  }

  const L = LANGS[lang] || LANGS.en;

  const prayers = [
    { key: "prayer_fajr", time: timings.Fajr, icon: "🌅" },
    { key: "prayer_sunrise", time: timings.Sunrise, icon: "☀️" },
    { key: "prayer_dhuhr", time: timings.Dhuhr, icon: "🕛" },
    { key: "prayer_asr", time: timings.Asr, icon: "🌤️" },
    { key: "prayer_maghrib", time: timings.Maghrib, icon: "🌙" },
    { key: "prayer_isha", time: timings.Isha, icon: "⭐" },
  ];

  const next = getNextPrayer(timings);

  const rowsHTML = prayers.map(p => {
    const isNext = p.key === next.key;
    const isMaghrib = p.key === "prayer_maghrib";
    let rowClass = "prayer-row";
    if (isMaghrib) rowClass += " maghrib-row";
    if (isNext) rowClass += " next-prayer-row";

    return `
      <div class="${rowClass}">
        <span class="prayer-icon">${p.icon}</span>
        <span class="prayer-name">${L[p.key] || p.key}</span>
        <span class="prayer-time">${to12h(p.time)}</span>
        ${isNext ? '<span class="next-badge">Next</span>' : ""}
      </div>`;
  }).join("");

  const monthName = hijri
    ? `${hijri.day} ${(lang === "ur" || lang === "hi")
      ? hijri.month.ar : hijri.month.en} ${hijri.year} AH`
    : "";

  const cacheNote = fromCache
    ? `<p class="cache-note">⚡ Showing cached times — connect once to refresh</p>`
    : "";

  prayerContent.innerHTML = `

    <div class="card hijri-card">
      <div class="hijri-card-inner">
        <span class="hijri-label">${L.hijri_date_label || "Islamic Date"}</span>
        <span class="hijri-value">${monthName}</span>
      </div>
    </div>

    <div class="card next-prayer-banner">
      <span class="next-prayer-label">${L.next_prayer_label || "Next Prayer"}</span>
      <span class="next-prayer-name">${L[next.key] || next.key}</span>
      <span class="next-prayer-time">${to12h(next.time)}</span>
    </div>

    <div class="card prayer-times-card">
      <div class="prayer-card-header">
        <h3>${L.prayer_times_title || "Prayer Times"}</h3>
        <span class="city-tag">📍 Lilwa</span>
      </div>
      <div class="prayer-rows">
        ${rowsHTML}
      </div>
      ${cacheNote}
    </div>

    <p class="prayer-note">${L.prayer_note || "Times calculated for Lilwa, India. Maghrib = Iftar time."}</p>
  `;
}

/**
 * Master init — called on page load and tab switch
 */
async function initPrayerTimes() {
  const lang = currentLang || "en";
  const result = await fetchPrayerTimes();

  if (result) {
    renderHijriDate(result.hijri, lang);
    renderPrayerTab(
      result.timings,
      result.hijri,
      result.fromCache,
      lang
    );
  } else {
    renderPrayerTab(null, null, false, lang);
  }
}

// Expose globally
window.initPrayerTimes = initPrayerTimes;
window.renderHijriDate = renderHijriDate;
