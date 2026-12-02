import { test } from "node:test";
import assert from "node:assert/strict";
import { parseNumber, format } from "../src/sayi.js";
import { parseList, stats, weighted } from "../src/ortalama.js";

const N = (s) => parseNumber(s);
const list = (s) => parseList(s).values;
const f = (x, d = 2) => format(x, d);

test("parseList splits on spaces, lines and semicolons and keeps decimal commas", () => {
  assert.deepEqual(list("1\n2\t3;4  5").map((x) => f(x)), ["1", "2", "3", "4", "5"]);
  assert.deepEqual(list("1,5 2,5\n-3,25").map((x) => f(x)), ["1,5", "2,5", "-3,25"]);
  assert.deepEqual(list("3, 4, 5").map((x) => f(x)), ["3", "4", "5"]);
  assert.deepEqual(list("1.250,5; 2.000").map((x) => f(x)), ["1.250,5", "2.000"]);
  assert.deepEqual(parseList("3,4,5 7 x").bad, ["3,4,5", "x"]);
  assert.deepEqual(parseList("   \n ").values, []);
});

test("arithmetic mean, median and range", () => {
  const s = stats(list("70 80 90"));
  assert.equal(f(s.mean), "80");
  assert.equal(f(s.sum), "240");
  assert.equal(s.count, 3);
  assert.equal(f(s.median), "80");
  const t = stats(list("10 12 11 87"));
  assert.equal(f(t.mean), "30");
  assert.equal(f(t.median), "11,5");
  assert.equal(f(t.range), "77");
  assert.equal(f(t.min), "10");
  assert.equal(f(t.max), "87");
});

test("mean stays exact until it is rounded", () => {
  assert.equal(f(stats(list("1 2 2")).mean, 4), "1,6667");
  assert.equal(f(stats(list("0,1 0,2")).mean, 4), "0,15");
  assert.equal(f(stats(list("-5 5")).mean), "0");
  assert.equal(f(stats(list("-1 -2")).mean), "-1,5");
});

test("mode lists every most frequent value, or none when all differ", () => {
  let s = stats(list("3 1 3 2 1"));
  assert.deepEqual(s.modes.map((x) => f(x)), ["1", "3"]);
  assert.equal(s.modeCount, 2);
  s = stats(list("1 2 3"));
  assert.deepEqual(s.modes, []);
  s = stats(list("2 2,0 2,00"));
  assert.deepEqual(s.modes.map((x) => f(x)), ["2"]);
  assert.equal(stats([]), null);
});

test("weighted mean", () => {
  let r = weighted([{ value: N("50"), weight: N("40") }, { value: N("80"), weight: N("60") }]);
  assert.equal(f(r.result), "68");
  assert.equal(f(r.weights), "100");
  r = weighted([{ value: N("50"), weight: N("2") }, { value: N("80"), weight: N("3") }]);
  assert.equal(f(r.result), "68");
  r = weighted([{ value: N("20"), weight: N("100") }, { value: N("26"), weight: N("50") }]);
  assert.equal(f(r.result), "22");
  r = weighted([{ value: N("1"), weight: N("1") }, { value: N("2"), weight: N("2") }]);
  assert.equal(f(r.result), "1,67");
  r = weighted([{ value: N("5"), weight: N("0") }, { value: N("9"), weight: N("1") }]);
  assert.equal(f(r.result), "9");
});

test("weighted mean errors", () => {
  assert.deepEqual(weighted([]), { error: "empty" });
  assert.deepEqual(weighted([{ value: N("1"), weight: N("0") }]), { error: "zeroWeights" });
  assert.deepEqual(weighted([{ value: N("1"), weight: N("-1") }, { value: N("1"), weight: N("2") }]), { error: "negativeWeight" });
});
