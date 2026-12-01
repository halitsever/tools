/** Upside down text for the upside down text tool. Pure functions, so Node tests and the browser share them. */
import { graphemes } from "./reverse.js";

/**
 * Each character and the one that looks like it turned 180 degrees, with the replacement's Unicode name.
 * Where Unicode has a TURNED letter it is used; the rest are lookalikes or the character itself when it is symmetric.
 */
export const FLIP_TABLE = Object.freeze([
  ["a", "\u0250", "LATIN SMALL LETTER TURNED A"],
  ["b", "q", "LATIN SMALL LETTER Q"],
  ["c", "\u0254", "LATIN SMALL LETTER OPEN O"],
  ["d", "p", "LATIN SMALL LETTER P"],
  ["e", "\u01DD", "LATIN SMALL LETTER TURNED E"],
  ["f", "\u025F", "LATIN SMALL LETTER DOTLESS J WITH STROKE"],
  ["g", "\u0183", "LATIN SMALL LETTER B WITH TOPBAR"],
  ["h", "\u0265", "LATIN SMALL LETTER TURNED H"],
  ["i", "\u1D09", "LATIN SMALL LETTER TURNED I"],
  ["j", "\u027E", "LATIN SMALL LETTER R WITH FISHHOOK"],
  ["k", "\u029E", "LATIN SMALL LETTER TURNED K"],
  ["l", "l", "LATIN SMALL LETTER L"],
  ["m", "\u026F", "LATIN SMALL LETTER TURNED M"],
  ["n", "u", "LATIN SMALL LETTER U"],
  ["o", "o", "LATIN SMALL LETTER O"],
  ["p", "d", "LATIN SMALL LETTER D"],
  ["q", "b", "LATIN SMALL LETTER B"],
  ["r", "\u0279", "LATIN SMALL LETTER TURNED R"],
  ["s", "s", "LATIN SMALL LETTER S"],
  ["t", "\u0287", "LATIN SMALL LETTER TURNED T"],
  ["u", "n", "LATIN SMALL LETTER N"],
  ["v", "\u028C", "LATIN SMALL LETTER TURNED V"],
  ["w", "\u028D", "LATIN SMALL LETTER TURNED W"],
  ["x", "x", "LATIN SMALL LETTER X"],
  ["y", "\u028E", "LATIN SMALL LETTER TURNED Y"],
  ["z", "z", "LATIN SMALL LETTER Z"],
  ["A", "\u2C6F", "LATIN CAPITAL LETTER TURNED A"],
  ["B", "\uA4ED", "LISU LETTER GHA"],
  ["C", "\u0186", "LATIN CAPITAL LETTER OPEN O"],
  ["D", "\uA4F7", "LISU LETTER OE"],
  ["E", "\u018E", "LATIN CAPITAL LETTER REVERSED E"],
  ["F", "\u2132", "TURNED CAPITAL F"],
  ["G", "\u2141", "TURNED SANS-SERIF CAPITAL G"],
  ["H", "H", "LATIN CAPITAL LETTER H"],
  ["I", "I", "LATIN CAPITAL LETTER I"],
  ["J", "\uA4E9", "LISU LETTER FA"],
  ["K", "\uA7B0", "LATIN CAPITAL LETTER TURNED K"],
  ["L", "\uA780", "LATIN CAPITAL LETTER TURNED L"],
  ["M", "\u019C", "LATIN CAPITAL LETTER TURNED M"],
  ["N", "N", "LATIN CAPITAL LETTER N"],
  ["O", "O", "LATIN CAPITAL LETTER O"],
  ["P", "\u0500", "CYRILLIC CAPITAL LETTER KOMI DE"],
  ["Q", "\u00D2", "LATIN CAPITAL LETTER O WITH GRAVE"],
  ["R", "\uA4E4", "LISU LETTER ZA"],
  ["S", "S", "LATIN CAPITAL LETTER S"],
  ["T", "\uA7B1", "LATIN CAPITAL LETTER TURNED T"],
  ["U", "\u2229", "INTERSECTION"],
  ["V", "\u0245", "LATIN CAPITAL LETTER TURNED V"],
  ["W", "M", "LATIN CAPITAL LETTER M"],
  ["X", "X", "LATIN CAPITAL LETTER X"],
  ["Y", "\u2144", "TURNED SANS-SERIF CAPITAL Y"],
  ["Z", "Z", "LATIN CAPITAL LETTER Z"],
  ["0", "0", "DIGIT ZERO"],
  ["1", "\u0196", "LATIN CAPITAL LETTER IOTA"],
  ["2", "\u218A", "TURNED DIGIT TWO"],
  ["3", "\u218B", "TURNED DIGIT THREE"],
  ["4", "\u3123", "BOPOMOFO LETTER EN"],
  ["5", "\u03DB", "GREEK SMALL LETTER STIGMA"],
  ["6", "9", "DIGIT NINE"],
  ["7", "\u3125", "BOPOMOFO LETTER ENG"],
  ["8", "8", "DIGIT EIGHT"],
  ["9", "6", "DIGIT SIX"],
  [".", "\u02D9", "DOT ABOVE"],
  [",", "'", "APOSTROPHE"],
  ["'", ",", "COMMA"],
  ["\"", "\u201E", "DOUBLE LOW-9 QUOTATION MARK"],
  ["!", "\u00A1", "INVERTED EXCLAMATION MARK"],
  ["?", "\u00BF", "INVERTED QUESTION MARK"],
  ["(", ")", "RIGHT PARENTHESIS"],
  [")", "(", "LEFT PARENTHESIS"],
  ["[", "]", "RIGHT SQUARE BRACKET"],
  ["]", "[", "LEFT SQUARE BRACKET"],
  ["{", "}", "RIGHT CURLY BRACKET"],
  ["}", "{", "LEFT CURLY BRACKET"],
  ["<", ">", "GREATER-THAN SIGN"],
  [">", "<", "LESS-THAN SIGN"],
  ["&", "\u214B", "TURNED AMPERSAND"],
  ["_", "\u203E", "OVERLINE"],
  [";", "\u2E35", "TURNED SEMICOLON"],
  ["\u0131", "\u0131", "LATIN SMALL LETTER DOTLESS I"],
]);

/** Marks above become the matching mark below and back, since turning a letter moves its accent to the other side. */
const MARK_PAIRS = [
  ["\u0301", "\u0317"],
  ["\u0300", "\u0316"],
  ["\u0302", "\u032C"],
  ["\u030C", "\u032D"],
  ["\u0303", "\u0330"],
  ["\u0308", "\u0324"],
  ["\u0307", "\u0323"],
  ["\u030A", "\u0325"],
  ["\u0306", "\u032F"],
  ["\u0311", "\u032E"],
  ["\u0304", "\u0331"],
  ["\u0327", "\u0312"],
];

const MAP = new Map();
for (const [from, to] of FLIP_TABLE) if (!MAP.has(from)) MAP.set(from, to);
/** Turned text flips back, except Ò, which is a real letter in Italian and Catalan. */
for (const [from, to] of FLIP_TABLE) if (!MAP.has(to) && to !== "\u00D2") MAP.set(to, from);
for (const [a, b] of MARK_PAIRS) {
  MAP.set(a, b);
  MAP.set(b, a);
}

/** One user-perceived character: its base and marks are mapped separately after canonical decomposition, so \u00FC becomes n with a diaeresis below. */
function flipCluster(cluster) {
  if (MAP.has(cluster)) return MAP.get(cluster);
  const parts = Array.from(cluster.normalize("NFD"));
  if (parts.length === 1 || !/^\p{M}+$/u.test(parts.slice(1).join(""))) return cluster;
  return parts.map((c) => MAP.get(c) ?? c).join("").normalize("NFC");
}

export const DEFAULTS = Object.freeze({ reverse: true });

/**
 * Turns text upside down: each character becomes its turned lookalike and, with `reverse`, the order is reversed so it reads
 * correctly when the screen is rotated. Lines are reversed too, since the last line ends up on top.
 */
export function flipText(input, options = {}) {
  const o = { ...DEFAULTS, ...options };
  const text = String(input ?? "").replace(/\r\n?/g, "\n");
  const flipped = graphemes(text).map(flipCluster);
  return (o.reverse ? flipped.reverse() : flipped).join("");
}
