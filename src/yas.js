/** Age arithmetic on the proleptic Gregorian calendar. Dates are plain { y, m, d } objects with m from 1 to 12, so no time zone or DST can shift a day. */

export const MONTHS = Object.freeze(["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"]);
export const WEEKDAYS = Object.freeze(["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"]);

export const isLeapYear = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;

export function daysInMonth(y, m) {
  return m === 2 ? (isLeapYear(y) ? 29 : 28) : [4, 6, 9, 11].includes(m) ? 30 : 31;
}

export function isValidDate(date) {
  const { y, m, d } = date ?? {};
  return [y, m, d].every(Number.isInteger) && y >= 1 && y <= 9999 && m >= 1 && m <= 12 && d >= 1 && d <= daysInMonth(y, m);
}

/** Reads typed day, month and year fields; the year needs four digits so "90" is never taken as 1990 or 0090. */
export function parseDate(day, month, year) {
  const num = (s, digits) => {
    const t = String(s ?? "").trim();
    return digits.test(t) ? Number(t) : null;
  };
  const date = { y: num(year, /^\d{4}$/), m: num(month, /^\d{1,2}$/), d: num(day, /^\d{1,2}$/) };
  return isValidDate(date) ? date : null;
}

/** Reads a whole date pasted into one field: "15.05.1990", "15/5/1990", "15-05-1990" or ISO "1990-05-15". */
export function parseDateText(text) {
  const s = String(text ?? "").trim();
  const iso = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (iso) return parseDate(iso[3], iso[2], iso[1]);
  const tr = s.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/);
  return tr ? parseDate(tr[1], tr[2], tr[3]) : null;
}

/** Days since 1970-01-01 (Howard Hinnant's days_from_civil), exact for any year in range. */
export function dayNumber({ y, m, d }) {
  const yy = m <= 2 ? y - 1 : y;
  const era = Math.floor(yy / 400);
  const yoe = yy - era * 400;
  const doy = Math.floor((153 * (m + (m > 2 ? -3 : 9)) + 2) / 5) + d - 1;
  const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
  return era * 146097 + doe - 719468;
}

export function fromDayNumber(n) {
  const z = n + 719468;
  const era = Math.floor(z / 146097);
  const doe = z - era * 146097;
  const yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365);
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100));
  const mp = Math.floor((5 * doy + 2) / 153);
  const d = doy - Math.floor((153 * mp + 2) / 5) + 1;
  const m = mp < 10 ? mp + 3 : mp - 9;
  return { y: yoe + era * 400 + (m <= 2 ? 1 : 0), m, d };
}

export const compare = (a, b) => dayNumber(a) - dayNumber(b);
export const addDays = (date, n) => fromDayNumber(dayNumber(date) + n);

/** 0 is Monday and 6 is Sunday, the order of a Turkish week. 1970-01-01 was a Thursday. */
export const weekday = (date) => (((dayNumber(date) + 3) % 7) + 7) % 7;

/**
 * The date `n` whole months after `date`. When that month lacks the day (29 February in a common year, the 31st of a 30-day month),
 * rule "end" uses the month's last day, as Türk Borçlar Kanunu md. 92 does for periods in months or years, and "next" the following month's first day.
 */
export function addMonths(date, n, rule = "end") {
  const index = date.y * 12 + (date.m - 1) + n;
  const y = Math.floor(index / 12);
  const m = (index % 12) + 1;
  const last = daysInMonth(y, m);
  if (date.d <= last) return { y, m, d: date.d };
  return rule === "next" ? addDays({ y, m, d: last }, 1) : { y, m, d: last };
}

/**
 * Exact age of someone born on `birth`, counted on `on`. Returns null when `on` is before `birth`.
 * Years and months are whole anniversaries; days are what is left after the last one. Total days leave out the birth day itself.
 */
export function age(birth, on, { rule = "end" } = {}) {
  if (!isValidDate(birth) || !isValidDate(on) || compare(on, birth) < 0) return null;
  let totalMonths = (on.y - birth.y) * 12 + (on.m - birth.m);
  while (totalMonths > 0 && compare(addMonths(birth, totalMonths, rule), on) > 0) totalMonths--;
  const days = compare(on, addMonths(birth, totalMonths, rule));
  const years = Math.floor(totalMonths / 12);
  const totalDays = compare(on, birth);
  const nextDate = addMonths(birth, (years + 1) * 12, rule);
  const round = (Math.floor(totalDays / 1000) + 1) * 1000;
  return {
    years,
    months: totalMonths % 12,
    days,
    totalMonths,
    totalDays,
    weeks: Math.floor(totalDays / 7),
    weekDays: totalDays % 7,
    bornWeekday: weekday(birth),
    birthday: years > 0 && totalMonths % 12 === 0 && days === 0,
    next: { date: nextDate, days: compare(nextDate, on), turning: years + 1, weekday: weekday(nextDate) },
    milestone: { day: round, date: addDays(birth, round) },
    day10000: addDays(birth, 10000),
  };
}

/** "15 Mayıs 1990" */
export const formatDate = ({ y, m, d }) => `${d} ${MONTHS[m - 1]} ${y}`;

/** Turkish thousands separator, e.g. 13225 becomes "13.225". */
export const formatNumber = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
