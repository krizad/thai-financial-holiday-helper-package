import { describe, expect, it, vi } from 'vitest';
import { isHoliday, loadHolidayCalendar } from '../index';
import type { HolidayFeed } from '../feed';
import { bangkokYear, mergeHolidayYears } from '../../scripts/sync-data';
import type { BOTHoliday } from '../types';

const row = (Date: string): BOTHoliday => ({
  Date, DateThai: '01/01/2570', HolidayWeekDay: 'Friday', HolidayWeekDayThai: 'ศุกร์',
  HolidayDescription: 'Test holiday', HolidayDescriptionThai: 'วันหยุดทดสอบ',
});
const feed: HolidayFeed = {
  schemaVersion: 1,
  checkedAt: '2026-12-14T03:00:00.000Z',
  holidays: [row('2027-01-01')],
};
const reply = (body: unknown) => vi.fn(async () => Response.json(body));

describe('live holiday feed', () => {
  it('loads once per job, exposes unknown coverage, and leaves the offline lookup unchanged', async () => {
    const fetch = reply(feed);
    const set = vi.fn(async () => {});
    const loaded = await loadHolidayCalendar({ fetch, cache: { get: async () => undefined, set } });
    expect(loaded.source).toBe('remote');
    expect(loaded.calendar.classifyDay('2027-01-01')).toBe('holiday');
    expect(loaded.calendar.classifyDay('2027-01-04')).toBe('business');
    expect(loaded.calendar.classifyDay('2028-01-03')).toBe('unknown');
    expect(loaded.calendar.classifyDay('2028-01-02')).toBe('weekend');
    expect(loaded.calendar.isBusinessDay('2027-01-01')).toBe(false);
    expect(isHoliday('2027-01-01')).toBe(false);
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
      { ...feed, holidays: [row('2027-01-01'), row('2027-01-01')] },
      { ...feed, holidays: [row('2027-02-30')] },
    ]) {
      const loaded = await loadHolidayCalendar({ fetch: reply(bad), cache: { get: async () => feed, set: async () => {} } });
      expect(loaded.source).toBe('cache');
      expect(loaded.calendar.isHoliday('2027-01-01')).toBe(true);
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
