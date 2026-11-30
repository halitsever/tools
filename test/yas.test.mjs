import { test } from "node:test";
import assert from "node:assert/strict";
import { isLeapYear, daysInMonth, parseDate, parseDateText, dayNumber, fromDayNumber, weekday, addMonths, addDays, compare, age, formatDate, formatNumber } from "../src/yas.js";

const D = (y, m, d) => ({ y, m, d });
const ymd = (r) => [r.years, r.months, r.days];

test("leap years follow the Gregorian 4, 100 and 400 rule", () => {
  for (const y of [2000, 2024, 1600, 1996]) assert.equal(isLeapYear(y), true, y);
  for (const y of [1900, 2100, 2023, 1800]) assert.equal(isLeapYear(y), false, y);
  assert.equal(daysInMonth(2024, 2), 29);
  assert.equal(daysInMonth(1900, 2), 28);
  assert.equal(daysInMonth(2026, 4), 30);
  assert.equal(daysInMonth(2026, 12), 31);
});

test("day numbers match Date.UTC for every day from 1899 to 2101", () => {
  const start = Date.UTC(1899, 0, 1);
  for (let t = start; t < Date.UTC(2102, 0, 1); t += 86400000) {
    const js = new Date(t);
    const date = D(js.getUTCFullYear(), js.getUTCMonth() + 1, js.getUTCDate());
    const n = Math.round(t / 86400000);
    assert.equal(dayNumber(date), n);
    assert.deepEqual(fromDayNumber(n), date);
    assert.equal(weekday(date), (js.getUTCDay() + 6) % 7);
  }
});

test("weekday names known dates", () => {
  assert.equal(weekday(D(1923, 10, 29)), 0);
  assert.equal(weekday(D(1990, 5, 15)), 1);
  assert.equal(weekday(D(2000, 1, 1)), 5);
});

test("parseDate checks the calendar and wants a four digit year", () => {
  assert.deepEqual(parseDate("05", "5", "1990"), D(1990, 5, 5));
  assert.deepEqual(parseDate(" 29 ", "2", "2024"), D(2024, 2, 29));
  for (const bad of [["29", "2", "2023"], ["31", "4", "2023"], ["0", "1", "2000"], ["1", "13", "2000"], ["1", "1", "90"], ["1", "1", "19900"], ["a", "1", "2000"], ["", "", ""]]) {
    assert.equal(parseDate(...bad), null, bad.join("."));
  }
});

test("parseDateText reads a pasted date in Turkish or ISO order", () => {
  assert.deepEqual(parseDateText("15.05.1990"), D(1990, 5, 15));
  assert.deepEqual(parseDateText("15/5/1990"), D(1990, 5, 15));
  assert.deepEqual(parseDateText("29-02-2024"), D(2024, 2, 29));
  assert.deepEqual(parseDateText("1990-05-15"), D(1990, 5, 15));
  for (const bad of ["29.02.2023", "15.05.90", "1990", "15 Mayıs 1990", ""]) assert.equal(parseDateText(bad), null, bad);
});

test("addMonths keeps the day, or falls to the month's last day or the next month's first", () => {
  assert.deepEqual(addMonths(D(2023, 1, 31), 1), D(2023, 2, 28));
  assert.deepEqual(addMonths(D(2024, 1, 31), 1), D(2024, 2, 29));
  assert.deepEqual(addMonths(D(2023, 1, 31), 1, "next"), D(2023, 3, 1));
  assert.deepEqual(addMonths(D(2023, 1, 31), 2), D(2023, 3, 31));
  assert.deepEqual(addMonths(D(2000, 2, 29), 12), D(2001, 2, 28));
  assert.deepEqual(addMonths(D(2000, 2, 29), 12, "next"), D(2001, 3, 1));
  assert.deepEqual(addMonths(D(2000, 2, 29), 48), D(2004, 2, 29));
  assert.deepEqual(addMonths(D(2026, 11, 30), 2), D(2027, 1, 30));
});

test("15 May 1990 on 30 July 2026: 36 years 2 months 15 days", () => {
  const r = age(D(1990, 5, 15), D(2026, 7, 30));
  assert.deepEqual(ymd(r), [36, 2, 15]);
  assert.equal(r.totalDays, 13225);
  assert.equal(r.totalMonths, 434);
  assert.equal(r.bornWeekday, 1);
  assert.deepEqual(r.next.date, D(2027, 5, 15));
  assert.equal(r.next.days, 289);
  assert.equal(r.next.turning, 37);
  assert.equal(r.birthday, false);
  assert.deepEqual(r.day10000, D(2017, 9, 30));
  assert.deepEqual(r.milestone, { day: 14000, date: addDays(D(1990, 5, 15), 14000) });
});

test("a baby born 10 February 2024 is 2 years 5 months 20 days, 901 days, on 30 July 2026", () => {
  const r = age(D(2024, 2, 10), D(2026, 7, 30));
  assert.deepEqual(ymd(r), [2, 5, 20]);
  assert.equal(r.totalMonths, 29);
  assert.equal(r.totalDays, 901);
  assert.deepEqual([r.weeks, r.weekDays], [128, 5]);
});

test("29 February birthdays in a common year", () => {
  const b = D(2000, 2, 29);
  const end = age(b, D(2027, 2, 28));
  assert.deepEqual(ymd(end), [27, 0, 0]);
  assert.equal(end.birthday, true);
  const next = age(b, D(2027, 2, 28), { rule: "next" });
  assert.deepEqual(ymd(next), [26, 11, 30]);
  assert.equal(next.birthday, false);
  assert.deepEqual(next.next.date, D(2027, 3, 1));
  assert.equal(next.next.days, 1);
  assert.deepEqual(ymd(age(b, D(2027, 3, 1), { rule: "next" })), [27, 0, 0]);
  assert.deepEqual(ymd(age(b, D(2027, 3, 1))), [27, 0, 1]);
  for (const rule of ["end", "next"]) assert.deepEqual(ymd(age(b, D(2028, 2, 29), { rule })), [28, 0, 0]);
  const before = age(b, D(2026, 3, 1));
  assert.deepEqual(before.next.date, D(2027, 2, 28));
  assert.equal(before.next.days, 364);
  assert.deepEqual(age(b, D(2027, 1, 10)).next.date, D(2027, 2, 28));
  assert.deepEqual(age(b, D(2027, 2, 1)).next.date, D(2027, 2, 28));
  assert.deepEqual(age(b, D(2027, 12, 31)).next.date, D(2028, 2, 29));
});

test("month ends: born on the 31st", () => {
  const b = D(2023, 1, 31);
  assert.deepEqual(ymd(age(b, D(2023, 2, 27))), [0, 0, 27]);
  assert.deepEqual(ymd(age(b, D(2023, 2, 28))), [0, 1, 0]);
  assert.deepEqual(ymd(age(b, D(2023, 2, 28), { rule: "next" })), [0, 0, 28]);
  assert.deepEqual(ymd(age(b, D(2023, 3, 1))), [0, 1, 1]);
  assert.deepEqual(ymd(age(b, D(2023, 3, 1), { rule: "next" })), [0, 1, 0]);
  assert.deepEqual(ymd(age(b, D(2023, 3, 31))), [0, 2, 0]);
  assert.deepEqual(ymd(age(b, D(2023, 4, 30))), [0, 3, 0]);
  assert.deepEqual(ymd(age(b, D(2023, 4, 30), { rule: "next" })), [0, 2, 30]);
});

test("the birth day itself, a birthday, the day before and dates before birth", () => {
  const b = D(1990, 5, 15);
  const zero = age(b, b);
  assert.deepEqual(ymd(zero), [0, 0, 0]);
  assert.equal(zero.totalDays, 0);
  assert.equal(zero.birthday, false);
  assert.equal(zero.next.days, 365);
  const bday = age(b, D(2026, 5, 15));
  assert.deepEqual(ymd(bday), [36, 0, 0]);
  assert.equal(bday.birthday, true);
  assert.deepEqual(bday.next.date, D(2027, 5, 15));
  assert.equal(bday.next.days, 365);
  const eve = age(b, D(2026, 5, 14));
  assert.deepEqual(ymd(eve), [35, 11, 29]);
  assert.equal(eve.next.days, 1);
  assert.equal(age(b, D(1990, 5, 14)), null);
  assert.equal(age(D(2023, 2, 29), D(2026, 1, 1)), null);
});

test("every age adds back up to the date it was counted on", () => {
  let seed = 7;
  const rand = (n) => ((seed = (seed * 1103515245 + 12345) % 2147483648) % n);
  for (let i = 0; i < 20000; i++) {
    const b = fromDayNumber(rand(60000) - 25000);
    const on = addDays(b, rand(40000));
    for (const rule of ["end", "next"]) {
      const r = age(b, on, { rule });
      const anchor = addMonths(b, r.totalMonths, rule);
      assert.equal(compare(addDays(anchor, r.days), on), 0);
      assert.ok(compare(addMonths(b, r.totalMonths + 1, rule), on) > 0);
      assert.ok(r.months >= 0 && r.months < 12 && r.days >= 0 && r.days < 31);
      assert.equal(r.totalDays, r.weeks * 7 + r.weekDays);
      assert.ok(r.next.days > 0 && r.next.days <= 366);
    }
  }
});

test("formats dates and numbers the Turkish way", () => {
  assert.equal(formatDate(D(1990, 5, 15)), "15 Mayıs 1990");
  assert.equal(formatDate(D(2027, 2, 28)), "28 Şubat 2027");
  assert.equal(formatNumber(13225), "13.225");
  assert.equal(formatNumber(901), "901");
  assert.equal(formatNumber(1234567), "1.234.567");
});
