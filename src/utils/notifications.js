import { getLocalDateKey, isWithinSleepWindow } from './dateTime';

const TWO_HOURS_MS = 2 * 60 * 60 * 1000;

export function isIOSDevice() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const isAppleMobile = /iPad|iPhone|iPod/.test(ua);
  const isIPadOS = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  return isAppleMobile || isIPadOS;
}

export function isStandalonePWA() {
  if (typeof window === 'undefined') return false;
  return (
    window.navigator.standalone === true ||
    window.matchMedia('(display-mode: standalone)').matches
  );
}

export function getPendingDailyCategories(todayLog) {
  const pending = [];
  if (!todayLog || !Array.isArray(todayLog.weightEntries) || todayLog.weightEntries.length === 0) {
    pending.push('Weight');
  }
  if (!todayLog || (todayLog.sleepHours == null && todayLog.energyLevel == null)) {
    pending.push('Sleep & Energy');
  }
  if (!todayLog || !todayLog.waterIntakeMl || todayLog.waterIntakeMl <= 0) {
    pending.push('Water intake');
  }
  if (!todayLog || !Array.isArray(todayLog.meals) || todayLog.meals.length === 0) {
    pending.push('Calorie / Meal intake');
  }
  if (
    !todayLog ||
    ((!todayLog.steps || todayLog.steps <= 0) &&
      (!Array.isArray(todayLog.workouts) || todayLog.workouts.length === 0))
  ) {
    pending.push('Steps & Workout');
  }
  return pending;
}

export function getNotificationStatus({ permission, enabled, profile, todayLog, now = new Date() }) {
  const pending = getPendingDailyCategories(todayLog);
  const ios = isIOSDevice();
  const standalone = isStandalonePWA();

  if (typeof window === 'undefined' || !('Notification' in window)) {
    if (ios && !standalone) {
      return { state: 'ios_pwa_required', label: 'iOS: Add to Home Screen', pending };
    }
    return { state: 'unsupported', label: 'Unsupported', pending };
  }

  if (ios && !standalone) {
    return { state: 'ios_pwa_required', label: 'iOS: Add to Home Screen', pending };
  }

  if (permission !== 'granted' || !enabled) {
    return { state: 'permission_needed', label: 'Permission Needed', pending };
  }
  if (pending.length === 0) {
    return { state: 'completed', label: 'Completed for Today', pending };
  }
  if (profile && isWithinSleepWindow(now, profile.sleepStartTime, profile.sleepEndTime)) {
    return { state: 'sleep_paused', label: 'Paused for Sleep', pending };
  }
  return { state: 'active', label: 'Active', pending };
}

export async function registerServiceWorker() {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
    return null;
  }
  try {
    const swUrl = `${import.meta.env.BASE_URL}sw.js`;
    return await navigator.serviceWorker.register(swUrl);
  } catch (err) {
    console.warn('Service worker registration failed:', err);
    return null;
  }
}

export async function showAppNotification(title, body) {
  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  if (Notification.permission !== 'granted') return false;

  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.ready;
      if (reg && reg.showNotification) {
        await reg.showNotification(title, {
          body,
          tag: 'og-fitness-reminder',
          renotify: true,
        });
        return true;
      }
    }
    new Notification(title, { body });
    return true;
  } catch {
    return false;
  }
}

export async function evaluateAndTriggerReminder({ uid, profile, todayLog }) {
  if (!uid || !profile?.notificationsEnabled) return false;
  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  if (Notification.permission !== 'granted') return false;

  const now = new Date();
  const status = getNotificationStatus({
    permission: Notification.permission,
    enabled: profile.notificationsEnabled,
    profile,
    todayLog,
    now,
  });

  if (status.state !== 'active' || status.pending.length === 0) {
    return false;
  }

  const todayKey = getLocalDateKey(now);
  const storageKey = `og_fitness_last_notif_${uid}_${todayKey}`;
  const lastSentRaw = localStorage.getItem(storageKey);
  const lastSentMs = lastSentRaw ? Number(lastSentRaw) : 0;

  if (now.getTime() - lastSentMs < TWO_HOURS_MS) {
    return false;
  }

  const body = `Still pending today — ${status.pending.join(', ')}`;
  const sent = await showAppNotification('OG Fitness App Reminder', body);
  if (sent) {
    localStorage.setItem(storageKey, String(now.getTime()));
  }
  return sent;
}

export async function sendTestNotification(pending = []) {
  const body =
    pending.length > 0
      ? `Still pending today — ${pending.join(', ')}`
      : 'All 5 daily logs are complete for today! Great job.';
  return showAppNotification('OG Fitness App (Test)', body);
}
