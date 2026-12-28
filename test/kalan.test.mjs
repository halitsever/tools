import { test } from "node:test";
import assert from "node:assert/strict";
import { daysLeft, nextOccurrence, upcoming, months, ramazanText } from "../src/kalan.js";

const D = (y, m, d) => ({ y, m, d });

test("days left leave out today", () => {
  assert.equal(daysLeft(D(2026, 12, 8), D(2027, 1, 5)).totalDays, 28);
  assert.equal(daysLeft(D(2026, 12, 8), D(2027, 2, 8)).totalDays, 62);
  assert.equal(daysLeft(D(2026, 12, 10), D(2027, 1, 1)).totalDays, 22);
  assert.equal(daysLeft(D(2026, 12, 10), D(2026, 12, 11)).totalDays, 1);
  assert.equal(daysLeft(D(2026, 12, 10), D(2026, 12, 10)).totalDays, 0);
});

test("a past date counts back and is flagged", () => {
  const r = daysLeft(D(2026, 12, 10), D(2026, 12, 1));
  assert.equal(r.totalDays, -9);
  assert.equal(r.past, true);
});

test("weeks, weekdays and the target weekday", () => {
  const r = daysLeft(D(2026, 12, 8), D(2027, 2, 8));
  assert.equal(r.weeks, 8);
  assert.equal(r.weekDays, 6);
  assert.equal(r.weekday, 0);
  assert.equal(r.months, 2);
  assert.equal(r.days, 0);
});

test("a date that has passed this year moves to next year", () => {
  assert.deepEqual(nextOccurrence(D(2026, 12, 10), 1, 1), D(2027, 1, 1));
  assert.deepEqual(nextOccurrence(D(2026, 12, 10), 12, 10), D(2026, 12, 10));
});

test("upcoming days come soonest first with bayrams from Diyanet's list", () => {
  const list = upcoming(D(2026, 12, 10));
  assert.equal(list[0].name, "Yılbaşı");
  assert.equal(list[0].days, 22);
  const ramazan = list.find((e) => e.name === "Ramazan Bayramı");
  assert.deepEqual(ramazan.date, D(2027, 3, 9));
  assert.deepEqual(list.find((e) => e.name === "Kurban Bayramı").date, D(2027, 5, 16));
  assert.equal(list.find((e) => e.name.startsWith("İkinci dönemin")).days, 60);
  assert.ok(!list.some((e) => e.name.includes("arifesi")));
  for (let i = 1; i < list.length; i++) assert.ok(list[i - 1].days <= list[i].days);
});

test("the first day of Ramazan is in the list until it has passed", () => {
  const first = (list) => list.find((e) => e.short === "Ramazan");
  assert.equal(first(upcoming(D(2026, 12, 28))).days, 42);
  assert.equal(first(upcoming(D(2027, 2, 8))).days, 0);
  assert.equal(first(upcoming(D(2027, 2, 9))), undefined);
});

test("the Ramazan line counts to the month, then to the bayram", () => {
  assert.equal(ramazanText(D(2026, 12, 28)), "Ramazan'a 42 gün kaldı.");
  assert.equal(ramazanText(D(2027, 2, 8)), "Ramazan bugün başladı.");
  assert.equal(ramazanText(D(2027, 2, 9)), "Ramazan Bayramı'na 28 gün kaldı.");
});

test("school dates drop off once they pass", () => {
  const list = upcoming(D(2027, 7, 1));
  assert.ok(!list.some((e) => e.kind === "okul"));
});

test("month grids start on Monday and blank the days gone", () => {
  const [dec, jan, feb] = months(D(2026, 12, 10), 3);
  assert.equal(dec.lead, 1);
  assert.equal(dec.days[8].left, null);
  assert.equal(dec.days[9].left, 0);
  assert.equal(jan.y, 2027);
  assert.equal(jan.m, 1);
  assert.equal(jan.days[0].left, 22);
  assert.equal(feb.days.length, 28);
  assert.equal(feb.days[7].left, 60);
});
