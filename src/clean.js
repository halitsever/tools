/** Plain-text cleaning used by the paste-without-formatting tool. Pure functions, so Node tests and the browser share them. */

export const DEFAULTS = Object.freeze({
  keepLineBreaks: true,
  collapseSpaces: true,
  removeEmptyLines: false,
  trimLines: true,
  straightenQuotes: false,
  removeInvisible: true,
});

/** Zero-width joiners inside emoji sequences hold a single emoji together, so only stray ones go. */
const STRAY_ZWJ = /(?<!\p{Extended_Pictographic}\uFE0F?)\u200D|\u200D(?!\p{Extended_Pictographic})/gu;
const ZERO_WIDTH = /[\u200B\u200C\u2060\uFEFF\u00AD]/g;
const ODD_SPACES = /[\u00A0\u2007\u202F\u2000-\u200A\u205F\u3000]/g;

const QUOTES = [
  [/[\u2018\u2019\u201A\u201B\u2032]/g, "'"],
  [/[\u201C\u201D\u201E\u201F\u2033]/g, '"'],
  [/[\u2010\u2011\u2012\u2013\u2014\u2015\u2212]/g, "-"],
  [/\u2026/g, "..."],
];

export function cleanText(input, options = {}) {
  const o = { ...DEFAULTS, ...options };
  let text = String(input ?? "")
    .replace(/\r\n?/g, "\n")
    .replace(/[\u2028\u2029\v\f\u0085]/g, "\n");

  if (o.removeInvisible) {
    text = text.replace(ZERO_WIDTH, "").replace(STRAY_ZWJ, "").replace(ODD_SPACES, " ");
  }
  if (o.straightenQuotes) {
    for (const [re, to] of QUOTES) text = text.replace(re, to);
  }
  if (o.collapseSpaces) text = text.replace(/[ \t]+/g, " ");
  if (o.trimLines) text = text.replace(/^[ \t]+|[ \t]+$/gm, "");

  if (!o.keepLineBreaks) {
    text = text.replace(/[ \t]*\n+[ \t]*/g, " ");
  } else if (o.removeEmptyLines) {
    text = text
      .split("\n")
      .filter((line) => line.trim() !== "")
      .join("\n");
  }
  return o.trimLines ? text.trim() : text;
}

/** Elements whose text is never shown on a page. */
const SKIP = new Set(["HEAD", "SCRIPT", "STYLE", "TEMPLATE", "NOSCRIPT", "TITLE", "META", "LINK", "SVG", "OBJECT", "IFRAME"]);
/** Paragraph-like blocks get a blank line around them, the way browsers copy them as text. */
const PARAGRAPH = new Set(["P", "H1", "H2", "H3", "H4", "H5", "H6", "BLOCKQUOTE", "PRE", "TABLE", "UL", "OL", "DL", "FIGURE", "HR"]);
const BLOCK = new Set([
  "ADDRESS", "ARTICLE", "ASIDE", "DD", "DETAILS", "DIV", "DT", "FIELDSET", "FIGCAPTION", "FOOTER", "FORM",
  "HEADER", "LI", "MAIN", "NAV", "SECTION", "SUMMARY", "TR", "CAPTION",
]);

/**
 * Turns a parsed HTML document (from DOMParser in the browser) into text.
 * Works on any tree with nodeType, nodeName, nodeValue and childNodes.
 */
export function htmlToText(doc) {
  const out = [];
  let pending = 0;
  let atStart = true;

  const lineBreak = (n) => {
    if (!atStart) pending = Math.max(pending, n);
  };
  const write = (s) => {
    if (!s) return;
    if (pending) {
      out.push("\n".repeat(pending));
      pending = 0;
    }
    out.push(s);
    atStart = false;
  };

  const walk = (node, pre) => {
    if (node.nodeType === 3) {
      const value = pre ? node.nodeValue : node.nodeValue.replace(/[ \t\n\r\f]+/g, " ");
      const last = out.length ? out[out.length - 1] : "";
      // Collapsed HTML whitespace never starts a line or doubles up across inline tags.
      write(pre ? value : pending || atStart || /[ \n]$/.test(last) ? value.replace(/^ /, "") : value);
      return;
    }
    if (node.nodeType !== 1 && node.nodeType !== 9 && node.nodeType !== 11) return;
    const name = String(node.nodeName).toUpperCase();
    if (SKIP.has(name)) return;
    if (name === "BR") {
      if (out.length && / $/.test(out[out.length - 1])) out[out.length - 1] = out[out.length - 1].replace(/ +$/, "");
      out.push("\n");
      atStart = false;
      return;
    }
    const para = PARAGRAPH.has(name);
    const block = para || BLOCK.has(name);
    if (block) trimTrailingSpace(out), lineBreak(para ? 2 : 1);
    let cells = 0;
    for (const child of node.childNodes) {
      // Table cells on one row are split by tabs, which spreadsheets read back as columns.
      if (name === "TR" && child.nodeType === 1 && /^T[DH]$/i.test(child.nodeName) && cells++) write("\t");
      walk(child, pre || name === "PRE" || name === "TEXTAREA");
    }
    if (block) trimTrailingSpace(out), lineBreak(para ? 2 : 1);
  };

  walk(doc, false);
  return out.join("").replace(/[ \t]+$/gm, "");
}

function trimTrailingSpace(out) {
  if (out.length) out[out.length - 1] = out[out.length - 1].replace(/ +$/, "");
}

/** Style attributes and blocks carry nothing we keep, and dropping them before DOMParser keeps the page's strict CSP from logging blocked styles. */
export function stripStyles(html) {
  return String(html ?? "")
    .replace(/<style\b[\s\S]*?<\/style\s*>/gi, "")
    .replace(/\sstyle\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "");
}

/** Characters are counted as graphemes so an emoji or an accented letter counts once. */
export function countText(text) {
  const s = String(text ?? "");
  if (!s) return { characters: 0, words: 0, lines: 0 };
  const Seg = globalThis.Intl && Intl.Segmenter;
  const characters = Seg ? [...new Seg(undefined, { granularity: "grapheme" }).segment(s)].length : [...s].length;
  const words = Seg
    ? [...new Seg(undefined, { granularity: "word" }).segment(s)].filter((x) => x.isWordLike).length
    : (s.match(/\S+/g) || []).length;
  return { characters, words, lines: s.split("\n").length };
}
