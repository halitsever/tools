/** Line and word diff for the text compare tool. Pure functions, so Node tests and the browser share them. */

export const DEFAULTS = Object.freeze({
  ignoreCase: false,
  ignoreWhitespace: false,
});

const EQUAL = 0;
const DELETE = -1;
const INSERT = 1;

/** Work budget for one diff. Past it the remaining block is shown as removed and added, so a huge paste cannot freeze the tab. */
const MAX_COST = 4e7;

/**
 * Shortest edit script between two integer arrays, as runs of [op, count] with op -1 (delete), 0 (equal) or 1 (insert).
 * Myers' O(ND) algorithm in linear space, splitting on the middle snake.
 */
export function diffIds(a, b, budget = { left: MAX_COST }) {
  const runs = [];
  const push = (op, n) => {
    if (n <= 0) return;
    const last = runs[runs.length - 1];
    if (last && last[0] === op) last[1] += n;
    else runs.push([op, n]);
  };
  walk(Int32Array.from(a), Int32Array.from(b), push, budget);
  return order(runs);
}

function walk(a, b, push, budget) {
  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) start++;
  let endA = a.length;
  let endB = b.length;
  while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) {
    endA--;
    endB--;
  }
  push(EQUAL, start);
  const x = a.subarray(start, endA);
  const y = b.subarray(start, endB);
  if (!x.length) push(INSERT, y.length);
  else if (!y.length) push(DELETE, x.length);
  else bisect(x, y, push, budget);
  push(EQUAL, a.length - endA);
}

/** Finds the middle snake and diffs both halves around it. Both arrays are non-empty and differ at both ends. */
function bisect(a, b, push, budget) {
  const n = a.length;
  const m = b.length;
  const maxD = Math.ceil((n + m) / 2);
  const offset = maxD;
  const size = 2 * maxD + 2;
  const v1 = new Int32Array(size).fill(-1);
  const v2 = new Int32Array(size).fill(-1);
  v1[offset + 1] = 0;
  v2[offset + 1] = 0;
  const delta = n - m;
  const front = delta % 2 !== 0;
  let k1start = 0;
  let k1end = 0;
  let k2start = 0;
  let k2end = 0;

  for (let d = 0; d < maxD; d++) {
    budget.left -= 2 * d + 2;
    if (budget.left < 0) break;

    for (let k1 = -d + k1start; k1 <= d - k1end; k1 += 2) {
      const i = offset + k1;
      let x1 = k1 === -d || (k1 !== d && v1[i - 1] < v1[i + 1]) ? v1[i + 1] : v1[i - 1] + 1;
      let y1 = x1 - k1;
      while (x1 < n && y1 < m && a[x1] === b[y1]) {
        x1++;
        y1++;
      }
      v1[i] = x1;
      if (x1 > n) k1end += 2;
      else if (y1 > m) k1start += 2;
      else if (front) {
        const j = offset + delta - k1;
        if (j >= 0 && j < size && v2[j] !== -1 && x1 >= n - v2[j]) return split(a, b, x1, y1, push, budget);
      }
    }

    for (let k2 = -d + k2start; k2 <= d - k2end; k2 += 2) {
      const i = offset + k2;
      let x2 = k2 === -d || (k2 !== d && v2[i - 1] < v2[i + 1]) ? v2[i + 1] : v2[i - 1] + 1;
      let y2 = x2 - k2;
      while (x2 < n && y2 < m && a[n - x2 - 1] === b[m - y2 - 1]) {
        x2++;
        y2++;
      }
      v2[i] = x2;
      if (x2 > n) k2end += 2;
      else if (y2 > m) k2start += 2;
      else if (!front) {
        const j = offset + delta - k2;
        if (j >= 0 && j < size && v1[j] !== -1) {
          const x1 = v1[j];
          const y1 = offset + x1 - j;
          if (x1 >= n - x2) return split(a, b, x1, y1, push, budget);
        }
      }
    }
  }
  push(DELETE, n);
  push(INSERT, m);
}

function split(a, b, x, y, push, budget) {
  walk(a.subarray(0, x), b.subarray(0, y), push, budget);
  walk(a.subarray(x), b.subarray(y), push, budget);
}

/** Within each changed block, deletions come before insertions, which is how both views read. */
function order(runs) {
  const out = [];
  let del = 0;
  let ins = 0;
  const flush = () => {
    if (del) out.push([DELETE, del]);
    if (ins) out.push([INSERT, ins]);
    del = ins = 0;
  };
  for (const [op, n] of runs) {
    if (op === DELETE) del += n;
    else if (op === INSERT) ins += n;
    else {
      flush();
      out.push([EQUAL, n]);
    }
  }
  flush();
  return out;
}

/** Splits text into lines. A trailing newline does not add an empty last line. */
export function splitLines(text) {
  const s = String(text ?? "").replace(/\r\n?/g, "\n");
  if (s === "") return [];
  const lines = s.split("\n");
  if (lines[lines.length - 1] === "") lines.pop();
  return lines;
}

/** Words, runs of whitespace and single punctuation marks, so a changed comma does not mark the whole word. */
const TOKEN = /\s+|[\p{L}\p{M}\p{N}_]+|[^\s\p{L}\p{M}\p{N}_]/gu;
export const tokenize = (line) => line.match(TOKEN) ?? [];

/** Comparison key for a line or token under the chosen options; the locale makes Turkish I and ı fold correctly. */
export function keyOf(text, o) {
  let s = text;
  if (o.ignoreWhitespace) s = s.replace(/\s+/g, " ").trim();
  if (o.ignoreCase) s = s.toLocaleLowerCase(o.locale || undefined);
  return s;
}

function idsFor(listA, listB, key) {
  const map = new Map();
  const id = (s) => {
    const k = key(s);
    let v = map.get(k);
    if (v === undefined) map.set(k, (v = map.size));
    return v;
  };
  return [listA.map(id), listB.map(id)];
}

const isSpace = (t) => /^\s+$/.test(t);
/** Only tokens with a letter or digit count as words in the totals; punctuation is still marked. */
const isWord = (t) => /[\p{L}\p{N}]/u.test(t);

/** Word-level diff of one changed line pair. Returns the segments for each side and how many words changed. */
export function diffWords(left, right, options = {}) {
  const o = { ...DEFAULTS, ...options };
  const ta = tokenize(left);
  const tb = tokenize(right);
  const key = (t) => (o.ignoreWhitespace && isSpace(t) ? " " : keyOf(t, o));
  const [ia, ib] = idsFor(ta, tb, key);
  const runs = diffIds(ia, ib);
  const leftSegs = [];
  const rightSegs = [];
  const add = (segs, type, text) => {
    if (text === "") return;
    // with whitespace ignored, a run of only spaces is not a change worth marking
    if (o.ignoreWhitespace && isSpace(text)) type = "equal";
    const last = segs[segs.length - 1];
    if (last && last.type === type) last.text += text;
    else segs.push({ type, text });
  };
  let i = 0;
  let j = 0;
  let removed = 0;
  let added = 0;
  for (const [op, n] of runs) {
    if (op === EQUAL) {
      add(leftSegs, "equal", ta.slice(i, i + n).join(""));
      add(rightSegs, "equal", tb.slice(j, j + n).join(""));
      i += n;
      j += n;
    } else if (op === DELETE) {
      const part = ta.slice(i, i + n);
      removed += part.filter(isWord).length;
      add(leftSegs, "delete", part.join(""));
      i += n;
    } else {
      const part = tb.slice(j, j + n);
      added += part.filter(isWord).length;
      add(rightSegs, "insert", part.join(""));
      j += n;
    }
  }
  return { left: leftSegs, right: rightSegs, removed, added };
}

/**
 * Compares two texts line by line, then word by word inside lines that changed.
 * Rows have a type (equal, change, delete, insert), 1-based line numbers and segments for each side.
 */
export function compareTexts(original, changed, options = {}) {
  const o = { ...DEFAULTS, ...options };
  const la = splitLines(original);
  const lb = splitLines(changed);
  const [ia, ib] = idsFor(la, lb, (s) => keyOf(s, o));
  const runs = diffIds(ia, ib);
  const rows = [];
  const stats = { added: 0, removed: 0, changed: 0, unchanged: 0, wordsAdded: 0, wordsRemoved: 0 };
  let i = 0;
  let j = 0;
  const eq = (text) => (text === "" ? [] : [{ type: "equal", text }]);
  const whole = (type, text) => (text === "" ? [] : [{ type, text }]);
  const words = (text) => tokenize(text).filter(isWord).length;

  for (let r = 0; r < runs.length; r++) {
    const [op, n] = runs[r];
    if (op === EQUAL) {
      for (let k = 0; k < n; k++, i++, j++) {
        rows.push({ type: "equal", a: i + 1, b: j + 1, left: eq(la[i]), right: eq(lb[j]) });
      }
      stats.unchanged += n;
      continue;
    }
    const del = op === DELETE ? n : 0;
    const next = runs[r + 1];
    const ins = op === INSERT ? n : next && next[0] === INSERT ? next[1] : 0;
    if (op === DELETE && ins) r++;
    const pairs = Math.min(del, ins);
    for (let k = 0; k < pairs; k++, i++, j++) {
      const w = diffWords(la[i], lb[j], o);
      rows.push({ type: "change", a: i + 1, b: j + 1, left: w.left, right: w.right });
      stats.changed++;
      stats.wordsRemoved += w.removed;
      stats.wordsAdded += w.added;
    }
    for (let k = pairs; k < del; k++, i++) {
      rows.push({ type: "delete", a: i + 1, b: null, left: whole("delete", la[i]), right: [] });
      stats.removed++;
      stats.wordsRemoved += words(la[i]);
    }
    for (let k = pairs; k < ins; k++, j++) {
      rows.push({ type: "insert", a: null, b: j + 1, left: [], right: whole("insert", lb[j]) });
      stats.added++;
      stats.wordsAdded += words(lb[j]);
    }
  }
  return { rows, stats, identical: stats.added + stats.removed + stats.changed === 0 };
}

/**
 * Hides long stretches of equal rows, keeping `context` rows around each change.
 * A hidden stretch becomes one { type: "skip", count } row.
 */
export function collapse(rows, context = 3) {
  const keep = rows.map((row) => row.type !== "equal");
  const near = new Array(rows.length).fill(false);
  rows.forEach((row, idx) => {
    if (!keep[idx]) return;
    for (let k = Math.max(0, idx - context); k <= Math.min(rows.length - 1, idx + context); k++) near[k] = true;
  });
  const out = [];
  let hidden = 0;
  rows.forEach((row, idx) => {
    if (near[idx]) {
      if (hidden) out.push({ type: "skip", count: hidden });
      hidden = 0;
      out.push(row);
    } else hidden++;
  });
  if (hidden) out.push({ type: "skip", count: hidden });
  return out;
}
