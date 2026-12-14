import { createHolidayCalendar } from './calendar';
import type { BOTHoliday } from './types';

export const DEFAULT_HOLIDAY_FEED_URL =
  'https://krizad.github.io/thai-financial-holiday-helper-package/holidays-v1.json';

export interface HolidayFeed {
  schemaVersion: 1;
  checkedAt: string;
  holidays: BOTHoliday[];
}

export interface HolidayFeedCache {
  get(): Promise<unknown>;
  set(feed: HolidayFeed): Promise<void>;
}

export interface HolidayFeedOptions {
  /** If overriding the official URL, use a trusted HTTPS source and a dedicated cache. */
  url?: string;
  timeoutMs?: number;
  cache?: HolidayFeedCache;
  /** For tests or platform-specific HTTP clients. */
  fetch?: typeof fetch;
}

const fields = ['Date', 'DateThai', 'HolidayWeekDay', 'HolidayWeekDayThai',
  'HolidayDescription', 'HolidayDescriptionThai'] as const;

export function validHolidayRow(value: unknown): value is BOTHoliday {
  if (typeof value !== 'object' || value === null) return false;
  const row = value as Record<string, unknown>;
  if (!fields.every(key => typeof row[key] === 'string' && String(row[key]).trim() !== '')) return false;
  const date = String(row.Date);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const timestamp = Date.parse(date);
  return Number.isFinite(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === date;
}

function parseFeed(value: unknown): HolidayFeed {
  if (typeof value !== 'object' || value === null) throw new Error('Invalid holiday feed');
  const v = value as Partial<HolidayFeed>;
  if (v.schemaVersion !== 1 || typeof v.checkedAt !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}T.*Z$/.test(v.checkedAt) || !Number.isFinite(Date.parse(v.checkedAt)) ||
      !Array.isArray(v.holidays) || !v.holidays.length || !v.holidays.every(validHolidayRow) ||
      new Set(v.holidays.map(row => row.Date)).size !== v.holidays.length) {
    throw new Error('Invalid or unsupported holiday feed');
  }
  return { schemaVersion: 1, checkedAt: v.checkedAt, holidays: v.holidays };
}

export function createHolidayFeedLoader(bundled: readonly BOTHoliday[]) {
  return async function loadHolidayCalendar(options: HolidayFeedOptions = {}) {
    const url = new URL(options.url ?? DEFAULT_HOLIDAY_FEED_URL);
    if (url.protocol !== 'https:') throw new TypeError('Holiday feed URL must use HTTPS');
    const timeoutMs = options.timeoutMs ?? 5000;
    if (!Number.isSafeInteger(timeoutMs) || timeoutMs <= 0 || timeoutMs > 60_000) {
      throw new RangeError('Holiday feed timeout must be between 1 and 60000 ms');
    }

    let cached: HolidayFeed | undefined;
    try { if (options.cache) cached = parseFeed(await options.cache.get()); } catch { /* bad cache */ }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    let remote: HolidayFeed | undefined;
    try {
      const response = await (options.fetch ?? fetch)(url, { signal: controller.signal });
      if (!response.ok) throw new Error(`Holiday feed returned HTTP ${response.status}`);
      remote = parseFeed(await response.json());
    } catch { /* preserve last known good data */ }
    finally { clearTimeout(timer); }

    if (remote && (!cached || Date.parse(remote.checkedAt) >= Date.parse(cached.checkedAt))) {
      try { await options.cache?.set(remote); } catch { /* valid remote still usable */ }
      return { calendar: createHolidayCalendar(remote.holidays), source: 'remote' as const, checkedAt: remote.checkedAt };
    }
    if (cached) {
      return { calendar: createHolidayCalendar(cached.holidays), source: 'cache' as const, checkedAt: cached.checkedAt };
    }
    return { calendar: createHolidayCalendar(bundled), source: 'bundled' as const, checkedAt: null };
  };
}
