/** Word and phrase frequency for the word frequency counter. Pure functions, so Node tests and the browser share them. */
import { words } from "./count.js";

export const DEFAULTS = Object.freeze({ size: 1, ignoreCase: true, turkish: false, stopwords: false, numbers: true, minLength: 1 });

/** Common English function words. Short on purpose: a word only goes here if it rarely tells you what a text is about. */
export const STOPWORDS = new Set(
  (
    "a about above after again against all am an and any are as at be because been before being below between both but by can could did do does doing down during each few for from further had has have having he her here hers herself him himself his how i if in into is it its itself just me more most my myself no nor not now of off on once only or other our ours ourselves out over own same she should so some such than that the their theirs them themselves then there these they this those through to too under until up very was we were what when where which while who whom why will with would you your yours yourself yourselves " +
    "i'm i've i'd i'll you're you've you'd you'll he's she's it's we're we've we'd we'll they're they've they'd they'll that's there's what's let's isn't aren't wasn't weren't hasn't haven't hadn't doesn't don't didn't won't wouldn't can't cannot couldn't shouldn't"
  ).split(" "),
);

const HAS_LETTER = /\p{L}/u;
/** Curly and straight apostrophes are the same letter to a reader, so don’t and don't group together. */
const APOSTROPHES = /[\u2019\u02BC]/g;
const graphemes = new Intl.Segmenter("en", { granularity: "grapheme" });
const length = (s) => [...graphemes.segment(s)].length;
const sentenceSegmenters = { en: new Intl.Segmenter("en", { granularity: "sentence" }), tr: new Intl.Segmenter("tr", { granularity: "sentence" }) };
const sentences = (text, locale) => Array.from(sentenceSegmenters[locale].segment(text), (s) => s.segment);

/**
 * Counts words, or phrases of `size` words that sit in the same sentence, and ranks them.
 * `share` is the percentage of all words (or all phrases of that size) in the text, counted before any filter.
 */
export function frequency(input, options = {}) {
  const o = { ...DEFAULTS, ...options };
  const size = [1, 2, 3].includes(o.size) ? o.size : 1;
  const locale = o.turkish ? "tr" : "en";
  const norm = (w) => {
    const plain = w.replace(APOSTROPHES, "'");
    if (!o.ignoreCase) return plain;
    // English rules lowercase İ to i plus a combining dot; a reader expects a plain i.
    return o.turkish ? plain.toLocaleLowerCase("tr") : plain.toLocaleLowerCase("en").replace(/i\u0307/g, "i");
  };
  const stop = (w) => STOPWORDS.has(w.toLocaleLowerCase(locale));
  const keep = (w) => (o.numbers || HAS_LETTER.test(w)) && (o.minLength <= 1 || length(w) >= o.minLength);

  const counts = new Map();
  let total = 0;
  let words_ = 0;
  const keepMemo = new Map();
  const kept = (w) => {
    if (!keepMemo.has(w)) keepMemo.set(w, keep(w));
    return keepMemo.get(w);
  };
  for (const sentence of sentences(String(input ?? ""), locale)) {
    const list = words(sentence, locale).map(norm);
    words_ += list.length;
    for (let i = 0; i + size <= list.length; i++) {
      total++;
      let ok = true;
      for (let j = i; j < i + size && ok; j++) ok = kept(list[j]);
      if (!ok) continue;
      // A phrase that starts or ends with a stop word is a fragment, like "of the" or "the cat".
      if (o.stopwords && (stop(list[i]) || stop(list[i + size - 1]))) continue;
      const key = size === 1 ? list[i] : list.slice(i, i + size).join(" ");
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }
  const collator = new Intl.Collator(locale);
  const rows = [...counts]
    .map(([text, count]) => ({ text, count, share: total ? (count / total) * 100 : 0 }))
    .sort((a, b) => b.count - a.count || collator.compare(a.text, b.text));
  return { words: words_, total, unique: rows.length, rows };
}

/** Rows as CSV with a header, quoted where needed, for spreadsheets. */
export function toCsv(rows, header = ["Rank", "Word", "Count", "Percent"]) {
  const cell = (v) => (/[",\n\r]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
  return [header, ...rows.map((r, i) => [i + 1, r.text, r.count, r.share.toFixed(2)])].map((line) => line.map(cell).join(",")).join("\r\n");
}
