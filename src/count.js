/** Word, character and sentence counts for the counter page. Pure functions, so Node tests and the browser share them. */

/** A round figure, not a measurement: the page says so and lets the reader change it. */
export const DEFAULT_WPM = 200;
export const MIN_WPM = 50;
export const MAX_WPM = 1000;

const cache = new Map();
function segmenter(locale, granularity) {
  const key = `${locale}|${granularity}`;
  if (!cache.has(key)) cache.set(key, new Intl.Segmenter(locale, { granularity }));
  return cache.get(key);
}

/** Hyphen-minus and the Unicode hyphen; UAX #29 breaks words there, but e-posta is one word to a reader. */
const JOINERS = new Set(["-", "\u2010"]);
const HAS_TEXT = /[\p{L}\p{N}]/u;
const LETTER = /^\p{L}/u;
const SPACE = /^\s+$/u;

/**
 * Words by Unicode word boundaries (UAX #29) as the browser's Intl.Segmenter finds them.
 * Apostrophes inside a word keep it whole, and parts joined by a hyphen with no space count as one word.
 */
export function words(input, locale = "en") {
  const text = String(input ?? "");
  const out = [];
  let joinNext = false;
  let prevWord = false;
  for (const { segment, isWordLike } of segmenter(locale, "word").segment(text)) {
    if (isWordLike) {
      if (joinNext) out[out.length - 1] += segment;
      else out.push(segment);
      prevWord = true;
      joinNext = false;
    } else if (joinNext) {
      // A hyphen with no word after it, as in "ön- ve", is not part of the word.
      out[out.length - 1] = out[out.length - 1].slice(0, -1);
      joinNext = prevWord = false;
    } else {
      joinNext = prevWord && JOINERS.has(segment);
      if (joinNext) out[out.length - 1] += segment;
      prevWord = false;
    }
  }
  if (joinNext) out[out.length - 1] = out[out.length - 1].slice(0, -1);
  return out;
}

/** Reading time in whole seconds; a speed outside MIN_WPM..MAX_WPM falls back to DEFAULT_WPM. */
export function readingSeconds(wordCount, wpm = DEFAULT_WPM) {
  const speed = Number.isFinite(wpm) && wpm >= MIN_WPM && wpm <= MAX_WPM ? wpm : DEFAULT_WPM;
  return Math.round((wordCount / speed) * 60);
}

/**
 * Every count the page shows. Characters are grapheme clusters, so an emoji or a letter with a combining accent is one.
 * Paragraphs are lines that have any non-space text in them.
 */
export function count(input, { locale = "en", wpm = DEFAULT_WPM } = {}) {
  const text = String(input ?? "");
  let characters = 0;
  let spaces = 0;
  let letters = 0;
  for (const { segment } of segmenter(locale, "grapheme").segment(text)) {
    characters++;
    if (SPACE.test(segment)) spaces++;
    else if (LETTER.test(segment)) letters++;
  }
  let sentences = 0;
  for (const { segment } of segmenter(locale, "sentence").segment(text)) if (HAS_TEXT.test(segment)) sentences++;
  const paragraphs = text.split(/\r\n|\r|\n/).filter((line) => /\S/u.test(line)).length;
  const wordCount = words(text, locale).length;
  return {
    words: wordCount,
    characters,
    noSpaces: characters - spaces,
    letters,
    sentences,
    paragraphs,
    seconds: readingSeconds(wordCount, wpm),
  };
}
