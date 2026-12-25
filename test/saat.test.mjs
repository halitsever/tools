import { test } from "node:test";
import assert from "node:assert/strict";
import { parseTime, isPartialTime, parseCount, span, shiftTime, sumDurations, formatClock, formatHM, formatDuration, decimalHours, isExactHours, elapsed, DAY } from "../src/saat.js";

test("times are read with a colon, dot or comma, or as three or four digits", () => {
  assert.equal(parseTime("8:30"), 510);
  assert.equal(parseTime("08.30"), 510);
  assert.equal(parseTime("8,30"), 510);
  assert.equal(parseTime("830"), 510);
  assert.equal(parseTime("0830"), 510);
  assert.equal(parseTime(" 17 "), 1020);
  assert.equal(parseTime("00:00"), 0);
  assert.equal(parseTime("24:00"), DAY);
  for (const bad of ["", "8:5", "8,5", "24:01", "25:00", "12:60", "abc", "-1:00", "12345", "8:30:00"]) assert.equal(parseTime(bad), null, bad);
});

test("a half typed time waits instead of failing", () => {
  for (const s of ["8", "83", "830", "8:", "8:3", "08.3"]) assert.ok(isPartialTime(s), s);
  for (const s of ["8:300", "abc", "12345", "8,5x"]) assert.ok(!isPartialTime(s), s);
});

test("counts take digits and a thousands dot only", () => {
  assert.equal(parseCount("45"), 45);
  assert.equal(parseCount("1.500"), 1500);
  assert.equal(parseCount(" 0 "), 0);
  for (const bad of ["", "-5", "7,5", "1e3", "12345678"]) assert.equal(parseCount(bad), null, bad);
});

test("the span between two times on the same day, with a break taken off", () => {
  const r = span(parseTime("08:30"), parseTime("17:00"), 60);
  assert.equal(r.nextDay, false);
  assert.equal(r.gross, 510);
  assert.equal(r.net, 450);
  assert.equal(span(parseTime("08:00"), parseTime("24:00")).gross, 960);
  assert.equal(span(0, DAY).gross, DAY);
});

test("an end before the start crosses midnight", () => {
  const r = span(parseTime("22:00"), parseTime("06:00"));
  assert.equal(r.nextDay, true);
  assert.equal(r.gross, 480);
  assert.equal(span(parseTime("23:45"), parseTime("00:15")).gross, 30);
  assert.equal(span(parseTime("20:00"), parseTime("07:30"), 30).net, 660);
  const same = span(600, 600);
  assert.equal(same.same, true);
  assert.equal(same.gross, 0);
});

test("a break longer than the span leaves no result", () => {
  const r = span(parseTime("09:00"), parseTime("09:30"), 45);
  assert.equal(r.breakTooLong, true);
  assert.equal(r.net, null);
  assert.equal(span(parseTime("09:00"), parseTime("09:30"), 30).net, 0);
  assert.equal(span(540, 570, -5), null);
  assert.equal(span(540, 2000), null);
});

test("adding and taking time off wraps around midnight both ways", () => {
  assert.deepEqual(shiftTime(parseTime("22:00"), 210), { time: 90, days: 1 });
  assert.deepEqual(shiftTime(parseTime("01:00"), -180), { time: 1320, days: -1 });
  assert.deepEqual(shiftTime(parseTime("10:00"), 0), { time: 600, days: 0 });
  assert.deepEqual(shiftTime(parseTime("08:00"), -50 * 60), { time: 360, days: -2 });
  assert.deepEqual(shiftTime(parseTime("08:00"), 72 * 60), { time: 480, days: 3 });
  assert.deepEqual(shiftTime(DAY, 60), { time: 60, days: 1 });
  assert.deepEqual(shiftTime(0, -1), { time: 1439, days: -1 });
  assert.equal(shiftTime(-1, 5), null);
});

test("minutes over 59 carry into hours", () => {
  assert.deepEqual(shiftTime(parseTime("10:00"), 1 * 60 + 75), { time: 735, days: 0 });
  assert.equal(sumDurations([{ h: 7, m: 45 }, { h: 8, m: 30 }, { h: 0, m: 90 }]), 1065);
  assert.equal(formatDuration(1065), "17 saat 45 dakika");
  assert.equal(formatHM(1065), "17:45");
  assert.equal(sumDurations([]), 0);
});

test("formats clocks, totals and durations", () => {
  assert.equal(formatClock(90), "01:30");
  assert.equal(formatClock(0), "00:00");
  assert.equal(formatClock(DAY), "24:00");
  assert.equal(formatHM(2250), "37:30");
  assert.equal(formatHM(5), "0:05");
  assert.equal(formatHM(60 * 1234), "1.234:00");
  assert.equal(formatDuration(480), "8 saat");
  assert.equal(formatDuration(45), "45 dakika");
  assert.equal(formatDuration(0), "0 dakika");
});

test("decimal hours round half up to two places with a comma", () => {
  assert.equal(decimalHours(450), "7,5");
  assert.equal(decimalHours(480), "8");
  assert.equal(decimalHours(15), "0,25");
  assert.equal(decimalHours(20), "0,33");
  assert.equal(decimalHours(40), "0,67");
  assert.equal(decimalHours(50), "0,83");
  assert.equal(decimalHours(1), "0,02");
  assert.equal(decimalHours(0), "0");
  assert.equal(decimalHours(100000), "1.666,67");
  assert.equal(decimalHours(3, 1), "0,1");
  assert.equal(decimalHours(9, 1), "0,2");
  assert.ok(isExactHours(45));
  assert.ok(!isExactHours(20));
});

test("the time between two moments counts whole days first", () => {
  const r = elapsed({ y: 2024, m: 2, d: 14 }, 1200, { y: 2026, m: 12, d: 25 }, 540);
  assert.equal(r.past, true);
  assert.deepEqual([r.days, r.rest, r.hours], [1044, 780, 25069]);
  assert.deepEqual([r.years, r.months, r.monthDays], [2, 10, 10]);
});

test("a later first moment is time left, with the same length", () => {
  const a = elapsed({ y: 2027, m: 1, d: 1 }, 0, { y: 2026, m: 12, d: 31 }, 1380);
  assert.equal(a.past, false);
  assert.deepEqual([a.days, a.rest, a.total], [0, 60, 60]);
  assert.deepEqual([a.years, a.months, a.monthDays], [0, 0, 0]);
});

test("24:00 is the start of the next day, and bad input gives null", () => {
  const r = elapsed({ y: 2026, m: 2, d: 28 }, DAY, { y: 2026, m: 3, d: 1 }, 0);
  assert.deepEqual([r.total, r.days, r.monthDays], [0, 0, 0]);
  assert.equal(elapsed({ y: 2026, m: 2, d: 30 }, 0, { y: 2026, m: 3, d: 1 }, 0), null);
  assert.equal(elapsed({ y: 2026, m: 2, d: 3 }, -1, { y: 2026, m: 3, d: 1 }, 0), null);
});
