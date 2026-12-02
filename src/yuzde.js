/** Percentage arithmetic for the yüzde hesaplama page, on exact fractions from sayi.js. Errors come back as codes the page turns into sentences. */
import { add, sub, mul, div, abs, sign, cmp, HUNDRED } from "./sayi.js";

export const MODES = Object.freeze(["oran", "kaci", "degisim", "fiyat", "once"]);

/** X'in %Y'si: X × Y ÷ 100. */
export function percentOf(x, p) {
  return { result: div(mul(x, p), HUNDRED) };
}

/** X, Y'nin yüzde kaçı: X ÷ Y × 100. */
export function whatPercent(part, whole) {
  if (sign(whole) === 0) return { error: "zeroWhole" };
  return { result: mul(div(part, whole), HUNDRED) };
}

/**
 * Change from A to B as a percentage of A. A negative start divides by its absolute value,
 * so going up always reads as an increase: -50 to -25 is a 50% increase.
 */
export function change(from, to) {
  if (sign(from) === 0) return { error: "zeroFrom" };
  const diff = sub(to, from);
  return { result: mul(div(diff, abs(from)), HUNDRED), diff, direction: sign(diff) };
}

function checkPrice(price, rate, dir) {
  if (sign(price) < 0) return "negativePrice";
  if (sign(rate) < 0) return "negativeRate";
  if (dir === "indirim" && cmp(rate, HUNDRED) > 0) return "over100";
  return null;
}

/** Price after a discount (indirim) or a rise (zam) of `rate` percent, with the amount taken off or added. */
export function applyRate(price, rate, dir = "indirim") {
  const error = checkPrice(price, rate, dir);
  if (error) return { error };
  const amount = div(mul(price, rate), HUNDRED);
  return { result: dir === "zam" ? add(price, amount) : sub(price, amount), amount };
}

/** The price before a discount or rise: final ÷ (1 ∓ rate/100). A 100% discount leaves nothing to work back from. */
export function original(final, rate, dir = "indirim") {
  const error = checkPrice(final, rate, dir);
  if (error) return { error };
  const factor = dir === "zam" ? add(HUNDRED, rate) : sub(HUNDRED, rate);
  if (sign(factor) === 0) return { error: "full" };
  const result = div(mul(final, HUNDRED), factor);
  return { result, amount: abs(sub(result, final)), factor: div(factor, HUNDRED) };
}

/** Runs one mode on two parsed numbers `a` and `b`; `dir` only matters for the price modes. */
export function calculate(mode, a, b, dir) {
  switch (mode) {
    case "oran":
      return percentOf(a, b);
    case "kaci":
      return whatPercent(a, b);
    case "degisim":
      return change(a, b);
    case "fiyat":
      return applyRate(a, b, dir);
    case "once":
      return original(a, b, dir);
    default:
      return { error: "mode" };
  }
}
