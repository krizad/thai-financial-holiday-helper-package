import holidaysData from '../data/holidays.json';
import { BOTHoliday } from './types';
import { createHolidayCalendar } from './calendar';
import { createHolidayFeedLoader } from './feed';

export type { DateInput } from './calendar';
export { createHolidayCalendar } from './calendar';
export { DEFAULT_HOLIDAY_FEED_URL } from './feed';
export type { HolidayFeed, HolidayFeedCache, HolidayFeedOptions } from './feed';
export * from './types';

const bundled = createHolidayCalendar(holidaysData);

export const {
  isHoliday,
  isWeekend,
  getHoliday,
  isBusinessDay,
  addBusinessDays,
  nextBusinessDay,
  previousBusinessDay,
  countBusinessDays,
  getHolidays,
  getNextHoliday,
  getHolidaysInRange,
  getBusinessDaysInRange,
  coveredYears,
  classifyDay,
} = bundled;

export const rawHolidays: BOTHoliday[] = holidaysData;
export const loadHolidayCalendar = createHolidayFeedLoader(holidaysData);
