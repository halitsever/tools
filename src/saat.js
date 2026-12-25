/** Clock arithmetic for the saat hesaplama page. Times and durations are whole minutes; a time of day runs from 0 (00:00) to 1440 (24:00). */
import { formatNumber, isValidDate, dayNumber, addDays, age } from "./yas.js";

export const DAY = 1440;
const MAX_DIGITS = 7;

/**
 * Reads "8:30", "08.30", "8,30", "830" or "0830" into minutes after midnight, or null. Minutes after a separator need two digits,
 * so "8,5" is refused instead of being read as 8:05 or half past eight. "24:00" is allowed as the end of a day.
 */
export function parseTime(text) {
  const s = String(text ?? "").trim();
  const m = s.match(/^(\d{1,2})(?:[:.,](\d{2}))?$/) ?? s.match(/^(\d{1,2})(\d{2})$/);
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2] ?? 0);
  if (min > 59 || h > 24 || (h === 24 && min > 0)) return null;
  return h * 60 + min;
}

/** True while the text can still grow into a valid time, so the page waits instead of showing an error mid-typing. */
export const isPartialTime = (text) => /^(\d{1,3}|\d{1,2}[:.,]\d?)$/.test(String(text ?? "").trim());

/** A whole number of hours or minutes, with an optional Turkish thousands dot; null when it is not one. */
export function parseCount(text) {
  const s = String(text ?? "").trim().replace(/\./g, "");
  return /^\d+$/.test(s) && s.length <= MAX_DIGITS ? Number(s) : null;
}

/**
 * The time from `start` to `end` with a break taken off. An end earlier than the start falls on the next day, as on a night shift.
 * Equal times give 0. A break longer than the span leaves `net` null and sets `breakTooLong`.
 */
export function span(start, end, breakMin = 0) {
  if (![start, end, breakMin].every(Number.isInteger) || start < 0 || end < 0 || start > DAY || end > DAY || breakMin < 0) return null;
  const nextDay = end < start;
  const gross = nextDay ? end + DAY - start : end - start;
  const breakTooLong = breakMin > gross;
  return { start, end, nextDay, same: start === end, gross, breakMin, net: breakTooLong ? null : gross - breakMin, breakTooLong };
}

/** A time moved by `delta` minutes (negative for earlier). `days` is how many midnights were crossed: 1 is the next day, -1 the day before. */
export function shiftTime(time, delta) {
  if (!Number.isInteger(time) || !Number.isSafeInteger(delta) || time < 0 || time > DAY) return null;
  const total = time + delta;
  const days = Math.floor(total / DAY);
  return { time: total - days * DAY, days };
}

/** Durations given as hours and minutes; minutes over 59 carry into hours. */
export const sumDurations = (rows) => rows.reduce((sum, r) => sum + r.h * 60 + r.m, 0);

/**
 * The wall-clock time between two moments, each a date plus minutes after midnight; clock changes are not counted. `past` is false
 * when the first moment is the later one, and the lengths stay positive. Years, months and days count full calendar units.
 */
export function elapsed(date, time, toDate, toTime) {
  if (!isValidDate(date) || !isValidDate(toDate)) return null;
  if (![time, toTime].every((n) => Number.isInteger(n) && n >= 0 && n <= DAY)) return null;
  const a = { date, at: dayNumber(date) * DAY + time };
  const b = { date: toDate, at: dayNumber(toDate) * DAY + toTime };
  const past = a.at <= b.at;
  const [from, to] = past ? [a, b] : [b, a];
  const total = to.at - from.at;
  const clock = (at) => ((at % DAY) + DAY) % DAY;
  const day = (m) => (m.at === dayNumber(m.date) * DAY + DAY ? addDays(m.date, 1) : m.date);
  const last = clock(to.at) < clock(from.at) ? addDays(day(to), -1) : day(to);
  const { years, months, days } = age(day(from), last);
  return { past, total, days: Math.floor(total / DAY), rest: total % DAY, hours: Math.floor(total / 60), years, months, monthDays: days };
}

/** "08:30"; 1440 is written "24:00". */
export const formatClock = (min) => `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;

/** A total written as saat:dakika without wrapping at 24: 2250 minutes is "37:30". */
export const formatHM = (min) => `${formatNumber(Math.floor(min / 60))}:${String(min % 60).padStart(2, "0")}`;

/** "7 saat 30 dakika", "8 saat" or "45 dakika". */
export function formatDuration(min) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (!h) return `${m} dakika`;
  return m ? `${formatNumber(h)} saat ${m} dakika` : `${formatNumber(h)} saat`;
}

/** Minutes as decimal hours with a Turkish comma, rounded half up: 450 is "7,5", 20 is "0,33". Integer maths, so nothing drifts. */
export function decimalHours(min, digits = 2) {
  const scale = 10 ** digits;
  const q = Math.floor((2 * min * scale + 60) / 120);
  const whole = Math.floor(q / scale);
  const frac = String(q % scale).padStart(digits, "0").replace(/0+$/, "");
  return formatNumber(whole) + (frac ? `,${frac}` : "");
}

/** Whether decimalHours had to round, so the page can write ≈ instead of =. */
export const isExactHours = (min, digits = 2) => (min * 10 ** digits) % 60 === 0;
