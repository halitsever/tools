import { test } from "node:test";
import assert from "node:assert/strict";
import { parseNumber, parsePercent, frac, add, round, format, exactDigits } from "../src/sayi.js";
import { percentOf, whatPercent, change, applyRate, original, calculate } from "../src/yuzde.js";

const N = (s) => parseNumber(s);
const eq = (a, n, d = 1n) => assert.deepEqual(a, frac(n, d));
const f = (r, digits = 2) => format(r.result, digits);

test("parseNumber reads Turkish and English number formats", () => {
  eq(N("1.234,56"), 123456n, 100n);
  eq(N("1,234.56"), 123456n, 100n);
  eq(N("12,5"), 25n, 2n);
  eq(N("3.75"), 15n, 4n);
  eq(N("1.500"), 1500n);
  eq(N("1.500.000"), 1500000n);
  eq(N("1,500,000"), 1500000n);
  eq(N("0.500"), 1n, 2n);
  eq(N("1,234"), 617n, 500n);
  eq(N(",5"), 1n, 2n);
  eq(N("7,"), 7n);
  eq(N(" 1 234,5 "), 24690n, 20n);
  eq(N("1\u00a0234"), 1234n);
});

test("parseNumber reads negative numbers", () => {
  eq(N("-12,5"), -25n, 2n);
  eq(N("\u22121.000"), -1000n);
  eq(N("+4"), 4n);
  eq(N("-0"), 0n);
});

test("parseNumber rejects what is not a number", () => {
  for (const bad of ["", " ", "abc", "1e3", "--1", "1-", "1,2,3", "1.2.3,4,5", "12.34.5", "1,234,5", ".", ",", "-", "1.234,5,6", "1,2.5", "12abc"]) {
    assert.equal(N(bad), null, bad);
  }
  assert.equal(N("1".repeat(31)), null);
});

test("parsePercent allows a percent sign on either side", () => {
  eq(parsePercent("%18"), 18n);
  eq(parsePercent("18%"), 18n);
  eq(parsePercent("% 7,5"), 15n, 2n);
  assert.equal(parsePercent("%"), null);
});

test("exact fractions do not drift", () => {
  eq(add(N("0,1"), N("0,2")), 3n, 10n);
});

test("round goes half away from zero and says when digits were dropped", () => {
  assert.deepEqual(round(frac(2345n, 1000n), 2), { value: "2.35", exact: false });
  assert.deepEqual(round(frac(-2345n, 1000n), 2), { value: "-2.35", exact: false });
  assert.deepEqual(round(frac(2344n, 1000n), 2), { value: "2.34", exact: false });
  assert.deepEqual(round(frac(5n, 2n), 0), { value: "3", exact: false });
  assert.deepEqual(round(frac(-1n, 1000n), 2), { value: "0", exact: false });
  assert.deepEqual(round(frac(3n, 2n), 2), { value: "1.5", exact: true });
  assert.deepEqual(round(frac(1n, 3n), 4), { value: "0.3333", exact: false });
});

test("format writes Turkish numbers", () => {
  assert.equal(format(frac(12345678n, 100n)), "123.456,78");
  assert.equal(format(frac(-1n, 3n)), "-0,33");
  assert.equal(format(frac(-1n, 1000n)), "0");
  assert.equal(format(frac(1234n)), "1.234");
  assert.equal(format(frac(1n, 8n), null), "0,125");
  assert.equal(format(frac(10n ** 25n)), "10.000.000.000.000.000.000.000.000");
  assert.equal(exactDigits(frac(1n, 3n)), null);
  assert.equal(exactDigits(frac(1n, 40n)), 3);
});

test("X'in %Y'si", () => {
  assert.equal(f(percentOf(N("200"), N("15"))), "30");
  assert.equal(f(percentOf(N("1.250"), N("7,5"))), "93,75");
  assert.equal(f(percentOf(N("-80"), N("25"))), "-20");
  assert.equal(f(percentOf(N("0,1"), N("0,1"))), "0");
  assert.equal(format(percentOf(N("0,1"), N("0,1")).result, 4), "0,0001");
  assert.equal(f(percentOf(N("50"), N("150"))), "75");
});

test("X, Y'nin yüzde kaçı", () => {
  assert.equal(f(whatPercent(N("30"), N("200"))), "15");
  assert.equal(f(whatPercent(N("1"), N("3"))), "33,33");
  assert.equal(f(whatPercent(N("2"), N("3"))), "66,67");
  assert.equal(f(whatPercent(N("250"), N("200"))), "125");
  assert.equal(f(whatPercent(N("-5"), N("20"))), "-25");
  assert.deepEqual(whatPercent(N("5"), N("0")), { error: "zeroWhole" });
});

test("percent change from A to B", () => {
  let r = change(N("80"), N("100"));
  assert.equal(f(r), "25");
  assert.equal(r.direction, 1);
  r = change(N("100"), N("80"));
  assert.equal(f(r), "-20");
  assert.equal(r.direction, -1);
  assert.equal(format(r.diff), "-20");
  assert.equal(change(N("5"), N("5")).direction, 0);
  assert.equal(f(change(N("-50"), N("-25"))), "50");
  assert.equal(f(change(N("-50"), N("25"))), "150");
  assert.deepEqual(change(N("0"), N("10")), { error: "zeroFrom" });
});

test("discounted and raised prices", () => {
  let r = applyRate(N("1.200"), N("15"), "indirim");
  assert.equal(f(r), "1.020");
  assert.equal(format(r.amount), "180");
  r = applyRate(N("1.200"), N("15"), "zam");
  assert.equal(f(r), "1.380");
  assert.equal(f(applyRate(N("99,99"), N("100"), "indirim")), "0");
  assert.equal(f(applyRate(N("100"), N("150"), "zam")), "250");
  assert.deepEqual(applyRate(N("100"), N("101"), "indirim"), { error: "over100" });
  assert.deepEqual(applyRate(N("-1"), N("10"), "zam"), { error: "negativePrice" });
  assert.deepEqual(applyRate(N("10"), N("-1"), "zam"), { error: "negativeRate" });
});

test("price before a discount or rise", () => {
  let r = original(N("1.020"), N("15"), "indirim");
  assert.equal(f(r), "1.200");
  assert.equal(format(r.amount), "180");
  r = original(N("1.200"), N("20"), "zam");
  assert.equal(f(r), "1.000");
  assert.equal(format(r.amount), "200");
  assert.equal(f(original(N("100"), N("30"), "indirim")), "142,86");
  assert.deepEqual(original(N("100"), N("100"), "indirim"), { error: "full" });
  assert.deepEqual(original(N("100"), N("120"), "indirim"), { error: "over100" });
});

test("calculate dispatches every mode", () => {
  assert.equal(f(calculate("oran", N("200"), N("15"))), "30");
  assert.equal(f(calculate("kaci", N("30"), N("200"))), "15");
  assert.equal(f(calculate("degisim", N("80"), N("100"))), "25");
  assert.equal(f(calculate("fiyat", N("100"), N("10"), "zam")), "110");
  assert.equal(f(calculate("once", N("110"), N("10"), "zam")), "100");
  assert.deepEqual(calculate("x", N("1"), N("1")), { error: "mode" });
});
