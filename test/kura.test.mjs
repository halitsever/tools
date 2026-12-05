import { test } from "node:test";
import assert from "node:assert/strict";
import { randInt, shuffle, entryKey, parseEntries, parseWhole, drawWinners, splitGroups, drawNumbers, formatStamp, cryptoSource, MAX_NUMBERS } from "../src/kura.js";

/** Plays back fixed 32-bit values, so every draw in a test is known in advance. */
function script(values) {
  let i = 0;
  const rand = () => {
    if (i >= values.length) throw new Error("script ran out of values");
    return values[i++];
  };
  rand.used = () => i;
  return rand;
}

const TOP = 2 ** 32 - 1;
const sorted = (a) => [...a].sort((x, y) => (x < y ? -1 : x > y ? 1 : 0));

test("randInt maps a 32-bit value onto 0 to n - 1", () => {
  assert.equal(randInt(6, script([0])), 0);
  assert.equal(randInt(6, script([13])), 1);
  assert.equal(randInt(1, script([TOP])), 0);
  assert.equal(randInt(2 ** 32, script([TOP])), TOP);
  for (const bad of [0, -1, 1.5, 2 ** 32 + 1, NaN]) assert.throws(() => randInt(bad, script([0])), RangeError, String(bad));
});

test("randInt throws away values from the incomplete top block instead of folding them onto small results", () => {
  // 2^32 leaves 1 over when split into threes, so the single top value would make 0 one value more likely.
  const three = script([TOP, 7]);
  assert.equal(randInt(3, three), 1);
  assert.equal(three.used(), 2);
  assert.equal(randInt(3, script([TOP - 1])), (TOP - 1) % 3);

  // For n = 2^31 + 1 nearly half the range is refused: every value from n upwards would repeat 0 to 2^31 - 2.
  const n = 2 ** 31 + 1;
  const big = script([n, TOP, 2 ** 31 + 5, 5]);
  assert.equal(randInt(n, big), 5);
  assert.equal(big.used(), 4);
  assert.equal(randInt(n, script([n - 1])), n - 1);
});

test("randInt gives each result the same number of accepted 32-bit values", () => {
  for (const n of [3, 7, 10, 1000, 2 ** 31 + 1]) {
    const limit = 2 ** 32 - (2 ** 32 % n);
    assert.equal(limit % n, 0, `n=${n}`);
    // The last accepted value lands on n - 1 and the first refused one would have restarted at 0.
    assert.equal(randInt(n, script([limit - 1])), n - 1);
    if (limit < 2 ** 32) assert.equal(randInt(n, script([limit, 0])), 0);
  }
});

test("shuffle reaches every order of four items exactly once over all random choices", () => {
  const seen = new Map();
  for (let a = 0; a < 4; a++)
    for (let b = 0; b < 3; b++)
      for (let c = 0; c < 2; c++) {
        const key = shuffle(["A", "B", "C", "D"], script([a, b, c])).join("");
        seen.set(key, (seen.get(key) ?? 0) + 1);
      }
  assert.equal(seen.size, 24);
  assert.ok([...seen.values()].every((n) => n === 1));
});

test("shuffle keeps the items, leaves the input alone and copes with tiny lists", () => {
  const list = ["Ayşe", "Mehmet", "Zeynep", "Can", "Elif"];
  const out = shuffle(list);
  assert.deepEqual(sorted(out), sorted(list));
  assert.deepEqual(list, ["Ayşe", "Mehmet", "Zeynep", "Can", "Elif"]);
  assert.deepEqual(shuffle([]), []);
  assert.deepEqual(shuffle(["tek"], script([])), ["tek"]);
});

test("the crypto source spreads draws evenly", () => {
  const counts = new Map();
  for (let i = 0; i < 60000; i++) {
    const key = shuffle(["a", "b", "c"]).join("");
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  assert.equal(counts.size, 6);
  // 10,000 expected per order; 600 away is more than six standard deviations.
  for (const [key, n] of counts) assert.ok(Math.abs(n - 10000) < 600, `${key}: ${n}`);
  for (let i = 0; i < 1000; i++) {
    const x = cryptoSource();
    assert.ok(Number.isInteger(x) && x >= 0 && x <= TOP);
  }
});

test("entries are one per line, trimmed, with blank lines skipped and counted", () => {
  const r = parseEntries("  Ayşe \n\nMehmet   Can\r\n \t \nZeynep\n");
  assert.deepEqual(r.items, ["Ayşe", "Mehmet Can", "Zeynep"]);
  assert.equal(r.blank, 2);
  assert.equal(r.dupes, 0);
  assert.deepEqual(parseEntries(""), { items: [], blank: 0, dupes: 0 });
  assert.deepEqual(parseEntries("\n\n  \n"), { items: [], blank: 0, dupes: 0 });
  assert.deepEqual(parseEntries(null).items, []);
});

test("repeated entries are dropped by Turkish case and spacing, first spelling kept", () => {
  const r = parseEntries("IŞIK\nışık\nİstanbul\nistanbul\nIlgaz\nilgaz\nAyşe  Yılmaz\nayşe yılmaz");
  assert.deepEqual(r.items, ["IŞIK", "İstanbul", "Ilgaz", "ilgaz", "Ayşe Yılmaz"]);
  assert.equal(r.dupes, 3);
  assert.equal(entryKey("İSMAİL"), "ismail");
  assert.equal(entryKey("ISPARTA"), "ısparta");
  // A precomposed and a decomposed ü are the same letter.
  assert.equal(entryKey("Gül"), entryKey("Gül"));
});

test("repeats stay when dedupe is off, so a name written twice gets two chances", () => {
  const r = parseEntries("Ali\nali\nAli", { dedupe: false });
  assert.deepEqual(r.items, ["Ali", "ali", "Ali"]);
  assert.equal(r.dupes, 0);
});

test("whole numbers take a minus and Turkish thousands dots", () => {
  assert.equal(parseWhole("12"), 12);
  assert.equal(parseWhole(" 0 "), 0);
  assert.equal(parseWhole("-5"), -5);
  assert.equal(parseWhole("1.000"), 1000);
  assert.equal(parseWhole("-1.000.000"), -1000000);
  for (const bad of ["", "1,5", "1.5", "1.0000", "abc", "1e3", "12345678901", "--1", null]) assert.equal(parseWhole(bad), null, String(bad));
});

test("winners come from the front of the shuffle and reserves straight after", () => {
  // Choices for four items: positions 3, 2, 1 swap with 0, 0, 0, which turns ABCD into BCDA.
  const r = drawWinners(["A", "B", "C", "D"], 2, 1, script([0, 0, 0]));
  assert.deepEqual(r, { winners: ["B", "C"], reserves: ["D"], short: false });
  const all = drawWinners(["A", "B", "C", "D", "E", "F"], 2, 3);
  const picked = [...all.winners, ...all.reserves];
  assert.equal(new Set(picked).size, 5);
  assert.equal(all.winners.length, 2);
});

test("asking for more winners than entries places everyone and says so", () => {
  const r = drawWinners(["A", "B", "C"], 5, 2);
  assert.equal(r.winners.length, 3);
  assert.deepEqual(r.reserves, []);
  assert.equal(r.short, true);
  const s = drawWinners(["A", "B", "C"], 2, 4);
  assert.equal(s.winners.length, 2);
  assert.equal(s.reserves.length, 1);
  assert.equal(s.short, true);
  assert.deepEqual(drawWinners([], 1, 0), { winners: [], reserves: [], short: true });
  assert.equal(drawWinners(["A"], -1, 0), null);
  assert.equal(drawWinners(["A"], 1, 1.5), null);
});

test("groups differ in size by at most one and hold every entry once", () => {
  const people = Array.from({ length: 14 }, (_, i) => `Kişi ${i + 1}`);
  const groups = splitGroups(people, 3);
  assert.deepEqual(groups.map((g) => g.length), [5, 5, 4]);
  assert.deepEqual(sorted(groups.flat()), sorted(people));
  for (const n of [1, 2, 4, 5, 7, 14]) {
    const sizes = splitGroups(people, n).map((g) => g.length);
    assert.ok(Math.max(...sizes) - Math.min(...sizes) <= 1, `${n} groups: ${sizes}`);
    assert.equal(sizes.reduce((a, b) => a + b), 14);
  }
});

test("more groups than entries, zero groups or an empty list give no split", () => {
  assert.equal(splitGroups(["A", "B"], 3), null);
  assert.equal(splitGroups([], 1), null);
  assert.equal(splitGroups(["A"], 0), null);
  assert.equal(splitGroups(["A", "B"], 1.5), null);
  assert.deepEqual(splitGroups(["A", "B"], 2, script([0])), [["B"], ["A"]]);
});

test("unique numbers stay in range and never repeat, even when every number is drawn", () => {
  const all = drawNumbers(1, 10, 10);
  assert.deepEqual([...all].sort((a, b) => a - b), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  const some = drawNumbers(-5, 5, 6);
  assert.equal(new Set(some).size, 6);
  assert.ok(some.every((n) => n >= -5 && n <= 5));
  assert.deepEqual(drawNumbers(7, 7, 1), [7]);
  const wide = drawNumbers(-1e9, 1e9, MAX_NUMBERS);
  assert.equal(new Set(wide).size, MAX_NUMBERS);
});

test("unique numbers follow Fisher-Yates over the range", () => {
  // Range 1 to 5: slot 0 swaps with 4 (draws 5), slot 1 swaps with 4 again, which now holds the 1 that moved there.
  assert.deepEqual(drawNumbers(1, 5, 2, {}, script([4, 3])), [5, 1]);
  assert.deepEqual(drawNumbers(1, 5, 3, {}, script([0, 0, 0])), [1, 2, 3]);
});

test("repeated numbers are allowed when unique is off", () => {
  assert.deepEqual(drawNumbers(1, 6, 3, { unique: false }, script([0, 0, 5])), [1, 1, 6]);
  assert.equal(drawNumbers(1, 2, 50, { unique: false }).length, 50);
});

test("number draws refuse a backwards range, too many unique numbers and out of range limits", () => {
  assert.equal(drawNumbers(10, 1, 1), null);
  assert.equal(drawNumbers(1, 5, 6), null);
  assert.equal(drawNumbers(1, 5, 0), null);
  assert.equal(drawNumbers(1, 5000, MAX_NUMBERS + 1), null);
  assert.equal(drawNumbers(0, 2e9, 1), null);
  assert.equal(drawNumbers(1.5, 5, 1), null);
});

test("the stamp reads as a Turkish date and time", () => {
  assert.equal(formatStamp(new Date(2026, 11, 5, 14, 32, 7)), "5 Aralık 2026 Cumartesi, 14:32:07");
  assert.equal(formatStamp(new Date(2027, 0, 3, 9, 5, 0)), "3 Ocak 2027 Pazar, 09:05:00");
});
