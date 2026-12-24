/** Course marks from a midterm and a final, on exact fractions from sayi.js. The final's share is whatever the midterm leaves of 100. */
import { frac, add, sub, mul, div, sign, cmp, ZERO, HUNDRED } from "./sayi.js";

const badMark = (x) => sign(x) < 0 || cmp(x, HUNDRED) > 0;

function check(marks, share) {
  if (marks.some(badMark)) return "mark";
  if (badMark(share)) return "share";
  return null;
}

export function courseMark(midterm, share, final) {
  const error = check([midterm, final], share);
  if (error) return { error };
  const finalShare = sub(HUNDRED, share);
  const fromMidterm = div(mul(midterm, share), HUNDRED);
  const fromFinal = div(mul(final, finalShare), HUNDRED);
  return { result: add(fromMidterm, fromFinal), finalShare, fromMidterm, fromFinal };
}

/** The lowest final mark that reaches `pass`, never below `floor`, the mark some schools require in the final itself. */
export function neededFinal(midterm, share, pass, floor = ZERO) {
  const error = check([midterm, pass, floor], share);
  if (error) return { error };
  const finalShare = sub(HUNDRED, share);
  const fromMidterm = div(mul(midterm, share), HUNDRED);
  const missing = sub(pass, fromMidterm);
  if (sign(finalShare) === 0) return { error: "noFinal" };
  const raw = div(mul(missing, HUNDRED), finalShare);
  const byFloor = cmp(raw, floor) < 0;
  const result = byFloor ? floor : raw;
  if (cmp(result, HUNDRED) > 0) return { error: "outOfReach", best: add(fromMidterm, finalShare) };
  return { result, raw, byFloor, finalShare, fromMidterm, whole: frac((result.n + result.d - 1n) / result.d) };
}
