# @krizad/thai-financial-holiday-helper

[![npm version](https://img.shields.io/npm/v/@krizad/thai-financial-holiday-helper.svg)](https://www.npmjs.com/package/@krizad/thai-financial-holiday-helper)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node >=18](https://img.shields.io/badge/node-%3E%3D18-brightgreen.svg)](package.json)
[![Live Demo](https://img.shields.io/badge/demo-interactive-2563eb.svg)](https://krizad.github.io/thai-financial-holiday-helper-package/)

Thai financial institution holidays synced from the Bank of Thailand (BOT) API, with O(1) holiday lookups, business-day calculators, strict calendar-date validation, and an optional live feed loader with cache fallback.

ข้อมูลวันหยุดสถาบันการเงินไทยจากธนาคารแห่งประเทศไทย (ธปท.) พร้อมฟังก์ชันตรวจสอบวันหยุด/วันทำการแบบ O(1) คำนวณวันทำการ ตรวจสอบวันที่จริงในปฏิทิน และโหลดข้อมูลล่าสุดออนไลน์พร้อม cache fallback

---

## Features / ความสามารถหลัก

- **Official BOT Data** — Synced from Bank of Thailand API Gateway (`gateway.api.bot.or.th`) covering recent and current/announced years
- **Offline Snapshot + Optional Live Feed** — Zero network calls by default; call `loadHolidayCalendar()` once per job to read the latest published feed
- **Strict Date Validation** — Rejects invalid dates and calendar rollovers (e.g. `'2026-02-30'`) with `TypeError`
- **Business-Day Math** — `isWeekend`, `isBusinessDay`, `addBusinessDays`, `nextBusinessDay`, `previousBusinessDay`, `countBusinessDays`, and `getBusinessDaysInRange`
- **Explicit Coverage Awareness** — `coveredYears` and `classifyDay()` distinguish `'holiday' | 'weekend' | 'business' | 'unknown'`
- **Dual ESM / CJS + Full TypeScript Types** — Zero runtime dependencies, tree-shakeable (`sideEffects: false`)

## Installation / การติดตั้ง

```bash
# npm
npm install @krizad/thai-financial-holiday-helper

# pnpm
pnpm add @krizad/thai-financial-holiday-helper

# yarn
yarn add @krizad/thai-financial-holiday-helper
```

## Usage Examples / ตัวอย่างการใช้งาน

### 1. Check Holidays, Weekends & Day Classification

```typescript
import {
  isHoliday,
  isWeekend,
  isBusinessDay,
  classifyDay,
  getHoliday,
  getNextHoliday,
  coveredYears,
} from '@krizad/thai-financial-holiday-helper';

isHoliday('2026-01-01');     // true
isWeekend('2026-01-03');     // true (Saturday)
isBusinessDay('2026-01-05'); // true
classifyDay('2026-01-01');   // 'holiday' | 'weekend' | 'business' | 'unknown'

const detail = getHoliday('2026-01-01');
// { Date: '2026-01-01', HolidayDescription: 'New Year’s Day', HolidayDescriptionThai: 'วันขึ้นปีใหม่', ... }

const next = getNextHoliday('2025-12-31');
console.log(coveredYears); // frozen sorted array of covered years
```

### 2. Business-Day Calculations & Range Queries

```typescript
import {
  addBusinessDays,
  nextBusinessDay,
  previousBusinessDay,
  countBusinessDays,
  getBusinessDaysInRange,
  getHolidaysInRange,
} from '@krizad/thai-financial-holiday-helper';

const dueDate = addBusinessDays('2026-04-10', 3); // skips Songkran & weekend
const nextBiz = nextBusinessDay('2025-12-31');    // Date (2026-01-05)
const prevBiz = previousBusinessDay('2026-01-05'); // Date (2025-12-30)

const totalBiz = countBusinessDays('2026-01-01', '2026-01-06'); // 2 (no Date[] allocation)
const bizDays = getBusinessDaysInRange('2026-01-01', '2026-01-06');
const holidays = getHolidaysInRange('2026-01-01', '2026-01-05');
```

### 3. List Holidays by Year or Month

```typescript
import { getHolidays } from '@krizad/thai-financial-holiday-helper';

const all = getHolidays();
const y2026 = getHolidays(2026);
const jan2026 = getHolidays(2026, 1);
```

### 4. Live Feed Without npm Upgrades (`loadHolidayCalendar`)

```typescript
import { loadHolidayCalendar } from '@krizad/thai-financial-holiday-helper';

const { calendar, source, checkedAt } = await loadHolidayCalendar({ timeoutMs: 3000 });
const day = calendar.classifyDay('2026-12-16');
if (day === 'unknown') {
  // No holiday data for that year. Do not silently treat the weekday as a business day.
}
console.log(source); // 'remote' | 'cache' | 'bundled'
console.log(checkedAt);
```

## API Reference

| Function / Export | Description (EN / TH) |
| --- | --- |
| `isHoliday(date): boolean` | Check if date is a BOT holiday (O(1) Map) / ตรวจสอบวันหยุดธนาคาร |
| `isWeekend(date): boolean` | Check if date is Saturday or Sunday / ตรวจสอบวันเสาร์-อาทิตย์ |
| `isBusinessDay(date): boolean` | Check if date is not a weekend or holiday / ตรวจสอบวันทำการ |
| `classifyDay(date)` | Return `'holiday' \| 'weekend' \| 'business' \| 'unknown'` / จำแนกประเภทวัน |
| `getHoliday(date): BOTHoliday \| null` | Get holiday details or `null` (O(1) Map) / ดึงรายละเอียดวันหยุด |
| `getHolidays(year?, month?): BOTHoliday[]` | List holidays with optional filters / ดึงรายการวันหยุดทั้งปีหรือรายเดือน |
| `getNextHoliday(date?): BOTHoliday \| null` | Find the next upcoming holiday / หาวันหยุดถัดไป |
| `getHolidaysInRange(start, end): BOTHoliday[]` | List holidays in range (inclusive) / รายการวันหยุดในช่วงวันที่ |
| `addBusinessDays(date, days): Date` | Add/subtract business days / บวกหรือลบวันทำการ |
| `nextBusinessDay(date): Date` | Next business day after `date` / วันทำการถัดไป |
| `previousBusinessDay(date): Date` | Previous business day before `date` / วันทำการก่อนหน้า |
| `countBusinessDays(start, end): number` | Count business days in range without allocating `Date[]` / นับจำนวนวันทำการในช่วงวันที่ |
| `getBusinessDaysInRange(start, end): Date[]` | List all business days in range / รายการวันทำการในช่วงวันที่ |
| `coveredYears: readonly number[]` | Frozen sorted years covered by the dataset / รายการปีที่มีข้อมูล |
| `loadHolidayCalendar(options?)` | Load live HTTPS feed with cache & bundled fallback / โหลดข้อมูลล่าสุดออนไลน์ |
| `createHolidayCalendar(rows)` | Build an isolated calendar instance / สร้างปฏิทินแบบแยกอิสระ |
| `BOTHoliday` / `DateInput` / `HolidayFeed` / `HolidayFeedCache` / `HolidayFeedOptions` | Exported TypeScript types |

## Automated Data Sync & npm Release

**Sync Holidays** refreshes the public data feed daily (`04:13 Asia/Bangkok`) or when run manually on `main` with `release_tag` left blank. It updates only the holiday JSON and deploys it to GitHub Pages; it does not create a tag, bump a version, or publish to npm. A scheduled refresh tries the following year as well and preserves existing years. If the source omits dates already recorded, the workflow fails rather than silently deleting them.

The public feed path is `https://krizad.github.io/thai-financial-holiday-helper-package/holidays-v1.json`. Its contract is `{ schemaVersion: 1, checkedAt, holidays }`; no Bank of Thailand credentials are required to read it. `source` is `remote`, `cache`, or `bundled`. For last-known-good data across restarts, supply `cache: { get, set }` backed by durable storage; without it a failed refresh uses the packaged snapshot.

### Releasing code changes to npm (Trusted Publishing / OIDC)

For code/API changes, prepare a version bump and commit, create the matching `vX.Y.Z` tag on `main`, then invoke **Actions → Sync Holidays → Run workflow** on `main` with `release_tag` set to `vX.Y.Z`. This publishes via npm Trusted Publishing (OIDC, no `NPM_TOKEN` needed):

- Provider: **GitHub Actions**
- Organization or user: `krizad`
- Repository: `thai-financial-holiday-helper-package`
- Workflow filename: `sync.yml`
- Environment: `Holidat Package`
- Allowed actions: enable **`npm publish`**

If the tag's version is already npm `latest`, the workflow exits without publishing; older tags are rejected. Leave `release_tag` blank to refresh and deploy only the data feed.

## KriZad Thai Helpers Suite

| Package | Description | Demo |
| --- | --- | --- |
| [`@krizad/thai-id-helper`](https://www.npmjs.com/package/@krizad/thai-id-helper) | Thai National ID (77 provinces, 927 districts) & Laser ID toolkit | [Live Demo](https://krizad.github.io/thai-id-helper-package/) |
| [`@krizad/thai-address-helper`](https://www.npmjs.com/package/@krizad/thai-address-helper) | Prefix-aware Thai address search, cascading dropdowns & reverse lookup | [Live Demo](https://krizad.github.io/thai-address-helper-package/) |
| [`@krizad/thai-financial-holiday-helper`](https://www.npmjs.com/package/@krizad/thai-financial-holiday-helper) | BOT Thai financial holidays, business-day math & live feed loader | [Live Demo](https://krizad.github.io/thai-financial-holiday-helper-package/) |
| [`@krizad/thai-baht-text`](https://www.npmjs.com/package/@krizad/thai-baht-text) | Thai Baht text converter, number reading, Thai digits & currency formatting | [Live Demo](https://krizad.github.io/thai-baht-text-package/) |
| [`@krizad/thai-phone-helper`](https://www.npmjs.com/package/@krizad/thai-phone-helper) | Thai phone validator, `+66`/E.164 formatter, PDPA masker & NBTC area codes | [Live Demo](https://krizad.github.io/thai-phone-helper-package/) |
| [`@krizad/thai-date-helper`](https://www.npmjs.com/package/@krizad/thai-date-helper) | Buddhist Era (พ.ศ.) date formatter, parser, Thai digits & relative time | [Live Demo](https://krizad.github.io/thai-date-helper-package/) |

## License

[MIT](LICENSE)
