import { test } from "node:test";
import assert from "node:assert/strict";
import { parseHex, parseRgb, toHex, toRgbString, toHsl, toHslString, hexSteps } from "../src/color.js";

test("six-digit hex with or without # or 0x, any letter case", () => {
  assert.deepEqual(parseHex("#1E90FF"), { r: 30, g: 144, b: 255, a: 1 });
  assert.deepEqual(parseHex("1e90ff"), { r: 30, g: 144, b: 255, a: 1 });
  assert.deepEqual(parseHex("  0x1E90FF "), { r: 30, g: 144, b: 255, a: 1 });
});

test("three and four digit hex double each digit", () => {
  assert.deepEqual(parseHex("#123"), parseHex("#112233"));
  assert.deepEqual(parseHex("#0f8"), { r: 0, g: 255, b: 136, a: 1 });
  assert.deepEqual(parseHex("#0f88"), { r: 0, g: 255, b: 136, a: 136 / 255 });
});

test("eight digit hex carries alpha, as in the CSS Color 4 example", () => {
  const c = parseHex("#0000ffcc");
  assert.equal(c.b, 255);
  assert.equal(Math.round(c.a * 100), 80);
  assert.equal(toRgbString(c), "rgba(0, 0, 255, 0.8)");
});

test("invalid hex is rejected", () => {
  for (const bad of ["", "#12", "#12345", "#1234567", "#GGGGGG", "#123456789", "red", null]) assert.equal(parseHex(bad), null, String(bad));
});

test("rgb strings in legacy, modern and bare forms", () => {
  assert.deepEqual(parseRgb("rgb(30, 144, 255)"), { r: 30, g: 144, b: 255, a: 1 });
  assert.deepEqual(parseRgb("30,144,255"), { r: 30, g: 144, b: 255, a: 1 });
  assert.deepEqual(parseRgb("rgb(30 144 255 / 50%)"), { r: 30, g: 144, b: 255, a: 0.5 });
  assert.deepEqual(parseRgb("rgba(0, 0, 0, 0.25)"), { r: 0, g: 0, b: 0, a: 0.25 });
  assert.deepEqual(parseRgb("rgb(100%, 50%, 0%)"), { r: 255, g: 128, b: 0, a: 1 });
  assert.deepEqual(parseRgb("30 144 255"), { r: 30, g: 144, b: 255, a: 1 });
});

test("out-of-range or malformed rgb is rejected", () => {
  for (const bad of ["rgb(256, 0, 0)", "rgb(-1, 0, 0)", "1, 2", "1, 2, 3, 4, 5", "rgb(a, b, c)", "0, 0, 0, 2", ""]) assert.equal(parseRgb(bad), null, bad);
});

test("rgb to hex pads single digits and adds alpha only when needed", () => {
  assert.equal(toHex({ r: 30, g: 144, b: 255 }), "#1E90FF");
  assert.equal(toHex({ r: 0, g: 5, b: 10 }), "#00050A");
  assert.equal(toHex({ r: 0, g: 5, b: 10 }, { upper: false }), "#00050a");
  assert.equal(toHex({ r: 0, g: 0, b: 0, a: 0.5 }), "#00000080");
  assert.equal(toHex({ r: 255, g: 255, b: 255, a: 1 }), "#FFFFFF");
});

test("round trip hex to rgb to hex", () => {
  for (const h of ["#000000", "#FFFFFF", "#1E90FF", "#7F7F7F", "#12345678"]) assert.equal(toHex(parseHex(h)), h);
});

test("hsl matches known colours", () => {
  assert.equal(toHslString(parseHex("#1E90FF")), "hsl(210, 100%, 56%)");
  assert.equal(toHslString(parseHex("#FF0000")), "hsl(0, 100%, 50%)");
  assert.equal(toHslString(parseHex("#808080")), "hsl(0, 0%, 50%)");
  assert.equal(toHslString(parseHex("#FF00FF")), "hsl(300, 100%, 50%)");
  assert.deepEqual(toHsl({ r: 0, g: 0, b: 0 }), { h: 0, s: 0, l: 0, a: 1 });
});

test("hand steps read each pair in base 16", () => {
  assert.deepEqual(hexSteps("#1E90FF"), [
    { pair: "1E", hi: 1, lo: 14, value: 30 },
    { pair: "90", hi: 9, lo: 0, value: 144 },
    { pair: "FF", hi: 15, lo: 15, value: 255 },
  ]);
  assert.equal(hexSteps("nope"), null);
});
