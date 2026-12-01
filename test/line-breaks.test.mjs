import { test } from "node:test";
import assert from "node:assert/strict";
import { removeLineBreaks, countBreaks, normalizeBreaks } from "../src/line-breaks.js";

const pdf = "The quick brown fox\njumps over the lazy\ndog.\n\nA second paragraph\nstarts here.";

test("keeps paragraphs and joins the lines inside them", () => {
  assert.equal(removeLineBreaks(pdf), "The quick brown fox jumps over the lazy dog.\n\nA second paragraph starts here.");
});

test("removes every break when paragraphs are off", () => {
  assert.equal(removeLineBreaks(pdf, { keepParagraphs: false }), "The quick brown fox jumps over the lazy dog. A second paragraph starts here.");
});

test("handles Windows, old Mac and Unicode line endings", () => {
  assert.equal(removeLineBreaks("a\r\nb\rc\u2028d\u2029e", { keepParagraphs: false }), "a b c d e");
  assert.equal(normalizeBreaks("a\r\nb\rc"), "a\nb\nc");
});

test("a line of spaces or tabs still counts as a paragraph break", () => {
  assert.equal(removeLineBreaks("one\ntwo\n  \t \nthree\nfour"), "one two\n\nthree four");
});

test("several blank lines between paragraphs become one", () => {
  assert.equal(removeLineBreaks("\n\none\n\n\n\ntwo\n\n"), "one\n\ntwo");
});

test("trims the spaces around each break so no double spaces appear", () => {
  assert.equal(removeLineBreaks("one   \n   two", { collapseSpaces: false }), "one two");
});

test("collapses repeated spaces inside lines only when asked", () => {
  assert.equal(removeLineBreaks("a  b\nc"), "a b c");
  assert.equal(removeLineBreaks("a  b\nc", { collapseSpaces: false }), "a  b c");
});

test("joins with nothing, a comma or custom text", () => {
  assert.equal(removeLineBreaks("http://exa\nmple.com/pa\nth", { joiner: "none" }), "http://example.com/path");
  assert.equal(removeLineBreaks("apples\npears\nplums", { joiner: "comma" }), "apples, pears, plums");
  assert.equal(removeLineBreaks("a\nb\nc", { joiner: "custom", custom: " | " }), "a | b | c");
  assert.equal(removeLineBreaks("a\nb", { joiner: "custom", custom: "" }), "ab");
});

test("rejoins words hyphenated across lines only when the option is on", () => {
  const text = "an exam-\nple of hyphen-\nation and a well-\nKnown Name";
  assert.equal(removeLineBreaks(text), "an exam- ple of hyphen- ation and a well- Known Name");
  assert.equal(removeLineBreaks(text, { joinHyphens: true }), "an example of hyphenation and a well- Known Name");
  assert.equal(removeLineBreaks("çiz-\ngi", { joinHyphens: true }), "çizgi");
  assert.equal(removeLineBreaks("pages 10-\n20", { joinHyphens: true }), "pages 10- 20");
});

test("empty and whitespace-only input give an empty string", () => {
  assert.equal(removeLineBreaks(""), "");
  assert.equal(removeLineBreaks(" \n\t\n "), "");
  assert.equal(removeLineBreaks(null), "");
});

test("text without breaks comes back unchanged apart from trimming", () => {
  assert.equal(removeLineBreaks("  one line  "), "one line");
});

test("counts line breaks of every kind", () => {
  assert.equal(countBreaks("a\r\nb\nc\rd"), 3);
  assert.equal(countBreaks(""), 0);
});
