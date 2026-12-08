import { test } from "node:test";
import assert from "node:assert/strict";
import { readCount, toDays, splitDays } from "../src/sure.js";

test("searched lengths come out in days", () => {
  assert.equal(toDays({ m: 4, d: 29 }), 149);
  assert.equal(toDays({ w: 2, d: 3 }), 17);
  assert.equal(toDays({ w: 5, d: 2 }), 37);
  assert.equal(toDays({ m: 3, d: 28 }), 118);
  assert.equal(toDays({ m: 19 }), 570);
  assert.equal(toDays({ y: 1, m: 2 }), 425);
  assert.equal(toDays({ y: 2, m: 6 }), 910);
});

test("empty parts count as zero, bad parts give null", () => {
  assert.equal(toDays({}), 0);
  assert.equal(toDays({ m: -1 }), null);
  assert.equal(toDays({ w: 1.5 }), null);
});

test("days split into weeks and 30-day months", () => {
  assert.deepEqual(splitDays(28), { weeks: 4, weekDays: 0, months: 0, monthDays: 28 });
  assert.deepEqual(splitDays(322), { weeks: 46, weekDays: 0, months: 10, monthDays: 22 });
  assert.deepEqual(splitDays(149), { weeks: 21, weekDays: 2, months: 4, monthDays: 29 });
});

test("boxes read whole numbers only", () => {
  assert.equal(readCount(""), 0);
  assert.equal(readCount(" 12 "), 12);
  assert.equal(readCount("1.000"), 1000);
  assert.equal(readCount("2,5"), null);
  assert.equal(readCount("-3"), null);
  assert.equal(readCount("1234567"), null);
});
