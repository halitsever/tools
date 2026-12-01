/** Hex and RGB colour conversion for the hex-to-rgb tool. Pure functions, so Node tests and the browser share them. */

/** CSS Color 4 allows 3, 4, 6 or 8 hex digits; a leading # or 0x is optional here because people paste both. */
export function parseHex(input) {
  const m = String(input ?? "").trim().match(/^(?:#|0x)?([0-9a-f]{3,8})$/i);
  if (!m || ![3, 4, 6, 8].includes(m[1].length)) return null;
  let h = m[1];
  if (h.length <= 4) h = [...h].map((d) => d + d).join("");
  const n = (i) => parseInt(h.slice(i, i + 2), 16);
  return { r: n(0), g: n(2), b: n(4), a: h.length === 8 ? n(6) / 255 : 1 };
}

const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));

/** One channel: a number from 0 to 255, or a percentage of 255. */
function channel(token) {
  const pct = token.endsWith("%");
  const v = Number(pct ? token.slice(0, -1) : token);
  if (!Number.isFinite(v)) return null;
  const x = pct ? (v / 100) * 255 : v;
  return x < 0 || x > 255 ? null : x;
}

function alpha(token) {
  if (token === undefined) return 1;
  const pct = token.endsWith("%");
  const v = Number(pct ? token.slice(0, -1) : token);
  if (!Number.isFinite(v)) return null;
  const a = pct ? v / 100 : v;
  return a < 0 || a > 1 ? null : a;
}

/** Accepts rgb(30, 144, 255), rgba(...), rgb(30 144 255 / 50%) and a bare "30, 144, 255". */
export function parseRgb(input) {
  const s = String(input ?? "").trim().toLowerCase();
  const inner = s.match(/^rgba?\((.*)\)$/)?.[1] ?? s;
  const parts = inner.split(/\s*[,/]\s*|\s+/).filter(Boolean);
  if (parts.length !== 3 && parts.length !== 4) return null;
  const [r, g, b] = parts.slice(0, 3).map(channel);
  const a = alpha(parts[3]);
  if ([r, g, b, a].some((v) => v === null)) return null;
  return { r: Math.round(r), g: Math.round(g), b: Math.round(b), a };
}

const hex2 = (n) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, "0");

/** Six digits for an opaque colour, eight when there is transparency. */
export function toHex({ r, g, b, a = 1 }, { upper = true } = {}) {
  const h = `#${hex2(r)}${hex2(g)}${hex2(b)}${a < 1 ? hex2(a * 255) : ""}`;
  return upper ? h.toUpperCase() : h;
}

/** Alpha to at most three decimals, the precision an 8-bit alpha channel can carry. */
export const roundAlpha = (a) => Math.round(a * 1000) / 1000;

export function toRgbString({ r, g, b, a = 1 }) {
  return a < 1 ? `rgba(${r}, ${g}, ${b}, ${roundAlpha(a)})` : `rgb(${r}, ${g}, ${b})`;
}

export function toHsl({ r, g, b, a = 1 }) {
  const [R, G, B] = [r, g, b].map((v) => v / 255);
  const max = Math.max(R, G, B);
  const min = Math.min(R, G, B);
  const l = (max + min) / 2;
  const d = max - min;
  let h = 0;
  let s = 0;
  if (d !== 0) {
    s = d / (1 - Math.abs(2 * l - 1));
    if (max === R) h = 60 * (((G - B) / d) % 6);
    else if (max === G) h = 60 * ((B - R) / d + 2);
    else h = 60 * ((R - G) / d + 4);
  }
  if (h < 0) h += 360;
  return { h: Math.round(h) % 360, s: Math.round(s * 100), l: Math.round(l * 100), a };
}

export function toHslString(color) {
  const { h, s, l, a } = toHsl(color);
  return a < 1 ? `hsla(${h}, ${s}%, ${l}%, ${roundAlpha(a)})` : `hsl(${h}, ${s}%, ${l}%)`;
}

/** The steps a person would take by hand: each pair of hex digits, read in base 16. */
export function hexSteps(input) {
  const c = parseHex(input);
  if (!c) return null;
  const full = toHex(c).slice(1);
  const pairs = full.match(/../g);
  return pairs.map((p) => {
    const [hi, lo] = [...p].map((d) => parseInt(d, 16));
    return { pair: p, hi, lo, value: hi * 16 + lo };
  });
}
