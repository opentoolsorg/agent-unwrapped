function n(value) {
  return Number.isFinite(value) ? value : 0;
}

export function hourLabel(hour) {
  const h = ((hour % 24) + 24) % 24;
  if (h === 0) return 'midnight';
  if (h === 12) return 'noon';
  return h < 12 ? `${h} AM` : `${h - 12} PM`;
}

export function peakHourFromCounts(hoursOfDay) {
  if (!Array.isArray(hoursOfDay) || !hoursOfDay.length) return 0;
  let peak = 0;
  let max = -1;
  for (let i = 0; i < hoursOfDay.length; i++) {
    if (hoursOfDay[i] > max) {
      max = hoursOfDay[i];
      peak = i;
    }
  }
  return peak;
}

export function nightShareFromHourCounts(hoursOfDay) {
  if (!Array.isArray(hoursOfDay)) return 0;
  const total = hoursOfDay.reduce((sum, count) => sum + n(count), 0);
  if (!total) return 0;
  let night = 0;
  for (let h = 0; h < hoursOfDay.length; h++) {
    if (h >= 22 || h < 5) night += n(hoursOfDay[h]);
  }
  return night / total;
}

/**
 * Deterministic hourly activity clock derived from aggregated Claude extras.
 * Prompt text never enters this layer — only counts and timestamps.
 */
export function buildHourly(claudeExtras) {
  if (!claudeExtras || typeof claudeExtras !== 'object') return null;

  const hoursOfDay = Array.isArray(claudeExtras.hourCounts)
    ? [...claudeExtras.hourCounts]
  : Array(24).fill(0);
  while (hoursOfDay.length < 24) hoursOfDay.push(0);

  const weekdays = Array.isArray(claudeExtras.weekdays)
    ? [...claudeExtras.weekdays]
    : Array(7).fill(0);
  while (weekdays.length < 7) weekdays.push(0);

  const peakHour = Number.isFinite(claudeExtras.peakHour)
    ? claudeExtras.peakHour
    : peakHourFromCounts(hoursOfDay);

  const busiestDay = claudeExtras.busiestDay && typeof claudeExtras.busiestDay === 'object'
    ? {
        day: claudeExtras.busiestDay.day,
        hours: n(claudeExtras.busiestDay.hours),
      }
    : null;

  const latestNight = Number.isFinite(claudeExtras.latestNight) ? claudeExtras.latestNight : null;
  const promptCount = hoursOfDay.reduce((sum, count) => sum + n(count), 0);

  return {
    hoursOfDay,
    weekdays,
    peakHour,
    peakHourLabel: hourLabel(peakHour),
    nightShare: nightShareFromHourCounts(hoursOfDay),
    busiestDay,
    latestNight,
    promptCount,
  };
}