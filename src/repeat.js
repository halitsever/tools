/** Text repetition for the text repeater. Pure functions, so Node tests and the browser share them. */

export const MAX_COUNT = 10000;
/** Five million UTF-16 units keeps the output box responsive and stays far below any browser string limit. */
export const MAX_OUTPUT = 5_000_000;

export const SEPARATORS = Object.freeze({ newline: "\n", space: " ", none: "", comma: ", " });

export const DEFAULTS = Object.freeze({ count: 10, separator: "newline", custom: " | ", numbered: false, perLine: false });

/** Whole numbers from 1 to MAX_COUNT; anything else falls back to 1 so a half-typed box never empties the output. */
export function clampCount(value) {
  const n = Math.floor(Number(value));
  return Number.isFinite(n) && n >= 1 ? Math.min(n, MAX_COUNT) : 1;
}

export function separatorOf(o) {
  return o.separator in SEPARATORS ? SEPARATORS[o.separator] : String(o.custom ?? "");
}

/**
 * Repeats `text` `count` times with a separator between copies, or each line in place with `perLine`.
 * `numbered` puts "1. ", "2. " before each copy. When the result would pass MAX_OUTPUT, fewer copies are made and `limited` says so.
 */
export function repeatText(input, options = {}) {
  const o = { ...DEFAULTS, ...options };
  const text = String(input ?? "").replace(/\r\n?/g, "\n");
  const asked = clampCount(o.count);
  if (text === "") return { text: "", count: 0, asked, limited: false };
  const sep = separatorOf(o);
  const units = o.perLine ? text.split("\n") : [text];
  const label = (i) => (o.numbered ? `${i + 1}. ` : "");
  const perCopy = units.reduce((sum, u) => sum + u.length + sep.length, 0) + (o.numbered ? units.length * (String(asked).length + 2) : 0);
  const count = Math.max(1, Math.min(asked, Math.floor(MAX_OUTPUT / Math.max(1, perCopy))));
  const block = (unit) => Array.from({ length: count }, (_, i) => label(i) + unit).join(sep);
  const out = o.perLine ? units.map(block).join("\n") : block(text);
  return { text: out, count, asked, limited: count < asked };
}
