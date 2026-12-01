import { test } from "node:test";
import assert from "node:assert/strict";
import { convert, upper, lower, titleCase, sentenceCase, capitalizeWords } from "../src/case.js";

test("Turkish upper and lower case keep the dotted and dotless i apart", () => {
  assert.equal(upper("istanbul ılık ışık iğde", "tr"), "İSTANBUL ILIK IŞIK İĞDE");
  assert.equal(lower("İSTANBUL ILIK IŞIK İĞDE", "tr"), "istanbul ılık ışık iğde");
  assert.equal(convert("Diyarbakır'ı izle", "upper", { lang: "tr" }), "DİYARBAKIR'I İZLE");
});

test("English case mapping drops the combining dot that a bare toLowerCase leaves on İ", () => {
  assert.equal(lower("İSTANBUL", "en"), "istanbul");
  assert.equal(upper("istanbul", "en"), "ISTANBUL");
  assert.equal(upper("straße", "en"), "STRASSE");
});

test("APA title case lowercases short minor words but not the first word", () => {
  assert.equal(titleCase("the lord of the rings"), "The Lord of the Rings");
  assert.equal(titleCase("a tale of two cities and an end"), "A Tale of Two Cities and an End");
  assert.equal(titleCase("WALKING WITH DINOSAURS BETWEEN THE LINES"), "Walking With Dinosaurs Between the Lines");
});

test("APA capitalizes the first word after a colon, a dash or end punctuation", () => {
  assert.equal(titleCase("train your mind for peak performance: a science-based approach for achieving your goals"), "Train Your Mind for Peak Performance: A Science-Based Approach for Achieving Your Goals");
  assert.equal(titleCase("results — the end of it"), "Results — The End of It");
  assert.equal(titleCase("why? the answer"), "Why? The Answer");
});

test("APA capitalizes the second part of hyphenated major words", () => {
  assert.equal(titleCase("self-report measures of well-being"), "Self-Report Measures of Well-Being");
  assert.equal(titleCase("2-way street"), "2-Way Street");
});

test("acronyms and brand names keep their capitals unless the whole text is in capitals", () => {
  assert.equal(titleCase("how NASA uses the iPhone"), "How NASA Uses the iPhone");
  assert.equal(titleCase("how NASA uses the iPhone", { keepMixed: false }), "How Nasa Uses the Iphone");
  assert.equal(titleCase("HOW NASA WORKS"), "How Nasa Works");
});

test("apostrophes stay inside the word", () => {
  assert.equal(titleCase("don't stop believin'"), "Don't Stop Believin'");
  assert.equal(capitalizeWords("istanbul'da bir gün", { lang: "tr" }), "İstanbul'da Bir Gün");
  assert.equal(titleCase("it’s o’clock"), "It’s O’clock");
});

test("each line is its own title", () => {
  assert.equal(titleCase("of mice and men\nthe old man and the sea"), "Of Mice and Men\nThe Old Man and the Sea");
});

test("TDK title case keeps ve, ile, ki, de and the question particle lower case", () => {
  assert.equal(titleCase("suç ve ceza", { lang: "tr" }), "Suç ve Ceza");
  assert.equal(titleCase("leyla ile mecnun", { lang: "tr" }), "Leyla ile Mecnun");
  assert.equal(titleCase("ya devlet başa ya kuzgun leşe", { lang: "tr" }), "Ya Devlet Başa ya Kuzgun Leşe");
  assert.equal(titleCase("ben de yazdım", { lang: "tr" }), "Ben de Yazdım");
  assert.equal(titleCase("turfanda mı turfa mı", { lang: "tr" }), "Turfanda mı Turfa mı");
  assert.equal(titleCase("ışıklı ilk iş", { lang: "tr" }), "Işıklı İlk İş");
  assert.equal(titleCase("müdür mısır misyon", { lang: "tr" }), "Müdür Mısır Misyon");
});

test("capitalize each word has no exceptions", () => {
  assert.equal(capitalizeWords("the lord of the rings"), "The Lord Of The Rings");
  assert.equal(capitalizeWords("ılık ve iyi", { lang: "tr" }), "Ilık Ve İyi");
});

test("sentence case starts each sentence and line with a capital", () => {
  assert.equal(sentenceCase("HELLO THERE. HOW ARE YOU? FINE!\nnew line"), "Hello there. How are you? Fine!\nNew line");
  assert.equal(sentenceCase("the PDF is READY. send it to UNESCO"), "The PDF is READY. Send it to unesco");
  assert.equal(sentenceCase("yes, i think i'm right"), "Yes, I think I'm right");
  assert.equal(sentenceCase("İYİ AKŞAMLAR. İYİ GECELER", { lang: "tr" }), "İyi akşamlar. İyi geceler");
  assert.equal(sentenceCase("he said \"stop.\" then left"), "He said \"stop.\" Then left");
  assert.equal(sentenceCase("I THINK SO. i do"), "I think so. I do");
  assert.equal(sentenceCase("see example.com for more. ok"), "See example.com for more. Ok");
  assert.equal(sentenceCase("pi is 3.14 or so... really? yes"), "Pi is 3.14 or so... Really? Yes");
});

test("sentence case in Turkish does not capitalise a lone i", () => {
  assert.equal(sentenceCase("bu i harfi", { lang: "tr" }), "Bu i harfi");
});

test("empty input and text without letters", () => {
  for (const mode of ["upper", "lower", "title", "capitalize", "sentence"]) {
    assert.equal(convert("", mode), "");
    assert.equal(convert("123 - 456", mode), "123 - 456");
  }
  assert.equal(convert(null, "title"), "");
});
