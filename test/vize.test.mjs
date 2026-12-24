import { test } from "node:test";
import assert from "node:assert/strict";
import { parseNumber as N, format } from "../src/sayi.js";
import { courseMark, neededFinal } from "../src/vize.js";

const f = (x, d = 2) => format(x, d);

test("course mark weighs the midterm and the final", () => {
  const r = courseMark(N("50"), N("40"), N("80"));
  assert.equal(f(r.result), "68");
  assert.equal(f(r.fromMidterm), "20");
  assert.equal(f(r.fromFinal), "48");
  assert.equal(f(r.finalShare), "60");
});

test("needed final reaches the pass mark exactly", () => {
  const r = neededFinal(N("45"), N("40"), N("50"));
  assert.equal(f(r.result), "53,33");
  assert.equal(f(r.whole), "54");
  assert.equal(f(courseMark(N("45"), N("40"), r.result).result), "50");
});

test("the final's own floor wins when it is higher", () => {
  const r = neededFinal(N("80"), N("40"), N("50"), N("50"));
  assert.equal(f(r.result), "50");
  assert.equal(r.byFloor, true);
  assert.equal(f(r.raw), "30");
  assert.equal(neededFinal(N("60"), N("50"), N("60"), N("50")).byFloor, false);
});

test("a midterm that already passes needs zero", () => {
  assert.equal(f(neededFinal(N("100"), N("60"), N("50")).result), "0");
});

test("out of reach and impossible inputs", () => {
  const r = neededFinal(N("0"), N("50"), N("60"));
  assert.equal(r.error, "outOfReach");
  assert.equal(f(r.best), "50");
  assert.equal(neededFinal(N("50"), N("100"), N("60")).error, "noFinal");
  assert.equal(courseMark(N("101"), N("40"), N("50")).error, "mark");
  assert.equal(courseMark(N("50"), N("140"), N("50")).error, "share");
});
