/** Turns a length given in years, months, weeks and days into days and back, with the school-book units: a month is 30 days, a year 365. */

export const UNITS = Object.freeze({ y: 365, m: 30, w: 7, d: 1 });

/** Reads one box: empty is 0, anything but a whole number up to six digits is null. Dots are thousands separators. */
export function readCount(text) {
  const s = String(text ?? "").trim().replace(/\./g, "");
  if (!s) return 0;
  return /^\d{1,6}$/.test(s) ? Number(s) : null;
}

/** Total days for { y, m, w, d }, or null when a part is missing or not a whole number of zero or more. */
export function toDays(parts) {
  let total = 0;
  for (const [k, size] of Object.entries(UNITS)) {
    const n = parts[k] ?? 0;
    if (!Number.isInteger(n) || n < 0) return null;
    total += n * size;
  }
  return total;
}

/** The same days as whole weeks and whole 30-day months, each with the days left over. */
export function splitDays(total) {
  return { weeks: Math.floor(total / 7), weekDays: total % 7, months: Math.floor(total / 30), monthDays: total % 30 };
}
