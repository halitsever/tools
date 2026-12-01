import { test } from "node:test";
import assert from "node:assert/strict";
import { frequency, toCsv, STOPWORDS } from "../src/frequency.js";

const top = (text, o) => frequency(text, o).rows.map((r) => [r.text, r.count]);

test("ranks words by count, ties in alphabetical order", () => {
  assert.deepEqual(top("the cat and the hat. The cat sat."), [["the", 3], ["cat", 2], ["and", 1], ["hat", 1], ["sat", 1]]);
  const r = frequency("the cat and the hat. The cat sat.");
  assert.equal(r.words, 8);
  assert.equal(r.total, 8);
  assert.equal(r.unique, 5);
  assert.equal(r.rows[0].share, 37.5);
});

test("case can be kept, and Turkish casing folds I and İ the Turkish way", () => {
  assert.deepEqual(top("Apple apple APPLE", { ignoreCase: false }), [["apple", 1], ["Apple", 1], ["APPLE", 1]]);
  assert.deepEqual(top("IŞIK ışık İzmir izmir"), [["izmir", 2], ["işik", 1], ["ışık", 1]]);
  assert.deepEqual(top("IŞIK ışık İzmir izmir", { turkish: true }), [["ışık", 2], ["izmir", 2]]);
});

test("apostrophes keep words whole and curly ones match straight ones", () => {
  assert.deepEqual(top("don't don’t İstanbul'da"), [["don't", 2], ["istanbul'da", 1]]);
  assert.deepEqual(top("İstanbul'da", { turkish: true }), [["istanbul'da", 1]]);
});

test("stop words, numbers and short words can be left out", () => {
  assert.deepEqual(top("The cat and the hat", { stopwords: true }), [["cat", 1], ["hat", 1]]);
  assert.deepEqual(top("in 2026 we sold 3 cats", { numbers: false, minLength: 3 }), [["cats", 1], ["sold", 1]]);
  assert.ok(STOPWORDS.has("the") && STOPWORDS.has("don't") && !STOPWORDS.has("cat"));
});

test("phrases stay inside one sentence and drop fragments that start or end with a stop word", () => {
  const text = "Word frequency counter. A word frequency counter counts words.";
  assert.deepEqual(top(text, { size: 2 }).slice(0, 2), [["frequency counter", 2], ["word frequency", 2]]);
  assert.equal(frequency(text, { size: 2 }).total, 7);
  assert.deepEqual(top(text, { size: 3 })[0], ["word frequency counter", 2]);
  assert.deepEqual(top("the end of the road", { size: 2, stopwords: true }), []);
  assert.deepEqual(top("end of road", { size: 3, stopwords: true }), [["end of road", 1]]);
});

test("empty text gives no rows", () => {
  assert.deepEqual(frequency(""), { words: 0, total: 0, unique: 0, rows: [] });
});

test("CSV quotes cells that need it", () => {
  const rows = [{ text: 'say "hi", ok', count: 2, share: 50 }];
  assert.equal(toCsv(rows), 'Rank,Word,Count,Percent\r\n1,"say ""hi"", ok",2,50.00');
});
