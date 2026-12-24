import { test } from "node:test";
import assert from "node:assert/strict";
import { parseNumber as N, format } from "../src/sayi.js";
import { parseRates, netRate, discounted, rateBetween, beforeDiscount } from "../src/indirim.js";

const f = (x, d = 2) => format(x, d);

test("parseRates reads one rate or a chain", () => {
  assert.deepEqual(parseRates("%20").map((x) => f(x)), ["20"]);
  assert.deepEqual(parseRates("20 + %10+2,5").map((x) => f(x)), ["20", "10", "2,5"]);
  for (const bad of ["", "20+", "+10", "20+x"]) assert.equal(parseRates(bad), null);
});

test("chained discounts multiply, they do not add up", () => {
  const r = discounted(N("1.000"), parseRates("20+10"));
  assert.equal(f(r.result), "720");
  assert.equal(f(r.amount), "280");
  assert.equal(f(r.net), "28");
  assert.equal(f(netRate(parseRates("50+50"))), "75");
  assert.equal(f(discounted(N("1.200"), parseRates("15")).result), "1.020");
});

test("rate between two prices", () => {
  assert.equal(f(rateBetween(N("800"), N("600")).result), "25");
  assert.equal(f(rateBetween(N("3"), N("2")).result), "33,33");
  assert.equal(rateBetween(N("100"), N("120")).error, "raised");
  assert.equal(rateBetween(N("0"), N("0")).error, "zeroPrice");
});

test("price before a discount undoes the chain", () => {
  assert.equal(f(beforeDiscount(N("720"), parseRates("20+10")).result), "1.000");
  assert.equal(f(beforeDiscount(N("630"), parseRates("25")).amount), "210");
  assert.equal(beforeDiscount(N("1"), parseRates("100")).error, "full");
});

test("impossible prices and rates are refused", () => {
  assert.equal(discounted(N("-1"), parseRates("10")).error, "negativePrice");
  assert.equal(discounted(N("1"), parseRates("-10")).error, "negativeRate");
  assert.equal(discounted(N("1"), parseRates("10+101")).error, "over100");
});
