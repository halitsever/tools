/** Business days in Turkey: weekends, the general holidays of Law 2429 and the bayram dates Diyanet publishes. Dates are plain { y, m, d } objects. */
import { isValidDate, dayNumber, fromDayNumber, weekday, formatNumber } from "./yas.js";

/** Years whose bayram dates come from Diyanet's official holiday lists; outside them only the fixed-date holidays are known. */
export const SOURCE_YEARS = Object.freeze({ first: 2022, last: 2035 });

/** 15 Temmuz joined the list through Law 6752 in late 2016, so today's fixed-date list holds from 2017 on. */
export const FIXED_SINCE = 2017;

/** Arefe day of each bayram from Diyanet's "Resmi Tatil Günleri" pages; Ramazan Bayramı lasts 3 days after it, Kurban Bayramı 4. 2033 has two Ramazan bayrams. */
export const BAYRAMS = Object.freeze(
  [
    ["ramazan", 2022, 5, 1],
    ["kurban", 2022, 7, 8],
    ["ramazan", 2023, 4, 20],
    ["kurban", 2023, 6, 27],
    ["ramazan", 2024, 4, 9],
    ["kurban", 2024, 6, 15],
    ["ramazan", 2025, 3, 29],
    ["kurban", 2025, 6, 5],
    ["ramazan", 2026, 3, 19],
    ["kurban", 2026, 5, 26],
    ["ramazan", 2027, 3, 8],
    ["kurban", 2027, 5, 15],
    ["ramazan", 2028, 2, 25],
    ["kurban", 2028, 5, 4],
    ["ramazan", 2029, 2, 13],
    ["kurban", 2029, 4, 23],
    ["ramazan", 2030, 2, 3],
    ["kurban", 2030, 4, 12],
    ["ramazan", 2031, 1, 23],
    ["kurban", 2031, 4, 1],
    ["ramazan", 2032, 1, 13],
    ["kurban", 2032, 3, 21],
    ["ramazan", 2033, 1, 1],
    ["kurban", 2033, 3, 10],
    ["ramazan", 2033, 12, 22],
    ["kurban", 2034, 2, 28],
    ["ramazan", 2034, 12, 11],
    ["kurban", 2035, 2, 17],
    ["ramazan", 2035, 11, 30],
  ].map(([kind, y, m, d]) => Object.freeze({ kind, arefe: Object.freeze({ y, m, d }) })),
);

export const BAYRAM_NAMES = Object.freeze({ ramazan: "Ramazan Bayramı", kurban: "Kurban Bayramı" });
const BAYRAM_DAYS = { ramazan: 3, kurban: 4 };

/** Month, day, name and whether only the afternoon is off (28 Ekim from 13.00). */
export const FIXED = Object.freeze([
  [1, 1, "Yılbaşı", false],
  [4, 23, "Ulusal Egemenlik ve Çocuk Bayramı", false],
  [5, 1, "Emek ve Dayanışma Günü", false],
  [5, 19, "Atatürk'ü Anma, Gençlik ve Spor Bayramı", false],
  [7, 15, "Demokrasi ve Millî Birlik Günü", false],
  [8, 30, "Zafer Bayramı", false],
  [10, 28, "Cumhuriyet Bayramı arifesi", true],
  [10, 29, "Cumhuriyet Bayramı", false],
]);

/** "full" when the year's bayram dates are known, "fixed" when only the fixed-date holidays apply, "none" before today's list existed. */
export function coverage(y) {
  if (y >= SOURCE_YEARS.first && y <= SOURCE_YEARS.last) return "full";
  return y >= FIXED_SINCE ? "fixed" : "none";
}

const cache = new Map();

/** The holidays of one year in date order. Two holidays on the same day become one entry, and a full day beats a half day. */
export function holidaysOf(y) {
  if (cache.has(y)) return cache.get(y);
  const byDay = new Map();
  const add = (date, name, half) => {
    if (date.y !== y) return;
    const n = dayNumber(date);
    const prev = byDay.get(n);
    if (!prev) return byDay.set(n, { date, day: n, names: [name], half });
    prev.names.push(name);
    prev.half = prev.half && half;
  };
  if (coverage(y) !== "none") for (const [m, d, name, half] of FIXED) add({ y, m, d }, name, half);
  if (coverage(y) === "full")
    for (const b of BAYRAMS) {
      const start = dayNumber(b.arefe);
      add(b.arefe, `${BAYRAM_NAMES[b.kind]} arefesi`, true);
      for (let i = 1; i <= BAYRAM_DAYS[b.kind]; i++) add(fromDayNumber(start + i), `${BAYRAM_NAMES[b.kind]} ${i}. gün`, false);
    }
  const list = [...byDay.values()].sort((a, b) => a.day - b.day).map((h) => Object.freeze({ date: h.date, day: h.day, name: h.names.join(", "), half: h.half }));
  const out = { list, byDay: new Map(list.map((h) => [h.day, h])) };
  cache.set(y, out);
  return out;
}

const DEFAULTS = { saturday: false, holidays: true, arefe: "half" };

/** The last year looked up, so a long range does not rebuild a date for every day. */
let span = { y: 0, lo: 1, hi: 0 };
function yearOfDay(n) {
  if (n < span.lo || n > span.hi) {
    const y = fromDayNumber(n).y;
    span = { y, lo: dayNumber({ y, m: 1, d: 1 }), hi: dayNumber({ y, m: 12, d: 31 }) };
  }
  return span.y;
}

/**
 * How much of a work day one date is: 1, 0.5 or 0. Sundays and, unless `saturday` is set, Saturdays are off.
 * `arefe` decides the afternoon-off days: "half" counts them as half a day, "work" as a whole one and "off" as a holiday.
 */
function valueOf(n, opts) {
  const wd = (((n + 3) % 7) + 7) % 7;
  const weekend = wd === 6 || (wd === 5 && !opts.saturday);
  const holiday = opts.holidays ? holidaysOf(yearOfDay(n)).byDay.get(n) : undefined;
  if (weekend) return { value: 0, weekend, holiday };
  if (!holiday) return { value: 1, weekend, holiday };
  if (!holiday.half) return { value: 0, weekend, holiday };
  return { value: opts.arefe === "work" ? 1 : opts.arefe === "off" ? 0 : 0.5, weekend, holiday };
}

function yearsNote(firstYear, lastYear, opts) {
  const fixedOnly = [];
  const none = [];
  if (opts.holidays)
    for (let y = firstYear; y <= lastYear; y++) {
      const c = coverage(y);
      if (c === "fixed") fixedOnly.push(y);
      if (c === "none") none.push(y);
    }
  return { fixedOnly, none };
}

/**
 * Work days from `start` to `end`, the end date included. `includeStart` false leaves the start date out, as a deadline counted from a notice does.
 * Dates in the wrong order are swapped and flagged. Returns null for an invalid date.
 */
export function countBusinessDays(start, end, options = {}) {
  if (!isValidDate(start) || !isValidDate(end)) return null;
  const opts = { ...DEFAULTS, includeStart: true, ...options };
  let a = dayNumber(start);
  let b = dayNumber(end);
  const swapped = b < a;
  if (swapped) [a, b] = [b, a];
  const from = fromDayNumber(a);
  const to = fromDayNumber(b);
  const first = opts.includeStart ? a : a + 1;
  let value = 0;
  let workDays = 0;
  let halfDays = 0;
  let weekendDays = 0;
  let holidayDays = 0;
  const holidays = [];
  for (let n = first; n <= b; n++) {
    const r = valueOf(n, opts);
    value += r.value;
    if (r.weekend) weekendDays++;
    else if (r.value === 1) workDays++;
    else if (r.value === 0.5) halfDays++;
    else holidayDays++;
    if (r.holiday) holidays.push({ ...r.holiday, weekend: r.weekend, value: r.value });
  }
  const calendarDays = Math.max(0, b - first + 1);
  return { from, to, swapped, value, workDays, halfDays, weekendDays, holidayDays, calendarDays, holidays, years: yearsNote(fromDayNumber(first).y, to.y, opts) };
}

/**
 * The date `n` work days after `date` (before it when `n` is negative), never counting `date` itself, like Excel's WORKDAY.
 * With half days the target is the first date by which at least `n` work days have passed, so `counted` can be half a day more than asked.
 * Returns null for an invalid date or a result outside the years 1 to 9999.
 */
export function shiftBusinessDays(date, n, options = {}) {
  if (!isValidDate(date) || !Number.isSafeInteger(n)) return null;
  const opts = { ...DEFAULTS, ...options };
  const step = n < 0 ? -1 : 1;
  const goal = Math.abs(n);
  const lo = dayNumber({ y: 1, m: 1, d: 1 });
  const hi = dayNumber({ y: 9999, m: 12, d: 31 });
  let day = dayNumber(date);
  let counted = 0;
  const holidays = [];
  while (counted < goal) {
    day += step;
    if (day < lo || day > hi) return null;
    const r = valueOf(day, opts);
    counted += r.value;
    if (r.holiday) holidays.push({ ...r.holiday, weekend: r.weekend, value: r.value });
  }
  const out = fromDayNumber(day);
  const start = dayNumber(date);
  const [y1, y2] = step > 0 ? [date.y, out.y] : [out.y, date.y];
  return { date: out, counted, calendarDays: Math.abs(day - start), weekday: weekday(out), holidays, years: yearsNote(y1, y2, opts) };
}

/** Work days in a whole calendar year. */
export const yearTotal = (y, options = {}) => countBusinessDays({ y, m: 1, d: 1 }, { y, m: 12, d: 31 }, options).value;

/** "249,5" or "1.250": Turkish thousands dot and a decimal comma for the half day. */
export const formatValue = (v) => formatNumber(Math.floor(v)) + (v % 1 ? ",5" : "");
