/**
 * Authentic Ge'ez (Ethiopic) numeral conversion utilities.
 * Classical Ge'ez represents positive integers using additive/multiplicative symbols:
 * Ones: ፩–፱, Tens: ፲–፺, Hundred: ፻, Ten-thousand: ፼
 */

const ONES = ['', '፩', '፪', '፫', '፬', '፭', '፮', '፯', '፰', '፱'];
const TENS = ['', '፲', '፳', '፴', '፵', '፶', '፷', '፸', '፹', '፺'];

export function toGeez(num: number): string {
  if (!Number.isFinite(num) || num < 0) return String(num);
  const n = Math.floor(num);
  if (n === 0) return '0';
  if (n < 10) return ONES[n];
  if (n < 100) {
    return `${TENS[Math.floor(n / 10)]}${ONES[n % 10]}`;
  }
  if (n < 10000) {
    const hundreds = Math.floor(n / 100);
    const remainder = n % 100;
    // By classical convention, 100 is written simply as ፻ (not ፩፻)
    const prefix = hundreds === 1 ? '' : toGeez(hundreds);
    const suffix = remainder === 0 ? '' : toGeez(remainder);
    return `${prefix}፻${suffix}`;
  }
  const myriad = Math.floor(n / 10000);
  const remainder = n % 10000;
  const prefix = myriad === 1 ? '' : toGeez(myriad);
  const suffix = remainder === 0 ? '' : toGeez(remainder);
  return `${prefix}፼${suffix}`;
}

export interface GeezChartItem {
  value: number;
  geez: string;
  name: string;
}

export const GEEZ_ONES_CHART: GeezChartItem[] = [
  { value: 1, geez: '፩', name: 'Ahadu' },
  { value: 2, geez: '፪', name: 'Kil’etu' },
  { value: 3, geez: '፫', name: 'Selestu' },
  { value: 4, geez: '፬', name: 'Arba’tu' },
  { value: 5, geez: '፭', name: 'Hamistu' },
  { value: 6, geez: '፮', name: 'Sidistu' },
  { value: 7, geez: '፯', name: 'Seb’atu' },
  { value: 8, geez: '፰', name: 'Semintu' },
  { value: 9, geez: '፱', name: 'Tis’atu' },
];

export const GEEZ_TENS_CHART: GeezChartItem[] = [
  { value: 10, geez: '፲', name: 'Asertu' },
  { value: 20, geez: '፳', name: 'Isra' },
  { value: 30, geez: '፴', name: 'Selasa' },
  { value: 40, geez: '፵', name: 'Arba' },
  { value: 50, geez: '፶', name: 'Hamsa' },
  { value: 60, geez: '፷', name: 'Sidsa' },
  { value: 70, geez: '፸', name: 'Seb’a' },
  { value: 80, geez: '፹', name: 'Semanya' },
  { value: 90, geez: '፺', name: 'Tisa' },
];

export const GEEZ_HIGH_CHART: GeezChartItem[] = [
  { value: 100, geez: '፻', name: 'Mi’et' },
  { value: 200, geez: '፪፻', name: '2 × 100' },
  { value: 1000, geez: '፲፻', name: '10 × 100' },
  { value: 10000, geez: '፼', name: 'Ilf' },
];

/** Deterministic PRNG (Mulberry32) for daily seeded puzzles */
export function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function getTodayKey(offsetDays = 0): string {
  const now = new Date();
  now.setDate(now.getDate() + offsetDays);
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

const AM_MONTHS = ['ጃን', 'ፌብ', 'ማር', 'ኤፕ', 'ሜይ', 'ጁን', 'ጁላይ', 'ኦገ', 'ሴፕ', 'ኦክ', 'ኖቬ', 'ዲሴ'];

export function formatDisplayDate(dateKey: string, language: 'en' | 'am' = 'en'): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  if (!y || !m || !d) return dateKey;
  if (language === 'am') {
    const monthLabel = AM_MONTHS[m - 1] ?? String(m);
    return `${monthLabel} ${d}, ${y}`;
  }
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getDayIndex(dateKey: string): number {
  const [y, m, d] = dateKey.split('-').map(Number);
  const epoch = new Date(Date.UTC(2025, 0, 1)).getTime();
  const target = Date.UTC(y, m - 1, d);
  return Math.max(0, Math.floor((target - epoch) / 86400000));
}

export const ETHIOPIAN_MONTHS = [
  { en: 'Meskerem', am: 'መስከረም' },
  { en: 'Tikimt', am: 'ጥቅምት' },
  { en: 'Hidar', am: 'ኅዳር' },
  { en: 'Tahsas', am: 'ታኅሣሥ' },
  { en: 'Tir', am: 'ጥር' },
  { en: 'Yekatit', am: 'የካቲት' },
  { en: 'Megabit', am: 'መጋቢት' },
  { en: 'Miazia', am: 'ሚያዝያ' },
  { en: 'Ginbot', am: 'ግንቦት' },
  { en: 'Sene', am: 'ሰኔ' },
  { en: 'Hamle', am: 'ሐምሌ' },
  { en: 'Nehase', am: 'ነሐሴ' },
  { en: 'Pagume', am: 'ጳጉሜ' },
];

/** Convert a Gregorian calendar date to the Ethiopian calendar using Julian Day Number. */
export function gregorianToEthiopianDate(date: Date = new Date()): {
  year: number;
  month: number;
  day: number;
  monthNameEn: string;
  monthNameAm: string;
} {
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();

  // Gregorian date -> Julian Day Number
  const a = Math.floor((14 - m) / 12);
  const yy = y + 4800 - a;
  const mm = m + 12 * a - 3;
  const jdn =
    d +
    Math.floor((153 * mm + 2) / 5) +
    365 * yy +
    Math.floor(yy / 4) -
    Math.floor(yy / 100) +
    Math.floor(yy / 400) -
    32045;

  // JDN -> Ethiopian calendar (epoch 1723856)
  const eraOffset = 1723856;
  const r = (jdn - eraOffset) % 1461;
  const n = (r % 365) + 365 * Math.floor(r / 1460);
  const ethYear =
    4 * Math.floor((jdn - eraOffset) / 1461) +
    Math.floor(r / 365) -
    Math.floor(r / 1460);
  const ethMonth = Math.floor(n / 30) + 1;
  const ethDay = (n % 30) + 1;
  const monthInfo = ETHIOPIAN_MONTHS[ethMonth - 1] ?? ETHIOPIAN_MONTHS[0];

  return {
    year: ethYear,
    month: ethMonth,
    day: ethDay,
    monthNameEn: monthInfo.en,
    monthNameAm: monthInfo.am,
  };
}

/** True when Ethiopian New Year (Meskerem 1) falls on Sep 12 in the given Gregorian year. */
export function isEthiopianNewYearOnSep12(gregYear: number): boolean {
  return (gregYear + 1) % 4 === 0;
}

/** Ethiopian leap years (Luke year) occur when ethYear % 4 === 3, giving Pagume 6 days. */
export function isEthiopianLeapYear(ethYear: number): boolean {
  return ((ethYear % 4) + 4) % 4 === 3;
}

/** Number of days in the given Ethiopian month (1–12 have 30 days; 13 Pagume has 5 or 6). */
export function getEthiopianMonthDays(ethYear: number, ethMonth: number): number {
  if (ethMonth === 13) return isEthiopianLeapYear(ethYear) ? 6 : 5;
  return 30;
}

/** Convert a full Ethiopian date (year, month 1–13, day) to a Gregorian Date via JDN. */
export function ethiopianToGregorianDate(
  ethYear: number,
  ethMonth: number,
  ethDay: number
): Date {
  const eraOffset = 1723856;
  const safeMonth = Math.min(13, Math.max(1, Math.floor(ethMonth)));
  const maxDay = getEthiopianMonthDays(ethYear, safeMonth);
  const safeDay = Math.min(maxDay, Math.max(1, Math.floor(ethDay)));
  const jdn =
    eraOffset +
    365 +
    365 * (ethYear - 1) +
    Math.floor(ethYear / 4) +
    30 * safeMonth +
    safeDay -
    31;

  // JDN -> Gregorian calendar
  const l = jdn + 68569;
  const n = Math.floor((4 * l) / 146097);
  const l2 = l - Math.floor((146097 * n + 3) / 4);
  const i = Math.floor((4000 * (l2 + 1)) / 1461001);
  const l3 = l2 - Math.floor((1461 * i) / 4) + 31;
  const j = Math.floor((80 * l3) / 2447);
  const day = l3 - Math.floor((2447 * j) / 80);
  const l4 = Math.floor(j / 11);
  const month = j + 2 - 12 * l4;
  const year = 100 * (n - 49) + i + l4;
  return new Date(year, month - 1, day);
}
