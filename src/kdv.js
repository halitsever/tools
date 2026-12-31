/** KDV (Turkish VAT) arithmetic in whole kuruş with BigInt, so large amounts never pick up floating point errors. */

/** Rates in force since 10/07/2023 (Cumhurbaşkanı Kararı 7346, Resmî Gazete 07/07/2023, sayı 32241). */
export const RATES = Object.freeze([20, 10, 1]);

/** Partial withholding shares used in the KDV Genel Uygulama Tebliği (I/C-2.1.3), plus full withholding. */
export const WITHHOLDING = Object.freeze([2, 3, 4, 5, 7, 9, 10]);

/**
 * Floors for partial withholding by year of the transaction, KDV included, in kuruş. Since March 2024 the KDV Tebliği
 * (I/C-2.1.3.4.1) points to the invoice limit in VUK article 232. Add the new year every January.
 */
export const WITHHOLDING_FLOORS = Object.freeze({ 2024: 690000n, 2025: 990000n, 2026: 1200000n, 2027: 1500000n });

/**
 * What the floor says about an amount: "under" when neither this year nor last year withholds, "lastYear" when only a
 * transaction made last year does, "" when the floor is passed. Full withholding has no floor here.
 */
export function floorNote(gross, withholding, year = 2027) {
  if (!(withholding > 0 && withholding < 10) || BigInt(gross) > WITHHOLDING_FLOORS[year]) return "";
  return BigInt(gross) > WITHHOLDING_FLOORS[year - 1] ? "lastYear" : "under";
}

/**
 * Reads an amount typed the Turkish way ("1.234,56") or the English way ("1,234.56") and returns kuruş as BigInt.
 * A lone comma is a decimal comma; a lone dot is a decimal point only with one or two digits after it.
 * Returns null for anything that is not a non-negative amount with at most two decimals.
 */
export function parseAmount(input) {
  const s = String(input ?? "")
    .replace(/\s|TL|₺/gi, "")
    .trim();
  if (!/^[\d.,]+$/.test(s) || !/\d/.test(s)) return null;
  const commas = s.split(",").length - 1;
  const dots = s.split(".").length - 1;
  let decimal = null;
  if (commas && dots) decimal = s.lastIndexOf(",") > s.lastIndexOf(".") ? "," : ".";
  else if (commas === 1) decimal = ",";
  else if (dots === 1 && /\.\d{1,2}$/.test(s)) decimal = ".";
  const parts = decimal ? s.split(decimal) : [s];
  if (parts.length > 2) return null;
  if (/[.,]/.test(parts[0]) && !/^\d{1,3}([.,])\d{3}(\1\d{3})*$/.test(parts[0])) return null;
  const whole = parts[0].replace(/[.,]/g, "");
  const frac = parts[1] ?? "";
  if (!/^\d*$/.test(whole) || !/^\d{0,2}$/.test(frac) || whole + frac === "") return null;
  return BigInt(whole || "0") * 100n + BigInt(frac.padEnd(2, "0"));
}

/** Parses a rate such as "20", "%18" or "0,5" into hundredths of a percent (basis points). */
export function parseRate(input) {
  const s = String(input ?? "")
    .trim()
    .replace(/^%/, "")
    .replace(",", ".");
  if (!/^\d{1,3}(\.\d{1,2})?$/.test(s)) return null;
  const bp = Math.round(Number(s) * 100);
  return bp >= 0 && bp <= 10000 ? bp : null;
}

/** Division rounded half up, which is how kuruş amounts are rounded on an invoice. */
const div = (num, den) => (num * 2n + den) / (den * 2n);

/**
 * Splits an amount into net, KDV and gross. `mode` says what `amount` is: "exclusive" (net), "inclusive" (gross) or "vat" (the KDV alone).
 * `withholding` is the withheld share in tenths (0 for none, 2-10). All amounts are kuruş as BigInt.
 */
export function calculate({ amount, rateBp, mode = "exclusive", withholding = 0 }) {
  const a = BigInt(amount);
  const r = BigInt(rateBp);
  let net;
  let vat;
  if (mode === "inclusive") {
    net = div(a * 10000n, 10000n + r);
    vat = a - net;
  } else if (mode === "vat") {
    if (r === 0n) return null;
    vat = a;
    net = div(a * 10000n, r);
  } else {
    net = a;
    vat = div(a * r, 10000n);
  }
  const withheld = withholding ? div(vat * BigInt(withholding), 10n) : 0n;
  return {
    net,
    vat,
    gross: net + vat,
    withheld,
    vatToSeller: vat - withheld,
    payable: net + vat - withheld,
  };
}

/** Formats kuruş as Turkish lira text, e.g. 123456n becomes "1.234,56". */
export function formatAmount(kurus) {
  const k = BigInt(kurus);
  const neg = k < 0n;
  const abs = neg ? -k : k;
  const whole = (abs / 100n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const frac = (abs % 100n).toString().padStart(2, "0");
  return `${neg ? "-" : ""}${whole},${frac}`;
}
