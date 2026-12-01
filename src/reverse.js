/** Text reversal for the reverse text tool. Pure functions, so Node tests and the browser share them. */

export const MODES = Object.freeze(["characters", "words", "letters", "lines"]);
export const DEFAULTS = Object.freeze({ mode: "characters", mirror: false });

/** Bidi_Mirroring_Glyph pairs from BidiMirroring.txt for the brackets people type; reversing text otherwise turns them inside out. */
const MIRROR = new Map(
  [
    ["(", ")"],
    ["[", "]"],
    ["{", "}"],
    ["<", ">"],
    ["\u00AB", "\u00BB"],
    ["\u2039", "\u203A"],
    ["\u2045", "\u2046"],
    ["\u3008", "\u3009"],
    ["\u300A", "\u300B"],
    ["\u300C", "\u300D"],
    ["\u300E", "\u300F"],
    ["\u3010", "\u3011"],
    ["\uFF08", "\uFF09"],
    ["\uFF3B", "\uFF3D"],
    ["\uFF5B", "\uFF5D"],
  ].flatMap(([a, b]) => [
    [a, b],
    [b, a],
  ]),
);

const segmenter = (granularity) => (globalThis.Intl?.Segmenter ? new Intl.Segmenter(undefined, { granularity }) : null);
const GRAPHEMES = segmenter("grapheme");
const WORDS = segmenter("word");

/** User-perceived characters (UAX #29 grapheme clusters), so emoji sequences and accents survive; code points where Segmenter is missing. */
export function graphemes(text) {
  return GRAPHEMES ? Array.from(GRAPHEMES.segment(text), (s) => s.segment) : Array.from(text);
}

const flip = (g, mirror) => (mirror && MIRROR.has(g) ? MIRROR.get(g) : g);
const reverseClusters = (text, mirror) => graphemes(text).reverse().map((g) => flip(g, mirror)).join("");

/** Word order reversed inside each line; the runs of spaces between words keep their places. */
function reverseWords(line) {
  const parts = line.split(/(\s+)/);
  const words = parts.filter((p, i) => i % 2 === 0 && p !== "");
  return parts.map((p, i) => (i % 2 === 0 && p !== "" ? words.pop() : p)).join("");
}

/** Letters reversed inside each word; punctuation and spaces stay where they are. */
function reverseLetters(text, mirror) {
  if (!WORDS) return text.replace(/[\p{L}\p{M}\p{N}_']+/gu, (w) => reverseClusters(w, mirror));
  return Array.from(WORDS.segment(text), (s) => (s.isWordLike ? reverseClusters(s.segment, mirror) : s.segment)).join("");
}

export function reverseText(input, options = {}) {
  const o = { ...DEFAULTS, ...options };
  const text = String(input ?? "").replace(/\r\n?/g, "\n");
  switch (o.mode) {
    case "words":
      return text.split("\n").map(reverseWords).join("\n");
    case "letters":
      return reverseLetters(text, o.mirror);
    case "lines":
      return text.split("\n").reverse().join("\n");
    default:
      return reverseClusters(text, o.mirror);
  }
}
