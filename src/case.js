/** Case conversion for the case converter pages. Pure functions, so Node tests and the browser share them. */

export const MODES = Object.freeze(["upper", "lower", "title", "capitalize", "sentence"]);

/** Without the Turkish locale, "i" becomes "I" and "İ" lowercases to "i" plus a combining dot. */
export function upper(text, lang = "en") {
  return lang === "tr" ? text.toLocaleUpperCase("tr") : text.toUpperCase();
}

export function lower(text, lang = "en") {
  return lang === "tr" ? text.toLocaleLowerCase("tr") : text.toLowerCase().replace(/i\u0307/g, "i");
}

/** APA 7th edition, section 6.17: articles, and conjunctions and prepositions of three letters or fewer. */
export const APA_MINOR = new Set(["a", "an", "the", "and", "as", "but", "for", "if", "nor", "or", "so", "yet", "at", "by", "in", "of", "off", "on", "per", "to", "up", "via"]);

/** TDK: ve, ile, ya, veya, yahut, ki, da, de and the question particle stay lower case inside a title. */
const TDK_MINOR = new Set(["ve", "ile", "ya", "veya", "yahut", "ki", "da", "de"]);
const QUESTION = /^m[ıiuü](?:s[ıiuü]n(?:[ıiuü]z)?|y[ıiuü][mz])?$/u;

function isMinor(word, lang) {
  const w = lower(word, lang);
  return lang === "tr" ? TDK_MINOR.has(w) || QUESTION.test(w) : APA_MINOR.has(w);
}

/** Letters, digits, marks and apostrophes make a word; hyphens split it so each part can be capitalised. */
const WORD = /[\p{L}\p{M}\p{N}'\u2019]+/gu;

/** Kept as typed: mixed case like iPhone or McDonald, and all-capital words of up to five letters like NASA. */
function keepAsTyped(word) {
  if (!/\p{Lu}/u.test(word.replace(/^[^\p{L}]*\p{L}/u, ""))) return false;
  return /\p{Ll}/u.test(word) || word.replace(/[^\p{L}]/gu, "").length <= 5;
}

/** A line with no lower-case letter is shouting, so its capitals say nothing about acronyms. */
const shouting = (line) => !/\p{Ll}/u.test(line);

function capFirst(word, lang) {
  const i = word.search(/\p{L}/u);
  if (i < 0) return word;
  return word.slice(0, i) + upper(word[i], lang) + lower(word.slice(i + 1), lang);
}

/**
 * Walks the words of each line and decides their case from the word and what came before it.
 * `starts` marks the first word of a line or one after a colon, dash or sentence end.
 */
function mapWords(text, lang, keep, fn) {
  return text
    .split("\n")
    .map((line) => {
      const keepMixed = keep && !shouting(line);
      let start = true;
      let last = 0;
      return line.replace(WORD, (word, offset) => {
        const gap = line.slice(last, offset);
        last = offset + word.length;
        if (/[:.!?\u2014\u2013]|\s-\s/u.test(gap)) start = true;
        const out = keepMixed && keepAsTyped(word) ? word : fn(word, { start });
        start = false;
        return out;
      });
    })
    .join("\n");
}

export function titleCase(text, { lang = "en", keepMixed = true } = {}) {
  return mapWords(String(text ?? ""), lang, keepMixed, (word, { start }) => (!start && isMinor(word, lang) ? lower(word, lang) : capFirst(word, lang)));
}

export function capitalizeWords(text, { lang = "en", keepMixed = true } = {}) {
  return mapWords(String(text ?? ""), lang, keepMixed, (word) => capFirst(word, lang));
}

/** English "i" on its own, and in i'm, i've, i'd, i'll, is always a capital. */
const PRONOUN_I = /^i(?:['\u2019](?:m|ve|d|ll))?$/;

/** A sentence runs to end punctuation followed by a space, or to the end of the line. */
const SENTENCE = /(?:[^\n.!?\u2026]|[.!?\u2026](?![.!?\u2026]*["'\u2019\u201D)]*(?:\s|$)))*(?:[.!?\u2026]+["'\u2019\u201D)]*|\n|$)/gu;

export function sentenceCase(text, { lang = "en", keepMixed = true } = {}) {
  return String(text ?? "").replace(SENTENCE, (sentence) => {
    const keep = keepMixed && !shouting(sentence);
    let first = true;
    return sentence.replace(WORD, (word) => {
      let out;
      if (keep && keepAsTyped(word)) out = word;
      else if (first) out = capFirst(word, lang);
      else if (lang !== "tr" && PRONOUN_I.test(lower(word, lang))) out = capFirst(word, lang);
      else out = lower(word, lang);
      first = false;
      return out;
    });
  });
}

export function convert(text, mode, options = {}) {
  const s = String(text ?? "");
  const lang = options.lang === "tr" ? "tr" : "en";
  if (mode === "upper") return upper(s, lang);
  if (mode === "lower") return lower(s, lang);
  if (mode === "capitalize") return capitalizeWords(s, { ...options, lang });
  if (mode === "sentence") return sentenceCase(s, { ...options, lang });
  return titleCase(s, { ...options, lang });
}
