/** Fair draws for the kura çekme page: an unbiased random integer, a Fisher-Yates shuffle and the three draws built on them. */
import { MONTHS, WEEKDAYS } from "./yas.js";

const RANGE = 2 ** 32;
/** Number draws stay within a billion either way, so a whole range always fits one 32-bit draw. */
export const MAX_ABS = 1e9;
export const MAX_NUMBERS = 1000;

const pool = new Uint32Array(256);
let left = 0;

/** A 32-bit value from the browser's CSPRNG, fetched in blocks because one call per value is slow on a long list. */
export function cryptoSource() {
  if (!left) {
    crypto.getRandomValues(pool);
    left = pool.length;
  }
  return pool[--left];
}

/**
 * A whole number from 0 to n - 1, each equally likely. A plain x % n would favour small results, so values from the
 * incomplete block at the top of the 32-bit range are thrown away and drawn again.
 */
export function randInt(n, rand = cryptoSource) {
  if (!Number.isInteger(n) || n < 1 || n > RANGE) throw new RangeError(`randInt: n must be 1 to 2^32, got ${n}`);
  const limit = RANGE - (RANGE % n);
  for (;;) {
    const x = rand();
    if (x < limit) return x % n;
  }
}

/** A shuffled copy. Fisher-Yates with randInt gives every order the same chance. */
export function shuffle(items, rand = cryptoSource) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = randInt(i + 1, rand);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** How two lines are compared: spaces collapsed and Turkish lower case, so "IŞIK" matches "ışık" but "Ilgaz" does not match "ilgaz". */
export const entryKey = (s) => String(s).normalize("NFC").replace(/\s+/g, " ").trim().toLocaleLowerCase("tr");

/** One entry per line, trimmed. Blank lines between entries are skipped and counted; repeats are dropped only when asked. */
export function parseEntries(text, { dedupe = true } = {}) {
  const items = [];
  const seen = new Set();
  let blank = 0;
  let dupes = 0;
  const body = String(text ?? "").trim();
  for (const line of body ? body.split(/\r\n|\r|\n/) : []) {
    const s = line.replace(/\s+/g, " ").trim();
    if (!s) {
      blank++;
      continue;
    }
    if (dedupe) {
      const key = entryKey(s);
      if (seen.has(key)) {
        dupes++;
        continue;
      }
      seen.add(key);
    }
    items.push(s);
  }
  return { items, blank, dupes };
}

/** A whole number with an optional minus and Turkish thousands dots; null for anything else, decimals included. */
export function parseWhole(text) {
  const s = String(text ?? "").trim().replace(/\.(?=\d{3}(?!\d))/g, "");
  return /^-?\d{1,10}$/.test(s) ? Number(s) : null;
}

/**
 * Shuffles once, takes winners from the front and reserves straight after, so nobody is both. Asking for more than the
 * list holds places everyone and sets `short`.
 */
export function drawWinners(items, winners, reserves = 0, rand = cryptoSource) {
  if (![winners, reserves].every((n) => Number.isInteger(n) && n >= 0)) return null;
  const order = shuffle(items, rand);
  const w = order.slice(0, winners);
  const r = order.slice(w.length, w.length + reserves);
  return { winners: w, reserves: r, short: w.length + r.length < winners + reserves };
}

/** Deals the shuffled list round the groups like cards, so sizes differ by at most one. Null when there are more groups than entries. */
export function splitGroups(items, n, rand = cryptoSource) {
  if (!Number.isInteger(n) || n < 1 || n > items.length) return null;
  const groups = Array.from({ length: n }, () => []);
  shuffle(items, rand).forEach((x, i) => groups[i % n].push(x));
  return groups;
}

/**
 * `count` whole numbers from min to max inclusive, in drawn order. Unique draws run Fisher-Yates over the range with only
 * the swapped slots kept in a Map, so a range of a billion costs `count` steps.
 */
export function drawNumbers(min, max, count, { unique = true } = {}, rand = cryptoSource) {
  if (![min, max, count].every(Number.isInteger) || min > max || count < 1 || count > MAX_NUMBERS) return null;
  if (Math.abs(min) > MAX_ABS || Math.abs(max) > MAX_ABS) return null;
  const span = max - min + 1;
  if (!unique) return Array.from({ length: count }, () => min + randInt(span, rand));
  if (count > span) return null;
  const moved = new Map();
  const out = [];
  for (let i = 0; i < count; i++) {
    const j = i + randInt(span - i, rand);
    out.push(min + (moved.get(j) ?? j));
    moved.set(j, moved.get(i) ?? i);
  }
  return out;
}

/** "5 Aralık 2026 Cumartesi, 14:32:07" on the visitor's clock, so a screenshot of the result carries its time. */
export function formatStamp(d) {
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()} ${WEEKDAYS[(d.getDay() + 6) % 7]}, ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}
