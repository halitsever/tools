import { test } from "node:test";
import assert from "node:assert/strict";
import { countBusinessDays, shiftBusinessDays, holidaysOf, coverage, yearTotal, formatValue, BAYRAMS, SOURCE_YEARS } from "../src/is-gunu.js";
import { weekday, dayNumber } from "../src/yas.js";

const D = (y, m, d) => ({ y, m, d });

test("2026 has 249.5 work days and 2027 has 249, with arefe and 28 Ekim as half days", () => {
  assert.equal(yearTotal(2026), 249.5);
  assert.equal(yearTotal(2027), 249);
  assert.equal(yearTotal(2026, { arefe: "work" }), 251);
  assert.equal(yearTotal(2026, { arefe: "off" }), 248);
  assert.equal(yearTotal(2026, { holidays: false }), 261);
});

test("January 2026 counts both ends and drops 1 Ocak", () => {
  const r = countBusinessDays(D(2026, 1, 1), D(2026, 1, 31));
  assert.equal(r.value, 21);
  assert.equal(r.calendarDays, 31);
  assert.equal(r.weekendDays, 9);
  assert.equal(r.holidayDays, 1);
  assert.deepEqual(
    r.holidays.map((h) => h.name),
    ["Yılbaşı"],
  );
  assert.equal(countBusinessDays(D(2026, 1, 2), D(2026, 1, 31), { includeStart: false }).value, 20);
  assert.equal(countBusinessDays(D(2026, 1, 1), D(2026, 1, 31), { holidays: false }).value, 22);
});

test("Saturday as a work day adds Saturdays but not a bayram that falls on one", () => {
  const r = countBusinessDays(D(2026, 5, 25), D(2026, 5, 31), { saturday: true });
  // Mon work, Tue arefe half, Wed-Sat Kurban Bayramı, Sun off.
  assert.equal(r.value, 1.5);
  assert.equal(r.halfDays, 1);
  assert.equal(r.holidayDays, 4);
  assert.equal(r.weekendDays, 1);
  assert.equal(countBusinessDays(D(2026, 6, 1), D(2026, 6, 7), { saturday: true }).value, 6);
});

test("holidays on a weekend are listed but take nothing off", () => {
  const r = countBusinessDays(D(2026, 8, 24), D(2026, 8, 30));
  assert.equal(r.value, 5);
  assert.equal(r.holidays.length, 1);
  assert.equal(r.holidays[0].weekend, true);
});

test("dates in the wrong order are swapped and flagged", () => {
  const r = countBusinessDays(D(2026, 1, 31), D(2026, 1, 1));
  assert.equal(r.swapped, true);
  assert.equal(r.value, 21);
  assert.deepEqual(r.from, D(2026, 1, 1));
});

test("one day and an excluded start", () => {
  assert.equal(countBusinessDays(D(2026, 12, 2), D(2026, 12, 2)).value, 1);
  const r = countBusinessDays(D(2026, 12, 2), D(2026, 12, 2), { includeStart: false });
  assert.equal(r.value, 0);
  assert.equal(r.calendarDays, 0);
});

test("adding work days skips weekends and holidays and leaves the start out", () => {
  // Wednesday 18 March 2026: 19 is the Ramazan arefe, 20 the bayram, 21-22 a weekend.
  let r = shiftBusinessDays(D(2026, 3, 18), 1);
  assert.deepEqual(r.date, D(2026, 3, 23));
  assert.equal(r.counted, 1.5);
  assert.deepEqual(shiftBusinessDays(D(2026, 3, 18), 1, { arefe: "work" }).date, D(2026, 3, 19));
  r = shiftBusinessDays(D(2026, 3, 23), -1);
  assert.deepEqual(r.date, D(2026, 3, 18));
  assert.deepEqual(shiftBusinessDays(D(2026, 12, 4), 1).date, D(2026, 12, 7));
  assert.deepEqual(shiftBusinessDays(D(2026, 12, 2), 20).date, D(2026, 12, 30));
  assert.deepEqual(shiftBusinessDays(D(2026, 12, 2), 0).date, D(2026, 12, 2));
  assert.equal(shiftBusinessDays(D(9999, 12, 31), 1), null);
  assert.equal(shiftBusinessDays(D(2026, 2, 30), 1), null);
});

test("adding n then counting from the day after gives n when no half day is in between", () => {
  for (const [start, n] of [
    [D(2026, 12, 2), 20],
    [D(2027, 5, 10), 7],
    [D(2025, 3, 25), 10],
  ]) {
    const r = shiftBusinessDays(start, n, { arefe: "work" });
    assert.equal(countBusinessDays(start, r.date, { includeStart: false, arefe: "work" }).value, n);
  }
});

test("Diyanet's arefe dates sit one day before a Ramazan or Kurban bayram on the weekday the lists give", () => {
  const listed = { "2026-3-19": 3, "2026-5-26": 1, "2027-3-8": 0, "2027-5-15": 5, "2025-3-29": 5, "2025-6-5": 3 };
  for (const [k, wd] of Object.entries(listed)) {
    const [y, m, d] = k.split("-").map(Number);
    assert.ok(BAYRAMS.some((b) => b.arefe.y === y && b.arefe.m === m && b.arefe.d === d), k);
    assert.equal(weekday(D(y, m, d)), wd, k);
  }
  for (const b of BAYRAMS) assert.ok(b.arefe.y >= SOURCE_YEARS.first && b.arefe.y <= SOURCE_YEARS.last);
});

test("holidays on the same day merge and a full day beats a half day", () => {
  const may19 = holidaysOf(2027).byDay.get(dayNumber(D(2027, 5, 19)));
  assert.equal(may19.name, "Atatürk'ü Anma, Gençlik ve Spor Bayramı, Kurban Bayramı 4. gün");
  assert.equal(may19.half, false);
  const apr23 = holidaysOf(2029).byDay.get(dayNumber(D(2029, 4, 23)));
  assert.equal(apr23.half, false);
  assert.match(apr23.name, /Kurban Bayramı arefesi/);
  assert.equal(holidaysOf(2026).list.length, 17);
  assert.equal(holidaysOf(2033).list.filter((h) => /Ramazan/.test(h.name)).length, 8);
});

test("outside 2022-2035 only the fixed-date holidays apply, and none before 2017", () => {
  assert.equal(coverage(2026), "full");
  assert.equal(coverage(2036), "fixed");
  assert.equal(coverage(2017), "fixed");
  assert.equal(coverage(2016), "none");
  assert.equal(holidaysOf(2036).list.length, 8);
  assert.equal(holidaysOf(2016).list.length, 0);
  const r = countBusinessDays(D(2035, 12, 1), D(2037, 1, 10));
  assert.deepEqual(r.years, { fixedOnly: [2036, 2037], none: [] });
  assert.deepEqual(countBusinessDays(D(2035, 12, 1), D(2037, 1, 10), { holidays: false }).years, { fixedOnly: [], none: [] });
  assert.deepEqual(shiftBusinessDays(D(2016, 12, 30), 1).years, { fixedOnly: [2017], none: [2016] });
});

test("long ranges stay exact", () => {
  const r = countBusinessDays(D(1, 1, 1), D(9999, 12, 31), { holidays: false });
  assert.equal(r.calendarDays, 3652059);
  assert.equal(r.value + r.weekendDays, r.calendarDays);
});

test("formatValue writes Turkish numbers with a half", () => {
  assert.equal(formatValue(249.5), "249,5");
  assert.equal(formatValue(1250), "1.250");
  assert.equal(formatValue(0.5), "0,5");
});
