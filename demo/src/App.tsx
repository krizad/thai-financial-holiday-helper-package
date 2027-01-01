import { useMemo, useState } from 'react';
import {
  addBusinessDays,
  classifyDay,
  countBusinessDays,
  coveredYears,
  getHoliday,
  getHolidays,
  getHolidaysInRange,
  getNextHoliday,
  isBusinessDay,
  isHoliday,
  isWeekend,
  nextBusinessDay,
  previousBusinessDay,
} from '@krizad/thai-financial-holiday-helper';
import { DemoLayout, useDemoLang, type DemoLang } from './components/DemoLayout';
import { CodeBlock } from './components/CodeBlock';
import {
  IconCalculator,
  IconCalendar,
  IconClock,
  IconCode,
  IconGlobe,
  IconTerminal,
} from './components/Icons';

type PlaygroundTab = 'check' | 'calc' | 'calendar';

const MONTHS_TH = [
  'ทุกเดือน',
  'มกราคม',
  'กุมภาพันธ์',
  'มีนาคม',
  'เมษายน',
  'พฤษภาคม',
  'มิถุนายน',
  'กรกฎาคม',
  'สิงหาคม',
  'กันยายน',
  'ตุลาคม',
  'พฤศจิกายน',
  'ธันวาคม',
];

const MONTHS_EN = [
  'All months',
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const SHORT_MONTHS_TH = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
const SHORT_MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function toLocalDateStr(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function formatDisplayDate(dateStr: string, lang: DemoLang): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  return lang === 'en' ? `${d} ${SHORT_MONTHS_EN[m - 1]} ${y}` : `${d} ${SHORT_MONTHS_TH[m - 1]} ${y + 543}`;
}

function daysBetween(from: string, to: string): number {
  const a = new Date(`${from}T12:00:00`);
  const b = new Date(`${to}T12:00:00`);
  return Math.round((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24));
}

function findNextWeekend(year: number): string {
  for (let d = 1; d <= 10; d++) {
    const dt = new Date(year, 0, d, 12, 0, 0);
    if (dt.getDay() === 0 || dt.getDay() === 6) return toLocalDateStr(dt);
  }
  return `${year}-01-03`;
}

const COPY: Record<
  DemoLang,
  {
    title: string;
    subtitle: (firstYear: number, lastYear: number) => string;
    useCases: { title: string; description: string }[];
    playgroundTitle: string;
    playgroundDesc: string;
    tabCheck: string;
    tabCalc: string;
    tabCalendar: string;
    dateLabel: string;
    coveredLabel: string;
    tryDates: string;
    presetToday: string;
    presetNewYear: string;
    presetSongkran: string;
    presetWeekend: string;
    presetUnknown: string;
    statusLabels: Record<'holiday' | 'weekend' | 'business' | 'unknown', string>;
    detailLabel: string;
    detailNull: string;
    nextLabel: string;
    nextNull: string;
    prevBizLabel: string;
    nextBizLabel: string;
    inDays: (n: number) => string;
    calcTitle: string;
    calcDesc: string;
    calcStartLabel: string;
    calcDaysLabel: string;
    calcResultLabel: string;
    calcInvalid: string;
    quickPick: string;
    daySuffix: (n: number) => string;
    rangeTitle: string;
    rangeDesc: string;
    rangeStartLabel: string;
    rangeEndLabel: string;
    rangeBizLabel: string;
    rangeHolLabel: string;
    daysUnit: (n: number) => string;
    calYearLabel: string;
    calYearOption: (y: number) => string;
    calMonthLabel: string;
    months: string[];
    calCount: (n: number) => string;
    calEmpty: string;
    examplesTitle: string;
    examplesDesc: string;
    examples: { id: string; title: string; desc: string; code: string }[];
  }
> = {
  th: {
    title: 'Thai Financial Holiday Helper',
    subtitle: (first, last) =>
      `ข้อมูลวันหยุดสถาบันการเงินไทยจาก ธปท. (ครอบคลุมปี ${first}–${last}) พร้อมฟังก์ชันตรวจสอบวันทำการ คำนวณบวก/ลบวันทำการ และโหลดข้อมูลล่าสุดออนไลน์ได้`,
    useCases: [
      {
        title: 'ตรวจสอบวันทำการก่อนโอนเงิน / Batch',
        description: 'เช็กได้ทันทีว่าวันนั้นเป็นวันหยุดธนาคาร เสาร์-อาทิตย์ วันทำการ หรือปีที่ยังไม่มีข้อมูล (unknown)',
      },
      {
        title: 'คำนวณวันครบกำหนด & SLA',
        description: 'บวกหรือลบจำนวนวันทำการโดยข้ามวันหยุดธนาคารและเสาร์-อาทิตย์ให้อัตโนมัติ',
      },
      {
        title: 'รองรับทั้ง Offline และ Live Feed',
        description: 'ใช้งานข้อมูลในแพ็กเกจแบบไม่ต้องต่อเน็ต หรือใช้ loadHolidayCalendar() เพื่อรับวันหยุดปีใหม่ล่าสุด',
      },
    ],
    playgroundTitle: 'ทดลองใช้งานจริง',
    playgroundDesc: 'สลับแท็บเพื่อตรวจสอบวันที่ คำนวณวันทำการ หรือดูปฏิทินวันหยุดรายปีและรายเดือน',
    tabCheck: '1. ตรวจสอบวันที่',
    tabCalc: '2. คำนวณวันทำการ',
    tabCalendar: '3. ปฏิทินวันหยุด',
    dateLabel: 'เลือกวันที่ต้องการตรวจสอบ',
    coveredLabel: 'ช่วงปีที่มีข้อมูลในแพ็กเกจ (coveredYears)',
    tryDates: 'ลองวันที่:',
    presetToday: 'วันนี้',
    presetNewYear: 'วันขึ้นปีใหม่',
    presetSongkran: 'สงกรานต์',
    presetWeekend: 'วันหยุดเสาร์-อาทิตย์',
    presetUnknown: 'ปีนอกช่วงข้อมูล (unknown)',
    statusLabels: {
      holiday: 'holiday — วันหยุดสถาบันการเงิน',
      weekend: 'weekend — วันหยุดสุดสัปดาห์',
      business: 'business — วันทำการ',
      unknown: 'unknown — อยู่นอกช่วงปีที่มีข้อมูล',
    },
    detailLabel: 'รายละเอียดวันหยุด (getHoliday)',
    detailNull: 'null (ไม่ใช่วันหยุดสถาบันการเงิน)',
    nextLabel: 'วันหยุดถัดไป (getNextHoliday)',
    nextNull: 'null (ไม่มีข้อมูลวันหยุดหลังจากวันนี้)',
    prevBizLabel: 'วันทำการก่อนหน้า (previousBusinessDay)',
    nextBizLabel: 'วันทำการถัดไป (nextBusinessDay)',
    inDays: (n) => `อีก ${n} วัน`,
    calcTitle: 'บวกหรือลบวันทำการ — addBusinessDays(date, days)',
    calcDesc: 'ใส่จำนวนเต็มบวกเพื่อเดินหน้า หรือติดลบเพื่อย้อนหลัง',
    calcStartLabel: 'วันเริ่มต้น',
    calcDaysLabel: 'จำนวนวันทำการ (บวก / ลบ)',
    calcResultLabel: 'ผลลัพธ์วันที่',
    calcInvalid: 'กรุณาระบุจำนวนเต็ม',
    quickPick: 'เลือกด่วน:',
    daySuffix: (n) => `${n > 0 ? `+${n}` : n} วัน`,
    rangeTitle: 'นับจำนวนวันทำการและวันหยุดในช่วงวันที่',
    rangeDesc: 'ใช้ countBusinessDays() และ getHolidaysInRange()',
    rangeStartLabel: 'ตั้งแต่วันที่',
    rangeEndLabel: 'ถึงวันที่',
    rangeBizLabel: 'จำนวนวันทำการทั้งหมด',
    rangeHolLabel: 'จำนวนวันหยุดสถาบันการเงิน',
    daysUnit: (n) => `${n.toLocaleString()} วัน`,
    calYearLabel: 'ปี (ค.ศ.)',
    calYearOption: (y) => `${y} (พ.ศ. ${y + 543})`,
    calMonthLabel: 'เดือน',
    months: MONTHS_TH,
    calCount: (n) => `ทั้งหมด ${n} วันหยุด`,
    calEmpty: 'ไม่มีวันหยุดสถาบันการเงินในเดือนที่เลือก',
    examplesTitle: 'ตัวอย่างการใช้งานโค้ดครบทุกฟังก์ชัน',
    examplesDesc: 'คัดลอกไปใช้งานในระบบการเงิน บัญชี หรือตั้งเวลาทำงานอัตโนมัติได้ทันที',
    examples: [
      {
        id: 'check',
        title: 'ตรวจสอบวันหยุด วันทำการ และสถานะวัน (classifyDay)',
        desc: 'ตรวจสอบวันที่ได้ทั้ง string (YYYY-MM-DD), Date object และ timestamp พร้อม classifyDay ที่แยกสถานะ unknown เมื่อปีอยู่นอกช่วงข้อมูล',
        code: `import {
  isHoliday,
  isWeekend,
  isBusinessDay,
  classifyDay,
  getHoliday,
  getNextHoliday,
  coveredYears,
} from '@krizad/thai-financial-holiday-helper';

isHoliday('2026-01-01');     // true
isWeekend('2026-01-03');     // true (วันเสาร์)
isBusinessDay('2026-01-05'); // true
classifyDay('2026-01-01');   // 'holiday' | 'weekend' | 'business' | 'unknown'

const detail = getHoliday('2026-01-01');
// { Date: '2026-01-01', HolidayDescriptionThai: 'วันขึ้นปีใหม่', ... }

const next = getNextHoliday('2026-01-05');
console.log(coveredYears);   // รายการปีที่มีข้อมูลครบในแพ็กเกจ`,
      },
      {
        id: 'calc',
        title: 'คำนวณบวก/ลบวันทำการและนับวันทำการในช่วงวันที่',
        desc: 'ข้ามวันเสาร์-อาทิตย์และวันหยุดธนาคารให้อัตโนมัติ เหมาะสำหรับคำนวณวันครบกำหนดชำระ วันโอนเงิน หรือ SLA',
        code: `import {
  addBusinessDays,
  nextBusinessDay,
  previousBusinessDay,
  countBusinessDays,
  getBusinessDaysInRange,
  getHolidaysInRange,
} from '@krizad/thai-financial-holiday-helper';

const dueDate = addBusinessDays('2026-04-10', 3); // ข้ามสงกรานต์และเสาร์-อาทิตย์
const nextBiz = nextBusinessDay('2025-12-31');    // Date (2026-01-05)
const prevBiz = previousBusinessDay('2026-01-05'); // Date (2025-12-30)

const totalBiz = countBusinessDays('2026-01-01', '2026-01-31');
const bizDays = getBusinessDaysInRange('2026-01-01', '2026-01-31');
const holidays = getHolidaysInRange('2026-01-01', '2026-01-31');`,
      },
      {
        id: 'list',
        title: 'ดึงรายการวันหยุดทั้งปีหรือรายเดือน',
        desc: 'ใช้สร้างหน้าปฏิทิน Dropdown หรือส่งข้อมูลต่อให้ระบบแจ้งเตือนภายในองค์กร',
        code: `import { getHolidays } from '@krizad/thai-financial-holiday-helper';

const all = getHolidays();              // ทุกปีที่มีในข้อมูล
const year2026 = getHolidays(2026);     // เฉพาะปี 2026
const april2026 = getHolidays(2026, 4); // เฉพาะเดือนเมษายน 2026`,
      },
      {
        id: 'feed',
        title: 'โหลดข้อมูลล่าสุดออนไลน์พร้อม Fallback & Cache',
        desc: 'สำหรับงาน Production ที่ต้องการรับข้อมูลวันหยุดปีใหม่ทันทีที่ ธปท. ประกาศโดยไม่ต้องอัปเดตเวอร์ชันแพ็กเกจ',
        code: `import { loadHolidayCalendar } from '@krizad/thai-financial-holiday-helper';

const { calendar, source, checkedAt } = await loadHolidayCalendar({
  timeoutMs: 5000,
  // cache: { get: ..., set: ... } (ทางเลือกสำหรับเก็บ last-known-good)
});

console.log(source); // 'remote' | 'cache' | 'bundled'
console.log(checkedAt);
console.log(calendar.classifyDay('2027-01-01'));
console.log(calendar.isBusinessDay('2027-01-04'));`,
      },
    ],
  },
  en: {
    title: 'Thai Financial Holiday Helper',
    subtitle: (first, last) =>
      `Official Bank of Thailand (BOT) financial institution holidays (${first}–${last}) with business-day checks, date math, calendar filtering, and an optional live feed loader.`,
    useCases: [
      {
        title: 'Pre-flight Checks for Transfers & Batches',
        description: 'Know instantly whether a date is a bank holiday, weekend, business day, or outside covered years (unknown).',
      },
      {
        title: 'Due Dates & SLA Calculation',
        description: 'Add or subtract business days while automatically skipping weekends and official bank holidays.',
      },
      {
        title: 'Offline Snapshot or Live Feed',
        description: 'Use the bundled offline dataset zero-config, or call loadHolidayCalendar() to fetch the latest BOT feed.',
      },
    ],
    playgroundTitle: 'Interactive Playground',
    playgroundDesc: 'Switch tabs to check a date, calculate business days, or browse the yearly and monthly holiday calendar.',
    tabCheck: '1. Date Checker',
    tabCalc: '2. Business Day Calc',
    tabCalendar: '3. Holiday Calendar',
    dateLabel: 'Select a date to check',
    coveredLabel: 'Years covered in bundle (coveredYears)',
    tryDates: 'Try date:',
    presetToday: 'Today',
    presetNewYear: "New Year's Day",
    presetSongkran: 'Songkran',
    presetWeekend: 'Weekend',
    presetUnknown: 'Uncovered year (unknown)',
    statusLabels: {
      holiday: 'holiday — Bank holiday',
      weekend: 'weekend — Saturday / Sunday',
      business: 'business — Business day',
      unknown: 'unknown — Outside covered years',
    },
    detailLabel: 'Holiday Details (getHoliday)',
    detailNull: 'null (not a financial institution holiday)',
    nextLabel: 'Next Holiday (getNextHoliday)',
    nextNull: 'null (no upcoming holiday in dataset)',
    prevBizLabel: 'Previous Business Day (previousBusinessDay)',
    nextBizLabel: 'Next Business Day (nextBusinessDay)',
    inDays: (n) => `in ${n} day${n === 1 ? '' : 's'}`,
    calcTitle: 'Add or subtract business days — addBusinessDays(date, days)',
    calcDesc: 'Use a positive integer to move forward, or a negative integer to move backward.',
    calcStartLabel: 'Start date',
    calcDaysLabel: 'Business days (+/-)',
    calcResultLabel: 'Resulting date',
    calcInvalid: 'Please enter an integer',
    quickPick: 'Quick pick:',
    daySuffix: (n) => `${n > 0 ? `+${n}` : n} day${Math.abs(n) === 1 ? '' : 's'}`,
    rangeTitle: 'Count business days & holidays in a date range',
    rangeDesc: 'Powered by countBusinessDays() and getHolidaysInRange()',
    rangeStartLabel: 'Start date',
    rangeEndLabel: 'End date',
    rangeBizLabel: 'Total business days',
    rangeHolLabel: 'Total bank holidays',
    daysUnit: (n) => `${n.toLocaleString()} day${n === 1 ? '' : 's'}`,
    calYearLabel: 'Year (CE)',
    calYearOption: (y) => `${y} (BE ${y + 543})`,
    calMonthLabel: 'Month',
    months: MONTHS_EN,
    calCount: (n) => `${n} holiday${n === 1 ? '' : 's'}`,
    calEmpty: 'No financial institution holidays in this month.',
    examplesTitle: 'Complete Code Examples',
    examplesDesc: 'Copy directly into banking, accounting, or scheduled job workflows.',
    examples: [
      {
        id: 'check',
        title: 'Check Holidays, Business Days & Day Classification',
        desc: 'Accepts YYYY-MM-DD strings, Date objects, or timestamps. Use classifyDay to distinguish unknown years outside coveredYears.',
        code: `import {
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
// { Date: '2026-01-01', HolidayDescription: 'New Year’s Day', ... }

const next = getNextHoliday('2026-01-05');
console.log(coveredYears);   // frozen sorted list of covered years`,
      },
      {
        id: 'calc',
        title: 'Add/Subtract Business Days & Range Queries',
        desc: 'Automatically skips weekends and BOT holidays — ideal for settlement dates, due dates, and SLA tracking.',
        code: `import {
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

const totalBiz = countBusinessDays('2026-01-01', '2026-01-31');
const bizDays = getBusinessDaysInRange('2026-01-01', '2026-01-31');
const holidays = getHolidaysInRange('2026-01-01', '2026-01-31');`,
      },
      {
        id: 'list',
        title: 'List Holidays by Year or Month',
        desc: 'Great for rendering calendars, dropdowns, or syncing internal notification systems.',
        code: `import { getHolidays } from '@krizad/thai-financial-holiday-helper';

const all = getHolidays();              // all bundled years
const year2026 = getHolidays(2026);     // only 2026
const april2026 = getHolidays(2026, 4); // only April 2026`,
      },
      {
        id: 'feed',
        title: 'Load Live Holiday Feed with Fallback & Cache',
        desc: 'Stay up to date as soon as BOT announces next year’s holidays without upgrading your npm package version.',
        code: `import { loadHolidayCalendar } from '@krizad/thai-financial-holiday-helper';

const { calendar, source, checkedAt } = await loadHolidayCalendar({
  timeoutMs: 5000,
  // cache: { get: ..., set: ... } (optional durable last-known-good cache)
});

console.log(source); // 'remote' | 'cache' | 'bundled'
console.log(checkedAt);
console.log(calendar.classifyDay('2027-01-01'));
console.log(calendar.isBusinessDay('2027-01-04'));`,
      },
    ],
  },
};

const STATUS_BADGE_CLASS: Record<'holiday' | 'weekend' | 'business' | 'unknown', string> = {
  holiday: 'badge-danger',
  weekend: 'badge-warning',
  business: 'badge-success',
  unknown: 'badge-neutral',
};

function App() {
  const [lang, setLang] = useDemoLang();
  const c = COPY[lang];

  const todayStr = useMemo(() => toLocalDateStr(new Date()), []);
  const latestCoveredYear = coveredYears[coveredYears.length - 1] ?? new Date().getFullYear();
  const defaultYear = coveredYears.includes(new Date().getFullYear()) ? new Date().getFullYear() : latestCoveredYear;
  const unknownYear = latestCoveredYear + 2;

  const [activeTab, setActiveTab] = useState<PlaygroundTab>('check');
  const [dateInput, setDateInput] = useState(todayStr);

  const checkResult = useMemo(() => {
    if (!dateInput) return null;
    try {
      const status = classifyDay(dateInput);
      const hol = isHoliday(dateInput);
      const weekend = isWeekend(dateInput);
      const biz = isBusinessDay(dateInput);
      const detail = getHoliday(dateInput);
      const next = getNextHoliday(dateInput);
      const prevBiz = toLocalDateStr(previousBusinessDay(dateInput));
      const nextBiz = toLocalDateStr(nextBusinessDay(dateInput));
      const daysUntilNext = next ? daysBetween(dateInput, next.Date) : null;
      return { ok: true as const, status, hol, weekend, biz, detail, next, prevBiz, nextBiz, daysUntilNext };
    } catch (err) {
      return { ok: false as const, message: err instanceof Error ? err.message : String(err) };
    }
  }, [dateInput]);

  const [calcStart, setCalcStart] = useState(todayStr);
  const [calcDays, setCalcDays] = useState('5');
  const [rangeStart, setRangeStart] = useState(`${defaultYear}-01-01`);
  const [rangeEnd, setRangeEnd] = useState(`${defaultYear}-12-31`);

  const addBizResult = useMemo(() => {
    const parsedDays = Number(calcDays);
    if (!calcStart || calcDays.trim() === '' || !Number.isInteger(parsedDays)) return null;
    try {
      return toLocalDateStr(addBusinessDays(calcStart, parsedDays));
    } catch {
      return null;
    }
  }, [calcStart, calcDays]);

  const rangeResult = useMemo(() => {
    if (!rangeStart || !rangeEnd) return null;
    try {
      const businessDays = countBusinessDays(rangeStart, rangeEnd);
      const holidays = getHolidaysInRange(rangeStart, rangeEnd);
      return { businessDays, holidays: holidays.length };
    } catch {
      return null;
    }
  }, [rangeStart, rangeEnd]);

  const [calYear, setCalYear] = useState(defaultYear);
  const [calMonth, setCalMonth] = useState(0);

  const calendarList = useMemo(
    () => (calMonth === 0 ? getHolidays(calYear) : getHolidays(calYear, calMonth)),
    [calYear, calMonth],
  );

  const yearsDesc = useMemo(() => [...coveredYears].sort((a, b) => b - a), []);
  const weekendPreset = useMemo(() => findNextWeekend(defaultYear), [defaultYear]);

  const useCasesWithIcons = c.useCases.map((item, idx) => ({
    ...item,
    icon: [
      <IconCalendar key="calendar" size={18} />,
      <IconCalculator key="calc" size={18} />,
      <IconGlobe key="globe" size={18} />,
    ][idx],
  }));

  return (
    <DemoLayout
      activePackage="thai-holiday"
      packageName="@krizad/thai-financial-holiday-helper"
      title={c.title}
      subtitle={c.subtitle(coveredYears[0], latestCoveredYear)}
      githubUrl="https://github.com/krizad/thai-financial-holiday-helper-package"
      useCases={useCasesWithIcons}
      lang={lang}
      onLangChange={setLang}
    >
      <section className="section" id="playground">
        <div className="section-header">
          <h2 className="section-title section-title-row">
            <span className="section-title-icon">
              <IconTerminal size={17} />
            </span>
            {c.playgroundTitle}
          </h2>
          <p className="section-desc">{c.playgroundDesc}</p>
        </div>

        <div className="card">
          <div className="tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'check'}
              className={`tab-btn ${activeTab === 'check' ? 'active' : ''}`}
              onClick={() => setActiveTab('check')}
            >
              <IconCalendar size={14} />
              {c.tabCheck}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'calc'}
              className={`tab-btn ${activeTab === 'calc' ? 'active' : ''}`}
              onClick={() => setActiveTab('calc')}
            >
              <IconCalculator size={14} />
              {c.tabCalc}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'calendar'}
              className={`tab-btn ${activeTab === 'calendar' ? 'active' : ''}`}
              onClick={() => setActiveTab('calendar')}
            >
              <IconClock size={14} />
              {c.tabCalendar}
            </button>
          </div>

          {activeTab === 'check' && (
            <div>
              <div className="form-grid-2" style={{ alignItems: 'end' }}>
                <div className="field-group">
                  <label htmlFor="holiday-date-input" className="field-label">
                    {c.dateLabel}
                  </label>
                  <input
                    id="holiday-date-input"
                    type="date"
                    className="input mono"
                    value={dateInput}
                    onChange={(e) => setDateInput(e.target.value)}
                  />
                </div>
                <div className="output-box">
                  <div className="output-label">{c.coveredLabel}</div>
                  <div className="output-value">{coveredYears.join(', ')}</div>
                </div>
              </div>

              <div className="chips">
                <span className="chips-label">{c.tryDates}</span>
                <button type="button" className="chip" onClick={() => setDateInput(todayStr)}>
                  {c.presetToday}
                </button>
                <button type="button" className="chip" onClick={() => setDateInput(`${defaultYear}-01-01`)}>
                  {c.presetNewYear}
                </button>
                <button type="button" className="chip" onClick={() => setDateInput(`${defaultYear}-04-13`)}>
                  {c.presetSongkran}
                </button>
                <button type="button" className="chip" onClick={() => setDateInput(weekendPreset)}>
                  {c.presetWeekend}
                </button>
                <button type="button" className="chip" onClick={() => setDateInput(`${unknownYear}-01-04`)}>
                  {c.presetUnknown}
                </button>
              </div>

              {checkResult && !checkResult.ok && (
                <div className="output-box mt-2">
                  <div className="output-value error">{checkResult.message}</div>
                </div>
              )}

              {checkResult && checkResult.ok && (
                <>
                  <div className="badge-row mt-2">
                    <span className={`badge ${STATUS_BADGE_CLASS[checkResult.status]}`}>
                      classifyDay: {c.statusLabels[checkResult.status]}
                    </span>
                    <span className={`badge ${checkResult.hol ? 'badge-danger' : 'badge-neutral'}`}>
                      isHoliday: {String(checkResult.hol)}
                    </span>
                    <span className={`badge ${checkResult.weekend ? 'badge-warning' : 'badge-neutral'}`}>
                      isWeekend: {String(checkResult.weekend)}
                    </span>
                    <span className={`badge ${checkResult.biz ? 'badge-success' : 'badge-neutral'}`}>
                      isBusinessDay: {String(checkResult.biz)}
                    </span>
                  </div>

                  <div className="output-grid mt-3">
                    <div className="output-box">
                      <div className="output-label">{c.prevBizLabel}</div>
                      <div className="output-value">{checkResult.prevBiz}</div>
                    </div>
                    <div className="output-box">
                      <div className="output-label">{c.nextBizLabel}</div>
                      <div className="output-value">{checkResult.nextBiz}</div>
                    </div>
                    <div className="output-box">
                      <div className="output-label">{c.detailLabel}</div>
                      {checkResult.detail ? (
                        <>
                          <div className="output-value plain">
                            {lang === 'en' ? checkResult.detail.HolidayDescription : checkResult.detail.HolidayDescriptionThai}
                          </div>
                          <div className="result-item-sub">
                            {lang === 'en' ? checkResult.detail.HolidayDescriptionThai : checkResult.detail.HolidayDescription} ·{' '}
                            {lang === 'en' ? checkResult.detail.HolidayWeekDay : checkResult.detail.HolidayWeekDayThai} (
                            {formatDisplayDate(checkResult.detail.Date, lang)})
                          </div>
                        </>
                      ) : (
                        <div className="output-value plain muted">{c.detailNull}</div>
                      )}
                    </div>

                    <div className="output-box">
                      <div className="output-label">{c.nextLabel}</div>
                      {checkResult.next ? (
                        <>
                          <div className="output-value plain">
                            {lang === 'en' ? checkResult.next.HolidayDescription : checkResult.next.HolidayDescriptionThai}
                          </div>
                          <div className="result-item-sub">
                            <span className="mono">{checkResult.next.Date}</span> · {formatDisplayDate(checkResult.next.Date, lang)} (
                            {checkResult.daysUntilNext !== null ? c.inDays(checkResult.daysUntilNext) : ''})
                          </div>
                        </>
                      ) : (
                        <div className="output-value plain muted">{c.nextNull}</div>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {activeTab === 'calc' && (
            <div>
              <h3 className="example-title mb-1">{c.calcTitle}</h3>
              <p className="example-desc">{c.calcDesc}</p>

              <div className="form-grid-3" style={{ alignItems: 'end' }}>
                <div className="field-group">
                  <label htmlFor="calc-start" className="field-label">
                    {c.calcStartLabel}
                  </label>
                  <input
                    id="calc-start"
                    type="date"
                    className="input mono"
                    value={calcStart}
                    onChange={(e) => setCalcStart(e.target.value)}
                  />
                </div>
                <div className="field-group">
                  <label htmlFor="calc-days" className="field-label">
                    {c.calcDaysLabel}
                  </label>
                  <input
                    id="calc-days"
                    type="number"
                    step={1}
                    className="input mono"
                    value={calcDays}
                    onChange={(e) => setCalcDays(e.target.value)}
                  />
                </div>
                <div className="output-box">
                  <div className="output-label">{c.calcResultLabel}</div>
                  <div className={`output-value ${!addBizResult ? 'muted' : 'success'}`}>
                    {addBizResult ? `${addBizResult} (${formatDisplayDate(addBizResult, lang)})` : c.calcInvalid}
                  </div>
                </div>
              </div>

              <div className="chips">
                <span className="chips-label">{c.quickPick}</span>
                {[-5, -1, 1, 3, 5, 10].map((n) => (
                  <button key={n} type="button" className="chip mono" onClick={() => setCalcDays(String(n))}>
                    {c.daySuffix(n)}
                  </button>
                ))}
              </div>

              <hr className="divider" />

              <h3 className="example-title mb-1">{c.rangeTitle}</h3>
              <p className="example-desc">{c.rangeDesc}</p>

              <div className="form-grid-2">
                <div className="field-group">
                  <label htmlFor="range-start" className="field-label">
                    {c.rangeStartLabel}
                  </label>
                  <input
                    id="range-start"
                    type="date"
                    className="input mono"
                    value={rangeStart}
                    onChange={(e) => setRangeStart(e.target.value)}
                  />
                </div>
                <div className="field-group">
                  <label htmlFor="range-end" className="field-label">
                    {c.rangeEndLabel}
                  </label>
                  <input
                    id="range-end"
                    type="date"
                    className="input mono"
                    value={rangeEnd}
                    onChange={(e) => setRangeEnd(e.target.value)}
                  />
                </div>
              </div>

              {rangeResult && (
                <div className="output-grid mt-2">
                  <div className="output-box">
                    <div className="output-label">{c.rangeBizLabel}</div>
                    <div className="output-value success">{c.daysUnit(rangeResult.businessDays)}</div>
                  </div>
                  <div className="output-box">
                    <div className="output-label">{c.rangeHolLabel}</div>
                    <div className="output-value">{c.daysUnit(rangeResult.holidays)}</div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'calendar' && (
            <div>
              <div className="form-grid-2">
                <div className="field-group">
                  <label htmlFor="cal-year" className="field-label">
                    {c.calYearLabel}
                  </label>
                  <select id="cal-year" className="select" value={calYear} onChange={(e) => setCalYear(Number(e.target.value))}>
                    {yearsDesc.map((y) => (
                      <option key={y} value={y}>
                        {c.calYearOption(y)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field-group">
                  <label htmlFor="cal-month" className="field-label">
                    {c.calMonthLabel}
                  </label>
                  <select id="cal-month" className="select" value={calMonth} onChange={(e) => setCalMonth(Number(e.target.value))}>
                    {c.months.map((m, idx) => (
                      <option key={m} value={idx}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="badge-row mt-2">
                <span className="badge badge-info">{c.calCount(calendarList.length)}</span>
              </div>

              {calendarList.length === 0 ? (
                <div className="empty-state">{c.calEmpty}</div>
              ) : (
                <div className="result-list">
                  {calendarList.map((h) => (
                    <div key={h.Date} className="result-item">
                      <div>
                        <div className="result-item-title">
                          {lang === 'en' ? h.HolidayDescription : h.HolidayDescriptionThai}
                        </div>
                        <div className="result-item-sub">
                          {lang === 'en' ? h.HolidayDescriptionThai : h.HolidayDescription} ·{' '}
                          {lang === 'en' ? h.HolidayWeekDay : `วัน${h.HolidayWeekDayThai}`}
                        </div>
                      </div>
                      <span className="badge badge-neutral mono">{formatDisplayDate(h.Date, lang)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      <section className="section" id="examples">
        <div className="section-header">
          <h2 className="section-title section-title-row">
            <span className="section-title-icon">
              <IconCode size={17} />
            </span>
            {c.examplesTitle}
          </h2>
          <p className="section-desc">{c.examplesDesc}</p>
        </div>

        <div className="examples-grid">
          {c.examples.map((ex) => (
            <div key={ex.id} className="example-card">
              <h3 className="example-title">{ex.title}</h3>
              <p className="example-desc">{ex.desc}</p>
              <CodeBlock title="example.ts" code={ex.code} lang={lang} />
            </div>
          ))}
        </div>
      </section>
    </DemoLayout>
  );
}

export default App;
