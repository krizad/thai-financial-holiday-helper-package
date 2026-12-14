import type { BOTHoliday } from '../src/types';
import { validHolidayRow } from '../src/feed';

export function bangkokYear(date: Date): number {
  return Number(new Intl.DateTimeFormat('en', { timeZone: 'Asia/Bangkok', year: 'numeric' }).format(date));
}

export function mergeHolidayYears(
  existing: BOTHoliday[],
  updates: Map<number, unknown>,
  requiredYears: readonly number[],
): BOTHoliday[] {
  if (!existing.length || !existing.every(validHolidayRow)) throw new Error('Invalid bundled holiday data');
  const result = new Map(existing.map(row => [row.Date, row]));
  for (const year of requiredYears) {
    if (!Array.isArray(updates.get(year)) || !(updates.get(year) as unknown[]).length) {
      throw new Error(`Missing holiday data for required year ${year}`);
    }
  }
  for (const [year, incoming] of updates) {
    if (!Array.isArray(incoming) || !incoming.every(validHolidayRow) ||
        incoming.some(row => !row.Date.startsWith(`${year}-`)) ||
        new Set(incoming.map(row => row.Date)).size !== incoming.length) {
      throw new Error(`Invalid holiday data for ${year}`);
    }
    const dates = new Set(incoming.map(row => row.Date));
    const removed = existing.filter(row => row.Date.startsWith(`${year}-`) && !dates.has(row.Date));
    if (removed.length) {
      throw new Error(`Upstream omitted existing ${year} dates; review before removing: ${removed.map(row => row.Date).join(', ')}`);
    }
    for (const row of incoming) result.set(row.Date, row);
  }
  return [...result.values()].sort((a, b) => a.Date.localeCompare(b.Date));
}
