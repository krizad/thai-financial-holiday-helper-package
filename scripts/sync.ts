import axios from 'axios';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as dotenv from 'dotenv';
import type { BOTResponse } from '../src/types';
import { bangkokYear, mergeHolidayYears } from './sync-data';

dotenv.config();
const API_URL = 'https://gateway.api.bot.or.th/financial-institutions-holidays/';

async function sync() {
  const auth = process.env.BOT_API_AUTH;
  if (!auth) throw new Error('BOT_API_AUTH environment variable is not set.');
  const file = path.join(__dirname, '../data/holidays.json');
  const existing = JSON.parse(fs.readFileSync(file, 'utf8'));
  const currentYear = bangkokYear(new Date());
  const required = [currentYear - 1, currentYear];
  const updates = new Map<number, unknown>();
  for (const year of [...required, currentYear + 1]) {
    console.log(`Fetching holidays for ${year}...`);
    const response = await axios.get<BOTResponse>(API_URL, {
      params: { year },
      headers: { Accept: 'application/json', Authorization: auth },
      timeout: 10_000,
      // The optional future year sometimes has not been published yet.
      validateStatus: status => status === 200 || (
        year > currentYear && (status === 204 || status === 404)
      ),
    });
    updates.set(year, response.status === 200 ? response.data?.result?.data : []);
  }
  const holidays = mergeHolidayYears(existing, updates, required);
  const temporary = `${file}.tmp`;
  fs.writeFileSync(temporary, JSON.stringify(holidays, null, 2), 'utf8');
  fs.renameSync(temporary, file);
  console.log(`Saved ${holidays.length} holidays; older years retained.`);
}

sync().catch(error => {
  // Do not log Axios request config, which includes the authorization header.
  console.error(error instanceof Error ? error.message : 'Holiday sync failed');
  process.exitCode = 1;
});
