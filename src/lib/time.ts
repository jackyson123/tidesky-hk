/**
 * Hong Kong is UTC+8 all year (no daylight saving). Every time in this app is
 * an instant plus a "minutes after local midnight" number, which keeps the
 * astronomy and tide maths independent of the host timezone.
 */
export const HKT_OFFSET_MINUTES = 8 * 60;

export interface HktParts {
  year: number;
  month: number;
  day: number;
  /** Minutes after local midnight (0–1439). */
  minutes: number;
  seconds: number;
}

const pad = (n: number, width = 2) => String(Math.trunc(n)).padStart(width, "0");

export function hktParts(date: Date): HktParts {
  const shifted = new Date(date.getTime() + HKT_OFFSET_MINUTES * 60_000);
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate(),
    minutes: shifted.getUTCHours() * 60 + shifted.getUTCMinutes(),
    seconds: shifted.getUTCSeconds(),
  };
}

export function isoDate(parts: { year: number; month: number; day: number }): string {
  return `${parts.year}-${pad(parts.month)}-${pad(parts.day)}`;
}

export function todayIsoHkt(now: Date = new Date()): string {
  return isoDate(hktParts(now));
}

export function parseIsoDate(iso: string): { year: number; month: number; day: number } {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) throw new Error(`Invalid date: ${iso}`);
  return { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) };
}

export function isIsoDate(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));
}

/** Instant at a given HKT wall-clock time on an ISO date. */
export function hktInstant(iso: string, minutes = 0): Date {
  const { year, month, day } = parseIsoDate(iso);
  return new Date(Date.UTC(year, month - 1, day, 0, minutes) - HKT_OFFSET_MINUTES * 60_000);
}

export function addDaysIso(iso: string, days: number): string {
  const { year, month, day } = parseIsoDate(iso);
  const d = new Date(Date.UTC(year, month - 1, day));
  d.setUTCDate(d.getUTCDate() + days);
  return isoDate({ year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() });
}

export function diffDaysIso(from: string, to: string): number {
  const a = parseIsoDate(from);
  const b = parseIsoDate(to);
  return Math.round((Date.UTC(b.year, b.month - 1, b.day) - Date.UTC(a.year, a.month - 1, a.day)) / 86_400_000);
}

export function weekdayTc(iso: string): string {
  const { year, month, day } = parseIsoDate(iso);
  return ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"][new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
}

export function weekdayShortEn(iso: string): string {
  const { year, month, day } = parseIsoDate(iso);
  return ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"][new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
}

/** "HH:MM" from minutes after midnight (rounded down). */
export function formatMinutes(minutes: number): string {
  const wrapped = ((Math.round(minutes) % 1440) + 1440) % 1440;
  return `${pad(Math.floor(wrapped / 60))}:${pad(wrapped % 60)}`;
}

/** Minutes after midnight from "HH:MM" or "HHMM". */
export function parseClock(value: string): number | null {
  const clean = value.trim();
  if (!clean) return null;
  const hhmm = /^(\d{1,2}):?(\d{2})$/.exec(clean);
  if (!hhmm) return null;
  const hours = Number(hhmm[1]);
  const minutes = Number(hhmm[2]);
  if (hours > 24 || minutes > 59) return null;
  return hours * 60 + minutes;
}

/** 12-hour clock, e.g. "5:39 pm" — used in a few English labels. */
export function format12h(minutes: number): string {
  const wrapped = ((Math.round(minutes) % 1440) + 1440) % 1440;
  const h24 = Math.floor(wrapped / 60);
  const suffix = h24 >= 12 ? "pm" : "am";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${pad(wrapped % 60)} ${suffix}`;
}
