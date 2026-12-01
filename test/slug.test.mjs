import { test } from "node:test";
import assert from "node:assert/strict";
import { slugify, slugifyLines, transliterate } from "../src/slug.js";

test("lowercases and joins words with hyphens", () => {
  assert.equal(slugify("How to Write a Good URL Slug"), "how-to-write-a-good-url-slug");
  assert.equal(slugify("  Hello,   World!  "), "hello-world");
  assert.equal(slugify("Top 10 Tips (2026 Edition)"), "top-10-tips-2026-edition");
  assert.equal(slugify("one--two__three"), "one-two-three");
  assert.equal(slugify(""), "");
  assert.equal(slugify("!!!"), "");
});

test("Turkish letters become their plain Latin base", () => {
  assert.equal(slugify("İstanbul'da Işık ve Çiçek Şöleni"), "istanbulda-isik-ve-cicek-soleni");
  assert.equal(slugify("ĞÜŞİÖÇ ğüşıöç"), "gusioc-gusioc");
  assert.equal(transliterate("ışığı"), "isigi");
});

test("other Latin diacritics and special letters", () => {
  assert.equal(slugify("Crème brûlée à la française"), "creme-brulee-a-la-francaise");
  assert.equal(slugify("Straße Ærø Łódź Þór Œuvre"), "strasse-aero-lodz-thor-oeuvre");
  assert.equal(slugify("Ñandú São Paulo"), "nandu-sao-paulo");
});

test("German umlauts as ae, oe and ue on request", () => {
  assert.equal(slugify("Über Größe"), "uber-grosse");
  assert.equal(slugify("Über Größe", { german: true }), "ueber-groesse");
});

test("accents can be kept, as Google allows words in the reader's language", () => {
  assert.equal(slugify("Gemüse & Çiçek", { accents: true }), "gemüse-çiçek");
  assert.equal(slugify("Gemüse", { accents: true, ascii: true }), "gemuse");
  assert.equal(slugify("İzmir Şişli", { accents: true }), "izmir-şişli");
});

test("apostrophes join the word instead of splitting it", () => {
  assert.equal(slugify("Don't Stop"), "dont-stop");
  assert.equal(slugify("It’s Halit’s"), "its-halits");
});

test("separators and case", () => {
  assert.equal(slugify("Hello World", { separator: "underscore" }), "hello_world");
  assert.equal(slugify("Hello World", { separator: "dot" }), "hello.world");
  assert.equal(slugify("Hello World", { lowercase: false }), "Hello-World");
});

test("stop words are removed only when asked, and never all of them", () => {
  assert.equal(slugify("The Art of the Deal"), "the-art-of-the-deal");
  assert.equal(slugify("The Art of the Deal", { stopwords: true }), "art-deal");
  assert.equal(slugify("To Be or Not to Be", { stopwords: true }), "not");
  assert.equal(slugify("The And Of", { stopwords: true }), "the-and-of");
});

test("other scripts are kept unless ASCII only is on", () => {
  assert.equal(slugify("Привет мир"), "привет-мир");
  assert.equal(slugify("नमस्ते दुनिया"), "नमस्ते-दुनिया");
  assert.equal(slugify("Привет мир 2026", { ascii: true }), "2026");
  assert.equal(slugify("café ☕ bar", { ascii: true }), "cafe-bar");
});

test("max length cuts at a word boundary", () => {
  assert.equal(slugify("How to write a good URL slug", { max: 20 }), "how-to-write-a-good");
  assert.equal(slugify("How to write a good URL slug", { max: 19 }), "how-to-write-a-good");
  assert.equal(slugify("How to write a good URL slug", { max: 18 }), "how-to-write-a");
  assert.equal(slugify("Supercalifragilistic word", { max: 5 }), "super");
  assert.equal(slugify("short", { max: 0 }), "short");
});

test("one slug per line", () => {
  assert.equal(slugifyLines("First Post\n\nSecond Post\r\nÜçüncü Yazı"), "first-post\n\nsecond-post\nucuncu-yazi");
});
