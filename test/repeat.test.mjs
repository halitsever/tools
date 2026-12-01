import { test } from "node:test";
import assert from "node:assert/strict";
import { repeatText, clampCount, MAX_COUNT, MAX_OUTPUT } from "../src/repeat.js";

test("repeats text with a new line between copies by default", () => {
  assert.deepEqual(repeatText("hi", { count: 3 }), { text: "hi\nhi\nhi", count: 3, asked: 3, limited: false });
});

test("uses the chosen separator", () => {
  assert.equal(repeatText("hi", { count: 3, separator: "space" }).text, "hi hi hi");
  assert.equal(repeatText("hi", { count: 3, separator: "none" }).text, "hihihi");
  assert.equal(repeatText("hi", { count: 3, separator: "comma" }).text, "hi, hi, hi");
  assert.equal(repeatText("hi", { count: 3, separator: "custom", custom: " | " }).text, "hi | hi | hi");
  assert.equal(repeatText("hi", { count: 2, separator: "custom", custom: "" }).text, "hihi");
});

test("numbers each copy", () => {
  assert.equal(repeatText("hi", { count: 3, numbered: true }).text, "1. hi\n2. hi\n3. hi");
});

test("repeats each line in place", () => {
  assert.equal(repeatText("a\nb", { count: 2, perLine: true }).text, "a\na\nb\nb");
  assert.equal(repeatText("a\r\nb", { count: 2, perLine: true, separator: "space" }).text, "a a\nb b");
  assert.equal(repeatText("a\nb", { count: 2, perLine: true, numbered: true, separator: "space" }).text, "1. a 2. a\n1. b 2. b");
});

test("keeps multi-line text whole when not repeating per line", () => {
  assert.equal(repeatText("a\nb", { count: 2, separator: "space" }).text, "a\nb a\nb");
});

test("count is a whole number from 1 to the maximum", () => {
  assert.equal(clampCount("7"), 7);
  assert.equal(clampCount(2.9), 2);
  assert.equal(clampCount(0), 1);
  assert.equal(clampCount(-5), 1);
  assert.equal(clampCount(""), 1);
  assert.equal(clampCount("abc"), 1);
  assert.equal(clampCount(MAX_COUNT + 1), MAX_COUNT);
});

test("empty text gives empty output", () => {
  assert.deepEqual(repeatText("", { count: 5 }), { text: "", count: 0, asked: 5, limited: false });
  assert.equal(repeatText(null).text, "");
});

test("keeps emoji and Turkish letters intact", () => {
  assert.equal(repeatText("\u{1F468}\u200D\u{1F469} \u0130\u015F", { count: 2, separator: "none" }).text, "\u{1F468}\u200D\u{1F469} \u0130\u015F\u{1F468}\u200D\u{1F469} \u0130\u015F");
});

test("caps the output size and reports it", () => {
  const big = "x".repeat(1000);
  const r = repeatText(big, { count: MAX_COUNT });
  assert.ok(r.limited);
  assert.ok(r.text.length <= MAX_OUTPUT);
  assert.equal(r.text.split("\n").length, r.count);
  assert.equal(r.asked, MAX_COUNT);
  assert.equal(repeatText("x", { count: MAX_COUNT }).limited, false);
});
