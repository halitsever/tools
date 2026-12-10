import { test } from "node:test";
import assert from "node:assert/strict";
import { between, weekdaysFrom, parseDateText, formatDate, formatLong, formatNumber, formatYmd, count, shiftDays, offsetRows } from "../src/date-diff.js";
import { addDays, weekday } from "../src/yas.js";

const D = (y, m, d) => ({ y, m, d });
const ymd = (r) => [r.years, r.months, r.days];

test("May 15, 1990 to July 30, 2026: 36 years, 2 months, 15 days", () => {
  const r = between(D(1990, 5, 15), D(2026, 7, 30));
  assert.deepEqual(ymd(r), [36, 2, 15]);
  assert.equal(r.totalDays, 13225);
  assert.equal(r.totalMonths, 434);
  assert.deepEqual([r.weeks, r.weekDays], [1889, 2]);
  assert.equal(r.weekdays, 9447);
  assert.equal(r.weekendDays, 3778);
  assert.equal(r.swapped, false);
});

test("dates in the wrong order give the same answer, flagged as swapped", () => {
  const r = between(D(2026, 7, 30), D(1990, 5, 15));
  assert.deepEqual(ymd(r), [36, 2, 15]);
  assert.equal(r.totalDays, 13225);
  assert.equal(r.swapped, true);
  assert.deepEqual(r.from, D(1990, 5, 15));
  assert.deepEqual(r.to, D(2026, 7, 30));
});

test("the end date is left out unless includeEnd adds it", () => {
  const year = between(D(2026, 1, 1), D(2026, 12, 31));
  assert.deepEqual(ymd(year), [0, 11, 30]);
  assert.equal(year.totalDays, 364);
  const whole = between(D(2026, 1, 1), D(2026, 12, 31), { includeEnd: true });
  assert.deepEqual(ymd(whole), [1, 0, 0]);
  assert.equal(whole.totalDays, 365);
  assert.equal(whole.weekdays, 261);
});

test("the same date twice is zero days, or one day with the end date counted", () => {
  const same = between(D(2026, 11, 30), D(2026, 11, 30));
  assert.deepEqual([...ymd(same), same.totalDays, same.weekdays], [0, 0, 0, 0, 0]);
  const one = between(D(2026, 11, 30), D(2026, 11, 30), { includeEnd: true });
  assert.deepEqual([...ymd(one), one.totalDays, one.weekdays], [0, 0, 1, 1, 1]);
  const sunday = between(D(2026, 11, 29), D(2026, 11, 29), { includeEnd: true });
  assert.deepEqual([sunday.weekdays, sunday.weekendDays], [0, 1]);
});

test("month ends and leap days", () => {
  assert.deepEqual(ymd(between(D(2023, 1, 31), D(2023, 2, 28))), [0, 1, 0]);
  assert.deepEqual(ymd(between(D(2023, 1, 31), D(2023, 3, 1))), [0, 1, 1]);
  assert.equal(between(D(2023, 1, 31), D(2023, 3, 1)).totalDays, 29);
  assert.equal(between(D(2024, 1, 31), D(2024, 3, 1)).totalDays, 30);
  assert.deepEqual(ymd(between(D(2024, 2, 29), D(2025, 2, 28))), [1, 0, 0]);
  assert.deepEqual(ymd(between(D(2024, 2, 29), D(2028, 2, 29))), [4, 0, 0]);
  assert.equal(between(D(2024, 2, 28), D(2024, 3, 1)).totalDays, 2);
  assert.equal(between(D(2023, 2, 28), D(2023, 3, 1)).totalDays, 1);
  assert.equal(between(D(1900, 1, 1), D(2000, 1, 1)).totalDays, 36524);
});

test("weekday counts match a day by day count", () => {
  const start = D(2025, 12, 17);
  for (let n = 0; n <= 60; n++) {
    let slow = 0;
    for (let i = 0; i < n; i++) if (weekday(addDays(start, i)) < 5) slow++;
    assert.equal(weekdaysFrom(start, n), slow, `n=${n}`);
  }
});

test("invalid dates and years past 9999 give null", () => {
  assert.equal(between(D(2023, 2, 29), D(2024, 1, 1)), null);
  assert.equal(between(D(2024, 1, 1), null), null);
  assert.equal(between(D(2024, 1, 1), D(9999, 12, 31)).totalDays > 0, true);
  assert.equal(between(D(2024, 1, 1), D(9999, 12, 31), { includeEnd: true }), null);
});

test("parseDateText reads US, ISO and written-out dates", () => {
  assert.deepEqual(parseDateText("5/15/1990"), D(1990, 5, 15));
  assert.deepEqual(parseDateText("05-15-1990"), D(1990, 5, 15));
  assert.deepEqual(parseDateText("1990-05-15"), D(1990, 5, 15));
  assert.deepEqual(parseDateText("3/4/2026"), D(2026, 3, 4));
  assert.deepEqual(parseDateText("15/05/1990"), D(1990, 5, 15));
  assert.deepEqual(parseDateText("May 15, 1990"), D(1990, 5, 15));
  assert.deepEqual(parseDateText("sept 1st 2026"), D(2026, 9, 1));
  assert.deepEqual(parseDateText("15 May 1990"), D(1990, 5, 15));
  assert.deepEqual(parseDateText("29 Feb 2024"), D(2024, 2, 29));
  for (const bad of ["2/29/2023", "13/13/2026", "5/15/90", "Ma 15, 1990", "Mayday 15, 1990", "1990", ""]) assert.equal(parseDateText(bad), null, bad);
});

test("formatting in US English", () => {
  assert.equal(formatDate(D(1990, 5, 15)), "May 15, 1990");
  assert.equal(formatLong(D(1990, 5, 15)), "Tuesday, May 15, 1990");
  assert.equal(formatNumber(13225), "13,225");
  assert.equal(formatNumber(1234567), "1,234,567");
  assert.equal(count(1, "day"), "1 day");
  assert.equal(count(0, "month"), "0 months");
  assert.equal(formatYmd({ years: 1, months: 0, days: 2 }), "1 year, 0 months, 2 days");
});

test("shiftDays moves a date across months, leap days and years", () => {
  assert.deepEqual(shiftDays({ y: 2026, m: 12, d: 2 }, 90), { y: 2027, m: 3, d: 2 });
  assert.deepEqual(shiftDays({ y: 2024, m: 2, d: 28 }, 1), { y: 2024, m: 2, d: 29 });
  assert.deepEqual(shiftDays({ y: 2023, m: 2, d: 28 }, 1), { y: 2023, m: 3, d: 1 });
  assert.deepEqual(shiftDays({ y: 2026, m: 1, d: 1 }, -1), { y: 2025, m: 12, d: 31 });
  assert.deepEqual(shiftDays({ y: 2026, m: 5, d: 15 }, 0), { y: 2026, m: 5, d: 15 });
  assert.equal(shiftDays({ y: 9999, m: 12, d: 31 }, 1), null);
  assert.equal(shiftDays({ y: 1, m: 1, d: 1 }, -1), null);
  assert.equal(shiftDays({ y: 2026, m: 2, d: 30 }, 1), null);
});

test("offsetRows gives the dates before and after a day for each offset", () => {
  const rows = offsetRows({ y: 2026, m: 12, d: 10 }, [90, 365]);
  assert.deepEqual(rows, [
    { n: 90, after: "Wed, March 10, 2027", before: "Fri, September 11, 2026" },
    { n: 365, after: "Fri, December 10, 2027", before: "Wed, December 10, 2025" },
  ]);
});
