import { test } from "node:test";
import assert from "node:assert/strict";
import { flipText, FLIP_TABLE } from "../src/flip.js";

test("turns text upside down and reverses it", () => {
  assert.equal(flipText("Hello, World!"), "\u00A1pl\u0279oM 'oll\u01DDH");
  assert.equal(flipText("abc"), "\u0254q\u0250");
  assert.equal(flipText("123"), "\u218B\u218A\u0196");
});

test("keeps the order when reverse is off", () => {
  assert.equal(flipText("abc", { reverse: false }), "\u0250q\u0254");
});

test("puts the last line on top", () => {
  assert.equal(flipText("ab\ncd"), "p\u0254\nq\u0250");
  assert.equal(flipText("a\r\nb"), "q\n\u0250");
});

test("moves accents to the other side of the letter", () => {
  assert.equal(flipText("\u00FC"), "n\u0324");
  assert.equal(flipText("\u00E9"), "\u01DD\u0317");
  assert.equal(flipText("\u011F"), "\u0183\u032F");
  assert.equal(flipText("\u0130"), "\u1ECA");
});

test("flipping twice gives the text back for the letters that have a pair", () => {
  for (const s of ["hello world", "The quick brown fox jumps over the lazy dog", "0123456789", "(a) [b] {c} <d>!?"]) assert.equal(flipText(flipText(s)), s);
});

test("leaves characters without a turned form alone", () => {
  assert.equal(flipText("\u{1F600}#"), "#\u{1F600}");
  assert.equal(flipText("\u00D2"), "O\u0316");
  assert.equal(flipText(""), "");
  assert.equal(flipText(null), "");
});

test("covers every ASCII letter and digit once", () => {
  const keys = FLIP_TABLE.map(([from]) => from);
  assert.equal(new Set(keys).size, keys.length);
  for (const c of "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789") assert.ok(keys.includes(c), c);
  for (const [, to, name] of FLIP_TABLE) assert.match(name, /^[A-Z0-9 -]+$/, to);
});
