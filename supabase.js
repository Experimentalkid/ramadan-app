/**
 * RAMADAN - Supabase Database Operations
 * Handles all CRUD operations for user data
 */

/* Supabase integration removed in favor of offline localStorage storage for user data.
   This file now acts as a thin offline backend for the user-name data across sessions. */
const supabase = (function () {
  const SUPABASE_URL = 'https://cdgdhkdmkblgbnltlcvg.supabase.co';
  const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNkZ2Roa2Rta2JsZ2JubHRsY3ZnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIwNDAwMTIsImV4cCI6MjA4NzYxNjAxMn0.-8eKeIDaRAl5HLSdc4o1ttdhMy8ZoukdIpxjFJoqLks';
  let client = null;

  // Initialize real Supabase client if available; but we will gracefully degrade if not.
  function initClient() {
    if (client) return client;
    if (typeof window?.supabase !== 'undefined') {
      client = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
    }
    return client;
  }

  function isAvailable() {
    // We still attempt to use Supabase if the SDK is loaded; otherwise, fallback
    return typeof window?.supabase !== 'undefined' && !!initClient();
  }

  // Simple device id handling using same localStorage key as before
  const DEVICE_ID_KEY = 'ramadan_device_id';
  function getDeviceId() {
    return localStorage.getItem(DEVICE_ID_KEY);
  }

  // Public helpers expected by the app; when offline, they operate on localStorage only
  async function createUser(name, deviceId) {
    localStorage.setItem('ramadan_user_name', name);
    localStorage.setItem('ramadan_device_id', deviceId);
    // If Supabase is available, attempt to persist remotely as well
    const client = initClient();
    if (client) {
      const now = new Date().toISOString();
      const { data, error } = await client
        .from('users')
        .upsert({ user_name: name, device_id: deviceId, created_at: now, last_seen: now }, { onConflict: 'device_id' })
        .single()
        .catch(() => ({ data: null, error: null }));
      return data || { user_name: name };
    }
    return { user_name: name };
  }

  async function getUserByDeviceId(deviceId) {
    // Try remote first if available
    const client = initClient();
    if (client) {
      const { data, error } = await client.from('users').select('*').eq('device_id', deviceId).maybeSingle();
      if (!error) return data;
    }
    // Fallback to local
    const name = localStorage.getItem('ramadan_user_name');
    return name ? { user_name: name, device_id: deviceId } : null;
  }

  async function updateUserName(deviceId, newName) {
    localStorage.setItem('ramadan_user_name', newName);
    const client = initClient();
    if (client) {
      const now = new Date().toISOString();
      const { data, error } = await client.from('users').update({ user_name: newName, last_seen: now }).eq('device_id', deviceId).single();
      return data || { user_name: newName };
    }
    return { user_name: newName };
  }

  // No-op for notifications since the feature is removed
  async function updateNotificationPrefs(deviceId, pref5min, prefExact) {
    localStorage.setItem('ramadan_notif_5min', pref5min ? 'true' : 'false');
    localStorage.setItem('ramadan_notif_exact', prefExact ? 'true' : 'false');
    return { notification_iftar_5min: pref5min, notification_iftar_exact: prefExact };
  }

  function getLocalUser() {
    return {
      user_name: localStorage.getItem('ramadan_user_name') || 'User',
      device_id: localStorage.getItem(DEVICE_ID_KEY)
    };
  }

  function getNotificationPrefs() {
    return { pref5min: true, prefExact: true };
  }

  function getUserName() {
    return localStorage.getItem('ramadan_user_name') || 'User';
  }

  function setUserName(name) {
    localStorage.setItem('ramadan_user_name', name);
  }

  return {
    createUser,
    getUserByDeviceId,
    updateUserName,
    updateNotificationPrefs,
    getLocalUser,
    getNotificationPrefs,
    getUserName,
    setUserName,
    getDeviceId,
    isAvailable,
    getClient: () => initClient()
  };
})();

// Expose global functions for index.html compatibility
window.createUser = supabase.createUser;
window.getUserName = supabase.getUserName;
window.getDeviceId = supabase.getDeviceId;
