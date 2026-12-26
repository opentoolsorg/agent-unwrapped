import { localISODate, startOfDayForDays } from './dates.mjs';

/** @typedef {'rolling' | 'monthly' | 'yearly'} PeriodKind */

const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/;
const YEAR_RE = /^\d{4}$/;

export function currentYearMonth(now = new Date()) {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export function normalizeMonthArg(value, now = new Date()) {
  if (value === true || value === undefined) return currentYearMonth(now);
  if (typeof value === 'string' && YEAR_RE.test(value)) return `${value}-01`;
  if (typeof value === 'string' && MONTH_RE.test(value)) return value;
  throw new Error('--monthly expects YYYY-MM or YYYY (calendar month)');
}

export function normalizeYearArg(value, now = new Date()) {
  if (value === true || value === undefined) return String(now.getFullYear());
  if (typeof value === 'string' && YEAR_RE.test(value)) return value;
  throw new Error('--yearly expects a four-digit year (YYYY)');
}

function lastDayOfMonth(year, monthIndex) {
  return new Date(year, monthIndex + 1, 0);
}

/** @returns {{ since: string, until: string, label: string }} */
export function windowForMonth(month, now = new Date()) {
  const ym = normalizeMonthArg(month, now);
  const [year, monthNum] = ym.split('-').map(Number);
  const start = new Date(year, monthNum - 1, 1);
  const monthEnd = lastDayOfMonth(year, monthNum - 1);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const end = monthEnd > today ? today : monthEnd;
  return {
    since: localISODate(start),
    until: localISODate(end),
    label: ym,
  };
}

/** @returns {{ since: string, until: string, label: string }} */
export function windowForYear(year, now = new Date()) {
  const y = Number(normalizeYearArg(year, now));
  const start = new Date(y, 0, 1);
  const yearEnd = new Date(y, 11, 31);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const end = yearEnd > today ? today : yearEnd;
  return {
    since: localISODate(start),
    until: localISODate(end),
    label: String(y),
  };
}

/** @returns {{ since: string, until: string, label: string }} */
export function windowForRollingDays(days, now = new Date()) {
  if (!Number.isFinite(days) || days <= 0) throw new Error('--days must be a positive number');
  const until = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const since = startOfDayForDays(days, now);
  return {
    since: localISODate(since),
    until: localISODate(until),
    label: `last-${days}-days`,
  };
}

function previousMonth(month) {
  const [y, m] = month.split('-').map(Number);
  const d = new Date(y, m - 2, 1);
  return currentYearMonth(d);
}

function previousYear(year) {
  return String(Number(year) - 1);
}

function previousRollingWindow(primary) {
  const sinceMs = Date.parse(`${primary.since}T00:00:00`);
  const untilMs = Date.parse(`${primary.until}T00:00:00`);
  if (!Number.isFinite(sinceMs) || !Number.isFinite(untilMs)) throw new Error('invalid rolling window');
  const spanDays = Math.max(1, Math.round((untilMs - sinceMs) / (24 * 60 * 60 * 1000)) + 1);
  const compareUntil = new Date(sinceMs);
  compareUntil.setDate(compareUntil.getDate() - 1);
  const compareSince = new Date(compareUntil);
  compareSince.setDate(compareSince.getDate() - (spanDays - 1));
  return {
    since: localISODate(compareSince),
    until: localISODate(compareUntil),
    label: `previous-${spanDays}-days`,
  };
}

/**
 * Resolve primary (and optional compare) collection windows from CLI-ish options.
 * @param {{ days?: number, monthly?: boolean | string, yearly?: boolean | string, compare?: boolean, now?: Date }} opts
 */
export function resolveCollectionWindows(opts = {}) {
  const now = opts.now instanceof Date ? opts.now : new Date(opts.now ?? Date.now());
  /** @type {PeriodKind} */
  let kind = 'rolling';
  let primary;

  if (opts.monthly !== undefined && opts.monthly !== false) {
    if (opts.yearly !== undefined && opts.yearly !== false) throw new Error('use only one of --monthly or --yearly');
    kind = 'monthly';
    primary = windowForMonth(opts.monthly, now);
  } else if (opts.yearly !== undefined && opts.yearly !== false) {
    kind = 'yearly';
    primary = windowForYear(opts.yearly, now);
  } else if (opts.days != null) {
    primary = windowForRollingDays(opts.days, now);
  } else {
    primary = { since: null, until: null, label: 'all-time' };
  }

  let compare;
  if (opts.compare) {
    if (!primary.since || !primary.until) {
      throw new Error('--compare requires --days, --monthly, or --yearly');
    }
    if (kind === 'monthly') compare = windowForMonth(previousMonth(primary.label), now);
    else if (kind === 'yearly') compare = windowForYear(previousYear(primary.label), now);
    else compare = previousRollingWindow(primary);
  }

  return { kind, primary, compare: compare || null };
}

/** Attachable period metadata for the Wrapped model (Phase 5 scaffold). */
export function periodMetaFromWindows(windows) {
  const meta = {
    kind: windows.kind,
    label: windows.primary.label,
    since: windows.primary.since,
    until: windows.primary.until,
  };
  if (windows.compare) {
    meta.compare = {
      label: windows.compare.label,
      since: windows.compare.since,
      until: windows.compare.until,
    };
  }
  return meta;
}

export function attachCompareTotals(periodMeta, compareStory) {
  if (!periodMeta?.compare || !compareStory?.totals) return periodMeta;
  return {
    ...periodMeta,
    compare: {
      ...periodMeta.compare,
      totals: {
        tokens: compareStory.totals.tokens,
        cost: compareStory.totals.cost,
        sessions: compareStory.totals.sessions,
        activeDays: compareStory.totals.activeDays,
      },
    },
  };
}