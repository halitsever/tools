/** Invisible and blank Unicode characters: the copy list and the scanner behind the detector. Pure, so Node tests and the page share them. */

/** Names from the Unicode 18.0 NamesList for every named White_Space or Default_Ignorable_Code_Point character, plus U+2800. */
export const NAMES = new Map([
  [0x0020, "SPACE"],
  [0x00A0, "NO-BREAK SPACE"],
  [0x00AD, "SOFT HYPHEN"],
  [0x034F, "COMBINING GRAPHEME JOINER"],
  [0x061C, "ARABIC LETTER MARK"],
  [0x115F, "HANGUL CHOSEONG FILLER"],
  [0x1160, "HANGUL JUNGSEONG FILLER"],
  [0x1680, "OGHAM SPACE MARK"],
  [0x17B4, "KHMER VOWEL INHERENT AQ"],
  [0x17B5, "KHMER VOWEL INHERENT AA"],
  [0x180B, "MONGOLIAN FREE VARIATION SELECTOR ONE"],
  [0x180C, "MONGOLIAN FREE VARIATION SELECTOR TWO"],
  [0x180D, "MONGOLIAN FREE VARIATION SELECTOR THREE"],
  [0x180E, "MONGOLIAN VOWEL SEPARATOR"],
  [0x180F, "MONGOLIAN FREE VARIATION SELECTOR FOUR"],
  [0x2000, "EN QUAD"],
  [0x2001, "EM QUAD"],
  [0x2002, "EN SPACE"],
  [0x2003, "EM SPACE"],
  [0x2004, "THREE-PER-EM SPACE"],
  [0x2005, "FOUR-PER-EM SPACE"],
  [0x2006, "SIX-PER-EM SPACE"],
  [0x2007, "FIGURE SPACE"],
  [0x2008, "PUNCTUATION SPACE"],
  [0x2009, "THIN SPACE"],
  [0x200A, "HAIR SPACE"],
  [0x200B, "ZERO WIDTH SPACE"],
  [0x200C, "ZERO WIDTH NON-JOINER"],
  [0x200D, "ZERO WIDTH JOINER"],
  [0x200E, "LEFT-TO-RIGHT MARK"],
  [0x200F, "RIGHT-TO-LEFT MARK"],
  [0x2028, "LINE SEPARATOR"],
  [0x2029, "PARAGRAPH SEPARATOR"],
  [0x202A, "LEFT-TO-RIGHT EMBEDDING"],
  [0x202B, "RIGHT-TO-LEFT EMBEDDING"],
  [0x202C, "POP DIRECTIONAL FORMATTING"],
  [0x202D, "LEFT-TO-RIGHT OVERRIDE"],
  [0x202E, "RIGHT-TO-LEFT OVERRIDE"],
  [0x202F, "NARROW NO-BREAK SPACE"],
  [0x205F, "MEDIUM MATHEMATICAL SPACE"],
  [0x2060, "WORD JOINER"],
  [0x2061, "FUNCTION APPLICATION"],
  [0x2062, "INVISIBLE TIMES"],
  [0x2063, "INVISIBLE SEPARATOR"],
  [0x2064, "INVISIBLE PLUS"],
  [0x2066, "LEFT-TO-RIGHT ISOLATE"],
  [0x2067, "RIGHT-TO-LEFT ISOLATE"],
  [0x2068, "FIRST STRONG ISOLATE"],
  [0x2069, "POP DIRECTIONAL ISOLATE"],
  [0x206A, "INHIBIT SYMMETRIC SWAPPING"],
  [0x206B, "ACTIVATE SYMMETRIC SWAPPING"],
  [0x206C, "INHIBIT ARABIC FORM SHAPING"],
  [0x206D, "ACTIVATE ARABIC FORM SHAPING"],
  [0x206E, "NATIONAL DIGIT SHAPES"],
  [0x206F, "NOMINAL DIGIT SHAPES"],
  [0x2800, "BRAILLE PATTERN BLANK"],
  [0x3000, "IDEOGRAPHIC SPACE"],
  [0x3164, "HANGUL FILLER"],
  [0xFEFF, "ZERO WIDTH NO-BREAK SPACE"],
  [0xFFA0, "HALFWIDTH HANGUL FILLER"],
  [0x1BCA0, "SHORTHAND FORMAT LETTER OVERLAP"],
  [0x1BCA1, "SHORTHAND FORMAT CONTINUING OVERLAP"],
  [0x1BCA2, "SHORTHAND FORMAT DOWN STEP"],
  [0x1BCA3, "SHORTHAND FORMAT UP STEP"],
  [0x1D173, "MUSICAL SYMBOL BEGIN BEAM"],
  [0x1D174, "MUSICAL SYMBOL END BEAM"],
  [0x1D175, "MUSICAL SYMBOL BEGIN TIE"],
  [0x1D176, "MUSICAL SYMBOL END TIE"],
  [0x1D177, "MUSICAL SYMBOL BEGIN SLUR"],
  [0x1D178, "MUSICAL SYMBOL END SLUR"],
  [0x1D179, "MUSICAL SYMBOL BEGIN PHRASE"],
  [0x1D17A, "MUSICAL SYMBOL END PHRASE"],
  [0xE0001, "LANGUAGE TAG"],
]);

/** The copy list, most asked for first. */
export const BLANKS = Object.freeze([0x3164, 0x2800, 0x200b, 0xffa0, 0x115f, 0x2060, 0x200c, 0xfeff, 0x00a0, 0x2003, 0x3000, 0x2007, 0x2009, 0x200a, 0x00ad]);

const GC = ["Lu", "Ll", "Lt", "Lm", "Lo", "Mn", "Mc", "Me", "Nd", "Nl", "No", "Pc", "Pd", "Ps", "Pe", "Pi", "Pf", "Po", "Sm", "Sc", "Sk", "So", "Zs", "Zl", "Zp", "Cc", "Cf", "Cs", "Co", "Cn"].map((gc) => [gc, new RegExp(`^\\p{gc=${gc}}$`, "u")]);
const WHITE_SPACE = /^\p{White_Space}$/u;
const IGNORABLE = /^\p{Default_Ignorable_Code_Point}$/u;

export const hex = (cp) => "U+" + cp.toString(16).toUpperCase().padStart(4, "0");

export function category(cp) {
  const ch = String.fromCodePoint(cp);
  return GC.find(([, re]) => re.test(ch))?.[0] ?? "Cn";
}

export function charName(cp) {
  if (NAMES.has(cp)) return NAMES.get(cp);
  if (cp >= 0xfe00 && cp <= 0xfe0f) return `VARIATION SELECTOR-${cp - 0xfe00 + 1}`;
  if (cp >= 0xe0100 && cp <= 0xe01ef) return `VARIATION SELECTOR-${cp - 0xe0100 + 17}`;
  if (cp === 0xe007f) return "CANCEL TAG";
  return null;
}

/** Everything the copy cards show about one character, from Unicode properties and ECMAScript's trim(). */
export function describe(cp) {
  const ch = String.fromCodePoint(cp);
  const u = cp.toString(16).toUpperCase();
  return {
    cp,
    char: ch,
    hex: hex(cp),
    name: charName(cp),
    category: category(cp),
    whiteSpace: WHITE_SPACE.test(ch),
    ignorable: IGNORABLE.test(ch),
    trimmed: ch.trim() === "",
    html: `&#x${u};`,
    css: `\\${u}`,
    js: cp > 0xffff ? `\\u{${u}}` : `\\u${u.padStart(4, "0")}`,
  };
}

/** Text with `count` copies of one character, capped so a stray keystroke cannot freeze the tab. */
export const MAX_COPIES = 1000;
export function repeatChar(cp, count) {
  const n = Math.min(MAX_COPIES, Math.max(1, Math.floor(Number(count)) || 1));
  return String.fromCodePoint(cp).repeat(n);
}

const BIDI = new Set([0x061c, 0x200e, 0x200f, 0x202a, 0x202b, 0x202c, 0x202d, 0x202e, 0x2066, 0x2067, 0x2068, 0x2069]);
const FILLERS = new Set([0x2800, 0x3164, 0x115f, 0x1160, 0xffa0]);
/** Line-type separators become a newline when cleaning, other spaces a plain space. */
const LINE_LIKE = new Set([0x0b, 0x0c, 0x85, 0x2028, 0x2029]);
const NORMAL = new Set([0x20, 0x09, 0x0a, 0x0d]);
const HIDDEN = /[\p{Default_Ignorable_Code_Point}\p{White_Space}\p{Cc}\u2800]/u;
const PICTO = /^\p{Extended_Pictographic}$/u;
const EMOJI = /^\p{Emoji}$/u;
const isTag = (cp) => cp >= 0xe0000 && cp <= 0xe007f;
const isSelector = (cp) => (cp >= 0xfe00 && cp <= 0xfe0f) || (cp >= 0xe0100 && cp <= 0xe01ef) || (cp >= 0x180b && cp <= 0x180d) || cp === 0x180f;
const isModifier = (cp) => cp >= 0x1f3fb && cp <= 0x1f3ff;

function kindOf(cp) {
  if (FILLERS.has(cp)) return "filler";
  if (WHITE_SPACE.test(String.fromCodePoint(cp)) && !(cp < 0x20 || (cp >= 0x7f && cp <= 0x9f))) return "space";
  if (cp < 0x20 || (cp >= 0x7f && cp <= 0x9f)) return "control";
  if (BIDI.has(cp)) return "bidi";
  if (isTag(cp)) return "tag";
  if (isSelector(cp)) return "selector";
  return "format";
}

/**
 * Every character in `text` that is invisible or easy to mistake for a normal space. Space, tab and line breaks are not reported.
 * `emoji` marks the joiners, variation selectors and tags that belong to an emoji sequence, since removing those breaks the emoji.
 */
export function scan(text) {
  const s = String(text ?? "");
  const chars = [];
  for (let i = 0; i < s.length; ) {
    const cp = s.codePointAt(i);
    chars.push({ cp, index: i });
    i += cp > 0xffff ? 2 : 1;
  }
  const emoji = new Array(chars.length).fill(false);
  /** The emoji a joiner or selector attaches to, skipping skin tones and selectors already in the sequence. */
  const baseBefore = (k) => {
    let j = k - 1;
    while (j >= 0 && (isModifier(chars[j].cp) || chars[j].cp === 0xfe0f || chars[j].cp === 0x20e3)) j--;
    return j >= 0 ? chars[j].cp : -1;
  };
  for (let k = 0; k < chars.length; k++) {
    const { cp } = chars[k];
    if ((cp === 0xfe0e || cp === 0xfe0f) && k > 0 && EMOJI.test(String.fromCodePoint(chars[k - 1].cp))) emoji[k] = true;
    else if (cp === 0x200d) {
      const before = baseBefore(k);
      const after = chars[k + 1]?.cp;
      if (before >= 0 && PICTO.test(String.fromCodePoint(before)) && after !== undefined && PICTO.test(String.fromCodePoint(after))) emoji[k] = true;
    } else if (cp === 0x1f3f4) {
      let j = k + 1;
      while (j < chars.length && chars[j].cp >= 0xe0020 && chars[j].cp <= 0xe007e) j++;
      if (j > k + 1 && chars[j]?.cp === 0xe007f) for (let m = k + 1; m <= j; m++) emoji[m] = true;
    }
  }
  const found = [];
  chars.forEach(({ cp, index }, k) => {
    if (NORMAL.has(cp) || !HIDDEN.test(String.fromCodePoint(cp))) return;
    found.push({ cp, index, length: cp > 0xffff ? 2 : 1, kind: kindOf(cp), emoji: emoji[k] });
  });
  return found;
}

/** One row per distinct character, in order of first appearance. */
export function summarize(found) {
  const rows = new Map();
  for (const f of found) {
    const row = rows.get(f.cp) ?? { cp: f.cp, hex: hex(f.cp), name: charName(f.cp), kind: f.kind, count: 0, emoji: 0 };
    row.count++;
    if (f.emoji) row.emoji++;
    rows.set(f.cp, row);
  }
  return [...rows.values()];
}

/**
 * Tag characters U+E0020 to U+E007E mirror printable ASCII, so a run of them outside an emoji flag is hidden text.
 * Returns each run decoded, in order.
 */
export function hiddenTagText(text, found = scan(text)) {
  const runs = [];
  let run = "";
  let last = -2;
  for (const f of found) {
    const printable = f.cp >= 0xe0020 && f.cp <= 0xe007e && !f.emoji;
    if (printable && f.index === last) run += String.fromCharCode(f.cp - 0xe0000);
    else {
      if (run) runs.push(run);
      run = printable ? String.fromCharCode(f.cp - 0xe0000) : "";
    }
    last = printable ? f.index + f.length : -2;
  }
  if (run) runs.push(run);
  return runs;
}

export const CLEAN_DEFAULTS = Object.freeze({ keepEmoji: true, spaces: "normal" });

/**
 * Removes hidden characters. Odd spaces become a plain space ("normal"), stay ("keep") or go too ("remove");
 * line and paragraph separators become a newline unless spaces are kept.
 */
export function clean(text, options = {}) {
  const o = { ...CLEAN_DEFAULTS, ...options };
  const s = String(text ?? "");
  let out = "";
  let at = 0;
  for (const f of scan(s)) {
    out += s.slice(at, f.index);
    at = f.index + f.length;
    const original = s.slice(f.index, at);
    if (f.emoji && o.keepEmoji) out += original;
    else if (f.kind === "space" || LINE_LIKE.has(f.cp)) {
      if (o.spaces === "keep") out += original;
      else if (o.spaces === "normal") out += LINE_LIKE.has(f.cp) ? "\n" : " ";
    }
  }
  return out + s.slice(at);
}
