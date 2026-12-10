/** The difference between two dates in English, built on the calendar math in yas.js. Dates are plain { y, m, d } objects. */
import { age, isValidDate, parseDate, compare, addDays, weekday } from "./yas.js";

export const MONTHS = Object.freeze(["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]);
export const WEEKDAYS = Object.freeze(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]);

/** Reads a pasted date: ISO "1990-05-15", US "5/15/1990", "May 15, 1990" or "15 May 1990". Numbers are read month first unless the first one is over 12. */
export function parseDateText(text) {
  const s = String(text ?? "").trim().replace(/\s+/g, " ");
  const iso = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (iso) return parseDate(iso[3], iso[2], iso[1]);
  const us = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/);
  if (us) return Number(us[1]) > 12 ? parseDate(us[1], us[2], us[3]) : parseDate(us[2], us[1], us[3]);
  const month = (name) => {
    const i = MONTHS.findIndex((m) => name.length >= 3 && m.toLowerCase().startsWith(name.toLowerCase()));
    return i < 0 ? null : i + 1;
  };
  const named = s.match(/^([a-z]+)\.? (\d{1,2})(?:st|nd|rd|th)?,? (\d{4})$/i);
  if (named) return month(named[1]) ? parseDate(named[2], month(named[1]), named[3]) : null;
  const dayFirst = s.match(/^(\d{1,2})(?:st|nd|rd|th)? ([a-z]+)\.?,? (\d{4})$/i);
  if (dayFirst) return month(dayFirst[2]) ? parseDate(dayFirst[1], month(dayFirst[2]), dayFirst[3]) : null;
  return null;
}

/** Monday to Friday among the `count` days that start on `from`. */
export function weekdaysFrom(from, count) {
  const first = weekday(from);
  let n = Math.floor(count / 7) * 5;
  for (let i = 0; i < count % 7; i++) if ((first + i) % 7 < 5) n++;
  return n;
}

/**
 * Years, months and days from `start` to `end`, plus the totals. Dates in the wrong order are swapped and flagged.
 * The count runs up to the end date without counting it, like an age; `includeEnd` adds that last day. Returns null for an invalid date.
 */
export function between(start, end, { includeEnd = false } = {}) {
  if (!isValidDate(start) || !isValidDate(end)) return null;
  const swapped = compare(end, start) < 0;
  const [from, to] = swapped ? [end, start] : [start, end];
  const until = includeEnd ? addDays(to, 1) : to;
  const r = age(from, until);
  if (!r) return null;
  const weekdays = weekdaysFrom(from, r.totalDays);
  return {
    from,
    to,
    swapped,
    years: r.years,
    months: r.months,
    days: r.days,
    totalMonths: r.totalMonths,
    totalDays: r.totalDays,
    weeks: r.weeks,
    weekDays: r.weekDays,
    weekdays,
    weekendDays: r.totalDays - weekdays,
  };
}

/** "May 15, 1990" */
export const formatDate = ({ y, m, d }) => `${MONTHS[m - 1]} ${d}, ${y}`;

/** "Tuesday, May 15, 1990" */
export const formatLong = (date) => `${WEEKDAYS[weekday(date)]}, ${formatDate(date)}`;

/** US thousands separator, e.g. 13225 becomes "13,225". */
export const formatNumber = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

/** "1 day", "13,225 days" */
export const count = (n, unit) => `${formatNumber(n)} ${unit}${n === 1 ? "" : "s"}`;

/** "36 years, 2 months, 15 days" */
export const formatYmd = ({ years, months, days }) => [count(years, "year"), count(months, "month"), count(days, "day")].join(", ");

/** `date` moved by `n` days, or null when the result falls outside the years 1 to 9999. */
export function shiftDays(date, n) {
  if (!isValidDate(date) || !Number.isSafeInteger(n)) return null;
  const out = addDays(date, n);
  return isValidDate(out) ? out : null;
}

/** Day counts people search as "X days from today": a whole number of weeks, months or years, or a round number. */
export const OFFSETS = Object.freeze([7, 14, 30, 45, 60, 90, 100, 120, 180, 365]);

/** The dates `n` days after and before `from` for each offset, short-formatted with the weekday. */
export function offsetRows(from, offsets = OFFSETS) {
  const short = (date) => `${WEEKDAYS[weekday(date)].slice(0, 3)}, ${formatDate(date)}`;
  return offsets.map((n) => ({ n, after: short(addDays(from, n)), before: short(addDays(from, -n)) }));
}
