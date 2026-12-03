// Date helpers. Weeks start on Monday (ISO 8601) and week numbers are ISO weeks.
// All names and formats come from Intl, so they follow the active language.

/** YYYY-MM-DD in local time (no UTC off-by-one). Use this — not toISOString() — for date keys. */
export function toISO(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function parseISO(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

/** 0 = Monday … 6 = Sunday (JS getDay() starts on Sunday) */
export function weekdayIndex(d: Date): number {
  return (d.getDay() + 6) % 7;
}

/** Monday of the given date's week */
export function startOfWeek(d: Date): Date {
  const r = new Date(d);
  r.setDate(d.getDate() - weekdayIndex(d));
  r.setHours(0, 0, 0, 0);
  return r;
}

export function addDays(d: Date, n: number): Date {
  const r = new Date(d);
  r.setDate(d.getDate() + n);
  return r;
}

export function addMonths(d: Date, n: number): Date {
  return new Date(d.getFullYear(), d.getMonth() + n, 1);
}

/** ISO 8601 week number (weeks start on Monday) */
export function getISOWeek(d: Date): number {
  const date = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const day = (date.getDay() + 6) % 7; // 0 = Monday
  date.setDate(date.getDate() - day + 3); // Thursday of that week
  const firstThursday = new Date(date.getFullYear(), 0, 4);
  const fday = (firstThursday.getDay() + 6) % 7;
  firstThursday.setDate(firstThursday.getDate() - fday + 3);
  return 1 + Math.round((date.getTime() - firstThursday.getTime()) / 604800000);
}

/* ---------- locale-aware names and formats ---------- */

const cache = new Map<string, Intl.DateTimeFormat>();
function dtf(locale: string, opts: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = locale + JSON.stringify(opts);
  let f = cache.get(key);
  if (!f) {
    f = new Intl.DateTimeFormat(locale, opts);
    cache.set(key, f);
  }
  return f;
}

/** Capitalise the first letter (Spanish, French, Russian… write month names in lower case) */
function cap(s: string, locale: string): string {
  return s.charAt(0).toLocaleUpperCase(locale) + s.slice(1);
}

/** Month name, e.g. "November" (stand-alone form, capitalised for headings) */
export function monthName(locale: string, month: number): string {
  return cap(dtf(locale, { month: "long" }).format(new Date(2024, month, 1)), locale);
}

/** Weekday name by Monday-based index; 2024-01-01 was a Monday */
export function weekdayName(locale: string, index: number, style: "narrow" | "short" | "long"): string {
  return cap(dtf(locale, { weekday: style }).format(new Date(2024, 0, 1 + index)), locale);
}

/** "November 2026" */
export function formatMonthYear(locale: string, d: Date): string {
  return cap(dtf(locale, { month: "long", year: "numeric" }).format(d), locale);
}

/** "November 2 – 8, 2026" */
export function formatWeekTitle(locale: string, start: Date, end: Date): string {
  return cap(dtf(locale, { day: "numeric", month: "long", year: "numeric" }).formatRange(start, end), locale);
}

/** Short Monday–Sunday range for a date's week: "Nov 2 – 8" */
export function weekRangeLabel(locale: string, iso: string): string {
  const s = startOfWeek(parseISO(iso));
  return dtf(locale, { day: "numeric", month: "short" }).formatRange(s, addDays(s, 6));
}

/** "Monday, November 2, 2026" */
export function formatLong(locale: string, iso: string): string {
  return dtf(locale, { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(parseISO(iso));
}

/** "Nov 2, 2026" */
export function formatShort(locale: string, iso: string): string {
  return dtf(locale, { day: "numeric", month: "short", year: "numeric" }).format(parseISO(iso));
}

/** For narrow columns: "Nov 2" (the year only when it isn't the current one: "Nov 2, 25") */
export function formatCompact(locale: string, iso: string): string {
  const d = parseISO(iso);
  return d.getFullYear() === new Date().getFullYear()
    ? dtf(locale, { day: "numeric", month: "short" }).format(d)
    : dtf(locale, { day: "numeric", month: "short", year: "2-digit" }).format(d);
}
