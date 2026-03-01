/**
 * RAMADAN - Notifications Handler
 * Handles alert scheduling and browser notifications
 */

const notifications = (function () {
  const SCHEDULED_KEY = 'ramadan_notif_scheduled_date';
  let notificationTimeouts = [];

  /**
   * Check if notifications are supported
   * @returns {boolean}
   */
  function isSupported() {
    return 'Notification' in window;
  }

  /**
   * Get current notification permission
   * @returns {string} 'granted', 'denied', or 'default'
   */
  function getPermission() {
    if (!isSupported()) return 'denied';
    return Notification.permission;
  }

  /**
   * Request notification permission
   * @returns {Promise<string>}
   */
  async function requestPermission() {
    if (!isSupported()) return 'denied';

    try {
      const permission = await Notification.requestPermission();
      return permission;
    } catch (err) {
      console.warn('Notification permission error:', err);
      return 'denied';
    }
  }

  /**
   * Check if we should show permission request
   * @returns {boolean}
   */
  function shouldAskPermission() {
    const asked = localStorage.getItem('ramadan_notif_asked');
    if (asked) return false;
    return getPermission() === 'default';
  }

  /**
   * Show a browser notification
   * @param {string} title - Notification title
   * @param {string} body - Notification body
   * @param {string} icon - Optional icon
   */
  function showNotification(title, body, icon = null) {
    if (getPermission() !== 'granted') return;

    const options = {
      body: body,
      icon: icon || '/icons/icon-192.png',
      badge: '/icons/icon-192.png',
      tag: 'ramadan-alert',
      renotify: true,
      requireInteraction: false
    };

    try {
      const notification = new Notification(title, options);

      notification.onclick = function () {
        window.focus();
        notification.close();
      };

      setTimeout(() => notification.close(), 10000);
    } catch (err) {
      console.warn('Notification error:', err);
    }
  }

  /**
   * Clear all scheduled notifications
   */
  function clearScheduledNotifications() {
    notificationTimeouts.forEach(timeout => {
      clearTimeout(timeout);
    });
    notificationTimeouts = [];
  }

  /**
   * Check if notifications are already scheduled for today
   * @returns {boolean}
   */
  function isScheduledForToday() {
    const today = timer.getISTDateString();
    const scheduled = localStorage.getItem(SCHEDULED_KEY);
    return scheduled === today;
  }

  /**
   * Mark notifications as scheduled for today
   */
  function markScheduledToday() {
    const today = timer.getISTDateString();
    localStorage.setItem(SCHEDULED_KEY, today);
  }

  /**
   * Schedule iftar alerts for today
   * @param {string} iftarTimeString - Iftar time in HH:MM format
   * @param {Object} prefs - Notification preferences
   */
  function scheduleIftarAlerts(iftarTimeString, prefs) {
    clearScheduledNotifications();

    if (!isSupported() || getPermission() !== 'granted') {
      return;
    }

    if (isScheduledForToday()) {
      return;
    }

    const today = timer.getTodayEntry();
    if (!today) return;

    const now = timer.getISTNow();
    const iftarDate = timer.parseTimeToDate(iftarTimeString);
    const fiveMinBefore = new Date(iftarDate.getTime() - 5 * 60 * 1000);

    if (prefs.pref5min && fiveMinBefore > now) {
      const delay5min = fiveMinBefore.getTime() - now.getTime();

      const timeout5min = setTimeout(() => {
        showNotification(
          'Iftar in 5 minutes 🌙',
          'Prepare to break your fast. Maghrib prayer time is approaching.'
        );
      }, delay5min);

      notificationTimeouts.push(timeout5min);
    }

    if (prefs.prefExact && iftarDate > now) {
      const delayExact = iftarDate.getTime() - now.getTime();

      const timeoutExact = setTimeout(() => {
        showNotification(
          "It's time for Iftar 🤍",
          'Alhumdulillah! Break your fast with dates and water.'
        );
      }, delayExact);

      notificationTimeouts.push(timeoutExact);
    }

    if (notificationTimeouts.length > 0) {
      markScheduledToday();
    }
  }

  /**
   * Initialize notifications on app load
   */
  async function init() {
    if (!isSupported()) {
      console.log('Notifications not supported');
      return;
    }

    const prefs = supabase.getNotificationPrefs();

    if (getPermission() === 'granted') {
      const today = timer.getTodayEntry();
      if (today) {
        scheduleIftarAlerts(today.iftar, prefs);
      }
    }
  }

  /**
   * Show in-app notification modal
   * @returns {Promise<boolean>} User's choice
   */
  async function showPermissionModal() {
    return new Promise((resolve) => {
      const modal = document.createElement('div');
      modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.8);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
        padding: 1rem;
      `;

      const card = document.createElement('div');
      card.style.cssText = `
        background: #0d2b1a;
        border: 1px solid rgba(212, 168, 67, 0.3);
        border-radius: 16px;
        padding: 2rem;
        max-width: 350px;
        text-align: center;
        color: #f0f0f0;
        font-family: 'Poppins', sans-serif;
      `;

      card.innerHTML = `
        <h3 style="color: #d4a843; margin-bottom: 1rem; font-family: 'Cinzel', serif;">🔔 Enable Notifications</h3>
        <p style="color: #a8c5b5; margin-bottom: 1.5rem; font-size: 0.9rem;">
          Allow notifications for Iftar alerts so you never miss the time to break your fast.
        </p>
        <div style="display: flex; gap: 1rem; justify-content: center;">
          <button id="notifAllow" style="
            padding: 0.8rem 1.5rem;
            background: linear-gradient(135deg, #d4a843, #f0c96b);
            border: none;
            border-radius: 50px;
            color: #071a12;
            font-weight: 600;
            cursor: pointer;
            font-size: 0.9rem;
          ">Allow</button>
          <button id="notifDeny" style="
            padding: 0.8rem 1.5rem;
            background: transparent;
            border: 1px solid #a8c5b5;
            border-radius: 50px;
            color: #a8c5b5;
            cursor: pointer;
            font-size: 0.9rem;
          ">Not Now</button>
        </div>
      `;

      modal.appendChild(card);
      document.body.appendChild(modal);

      const allowBtn = document.getElementById('notifAllow');
      const denyBtn = document.getElementById('notifDeny');

      const handleResponse = async (allowed) => {
        modal.remove();

        if (allowed) {
          await requestPermission();
          if (getPermission() === 'granted') {
            localStorage.setItem('ramadan_notif_asked', 'true');
            init();
          }
        } else {
          localStorage.setItem('ramdan_notif_asked', 'true');
        }

        resolve(allowed);
      };

      allowBtn.addEventListener('click', () => handleResponse(true));
      denyBtn.addEventListener('click', () => handleResponse(false));
    });
  }

  return {
    isSupported,
    getPermission,
    requestPermission,
    shouldAskPermission,
    showNotification,
    scheduleIftarAlerts,
    init,
    showPermissionModal
  };
})();
