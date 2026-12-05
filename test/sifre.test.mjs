import { test } from "node:test";
import assert from "node:assert/strict";
import { SETS, SET_NAMES, LOOKALIKE, LENGTH, PIN_LENGTH, buildGroups, drawFrom, generate, generatePin, countPasswords, log2Big, entropyBits, strength, searchTime } from "../src/sifre.js";

/** Plays back fixed 32-bit values and throws once they run out, so a test sees exactly how many draws were used. */
function script(values) {
  let i = 0;
  const rand = () => {
    if (i >= values.length) throw new Error("script ran out of values");
    return values[i++];
  };
  rand.used = () => i;
  return rand;
}

const has = (s, set) => [...s].some((c) => set.includes(c));

test("the four sets hold the printable ASCII letters, digits and symbols once each", () => {
  assert.deepEqual(SET_NAMES, ["lower", "upper", "digits", "symbols"]);
  assert.deepEqual([SETS.lower.length, SETS.upper.length, SETS.digits.length, SETS.symbols.length], [26, 26, 10, 32]);
  const all = SET_NAMES.map((n) => SETS[n]).join("");
  assert.equal(new Set(all).size, 94);
  for (let c = 33; c < 127; c++) assert.ok(all.includes(String.fromCharCode(c)), String.fromCharCode(c));
});

test("buildGroups keeps the chosen sets in a fixed order whatever order they are asked in", () => {
  assert.deepEqual(buildGroups(["digits", "lower"]), [SETS.lower, SETS.digits]);
  assert.deepEqual(buildGroups([]), []);
  assert.deepEqual(buildGroups(["nope"]), []);
});

test("look-alike exclusion drops 0 O o 1 l I | and nothing else", () => {
  const groups = buildGroups(SET_NAMES, { noLookalike: true });
  assert.deepEqual(groups.map((g) => g.length), [24, 24, 8, 31]);
  const joined = groups.join("");
  for (const c of LOOKALIKE) assert.ok(!joined.includes(c), c);
  assert.equal(joined.length + LOOKALIKE.length, 94);
  for (let i = 0; i < 200; i++) assert.ok(!has(generate({ length: 32, noLookalike: true }), LOOKALIKE));
});

test("generate and generatePin refuse lengths outside their bounds and accept the bounds", () => {
  for (const length of [LENGTH.min, LENGTH.initial, LENGTH.max]) assert.equal(generate({ length }).length, length);
  for (const length of [LENGTH.min - 1, LENGTH.max + 1, 10.5, NaN]) assert.throws(() => generate({ length }), RangeError, String(length));
  for (const length of [PIN_LENGTH.min, PIN_LENGTH.max]) assert.match(generatePin(length), new RegExp(`^\\d{${length}}$`));
  for (const length of [PIN_LENGTH.min - 1, PIN_LENGTH.max + 1]) assert.throws(() => generatePin(length), RangeError);
  assert.throws(() => generate({ sets: [] }), RangeError);
});

test("only the chosen sets appear", () => {
  for (let i = 0; i < 200; i++) assert.match(generate({ length: 20, sets: ["digits", "upper"], eachSet: false }), /^[A-Z0-9]{20}$/);
});

test("with eachSet every chosen set shows up, even at the shortest length", () => {
  for (let i = 0; i < 500; i++) {
    const p = generate({ length: 4 });
    for (const n of SET_NAMES) assert.ok(has(p, SETS[n]), `${p} has no ${n}`);
  }
  for (let i = 0; i < 200; i++) {
    const p = generate({ length: 4, noLookalike: true });
    for (const g of buildGroups(SET_NAMES, { noLookalike: true })) assert.ok(has(p, g), `${p} misses ${g}`);
  }
});

test("a candidate missing a set is thrown away whole and drawn again", () => {
  // Pool "ab1": 0 -> a, 2 -> 1. The first candidate "aa" has no digit, so two more draws follow.
  const rand = script([0, 0, 2, 1]);
  assert.equal(drawFrom(["ab", "1"], 2, { eachSet: true }, rand), "1b");
  assert.equal(rand.used(), 4);
  assert.equal(drawFrom(["ab", "1"], 2, { eachSet: false }, script([0, 0])), "aa");
});

test("eachSet returns every valid password exactly once over all equally likely draws", () => {
  // Every index triple over the pool "ab1" is one equally likely candidate. Rejected ones ask for a fourth value.
  const seen = new Map();
  let rejected = 0;
  for (let a = 0; a < 3; a++)
    for (let b = 0; b < 3; b++)
      for (let c = 0; c < 3; c++) {
        try {
          const p = drawFrom(["ab", "1"], 3, { eachSet: true }, script([a, b, c]));
          seen.set(p, (seen.get(p) ?? 0) + 1);
        } catch (e) {
          assert.match(e.message, /ran out/);
          rejected++;
        }
      }
  assert.equal(seen.size, 18);
  assert.ok([...seen.values()].every((n) => n === 1));
  assert.equal(BigInt(seen.size), countPasswords([2, 1], 3, { eachSet: true }));
  assert.equal(rejected, 27 - 18);
});

test("countPasswords matches a brute-force count", () => {
  const brute = (groups, length) => {
    const pool = groups.join("");
    let n = 0;
    for (let i = 0; i < pool.length ** length; i++) {
      let s = "";
      for (let k = 0, x = i; k < length; k++, x = Math.floor(x / pool.length)) s += pool[x % pool.length];
      if (groups.every((g) => has(s, g))) n++;
    }
    return BigInt(n);
  };
  for (const [groups, length] of [[["ab", "1"], 3], [["abc", "12", "#"], 4], [["ab", "12", "#", "XY"], 5], [["abcd"], 3]])
    assert.equal(countPasswords(groups.map((g) => g.length), length, { eachSet: true }), brute(groups, length), groups.join("|"));
  assert.equal(countPasswords([26, 26, 10, 32], 4, { eachSet: true }), 24n * 26n * 26n * 10n * 32n);
});

test("entropy is log2 of the number of possible passwords", () => {
  assert.ok(Math.abs(entropyBits([26, 26, 10, 32], 16) - 16 * Math.log2(94)) < 1e-9);
  assert.ok(Math.abs(entropyBits([10], 4) - Math.log2(1e4)) < 1e-9);
  assert.ok(Math.abs(entropyBits([10], 6) - 6 * Math.log2(10)) < 1e-9);
  // Requiring every set removes candidates, so it can only lower the figure, and only slightly at 16 characters.
  const all = entropyBits([26, 26, 10, 32], 16, { eachSet: true });
  assert.ok(all < 16 * Math.log2(94) && all > 16 * Math.log2(94) - 0.5, String(all));
  assert.ok(Math.abs(entropyBits([26, 26, 10, 32], 128) - 128 * Math.log2(94)) < 1e-9);
});

test("log2Big stays exact on powers of two and close on huge values", () => {
  assert.equal(log2Big(1n), 0);
  assert.equal(log2Big(2n ** 900n), 900);
  assert.ok(Math.abs(log2Big(94n ** 128n) - 128 * Math.log2(94)) < 1e-9);
  assert.throws(() => log2Big(0n), RangeError);
});

test("strength bands and the search time at 10^10 guesses a second", () => {
  assert.deepEqual([13, 49.9, 50, 63.9, 64, 79.9, 80, 200].map(strength), ["weak", "weak", "fair", "fair", "strong", "strong", "veryStrong", "veryStrong"]);
  assert.equal(searchTime(20), "1 saniyeden kısa");
  assert.equal(searchTime(40), "1,8 dakika");
  assert.equal(searchTime(64), "58 yıl");
  assert.equal(searchTime(80), "3,8 milyon yıl");
  assert.equal(searchTime(Math.log2(1e10 * 59.7)), "1 dakika");
  assert.equal(searchTime(200), "10^42 yıldan fazla");
});

test("characters come out evenly with the real random source", () => {
  // 94 symbols, 94,000 draws: a chi-square above 160 with 93 degrees of freedom happens by chance about once in 10^5 runs.
  const counts = new Map();
  const n = 94_000;
  const text = Array.from({ length: n / 100 }, () => generate({ length: 100, eachSet: false })).join("");
  for (const c of text) counts.set(c, (counts.get(c) ?? 0) + 1);
  assert.equal(counts.size, 94);
  const e = n / 94;
  const chi = [...counts.values()].reduce((s, o) => s + (o - e) ** 2 / e, 0);
  assert.ok(chi < 160, `chi-square ${chi.toFixed(1)}`);
  // PIN digits too: 9 degrees of freedom, 40 is far in the tail.
  const d = new Array(10).fill(0);
  for (let i = 0; i < 5000; i++) for (const c of generatePin(12)) d[c]++;
  const ed = 60000 / 10;
  assert.ok(d.reduce((s, o) => s + (o - ed) ** 2 / ed, 0) < 40, d.join(","));
});
