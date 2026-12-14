import * as fs from 'node:fs';
import * as path from 'node:path';
import holidays from '../data/holidays.json';
import { validHolidayRow } from '../src/feed';
import type { HolidayFeed } from '../src/feed';

if (!holidays.length || !holidays.every(validHolidayRow) ||
    new Set(holidays.map(row => row.Date)).size !== holidays.length) {
  throw new Error('Refusing to build a feed from invalid holiday data');
}
const output = path.resolve(process.argv[2] ?? 'holiday-feed-dist');
const feed: HolidayFeed = { schemaVersion: 1, checkedAt: new Date().toISOString(), holidays };
fs.mkdirSync(output, { recursive: true });
fs.writeFileSync(path.join(output, 'holidays-v1.json'), JSON.stringify(feed) + '\n');
