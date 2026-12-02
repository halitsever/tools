/** Exact decimal arithmetic for the Turkish calculators: numbers are BigInt fractions, so 0,1 + 0,2 is 0,3 and nothing drifts before the final rounding. */

const MAX_DIGITS = 30;
const SPACES = /[\s\u00a0\u202f\u2009]/g;

const gcd = (a, b) => {
  a = a < 0n ? -a : a;
  b = b < 0n ? -b : b;
  while (b) [a, b] = [b, a % b];
  return a;
};

/** A fraction n/d with d > 0, reduced. */
export function frac(n, d = 1n) {
  n = BigInt(n);
  d = BigInt(d);
  if (d === 0n) throw new RangeError("zero denominator");
  if (d < 0n) [n, d] = [-n, -d];
  const g = gcd(n, d) || 1n;
  return { n: n / g, d: d / g };
}

export const add = (a, b) => frac(a.n * b.d + b.n * a.d, a.d * b.d);
export const sub = (a, b) => frac(a.n * b.d - b.n * a.d, a.d * b.d);
export const mul = (a, b) => frac(a.n * b.n, a.d * b.d);
/** Returns null when dividing by zero, so callers have to name that case. */
export const div = (a, b) => (b.n === 0n ? null : frac(a.n * b.d, a.d * b.n));
export const abs = (a) => (a.n < 0n ? frac(-a.n, a.d) : a);
export const sign = (a) => (a.n > 0n ? 1 : a.n < 0n ? -1 : 0);
export const cmp = (a, b) => sign(sub(a, b));
export const ZERO = frac(0n);
export const HUNDRED = frac(100n);

/**
 * Reads "1.234,56", "-12,5" or "1,234.56" into a fraction, or null. A lone comma is decimal; a lone dot is a
 * thousands dot only before exactly three digits ("1.500" is 1500), as Turkish writes it, and decimal otherwise.
 */
export function parseNumber(input) {
  let s = String(input ?? "").replace(SPACES, "").replace(/\u2212/g, "-");
  let negative = false;
  if (/^[-+]/.test(s)) {
    negative = s[0] === "-";
    s = s.slice(1);
  }
  if (!/^[\d.,]+$/.test(s) || !/\d/.test(s)) return null;
  const commas = s.split(",").length - 1;
  const dots = s.split(".").length - 1;
  let decimal = null;
  if (commas && dots) decimal = s.lastIndexOf(",") > s.lastIndexOf(".") ? "," : ".";
  else if (commas === 1) decimal = ",";
  else if (dots === 1 && !/^[1-9]\d{0,2}\.\d{3}$/.test(s)) decimal = ".";
  const parts = decimal ? s.split(decimal) : [s];
  if (parts.length > 2) return null;
  const group = decimal === "," ? "." : decimal === "." ? "," : commas ? "," : ".";
  if (/[.,]/.test(parts[0])) {
    const re = new RegExp(`^\\d{1,3}(\\${group}\\d{3})+$`);
    if (!re.test(parts[0])) return null;
  }
  const whole = parts[0].replace(/[.,]/g, "");
  const fraction = parts[1] ?? "";
  if (!/^\d*$/.test(fraction) || whole + fraction === "" || whole.length + fraction.length > MAX_DIGITS) return null;
  const n = BigInt((whole || "0") + fraction);
  return frac(negative ? -n : n, 10n ** BigInt(fraction.length));
}

/** Like parseNumber, but a percent sign before or after the number is allowed: "%18", "18%". */
export const parsePercent = (input) => parseNumber(String(input ?? "").trim().replace(/^%\s*|\s*%$/g, ""));

/**
 * Rounds to `digits` decimals, half away from zero (2,345 becomes 2,35 and -2,345 becomes -2,35).
 * Returns the plain decimal string ("-1234.5") and whether any digits were dropped.
 */
export function round(a, digits = 2) {
  const scale = 10n ** BigInt(digits);
  const neg = a.n < 0n;
  const top = (neg ? -a.n : a.n) * scale;
  let q = top / a.d;
  const rem = top % a.d;
  if (rem * 2n >= a.d && rem !== 0n) q += 1n;
  let str = q.toString();
  if (digits > 0) {
    str = str.padStart(digits + 1, "0");
    str = `${str.slice(0, -digits)}.${str.slice(-digits)}`.replace(/\.?0+$/, "");
  }
  if (neg && q !== 0n) str = `-${str}`;
  return { value: str, exact: rem === 0n };
}

/** Decimal places needed to write a fraction exactly, or null when it never ends (1/3). */
export function exactDigits(a) {
  let d = a.d;
  let twos = 0;
  let fives = 0;
  while (d % 2n === 0n) (d /= 2n), twos++;
  while (d % 5n === 0n) (d /= 5n), fives++;
  return d === 1n ? Math.max(twos, fives) : null;
}

const formatters = new Map();
function formatter(digits) {
  if (!formatters.has(digits)) formatters.set(digits, new Intl.NumberFormat("tr-TR", { maximumFractionDigits: digits }));
  return formatters.get(digits);
}

/** Turkish number text, rounded to `digits` decimals: 1234,5. Pass `null` digits to write the number in full. */
export function format(a, digits = 2) {
  const d = digits ?? Math.min(exactDigits(a) ?? 20, 20);
  return formatter(d).format(round(a, d).value);
}

/** The value as a JS number, for places that only need its size, such as choosing a word. */
export const toNumber = (a) => Number(a.n) / Number(a.d);
