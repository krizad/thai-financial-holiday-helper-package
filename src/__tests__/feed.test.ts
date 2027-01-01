import { describe, expect, it, vi } from 'vitest';
import { coveredYears, isHoliday, loadHolidayCalendar } from '../index';
import type { HolidayFeed } from '../feed';
import { bangkokYear, mergeHolidayYears } from '../../scripts/sync-data';
import type { BOTHoliday } from '../types';

const row = (Date: string): BOTHoliday => ({
  Date, DateThai: '01/01/2570', HolidayWeekDay: 'Friday', HolidayWeekDayThai: 'ศุกร์',
  HolidayDescription: 'Test holiday', HolidayDescriptionThai: 'วันหยุดทดสอบ',
});

function findDayInYear(year: number, predicate: (dayOfWeek: number) => boolean, skipDate?: string): string {
  for (let day = 1; day <= 14; day++) {
    const dateStr = `${year}-01-${String(day).padStart(2, '0')}`;
    if (dateStr === skipDate) continue;
    const dow = new Date(year, 0, day, 12, 0, 0).getDay();
    if (predicate(dow)) return dateStr;
  }
  throw new Error(`Could not find matching day in ${year}`);
}

const futureYear = Math.max(...coveredYears) + 2;
const futureHolidayDate = findDayInYear(futureYear, dow => dow >= 1 && dow <= 5);
const futureBusinessDate = findDayInYear(futureYear, dow => dow >= 1 && dow <= 5, futureHolidayDate);
const uncoveredYear = futureYear + 1;
const uncoveredWeekday = findDayInYear(uncoveredYear, dow => dow >= 1 && dow <= 5);
const uncoveredWeekend = findDayInYear(uncoveredYear, dow => dow === 0 || dow === 6);

const feed: HolidayFeed = {
  schemaVersion: 1,
  checkedAt: '2026-12-14T03:00:00.000Z',
  holidays: [row(futureHolidayDate)],
};
const reply = (body: unknown) => vi.fn(async () => Response.json(body));

describe('live holiday feed', () => {
  it('loads once per job, exposes unknown coverage, and leaves the offline lookup unchanged', async () => {
    const fetch = reply(feed);
    const set = vi.fn(async () => {});
    const loaded = await loadHolidayCalendar({ fetch, cache: { get: async () => undefined, set } });
    expect(loaded.source).toBe('remote');
    expect(loaded.calendar.classifyDay(futureHolidayDate)).toBe('holiday');
    expect(loaded.calendar.classifyDay(futureBusinessDate)).toBe('business');
    expect(loaded.calendar.classifyDay(uncoveredWeekday)).toBe('unknown');
    expect(loaded.calendar.classifyDay(uncoveredWeekend)).toBe('weekend');
    expect(loaded.calendar.isBusinessDay(futureHolidayDate)).toBe(false);
    expect(isHoliday(futureHolidayDate)).toBe(false);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(set).toHaveBeenCalledWith(feed);
  });
  it('keeps valid cached data if an older deployment is returned', async () => {
    const set = vi.fn(async () => {});
    const loaded = await loadHolidayCalendar({
      fetch: reply({ ...feed, checkedAt: '2026-12-13T03:00:00.000Z' }),
      cache: { get: async () => feed, set },
    });
    expect(loaded.source).toBe('cache');
    expect(set).not.toHaveBeenCalled();
  });
  it('falls back to cache on bad schema, duplicate rows, or invalid dates', async () => {
    for (const bad of [
      { ...feed, schemaVersion: 2 },
      { ...feed, holidays: [row(futureHolidayDate), row(futureHolidayDate)] },
      { ...feed, holidays: [row('2027-02-30')] },
    ]) {
      const loaded = await loadHolidayCalendar({ fetch: reply(bad), cache: { get: async () => feed, set: async () => {} } });
      expect(loaded.source).toBe('cache');
      expect(loaded.calendar.isHoliday(futureHolidayDate)).toBe(true);
    }
  });
  it('uses the bundled fallback when network and cache fail', async () => {
    const loaded = await loadHolidayCalendar({
      fetch: vi.fn(async () => new Response(null, { status: 503 })),
      cache: { get: async () => { throw new Error('unavailable'); }, set: async () => {} },
    });
    expect(loaded.source).toBe('bundled');
    expect(loaded.calendar.classifyDay('2026-12-16')).toBe('holiday');
  });
  it('bounds a stalled network request', async () => {
    const fetch: typeof globalThis.fetch = (_, init) => new Promise((_, reject) => {
      init?.signal?.addEventListener('abort', () => reject(new Error('timed out')), { once: true });
    });
    expect((await loadHolidayCalendar({ fetch, timeoutMs: 5 })).source).toBe('bundled');
  });
});

describe('safe sync', () => {
  const previous = [row('2022-01-03'), row('2025-01-01'), row('2026-01-01')];
  const incoming = new Map<number, unknown>([
    [2025, [row('2025-01-01')]],
    [2026, [row('2026-01-01'), row('2026-12-16')]],
    [2027, []],
  ]);
  it('keeps historical years and adds new dates; an empty unpublished future year is allowed', () => {
    expect(mergeHolidayYears(previous, incoming, [2025, 2026]).map(row => row.Date))
      .toEqual(['2022-01-03', '2025-01-01', '2026-01-01', '2026-12-16']);
  });
  it('refuses empty required years, invalid dates or dropped dates', () => {
    for (const bad of [[], [row('2026-02-30')], [row('2026-12-16')], [row('2027-01-01')]]) {
      expect(() => mergeHolidayYears(previous, new Map(incoming).set(2026, bad), [2025, 2026])).toThrow();
    }
  });
  it('uses the Bangkok year around midnight', () => {
    expect(bangkokYear(new Date('2026-12-31T18:00:00Z'))).toBe(2027);
  });
});
