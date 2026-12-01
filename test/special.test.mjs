import { test } from "node:test";
import assert from "node:assert/strict";
import { clean, repair, keepSet } from "../src/special.js";

const text = (s, o) => clean(s, o).text;

test("Turkish letters become their plain Latin pair", () => {
  const o = { symbols: false, spaces: false };
  assert.equal(text("çÇğĞıIİiöÖşŞüÜ", o), "cCgGiIIioOsSuU");
  assert.equal(text("Işık İstanbul'da, Çiğdem Öztürk", o), "Isik Istanbul'da, Cigdem Ozturk");
  assert.equal(text("hâlâ kâr ve hükûmet", o), "hala kar ve hukumet");
  assert.equal(clean("Çiğdem", o).converted, 2);
});

test("lowercasing follows Turkish rules before the letters are converted", () => {
  const o = { symbols: false, lowercase: true };
  assert.equal(text("IŞIK İZMİR", { ...o, locale: "tr" }), "isik izmir");
  assert.equal(text("IŞIK İZMİR", { ...o, locale: "tr", accents: false }), "ışık izmir");
  assert.equal(text("INFO İzmir", { ...o, accents: false }), "info izmir");
});

test("special characters go, letters, digits and spaces stay", () => {
  assert.equal(text("Hello, world! #2026 @home (v1.2)"), "Hello world 2026 home v12");
  assert.equal(text("Crème brûlée, 100%"), "Creme brulee 100");
  assert.equal(text("Don’t stop"), "Dont stop");
  assert.equal(text("a\u200Bb\u00A0c"), "ab c");
  assert.equal(text("emoji 😀 here"), "emoji here");
  assert.equal(clean("a.b,c!").removed, 3);
});

test("the keep list and the space option", () => {
  assert.equal(text("mail@site.com, a-b_c", { keep: "@ . - _" }), "mail@site.com a-b_c");
  assert.equal(text("one/two,three", { space: true }), "one two three");
  assert.equal(text("it's one/two", { space: true }), "its one two");
  assert.deepEqual([...keepSet(" - _ ")], ["-", "_"]);
});

test("accents and symbols can be switched off separately", () => {
  assert.equal(text("Crème, brûlée!", { accents: false }), "Crème brûlée");
  assert.equal(text("Crème, brûlée!", { symbols: false }), "Creme, brulee!");
  assert.equal(text("Über Größe", { german: true }), "Ueber Groesse");
});

test("other scripts stay unless only a to z is on", () => {
  assert.equal(text("Привет, мир!"), "Привет мир");
  assert.equal(text("Привет, мир! café 2", { ascii: true }), "cafe 2");
  assert.equal(text("ﬁ ² Ａ"), "fi 2 A");
});

test("spaces collapse per line and empty lines stay", () => {
  assert.equal(text("  a   b  \n\n\t c  "), "a b\n\nc");
  assert.equal(text("  a   b  ", { spaces: false, symbols: false }), "  a   b  ");
});

test("repair turns UTF-8 read as Windows-1252 or 1254 back into Turkish", () => {
  assert.equal(repair("BaÅŸÄ±mÄ±n aÄŸrÄ±sÄ± artÄ±yor").text, "Başımın ağrısı artıyor");
  assert.equal(repair("Ã‡iÃ§ek ÅžiÅŸli Ä°stanbul ÃœzgÃ¼n Ã–zel").text, "Çiçek Şişli İstanbul Üzgün Özel");
  assert.equal(repair("â€œMerhabaâ€\u009d dedi â€™").text, "“Merhaba” dedi ’");
  assert.equal(repair("ÃƒÂ¼").text, "ü");
  assert.equal(repair("ðŸ˜€").text, "😀");
});

test("repair handles Windows-1254 shown as Latin-1 and HTML references", () => {
  assert.equal(repair("ÝSTANBUL Þeker ýþýk ðöl").text, "İSTANBUL Şeker ışık ğöl");
  assert.equal(repair("&#286;&#305;da &#x131; &ccedil;ok").text, "Ğıda ı çok");
  assert.equal(repair("a &#60;b&#62; &amp; c").text, "a &#60;b&#62; &amp; c");
});

test("repair leaves correct Turkish alone", () => {
  const ok = "GENÇ’ TÜRKÜ” DAĞ’ TAŞ” “ışığı” Çağrı Şükrü İnönü hâlâ";
  assert.deepEqual(repair(ok), { text: ok, fixed: 0 });
});

test("repair then convert", () => {
  assert.equal(text("BaÅŸÄ±mÄ±n aÄŸrÄ±sÄ±", { repair: true, symbols: false }), "Basimin agrisi");
  assert.equal(clean("Ä±", { repair: true, accents: false }).fixed, 1);
});

test("empty and missing input", () => {
  assert.deepEqual(clean(""), { text: "", fixed: 0, converted: 0, removed: 0 });
  assert.equal(text(undefined), "");
});
