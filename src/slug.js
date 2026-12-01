/** Title to URL slug for the slug generator. Pure functions, so Node tests and the page share them. */

/** Letters that Unicode does not split into a base letter plus an accent, so stripping marks alone would drop them. */
const LETTERS = {
  ı: "i", ß: "ss", ẞ: "SS", æ: "ae", Æ: "AE", œ: "oe", Œ: "OE", ø: "o", Ø: "O", đ: "d", Đ: "D", ð: "d", Ð: "D",
  ł: "l", Ł: "L", þ: "th", Þ: "TH", ħ: "h", Ħ: "H", ŀ: "l", Ŀ: "L", ŋ: "n", Ŋ: "N", ĸ: "k", ſ: "s", ŧ: "t", Ŧ: "T",
};
const GERMAN = { ä: "ae", ö: "oe", ü: "ue", Ä: "Ae", Ö: "Oe", Ü: "Ue" };

export const SEPARATORS = { hyphen: "-", underscore: "_", dot: "." };

/** Short function words, left out only when the option is on. */
export const STOPWORDS = new Set(
  "a an and are as at be but by for from in into is it of on or the to was with".split(" "),
);

export const DEFAULTS = { separator: "hyphen", lowercase: true, stopwords: false, german: false, accents: false, ascii: false, max: 0 };

/** Latin letters lose their accents (ş to s, é to e), İ and ı both become i; other scripts keep their marks. */
export function transliterate(text, { german = false } = {}) {
  let s = String(text ?? "");
  if (german) s = s.replace(/[äöüÄÖÜ]/g, (c) => GERMAN[c]);
  s = s.replace(/[ıßẞæÆœŒøØđĐðÐłŁþÞħĦŀĿŋŊĸſŧŦ]/g, (c) => LETTERS[c]);
  return s.normalize("NFKD").replace(/(\p{Script=Latin})\p{M}+/gu, "$1").normalize("NFC");
}

/** One slug from one title. */
export function slugify(text, options = {}) {
  const o = { ...DEFAULTS, ...options };
  const sep = SEPARATORS[o.separator] ?? "-";
  let s = o.accents && !o.ascii ? String(text ?? "").normalize("NFC") : transliterate(text, o);
  // Apostrophes join a word rather than split it: don't becomes dont.
  s = s.replace(/['’ʼ`]/g, "");
  // Plain toLowerCase turns İ into i plus a combining dot.
  if (o.lowercase) s = s.replace(/İ/g, "i").toLowerCase();
  const word = o.ascii ? /[A-Za-z0-9]+/g : /[\p{L}\p{M}\p{N}]+/gu;
  let words = s.match(word) ?? [];
  if (o.stopwords) {
    const kept = words.filter((w) => !STOPWORDS.has(w.toLowerCase()));
    if (kept.length) words = kept;
  }
  let out = words.join(sep);
  const max = Math.floor(Number(o.max) || 0);
  if (max > 0 && [...out].length > max) out = cut(words, sep, max);
  return out;
}

/** Drops whole words from the end; a first word longer than the limit is cut so the result is never empty. */
function cut(words, sep, max) {
  let out = "";
  for (const w of words) {
    const next = out ? out + sep + w : w;
    if ([...next].length > max) break;
    out = next;
  }
  return out || [...words[0]].slice(0, max).join("");
}

/** One slug per line, so a list of titles converts in one go; empty lines stay empty. */
export function slugifyLines(text, options = {}) {
  return String(text ?? "")
    .split(/\r\n|\r|\n/)
    .map((line) => slugify(line, options))
    .join("\n");
}
