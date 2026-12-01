/** Line break removal for the remove-line-breaks tool. Pure functions, so Node tests and the browser share them. */

export const DEFAULTS = Object.freeze({
  keepParagraphs: true,
  joiner: "space",
  collapseSpaces: true,
  joinHyphens: false,
});

export const JOINERS = Object.freeze({ space: " ", none: "", comma: ", " });

/** A paragraph break is a line holding nothing but whitespace, the way PDFs and emails mark them. */
const BLANK_LINE = /\n[ \t]*\n\s*/;

/** Unicode line and paragraph separators count as breaks too, since some PDFs and Word exports use them. */
export function normalizeBreaks(text) {
  return String(text ?? "").replace(/\r\n?/g, "\n").replace(/[\u2028\u2029\v\f\u0085]/g, "\n");
}

/** A word split as "exam-" at a line end and "ple" on the next line, where the next line starts in lower case. */
const SPLIT_WORD = /(\p{L})[-\u00AD\u2010]$/u;
const LOWER_START = /^\p{Ll}/u;

function joinLines(lines, joiner, joinHyphens) {
  let out = "";
  for (const raw of lines) {
    const line = raw.replace(/^[ \t]+|[ \t]+$/g, "");
    if (line === "") continue;
    if (out === "") out = line;
    else if (joinHyphens && SPLIT_WORD.test(out) && LOWER_START.test(line)) out = out.slice(0, -1) + line;
    else out += joiner + line;
  }
  return out;
}

export function removeLineBreaks(input, options = {}) {
  const o = { ...DEFAULTS, ...options };
  const joiner = typeof o.joiner === "string" && o.joiner in JOINERS ? JOINERS[o.joiner] : String(o.custom ?? " ");
  const text = normalizeBreaks(input);
  const blocks = o.keepParagraphs ? text.split(BLANK_LINE) : [text];
  return blocks
    .map((block) => {
      let joined = joinLines(block.split("\n"), joiner, o.joinHyphens);
      if (o.collapseSpaces) joined = joined.replace(/[ \t]{2,}/g, " ");
      return joined;
    })
    .filter((block) => block !== "")
    .join("\n\n");
}

/** Counts for the status line: how many breaks the input had and how many are left. */
export function countBreaks(text) {
  const t = normalizeBreaks(text);
  return (t.match(/\n/g) ?? []).length;
}
