/** Special character remover and Turkish character cleaner. Pure functions, so Node tests and both pages share them. */
import { transliterate } from "./slug.js";

export const DEFAULTS = { repair: false, accents: true, german: false, symbols: true, keep: "", space: false, spaces: true, lowercase: false, ascii: false };

/** Windows-1252 bytes 0x80-0x9F; every other byte from 0x80 up reads as the Latin-1 character with the same number. */
const CP1252 = "€\u0081‚ƒ„…†‡ˆ‰Š‹Œ\u008DŽ\u008F\u0090‘’“”•\u2013\u2014˜™š›œ\u009DžŸ";
/** Where Windows-1254, the Turkish code page, differs from Windows-1252. */
const CP1254 = { Ğ: 0xd0, İ: 0xdd, Ş: 0xde, ğ: 0xf0, ı: 0xfd, ş: 0xfe };

const BYTE = new Map();
for (let b = 0x80; b <= 0xff; b++) BYTE.set(String.fromCharCode(b), b);
[...CP1252].forEach((c, i) => BYTE.set(c, 0x80 + i));
for (const [c, b] of Object.entries(CP1254)) BYTE.set(c, b);

const RUN = new RegExp(`[${[...BYTE.keys()].map((c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, "0")}`).join("")}]{2,}`, "g");
const utf8 = new TextDecoder("utf-8", { fatal: true });

/** UTF-8 sequence length for a lead byte. Two-byte leads stop at 0xC5, since Ç, Ö and Ü are leads too and GENÇ’ must stay. */
const seqLength = (b) => (b >= 0xc2 && b <= 0xc5 ? 2 : b >= 0xe0 && b <= 0xef ? 3 : b >= 0xf0 && b <= 0xf4 ? 4 : 0);

/** One run of Windows-1252/1254 characters back to the UTF-8 text it was misread from; bytes that do not form UTF-8 keep their character. */
function decodeRun(run) {
  const chars = [...run];
  const bytes = chars.map((c) => BYTE.get(c));
  let out = "";
  let fixed = 0;
  for (let i = 0; i < bytes.length; ) {
    const n = seqLength(bytes[i]);
    if (n && i + n <= bytes.length) {
      try {
        out += utf8.decode(new Uint8Array(bytes.slice(i, i + n)));
        fixed++;
        i += n;
        continue;
      } catch {}
    }
    out += chars[i++];
  }
  return { out, fixed };
}

/** Turkish letters saved as Windows-1254 and shown as Latin-1 or Windows-1252. */
const LEGACY = { Ý: "İ", Þ: "Ş", þ: "ş", ý: "ı", Ð: "Ğ", ð: "ğ" };
const NAMED = { ccedil: "ç", Ccedil: "Ç", ouml: "ö", Ouml: "Ö", uuml: "ü", Uuml: "Ü", acirc: "â", Acirc: "Â", icirc: "î", Icirc: "Î", ucirc: "û", Ucirc: "Û" };

/** Repairs text whose letters were read in the wrong encoding: Ã¼ to ü, Ä± to ı, Ý to İ, &#305; to ı. */
export function repair(text) {
  let s = String(text ?? "");
  let fixed = 0;
  // Text saved twice in the wrong encoding needs a second pass, as in ÃƒÂ¼.
  for (let pass = 0; pass < 3; pass++) {
    let changed = 0;
    s = s.replace(RUN, (run) => {
      const r = decodeRun(run);
      changed += r.fixed;
      return r.out;
    });
    fixed += changed;
    if (!changed) break;
  }
  s = s.replace(/[ÝÞþýÐð]/g, (c) => (fixed++, LEGACY[c]));
  // Only letters: turning &#60; into < would change what the text means in HTML.
  s = s.replace(/&#(?:x([0-9a-f]{1,6})|(\d{1,7}));/gi, (m, hex, dec) => {
    const cp = hex ? parseInt(hex, 16) : Number(dec);
    if (cp > 0x10ffff || !/\p{L}/u.test(String.fromCodePoint(cp))) return m;
    fixed++;
    return String.fromCodePoint(cp);
  });
  s = s.replace(/&([a-zA-Z]+);/g, (m, name) => (NAMED[name] ? (fixed++, NAMED[name]) : m));
  return { text: s, fixed };
}

/** The set of characters the keep list allows; spaces in it only separate entries. */
export const keepSet = (keep) => new Set([...String(keep ?? "")].filter((c) => !/\s/.test(c)));

/** Lowercasing runs before the accents step so Turkish IŞIK becomes ışık and then isik, not işik. */
export function clean(text, options = {}) {
  const o = { ...DEFAULTS, ...options };
  let s = String(text ?? "").normalize("NFC");
  let fixed = 0;
  let converted = 0;
  let removed = 0;
  if (o.repair) ({ text: s, fixed } = repair(s));
  if (o.lowercase) s = o.locale === "tr" ? s.toLocaleLowerCase("tr") : s.replace(/İ/g, "i").toLowerCase();
  if (o.accents) {
    const cache = new Map();
    for (const c of s.match(/[^\x00-\x7F]/gu) ?? []) {
      if (!cache.has(c)) cache.set(c, transliterate(c, o) !== c);
      if (cache.get(c)) converted++;
    }
    s = transliterate(s, o);
  }
  if (o.symbols) {
    const keep = keepSet(o.keep);
    const allowed = o.ascii ? /[A-Za-z0-9\s]/u : /[\p{L}\p{M}\p{N}\s]/u;
    s = s.replace(/[^]/gu, (c) => {
      if (allowed.test(c) || keep.has(c)) return c;
      removed++;
      // Apostrophes join a word, so don't becomes dont even with the space option on.
      return o.space && !/['’ʼ`]/.test(c) ? " " : "";
    });
  } else if (o.ascii) {
    s = s.replace(/[^\x00-\x7F]/gu, (c) => (keepSet(o.keep).has(c) ? c : (removed++, "")));
  }
  if (o.spaces) {
    s = s
      .split(/\r\n|\r|\n/)
      .map((line) => line.replace(/[^\S\r\n]+/g, " ").trim())
      .join("\n");
  }
  return { text: s, fixed, converted, removed };
}
