# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.0] - 2027-01-01

### Added

- Added `isWeekend(date)`, `nextBusinessDay(date)`, `previousBusinessDay(date)`, and `countBusinessDays(start, end)` helpers (exported from both `createHolidayCalendar()` and root entrypoint)
- Updated demo playground and standardized bilingual EN/TH `README.md`
- Upgraded `vitest` (`4.x`), `typescript` (`5.4+`), `tsup` (`8.5+`), added ESLint 9 + Prettier configs, and aligned CI matrix to Node 20/22 with `lint` + `typecheck`

## [1.0.4] - 2027-01-01

### Added

- Re-exported `coveredYears` and `classifyDay` from the package root entrypoint (`src/index.ts`)
- Added `typecheck` script and included it in `prepublishOnly`

### Fixed

- `normalizeDate()` now validates `YYYY-MM-DD` strings against calendar rollover (e.g. rejecting `'2026-02-30'` with `TypeError`) across all lookup functions
- Fixed `src/__tests__/feed.test.ts` to derive future test dates dynamically from `coveredYears`

### Changed

- Replaced linear `holidays.find()` in `getHoliday()` with an O(1) `Map` lookup shared with `isHoliday()`
- Redesigned demo site with unified KriZad Thai Helpers theme, Light/Dark mode, and bilingual TH/EN switcher

## 1.0.0 - 2025-06-18

### Added

- Initial release of `@krizad/thai-financial-holiday-helper`
- `isHoliday(date)` — check if a date is a Thai financial institution holiday
- `isBusinessDay(date)` — check if a date is a business day (not weekend or holiday)
- `getHoliday(date)` — get holiday details for a specific date
- `getHolidays(year?, month?)` — list holidays with optional year/month filter
- `getNextHoliday(date?)` — find the next holiday from a given date
- `getHolidaysInRange(start, end)` — list holidays within a date range
- `addBusinessDays(date, days)` — add/subtract business days from a date
- `getBusinessDaysInRange(start, end)` — list all business days in a range
- TypeScript types: `BOTHoliday`, `DateInput`
- Holiday data synced from Bank of Thailand (ธปท.) API