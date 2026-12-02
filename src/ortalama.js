/** Arithmetic and weighted means on exact fractions from sayi.js, plus the median, mode and range people check next to a mean. */
import { parseNumber, frac, add, sub, mul, div, cmp, sign, ZERO } from "./sayi.js";

/**
 * Splits pasted numbers on spaces, new lines, tabs and semicolons. A comma is the decimal comma,
 * so "3, 4, 5" works but "3,4,5" is reported back as a value it cannot read.
 */
export function parseList(text) {
  const values = [];
  const bad = [];
  for (const raw of String(text ?? "").split(/[\s;]+/)) {
    if (!raw) continue;
    const token = raw.replace(/,$/, "");
    const v = token ? parseNumber(token) : null;
    if (v) values.push(v);
    else if (token) bad.push(raw);
  }
  return { values, bad };
}

const two = frac(2n);

/** Count, sum, mean, median, smallest, largest, range and the most frequent values. Null for an empty list. */
export function stats(values) {
  if (!values.length) return null;
  const sorted = [...values].sort(cmp);
  const n = sorted.length;
  const sum = sorted.reduce(add, ZERO);
  const mid = Math.floor(n / 2);
  const median = n % 2 ? sorted[mid] : div(add(sorted[mid - 1], sorted[mid]), two);
  const counts = new Map();
  for (const v of sorted) {
    const key = `${v.n}/${v.d}`;
    counts.set(key, { v, c: (counts.get(key)?.c ?? 0) + 1 });
  }
  const top = Math.max(...[...counts.values()].map((x) => x.c));
  const modes = top > 1 ? [...counts.values()].filter((x) => x.c === top).map((x) => x.v) : [];
  return { count: n, sum, mean: div(sum, frac(BigInt(n))), median, min: sorted[0], max: sorted[n - 1], range: sub(sorted[n - 1], sorted[0]), modes, modeCount: top };
}

/**
 * Σ(value × weight) ÷ Σweight over rows of { value, weight }. Weights must not be negative and must not all be zero;
 * they need not add up to 100.
 */
export function weighted(rows) {
  if (!rows.length) return { error: "empty" };
  if (rows.some((r) => sign(r.weight) < 0)) return { error: "negativeWeight" };
  const weights = rows.reduce((s, r) => add(s, r.weight), ZERO);
  if (sign(weights) === 0) return { error: "zeroWeights" };
  const products = rows.reduce((s, r) => add(s, mul(r.value, r.weight)), ZERO);
  return { result: div(products, weights), weights, products };
}
