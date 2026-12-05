/** What goes inside the QR code for each content type, the colour check and the PNG layout for the QR kod oluşturma page. */

export const TYPES = Object.freeze(["text", "wifi", "email", "tel", "sms", "vcard"]);
export const AUTHS = Object.freeze(["WPA", "WEP", "nopass"]);

/** The WIFI: format treats these five as syntax, so a backslash goes in front of each. */
export const wifiEscape = (s) => String(s).replace(/[\\;,:"]/g, (c) => `\\${c}`);

/** WPA keys are 8 to 63 characters, or exactly 64 hex digits for a raw key. */
const wpaKeyOk = (p) => (p.length >= 8 && p.length <= 63) || /^[0-9a-f]{64}$/i.test(p);

export function wifi({ ssid = "", password = "", auth = "WPA", hidden = false } = {}) {
  if (!ssid) return { error: "needSsid" };
  if (!AUTHS.includes(auth)) return { error: "badAuth" };
  if (auth !== "nopass" && !password) return { error: "needPassword" };
  if (auth === "WPA" && !wpaKeyOk(password)) return { error: "badWpa" };
  const pass = auth === "nopass" ? "" : `P:${wifiEscape(password)};`;
  return { text: `WIFI:T:${auth};S:${wifiEscape(ssid)};${pass}${hidden ? "H:true;" : ""};` };
}

/** Spaces, dashes, dots and brackets are only for reading; a dialler wants digits and an optional leading plus. */
export function cleanPhone(input) {
  const s = String(input).replace(/[\s\-.()\/]/g, "");
  return /^\+?\d{3,20}$/.test(s) ? s : null;
}

export function tel({ phone = "" } = {}) {
  if (!phone.trim()) return { error: "needPhone" };
  const n = cleanPhone(phone);
  return n ? { text: `tel:${n}` } : { error: "badPhone" };
}

export function sms({ phone = "", message = "" } = {}) {
  if (!phone.trim()) return { error: "needPhone" };
  const n = cleanPhone(phone);
  return n ? { text: `SMSTO:${n}:${message}` } : { error: "badPhone" };
}

const emailOk = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);

/** RFC 6068 mailto: the body takes CRLF line breaks, and both fields are percent-encoded as UTF-8. */
export function email({ to = "", subject = "", body = "" } = {}) {
  const addr = to.trim();
  if (!addr) return { error: "needEmail" };
  if (!emailOk(addr)) return { error: "badEmail" };
  const q = [];
  if (subject) q.push(`subject=${encodeURIComponent(subject)}`);
  if (body) q.push(`body=${encodeURIComponent(body.replace(/\r?\n/g, "\r\n"))}`);
  return { text: `mailto:${encodeURIComponent(addr).replace(/%40/g, "@")}${q.length ? `?${q.join("&")}` : ""}` };
}

/** vCard text values escape the backslash, comma and semicolon, and write line breaks as \n (RFC 2426 section 4). */
export const vcardEscape = (s) => String(s).replace(/[\\,;]/g, (c) => `\\${c}`).replace(/\r?\n/g, "\\n");

export function vcard({ first = "", last = "", phone = "", mail = "", org = "" } = {}) {
  const [f, l, p, m, o] = [first, last, phone, mail, org].map((s) => s.trim());
  if (!f && !l && !o) return { error: "needName" };
  if (!p && !m) return { error: "needContact" };
  if (m && !emailOk(m)) return { error: "badEmail" };
  const lines = ["BEGIN:VCARD", "VERSION:3.0", `N:${vcardEscape(l)};${vcardEscape(f)};;;`, `FN:${vcardEscape([f, l].filter(Boolean).join(" ") || o)}`];
  if (o) lines.push(`ORG:${vcardEscape(o)}`);
  if (p) lines.push(`TEL;TYPE=CELL:${cleanPhone(p) ?? vcardEscape(p)}`);
  if (m) lines.push(`EMAIL;TYPE=INTERNET:${vcardEscape(m)}`);
  lines.push("END:VCARD");
  return { text: lines.join("\r\n") };
}

export function text({ text: t = "" } = {}) {
  return t ? { text: t } : { error: "needText" };
}

/** The text a content type puts in the code, or the key of the message that explains what is missing. */
export function payload(type, fields) {
  const build = { text, wifi, email, tel, sms, vcard }[type];
  if (!build) throw new RangeError(`unknown content type ${type}`);
  return build(fields);
}

/** #rgb or #rrggbb to 0-255 channels, or null. */
export function parseColor(hex) {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(hex).trim());
  if (!m) return null;
  const h = m[1].length === 3 ? [...m[1]].map((c) => c + c).join("") : m[1];
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}

/** Relative luminance from 0 (black) to 1 (white), with the sRGB curve undone as in WCAG 2. */
export function luminance(hex) {
  const c = parseColor(hex);
  if (!c) return null;
  const [r, g, b] = c.map((v) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Below this luminance gap the page warns: 40% is where ISO/IEC 15415 grades symbol contrast C. */
export const MIN_CONTRAST = 0.4;

/**
 * How far apart the module and background colours are. Scanners look for dark modules on a light ground,
 * so a lighter foreground is flagged on its own even when the gap is large.
 */
export function contrast(fg, bg) {
  const a = luminance(fg);
  const b = luminance(bg);
  if (a === null || b === null) return null;
  const gap = Math.abs(b - a);
  return { gap, inverted: a > b, low: gap < MIN_CONTRAST };
}

/**
 * Whole pixels per module for a square PNG of `px` pixels, so every module has the same width.
 * Leftover pixels widen the quiet zone, split as evenly as possible. Null when a module would be under one pixel.
 */
export function pngLayout(size, border, px) {
  const units = size + border * 2;
  const scale = Math.floor(px / units);
  if (scale < 1) return null;
  const spare = px - scale * units;
  return { scale, offset: border * scale + Math.floor(spare / 2), px };
}
