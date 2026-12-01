import { test } from "node:test";
import assert from "node:assert/strict";
import { reverseText, graphemes } from "../src/reverse.js";

test("reverses the whole text character by character", () => {
  assert.equal(reverseText("Hello, world!"), "!dlrow ,olleH");
  assert.equal(reverseText("ab\ncd"), "dc\nba");
  assert.equal(reverseText("a\r\nb"), "b\na");
});

test("keeps emoji sequences, flags and accents whole", () => {
  assert.equal(reverseText("a\u{1F468}\u200D\u{1F469}\u200D\u{1F467}b"), "b\u{1F468}\u200D\u{1F469}\u200D\u{1F467}a");
  assert.equal(reverseText("\u{1F1F9}\u{1F1F7}\u{1F1FA}\u{1F1F8}"), "\u{1F1FA}\u{1F1F8}\u{1F1F9}\u{1F1F7}");
  assert.equal(reverseText("e\u0301a"), "ae\u0301");
  assert.equal(reverseText("\u{1F44D}\u{1F3FD}!"), "!\u{1F44D}\u{1F3FD}");
  assert.deepEqual(graphemes("\u0130\u015F\u{1F600}"), ["\u0130", "\u015F", "\u{1F600}"]);
});

test("turns brackets back around only when asked", () => {
  assert.equal(reverseText("(hi) [x] <y>"), ">y< ]x[ )ih(");
  assert.equal(reverseText("(hi) [x] <y>", { mirror: true }), "<y> [x] (ih)");
  assert.equal(reverseText("\u00ABa\u00BB", { mirror: true }), "\u00ABa\u00BB");
});

test("reverses word order and keeps the spacing", () => {
  assert.equal(reverseText("one two  three", { mode: "words" }), "three two  one");
  assert.equal(reverseText(" one two\nthree four ", { mode: "words" }), " two one\nfour three ");
  assert.equal(reverseText("solo", { mode: "words" }), "solo");
});

test("reverses the letters of each word and leaves punctuation in place", () => {
  assert.equal(reverseText("Hello, world!", { mode: "letters" }), "olleH, dlrow!");
  assert.equal(reverseText("\u0130stanbul'da g\u00FCzel", { mode: "letters" }).split(" ")[1], "lez\u00FCg");
  assert.equal(reverseText("a (bc)", { mode: "letters", mirror: true }), "a (cb)");
});

test("reverses the order of lines", () => {
  assert.equal(reverseText("1\n2\n3", { mode: "lines" }), "3\n2\n1");
  assert.equal(reverseText("1\n2\n", { mode: "lines" }), "\n2\n1");
});

test("empty input stays empty and unknown modes reverse characters", () => {
  assert.equal(reverseText(""), "");
  assert.equal(reverseText(null), "");
  assert.equal(reverseText("ab", { mode: "nope" }), "ba");
});
