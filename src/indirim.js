/** Discount arithmetic for the indirim hesaplama page, on exact fractions from sayi.js. Chained rates (20+10) apply one after the other. */
import { parsePercent, sub, mul, div, sign, cmp, HUNDRED } from "./sayi.js";

/** "20", "%20" or "20+10+5" as fractions, or null when any part is not a number. */
export function parseRates(input) {
  const parts = String(input ?? "").split("+").map((s) => parsePercent(s));
  return parts.every(Boolean) ? parts : null;
}

const checkRates = (rates) => (rates.some((r) => sign(r) < 0) ? "negativeRate" : rates.some((r) => cmp(r, HUNDRED) > 0) ? "over100" : null);

/** What is left after each rate, as fractions of one: 20+10 gives 0,8 and 0,9. */
const factors = (rates) => rates.map((r) => div(sub(HUNDRED, r), HUNDRED));

/** Single rate that does the same as the whole chain: 20+10 is 28. */
export const netRate = (rates) => sub(HUNDRED, factors(rates).reduce(mul, HUNDRED));

export function discounted(price, rates) {
  if (sign(price) < 0) return { error: "negativePrice" };
  const error = checkRates(rates);
  if (error) return { error };
  const f = factors(rates);
  const result = f.reduce(mul, price);
  return { result, amount: sub(price, result), net: netRate(rates), factors: f };
}

/** The discount between two prices as a percentage of the first. */
export function rateBetween(before, after) {
  if (sign(before) < 0 || sign(after) < 0) return { error: "negativePrice" };
  if (sign(before) === 0) return { error: "zeroPrice" };
  if (cmp(after, before) > 0) return { error: "raised" };
  const amount = sub(before, after);
  return { result: mul(div(amount, before), HUNDRED), amount };
}

export function beforeDiscount(price, rates) {
  if (sign(price) < 0) return { error: "negativePrice" };
  const error = checkRates(rates);
  if (error) return { error };
  if (rates.some((r) => cmp(r, HUNDRED) === 0)) return { error: "full" };
  const f = factors(rates);
  const result = f.reduce(div, price);
  return { result, amount: sub(result, price), net: netRate(rates), factors: f };
}
