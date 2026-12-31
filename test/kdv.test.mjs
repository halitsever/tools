import { test } from "node:test";
import assert from "node:assert/strict";
import { parseAmount, parseRate, calculate, formatAmount, RATES, floorNote } from "../src/kdv.js";

test("current rates are 20, 10 and 1", () => {
  assert.deepEqual(RATES, [20, 10, 1]);
});

test("parseAmount reads Turkish and English number formats", () => {
  assert.equal(parseAmount("1.234,56"), 123456n);
  assert.equal(parseAmount("1,234.56"), 123456n);
  assert.equal(parseAmount("1234,5"), 123450n);
  assert.equal(parseAmount("1234.5"), 123450n);
  assert.equal(parseAmount("1.000"), 100000n);
  assert.equal(parseAmount("1.000.000"), 100000000n);
  assert.equal(parseAmount("1,000,000"), 100000000n);
  assert.equal(parseAmount("1000"), 100000n);
  assert.equal(parseAmount(" 2.500 TL "), 250000n);
  assert.equal(parseAmount("₺99,9"), 9990n);
  assert.equal(parseAmount(",5"), 50n);
});

test("parseAmount rejects what is not an amount", () => {
  for (const bad of ["", "abc", "-5", "1,234,5", "12,345", "1.2.3,4,5", "1,2,3.4.5", ".", ","]) {
    assert.equal(parseAmount(bad), null, bad);
  }
});

test("parseRate accepts percent forms", () => {
  assert.equal(parseRate("20"), 2000);
  assert.equal(parseRate("%18"), 1800);
  assert.equal(parseRate("0,5"), 50);
  assert.equal(parseRate("100"), 10000);
  assert.equal(parseRate("101"), null);
  assert.equal(parseRate("x"), null);
});

test("KDV hariç: 1.000 TL at 20% gives 200 TL KDV", () => {
  const r = calculate({ amount: 100000n, rateBp: 2000, mode: "exclusive" });
  assert.deepEqual([r.net, r.vat, r.gross], [100000n, 20000n, 120000n]);
});

test("KDV dahil: 1.200 TL at 20% splits into 1.000 and 200", () => {
  const r = calculate({ amount: 120000n, rateBp: 2000, mode: "inclusive" });
  assert.deepEqual([r.net, r.vat, r.gross], [100000n, 20000n, 120000n]);
});

test("KDV dahil rounding keeps net plus KDV equal to the amount", () => {
  for (const [amount, rate] of [[1n, 2000], [99999n, 1000], [12345678n, 100], [33333n, 2000]]) {
    const r = calculate({ amount, rateBp: rate, mode: "inclusive" });
    assert.equal(r.net + r.vat, amount);
    const back = calculate({ amount: r.net, rateBp: rate, mode: "exclusive" });
    assert.ok(back.gross - amount <= 1n && amount - back.gross <= 1n);
  }
});

test("rounds half up to the kuruş", () => {
  assert.equal(calculate({ amount: 2n, rateBp: 2500, mode: "exclusive" }).vat, 1n);
  assert.equal(calculate({ amount: 1n, rateBp: 2000, mode: "exclusive" }).vat, 0n);
  assert.equal(calculate({ amount: 5n, rateBp: 1000, mode: "exclusive" }).vat, 1n);
});

test("withholding 9/10 on a 10.000 TL service at 20%", () => {
  const r = calculate({ amount: 1000000n, rateBp: 2000, mode: "exclusive", withholding: 9 });
  assert.equal(r.vat, 200000n);
  assert.equal(r.withheld, 180000n);
  assert.equal(r.vatToSeller, 20000n);
  assert.equal(r.payable, 1020000n);
});

test("full withholding leaves no KDV for the seller", () => {
  const r = calculate({ amount: 50000n, rateBp: 1000, mode: "exclusive", withholding: 10 });
  assert.equal(r.withheld, r.vat);
  assert.equal(r.vatToSeller, 0n);
});

test("huge amounts stay exact", () => {
  const r = calculate({ amount: 123456789012345678n, rateBp: 2000, mode: "exclusive" });
  assert.equal(r.vat, 24691357802469136n);
});

test("formatAmount uses Turkish separators", () => {
  assert.equal(formatAmount(123456n), "1.234,56");
  assert.equal(formatAmount(5n), "0,05");
  assert.equal(formatAmount(100000000n), "1.000.000,00");
});

test("KDV'den matrah: 200 TL KDV at 20% means 1.000 TL net", () => {
  const r = calculate({ amount: 20000n, rateBp: 2000, mode: "vat" });
  assert.deepEqual([r.net, r.vat, r.gross], [100000n, 20000n, 120000n]);
  assert.equal(calculate({ amount: 20000n, rateBp: 0, mode: "vat" }), null);
});

test("partial withholding starts above the limit of the year, KDV included", () => {
  assert.equal(floorNote(1200000n, 9), "under");
  assert.equal(floorNote(1200001n, 9), "lastYear");
  assert.equal(floorNote(1500000n, 2), "lastYear");
  assert.equal(floorNote(1500001n, 9), "");
  assert.equal(floorNote(100n, 0), "");
  assert.equal(floorNote(100n, 10), "");
  assert.equal(floorNote(990001n, 9, 2026), "lastYear");
});
