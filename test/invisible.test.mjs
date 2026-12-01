import { test } from "node:test";
import assert from "node:assert/strict";
import { BLANKS, NAMES, describe, category, charName, repeatChar, MAX_COPIES, scan, summarize, hiddenTagText, clean, hex } from "../src/invisible.js";

const tags = (s) => [...s].map((c) => String.fromCodePoint(0xe0000 + c.charCodeAt(0))).join("");

test("properties of the copy list match the Unicode Character Database", () => {
  const filler = describe(0x3164);
  assert.deepEqual([filler.name, filler.category, filler.whiteSpace, filler.ignorable, filler.trimmed], ["HANGUL FILLER", "Lo", false, true, false]);
  const braille = describe(0x2800);
  assert.deepEqual([braille.name, braille.category, braille.whiteSpace, braille.ignorable, braille.trimmed], ["BRAILLE PATTERN BLANK", "So", false, false, false]);
  const zwsp = describe(0x200b);
  assert.deepEqual([zwsp.category, zwsp.whiteSpace, zwsp.ignorable, zwsp.trimmed], ["Cf", false, true, false]);
  const bom = describe(0xfeff);
  assert.deepEqual([bom.category, bom.ignorable, bom.trimmed], ["Cf", true, true]);
  const nbsp = describe(0x00a0);
  assert.deepEqual([nbsp.category, nbsp.whiteSpace, nbsp.ignorable, nbsp.trimmed], ["Zs", true, false, true]);
  assert.equal(describe(0x180e).whiteSpace, false);
  assert.equal(category(0x2028), "Zl");
  assert.equal(category(0x0378), "Cn");
});

test("every character in the copy list has a name and escapes", () => {
  assert.equal(new Set(BLANKS).size, BLANKS.length);
  for (const cp of BLANKS) {
    const d = describe(cp);
    assert.ok(d.name, hex(cp));
    assert.equal(d.char.codePointAt(0), cp);
  }
  assert.deepEqual([describe(0x3164).html, describe(0x3164).css, describe(0x3164).js], ["&#x3164;", "\\3164", "\\u3164"]);
  assert.equal(describe(0xa0).js, "\\u00A0");
  assert.equal(describe(0xe0020).js, "\\u{E0020}");
  assert.equal(hex(0xad), "U+00AD");
});

test("names come from the table or the Unicode naming rules", () => {
  assert.equal(NAMES.get(0x200b), "ZERO WIDTH SPACE");
  assert.equal(charName(0xfe0f), "VARIATION SELECTOR-16");
  assert.equal(charName(0xe0100), "VARIATION SELECTOR-17");
  assert.equal(charName(0xe007f), "CANCEL TAG");
  assert.equal(charName(0x41), null);
});

test("repeats a character and caps the count", () => {
  assert.equal(repeatChar(0x3164, 3), "\u3164\u3164\u3164");
  assert.equal(repeatChar(0x200b, 0), "\u200B");
  assert.equal(repeatChar(0x200b, "abc"), "\u200B");
  assert.equal([...repeatChar(0x2800, 5000)].length, MAX_COPIES);
});

test("ignores ordinary spaces, tabs and line breaks", () => {
  assert.deepEqual(scan("a b\tc\nd\r\ne"), []);
  assert.deepEqual(scan(""), []);
  assert.deepEqual(scan(null), []);
});

test("finds each kind of hidden character at the right offset", () => {
  const found = scan("a\u200Bb\u00A0c\u202Ed\u0000e\u3164f\u2800g\u{1D173}h");
  assert.deepEqual(
    found.map((f) => [f.cp, f.index, f.kind]),
    [
      [0x200b, 1, "format"],
      [0x00a0, 3, "space"],
      [0x202e, 5, "bidi"],
      [0x0000, 7, "control"],
      [0x3164, 9, "filler"],
      [0x2800, 11, "filler"],
      [0x1d173, 13, "format"],
    ],
  );
  assert.equal(found.at(-1).length, 2);
  assert.equal(scan("x\u2028y")[0].kind, "space");
  assert.equal(scan("x\u0085y")[0].kind, "control");
  assert.equal(scan("x\uFE00y")[0].kind, "selector");
});

test("marks joiners, selectors and tags that belong to an emoji", () => {
  const family = "\u{1F468}\u200D\u{1F469}\u200D\u{1F467}";
  assert.deepEqual(scan(family).map((f) => f.emoji), [true, true]);
  assert.deepEqual(scan("\u2764\uFE0F").map((f) => f.emoji), [true]);
  assert.deepEqual(scan("1\uFE0F\u20E3").map((f) => f.emoji), [true]);
  assert.deepEqual(scan("\u{1F469}\u{1F3FD}\u200D\u{1F4BB}").map((f) => f.emoji), [true]);
  const england = "\u{1F3F4}" + tags("gbeng") + "\u{E007F}";
  assert.ok(scan(england).every((f) => f.emoji && f.kind === "tag"));
  assert.deepEqual(scan("a\u200Db").map((f) => f.emoji), [false]);
  assert.deepEqual(scan("a\uFE0F").map((f) => f.emoji), [false]);
  assert.deepEqual(scan("\u{1F468}\u200D").map((f) => f.emoji), [false]);
});

test("decodes text hidden in tag characters but not emoji flags", () => {
  const text = "Hello" + tags("ignore this") + " world" + tags("x") + "\u{1F3F4}" + tags("gbsct") + "\u{E007F}";
  assert.deepEqual(hiddenTagText(text), ["ignore this", "x"]);
  assert.deepEqual(hiddenTagText("plain"), []);
});

test("summarizes by character in order of first appearance", () => {
  const rows = summarize(scan("\u200Ba\u00A0\u200B\u2764\uFE0F"));
  assert.deepEqual(
    rows.map((r) => [r.hex, r.count, r.emoji, r.name]),
    [
      ["U+200B", 2, 0, "ZERO WIDTH SPACE"],
      ["U+00A0", 1, 0, "NO-BREAK SPACE"],
      ["U+FE0F", 1, 1, "VARIATION SELECTOR-16"],
    ],
  );
});

test("cleaning removes hidden characters and normalizes odd spaces", () => {
  const dirty = "pass\u200Bword\u00A0here\u2028next\u3164\uFEFF";
  assert.equal(clean(dirty), "password here\nnext");
  assert.equal(clean(dirty, { spaces: "keep" }), "password\u00A0here\u2028next");
  assert.equal(clean(dirty, { spaces: "remove" }), "passwordherenext");
});

test("cleaning keeps emoji sequences unless told otherwise", () => {
  const text = "ok \u{1F468}\u200D\u{1F469} \u2764\uFE0F\u200B";
  assert.equal(clean(text), "ok \u{1F468}\u200D\u{1F469} \u2764\uFE0F");
  assert.equal(clean(text, { keepEmoji: false }), "ok \u{1F468}\u{1F469} \u2764");
  assert.equal(clean("plain text"), "plain text");
});
