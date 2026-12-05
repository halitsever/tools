/** Password and PIN generation for the şifre oluşturucu page, with the entropy of exactly the method used. */
import { randInt, cryptoSource } from "./kura.js";

export const SETS = {
  lower: "abcdefghijklmnopqrstuvwxyz",
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  digits: "0123456789",
  symbols: "!\"#$%&'()*+,-./:;<=>?@[\\]^_`{|}~",
};
export const SET_NAMES = Object.keys(SETS);
export const LOOKALIKE = "0Oo1lI|";
export const LENGTH = { min: 4, max: 128, initial: 16 };
export const PIN_LENGTH = { min: 4, max: 12, initial: 6 };
/** A round offline guessing speed for the time estimate. Fast hashes on GPUs go higher, slow ones like bcrypt far lower. */
export const GUESS_RATE = 1e10;

/** The chosen sets in fixed order, look-alikes removed when asked. Empty sets are left out. */
export function buildGroups(names, { noLookalike = false } = {}) {
  return SET_NAMES.filter((n) => names.includes(n))
    .map((n) => (noLookalike ? [...SETS[n]].filter((c) => !LOOKALIKE.includes(c)).join("") : SETS[n]))
    .filter(Boolean);
}

/**
 * Uniform draws from the joined groups. With `eachSet` a candidate missing a group is drawn again whole: all candidates were
 * equally likely, so the kept ones still are. Placing one of each and shuffling would favour few characters from small sets.
 */
export function drawFrom(groups, length, { eachSet = false } = {}, rand = cryptoSource) {
  const pool = groups.join("");
  if (!pool || !Number.isInteger(length) || length < 1) throw new RangeError("drawFrom: empty pool or bad length");
  if (eachSet && groups.length > length) throw new RangeError("drawFrom: more groups than characters");
  const owner = new Map();
  groups.forEach((g, i) => [...g].forEach((c) => owner.set(c, i)));
  for (;;) {
    let out = "";
    const hit = new Set();
    for (let i = 0; i < length; i++) {
      const c = pool[randInt(pool.length, rand)];
      out += c;
      hit.add(owner.get(c));
    }
    if (!eachSet || hit.size === groups.length) return out;
  }
}

export function generate({ length = LENGTH.initial, sets = SET_NAMES, noLookalike = false, eachSet = true } = {}, rand = cryptoSource) {
  if (!Number.isInteger(length) || length < LENGTH.min || length > LENGTH.max) throw new RangeError(`generate: length must be ${LENGTH.min} to ${LENGTH.max}`);
  const groups = buildGroups(sets, { noLookalike });
  if (!groups.length) throw new RangeError("generate: no character set chosen");
  return drawFrom(groups, length, { eachSet }, rand);
}

/** Digits only and never filtered for look-alikes, so every PIN pad can type it. */
export function generatePin(length = PIN_LENGTH.initial, rand = cryptoSource) {
  if (!Number.isInteger(length) || length < PIN_LENGTH.min || length > PIN_LENGTH.max) throw new RangeError(`generatePin: length must be ${PIN_LENGTH.min} to ${PIN_LENGTH.max}`);
  return drawFrom([SETS.digits], length, {}, rand);
}

/** How many passwords the method can return. With `eachSet` it counts by inclusion-exclusion over the groups left out. */
export function countPasswords(sizes, length, { eachSet = false } = {}) {
  const L = BigInt(length);
  if (!eachSet) return BigInt(sizes.reduce((a, b) => a + b, 0)) ** L;
  let total = 0n;
  for (let mask = 0; mask < 1 << sizes.length; mask++) {
    let pool = 0;
    let left = 0;
    sizes.forEach((s, i) => (mask & (1 << i) ? (pool += s) : left++));
    total += (left % 2 ? -1n : 1n) * BigInt(pool) ** L;
  }
  return total;
}

/** log2 of a positive BigInt from its top 53 bits, since the counts go far past what a double holds. */
export function log2Big(n) {
  if (n <= 0n) throw new RangeError("log2Big: n must be positive");
  const bits = n.toString(2).length;
  const shift = Math.max(0, bits - 53);
  return Math.log2(Number(n >> BigInt(shift))) + shift;
}

export const entropyBits = (sizes, length, opts) => log2Big(countPasswords(sizes, length, opts));

/** Plain bands by how long a full search takes at GUESS_RATE: under ~1 day, under ~60 years, under ~4 million years, beyond. */
export function strength(bits) {
  if (bits < 50) return "weak";
  if (bits < 64) return "fair";
  if (bits < 80) return "strong";
  return "veryStrong";
}

const YEAR = 365.25 * 24 * 3600;
const UNITS = [
  [1e12 * YEAR, "trilyon yıl"],
  [1e9 * YEAR, "milyar yıl"],
  [1e6 * YEAR, "milyon yıl"],
  [1e3 * YEAR, "bin yıl"],
  [YEAR, "yıl"],
  [86400, "gün"],
  [3600, "saat"],
  [60, "dakika"],
  [1, "saniye"],
];
const two = (n) => Number(n.toPrecision(2));

/** Time to try every password of `bits` at `rate` guesses a second, in Turkish. Past a thousand trillion years it gives the power of ten as 10^n. */
export function searchTime(bits, rate = GUESS_RATE) {
  const log10s = bits * Math.log10(2) - Math.log10(rate);
  if (log10s < 0) return "1 saniyeden kısa";
  if (log10s >= 15 + Math.log10(YEAR)) return `10^${Math.floor(log10s - Math.log10(YEAR))} yıldan fazla`;
  /** Rounded before the unit is picked, so 59.7 seconds reads "1 dakika" and not "60 saniye". */
  const s = 10 ** log10s;
  const [size, word] = UNITS.find(([u]) => two(s) / u >= 1 - 1e-9);
  return `${new Intl.NumberFormat("tr-TR").format(Math.max(1, two(s / size)))} ${word}`;
}
