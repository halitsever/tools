import { test } from "node:test";
import assert from "node:assert/strict";
import { diffIds, splitLines, tokenize, diffWords, compareTexts, collapse } from "../src/diff.js";

/** Rebuilds both inputs from the runs, which proves the script is a valid edit of a into b. */
function apply(a, b, runs) {
  const left = [];
  const right = [];
  let i = 0;
  let j = 0;
  for (const [op, n] of runs) {
    if (op === 0) {
      for (let k = 0; k < n; k++) {
        assert.equal(a[i + k], b[j + k], "equal run joins different items");
        left.push(a[i + k]);
        right.push(b[j + k]);
      }
      i += n;
      j += n;
    } else if (op === -1) {
      left.push(...a.slice(i, i + n));
      i += n;
    } else {
      right.push(...b.slice(j, j + n));
      j += n;
    }
  }
  assert.deepEqual(left, a);
  assert.deepEqual(right, b);
}

/** Length of the longest common subsequence by dynamic programming, the reference for an optimal diff. */
function lcs(a, b) {
  const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
  return dp[a.length][b.length];
}

const equalCount = (runs) => runs.filter(([op]) => op === 0).reduce((s, [, n]) => s + n, 0);

test("diffIds handles empty and identical input", () => {
  assert.deepEqual(diffIds([], []), []);
  assert.deepEqual(diffIds([1, 2], [1, 2]), [[0, 2]]);
  assert.deepEqual(diffIds([], [1, 2]), [[1, 2]]);
  assert.deepEqual(diffIds([1, 2], []), [[-1, 2]]);
});

test("diffIds puts deletions before insertions in a changed block", () => {
  assert.deepEqual(diffIds([1, 2, 3], [1, 4, 3]), [
    [0, 1],
    [-1, 1],
    [1, 1],
    [0, 1],
  ]);
});

test("diffIds is a valid and minimal edit script on random input", () => {
  let seed = 7;
  const rand = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
  for (let round = 0; round < 400; round++) {
    const alphabet = 1 + Math.floor(rand() * 5);
    const a = Array.from({ length: Math.floor(rand() * 30) }, () => Math.floor(rand() * alphabet));
    const b = Array.from({ length: Math.floor(rand() * 30) }, () => Math.floor(rand() * alphabet));
    const runs = diffIds(a, b);
    apply(a, b, runs);
    assert.equal(equalCount(runs), lcs(a, b), `not minimal for ${a} / ${b}`);
  }
});

test("diffIds gives up cleanly when the budget runs out", () => {
  const a = Array.from({ length: 400 }, (_, i) => i);
  const b = Array.from({ length: 400 }, (_, i) => i + 1000);
  const runs = diffIds(a, b, { left: 10 });
  apply(a, b, runs);
  assert.deepEqual(runs, [
    [-1, 400],
    [1, 400],
  ]);
});

test("splitLines normalises line endings and drops one trailing newline", () => {
  assert.deepEqual(splitLines(""), []);
  assert.deepEqual(splitLines("a\r\nb\rc\n"), ["a", "b", "c"]);
  assert.deepEqual(splitLines("a\n\n"), ["a", ""]);
});

test("tokenize keeps letters with marks together and splits punctuation", () => {
  assert.deepEqual(tokenize("Çağrı, 2026'da  geldi."), ["Çağrı", ",", " ", "2026", "'", "da", "  ", "geldi", "."]);
});

test("diffWords marks only the changed word", () => {
  const w = diffWords("The quick brown fox", "The quick red fox");
  assert.deepEqual(w.left, [
    { type: "equal", text: "The quick " },
    { type: "delete", text: "brown" },
    { type: "equal", text: " fox" },
  ]);
  assert.deepEqual(w.right, [
    { type: "equal", text: "The quick " },
    { type: "insert", text: "red" },
    { type: "equal", text: " fox" },
  ]);
  assert.equal(w.removed, 1);
  assert.equal(w.added, 1);
});

test("compareTexts pairs changed lines and counts added and removed ones", () => {
  const r = compareTexts("one\ntwo\nthree\nfour", "one\n2\nthree\nfour\nfive");
  assert.deepEqual(
    r.rows.map((row) => [row.type, row.a, row.b]),
    [
      ["equal", 1, 1],
      ["change", 2, 2],
      ["equal", 3, 3],
      ["equal", 4, 4],
      ["insert", null, 5],
    ],
  );
  assert.deepEqual(r.stats, { added: 1, removed: 0, changed: 1, unchanged: 3, wordsAdded: 2, wordsRemoved: 1 });
  assert.equal(r.identical, false);
});

test("compareTexts reports a removed line", () => {
  const r = compareTexts("a\nb\nc", "a\nc");
  assert.deepEqual(
    r.rows.map((row) => row.type),
    ["equal", "delete", "equal"],
  );
  assert.equal(r.stats.removed, 1);
});

test("ignoreCase folds Turkish dotted and dotless I with the Turkish locale", () => {
  assert.equal(compareTexts("İSTANBUL ILIK", "istanbul ılık", { ignoreCase: true, locale: "tr" }).identical, true);
  assert.equal(compareTexts("İSTANBUL ILIK", "istanbul ılık", { ignoreCase: false, locale: "tr" }).identical, false);
  assert.equal(compareTexts("Hello", "hello", { ignoreCase: true, locale: "en" }).identical, true);
});

test("ignoreWhitespace ignores amounts of space and trailing spaces", () => {
  assert.equal(compareTexts("a  b \nc", "a b\n  c", { ignoreWhitespace: true }).identical, true);
  assert.equal(compareTexts("a  b", "a b").identical, false);
  const w = diffWords("let  x = 1", "let x = 2", { ignoreWhitespace: true });
  assert.deepEqual(
    w.right.filter((s) => s.type !== "equal"),
    [{ type: "insert", text: "2" }],
  );
});

test("equal rows keep each side's own text when case is ignored", () => {
  const r = compareTexts("Hello", "HELLO", { ignoreCase: true });
  assert.equal(r.rows[0].left[0].text, "Hello");
  assert.equal(r.rows[0].right[0].text, "HELLO");
});

test("collapse keeps context around changes and counts hidden lines", () => {
  const a = Array.from({ length: 20 }, (_, i) => `line ${i}`);
  const b = [...a];
  b[10] = "changed";
  const rows = collapse(compareTexts(a.join("\n"), b.join("\n")).rows, 2);
  assert.deepEqual(
    rows.map((r) => (r.type === "skip" ? `skip ${r.count}` : r.type)),
    ["skip 8", "equal", "equal", "change", "equal", "equal", "skip 7"],
  );
});

test("a large rewrite finishes quickly", () => {
  const a = Array.from({ length: 5000 }, (_, i) => `alpha ${i}`).join("\n");
  const b = Array.from({ length: 5000 }, (_, i) => `beta ${i}`).join("\n");
  const t = performance.now();
  const r = compareTexts(a, b);
  assert.ok(performance.now() - t < 3000);
  assert.equal(r.stats.changed, 5000);
});
