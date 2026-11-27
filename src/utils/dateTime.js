export function getLocalDateKey(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getLocalMonthKey(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export function toLocalDateTimeInputValue(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const mins = String(d.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day}T${hours}:${mins}`;
}

export function formatTimeShort(isoString) {
  if (!isoString) return '';
  const d = new Date(isoString);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function formatMonthLabel(monthKey) {
  if (!monthKey) return '';
  const [y, m] = monthKey.split('-').map(Number);
  const d = new Date(y, m - 1, 1);
  return d.toLocaleDateString([], { month: 'short', year: 'numeric' });
}

function parseTimeToMinutes(hhmm) {
  if (!hhmm || !hhmm.includes(':')) return null;
  const [h, m] = hhmm.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  return h * 60 + m;
}

/**
 * Checks whether `now` falls inside the sleep window [sleepStartTime, sleepEndTime).
 * Handles overnight windows such as 23:00 -> 07:00 accurately.
 */
export function isWithinSleepWindow(now, sleepStartTime, sleepEndTime) {
  const startMins = parseTimeToMinutes(sleepStartTime);
  const endMins = parseTimeToMinutes(sleepEndTime);
  if (startMins == null || endMins == null || startMins === endMins) {
    return false;
  }
  const currentMins = now.getHours() * 60 + now.getMinutes();

  if (startMins < endMins) {
    return currentMins >= startMins && currentMins < endMins;
  }
  // Overnight window (e.g. 23:00 to 07:00)
  return currentMins >= startMins || currentMins < endMins;
}

export function calculateSleepDurationHours(bedtimeHHMM, wakeupHHMM) {
  const start = parseTimeToMinutes(bedtimeHHMM);
  const end = parseTimeToMinutes(wakeupHHMM);
  if (start == null || end == null) return null;
  let diff = end - start;
  if (diff <= 0) diff += 24 * 60;
  return Number((diff / 60).toFixed(2));
}
