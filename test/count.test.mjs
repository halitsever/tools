import { test } from "node:test";
import assert from "node:assert/strict";
import { words, count, readingSeconds, DEFAULT_WPM } from "../src/count.js";

test("apostrophes keep Turkish suffixes in the same word", () => {
  assert.deepEqual(words("İstanbul'da Işık’ın evi", "tr"), ["İstanbul'da", "Işık’ın", "evi"]);
  assert.deepEqual(words("don't stop", "en"), ["don't", "stop"]);
});

test("hyphenated words and dates count once, a dash between spaces does not count", () => {
  assert.deepEqual(words("e-posta 2026-12-01 ön- ve son", "tr"), ["e-posta", "2026-12-01", "ön", "ve", "son"]);
  assert.deepEqual(words("bir - iki", "tr"), ["bir", "iki"]);
  assert.equal(words("a\u2010b").length, 1);
});

test("numbers count as words, punctuation and emoji do not", () => {
  assert.deepEqual(words("3,14 ve 1.000 TL! #etiket @kişi 😀", "tr"), ["3,14", "ve", "1.000", "TL", "etiket", "kişi"]);
  assert.deepEqual(words("", "tr"), []);
  assert.deepEqual(words("  \n ... ", "tr"), []);
});

test("characters are what a reader sees as one character", () => {
  const r = count("a\u0302 👨‍👩‍👧 🇹🇷", { locale: "tr" });
  assert.equal(r.characters, 5);
  assert.equal(r.noSpaces, 3);
  assert.equal(r.letters, 1);
});

test("counts a short Turkish text", () => {
  const text = "Merhaba dünya. Bugün hava çok güzel!\n\nİstanbul'da 3 gün kaldım.";
  assert.deepEqual(count(text, { locale: "tr" }), {
    words: 10,
    characters: 63,
    noSpaces: 53,
    letters: 48,
    sentences: 3,
    paragraphs: 2,
    seconds: 3,
  });
});

test("line breaks are characters but not letters, CRLF counts once", () => {
  const r = count("a\r\nb\nc", { locale: "tr" });
  assert.equal(r.characters, 5);
  assert.equal(r.noSpaces, 3);
  assert.equal(r.paragraphs, 3);
});

test("empty text gives zeros", () => {
  assert.deepEqual(count(""), { words: 0, characters: 0, noSpaces: 0, letters: 0, sentences: 0, paragraphs: 0, seconds: 0 });
});

test("reading time uses the given speed and falls back on a bad one", () => {
  assert.equal(readingSeconds(200, 200), 60);
  assert.equal(readingSeconds(1000, 250), 240);
  assert.equal(readingSeconds(100, 0), Math.round((100 / DEFAULT_WPM) * 60));
  assert.equal(readingSeconds(100, Number.NaN), 30);
});

test("sentences break after full stops but not inside numbers or before a lowercase word", () => {
  assert.equal(count("Saat 3.15 idi! Ne? Evet... tamam.", { locale: "tr" }).sentences, 3);
  assert.equal(count("Dr. Ahmet geldi.", { locale: "tr" }).sentences, 2);
});
