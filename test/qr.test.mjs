import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { encodeBytes, encodeText, utf8, byteCapacity, dataCodewords, versionFor, MAX_BYTES, LEVELS, alignmentPositions, rsGenerator, rsRemainder, formatBits, versionBits, svgPath, toSvg, sizeOf } from "../src/qr.js";
import { wifi, wifiEscape, tel, sms, email, vcard, vcardEscape, text, payload, cleanPhone, luminance, contrast, parseColor, pngLayout } from "../src/qr-payload.js";

/**
 * Matrices made by Nayuki's qrcodegen 1.8.0 (the reference for the mask choice too) and checked module for module against
 * node-qrcode 1.5.4 with the same mask; segno 1.6.6 joins in where it agrees (it writes 0x00 where the first pad codeword goes).
 */
const REFS = JSON.parse(readFileSync(new URL("./qr-reference.json", import.meta.url), "utf8"));

const rowsOf = (qr) => Array.from({ length: qr.size }, (_, y) => Array.from({ length: qr.size }, (_, x) => qr.modules[y * qr.size + x]).join(""));
const bytesOf = (ref) => (ref.text !== undefined ? utf8(ref.text) : Uint8Array.from({ length: ref.pattern.length }, (_, k) => (k * ref.pattern.mul + ref.pattern.add) & 255));

for (const ref of REFS) {
  test(`matches the reference matrix: ${ref.name}, level ${ref.level}, version ${ref.version}, mask ${ref.mask}`, () => {
    const qr = encodeBytes(bytesOf(ref), { level: ref.level, mask: ref.forced ? ref.mask : -1 });
    assert.equal(qr.version, ref.version);
    assert.equal(qr.mask, ref.mask);
    const rows = rowsOf(qr);
    if (ref.rows) assert.deepEqual(rows, ref.rows);
    else assert.equal(createHash("sha256").update(rows.join("\n")).digest("hex"), ref.sha256);
  });
}

test("the reference set covers every level, mask and the version info and 16-bit length cases", () => {
  assert.deepEqual([...new Set(REFS.map((r) => r.level))].sort(), ["H", "L", "M", "Q"]);
  assert.deepEqual([...new Set(REFS.map((r) => r.mask))].sort(), [0, 1, 2, 3, 4, 5, 6, 7]);
  assert.ok(REFS.some((r) => r.version >= 7 && r.version <= 9));
  assert.ok(REFS.some((r) => r.version === 40));
  assert.ok(REFS.some((r) => /[ğüşıöçİ]/.test(r.text ?? "")));
});

test("Reed-Solomon matches the well-known 1-M HELLO WORLD codewords", () => {
  const data = [32, 91, 11, 120, 209, 114, 220, 77, 67, 64, 236, 17, 236, 17, 236, 17];
  assert.deepEqual([...rsRemainder(data, rsGenerator(10))], [196, 35, 39, 119, 235, 215, 231, 226, 93, 23]);
  // x^7 generator: α^0, α^87, α^229, α^146, α^149, α^238, α^102, α^21 as field elements.
  assert.deepEqual([...rsGenerator(7)], [127, 122, 154, 164, 11, 68, 117]);
});

test("format and version bits match the tables in ISO/IEC 18004 annexes C and D", () => {
  assert.equal(formatBits("M", 0), 0b101010000010010);
  assert.equal(formatBits("L", 0), 0b111011111000100);
  assert.equal(formatBits("Q", 0), 0b011010101011111);
  assert.equal(formatBits("H", 7), 0b000100000111011);
  assert.equal(versionBits(7), 0b000111110010010100);
  assert.equal(versionBits(40), 0b101000110001101001);
});

test("alignment pattern centres", () => {
  assert.deepEqual(alignmentPositions(1), []);
  assert.deepEqual(alignmentPositions(2), [6, 18]);
  assert.deepEqual(alignmentPositions(7), [6, 22, 38]);
  assert.deepEqual(alignmentPositions(32), [6, 34, 60, 86, 112, 138]);
  assert.deepEqual(alignmentPositions(36), [6, 24, 50, 76, 102, 128, 154]);
  assert.deepEqual(alignmentPositions(40), [6, 30, 58, 86, 114, 142, 170]);
});

test("byte capacities match ISO/IEC 18004 table 7", () => {
  assert.deepEqual(LEVELS.map((l) => byteCapacity(1, l)), [17, 14, 11, 7]);
  assert.deepEqual(LEVELS.map((l) => byteCapacity(10, l)), [271, 213, 151, 119]);
  assert.deepEqual(MAX_BYTES, { L: 2953, M: 2331, Q: 1663, H: 1273 });
  assert.deepEqual(LEVELS.map((l) => dataCodewords(40, l)), [2956, 2334, 1666, 1276]);
  assert.equal(versionFor(14, "M"), 1);
  assert.equal(versionFor(15, "M"), 2);
  assert.equal(versionFor(2332, "M"), 0);
});

test("encodeText writes UTF-8, so a Turkish letter takes two bytes", () => {
  const qr = encodeText("ğ", { level: "M" });
  assert.equal(qr.bytes, 2);
  assert.equal(qr.capacity, 14);
  assert.equal(encodeText("ı".repeat(1166), { level: "M" }), null);
  assert.equal(encodeText("ı".repeat(1165), { level: "M" }).version, 40);
});

test("encodeBytes refuses bad levels and masks", () => {
  assert.throws(() => encodeBytes(utf8("x"), { level: "X" }), RangeError);
  assert.throws(() => encodeBytes(utf8("x"), { mask: 8 }), RangeError);
});

test("SVG output has one unit per module and a quiet zone", () => {
  const qr = encodeText("https://tools.halit.org/", { level: "M" });
  assert.equal(qr.size, sizeOf(2));
  const svg = toSvg(qr, { border: 4, dark: "#112233", light: "#ffffff", px: 512 });
  assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 33 33" width="512" height="512"/);
  assert.match(svg, /<rect width="33" height="33" fill="#ffffff"\/><path fill="#112233" d="M4 4h7v1h-7z/);
  // Every dark module is covered exactly once by the row runs.
  let area = 0;
  for (const [, w] of svgPath(qr).matchAll(/h(\d+)/g)) area += Number(w);
  assert.equal(area, qr.modules.reduce((a, b) => a + b, 0));
});

test("Wi-Fi payload escapes the five special characters and skips the password on open networks", () => {
  assert.equal(wifiEscape('a\\b;c,d:e"f'), 'a\\\\b\\;c\\,d\\:e\\"f');
  assert.deepEqual(wifi({ ssid: "Ev Ağı", password: "şifre;123", auth: "WPA" }), { text: "WIFI:T:WPA;S:Ev Ağı;P:şifre\\;123;;" });
  assert.deepEqual(wifi({ ssid: "Kafe", auth: "nopass", password: "ignored" }), { text: "WIFI:T:nopass;S:Kafe;;" });
  assert.deepEqual(wifi({ ssid: "Gizli", password: "12345", auth: "WEP", hidden: true }), { text: "WIFI:T:WEP;S:Gizli;P:12345;H:true;;" });
  assert.deepEqual(wifi({ ssid: "", password: "12345678" }), { error: "needSsid" });
  assert.deepEqual(wifi({ ssid: "x", password: "" }), { error: "needPassword" });
  assert.deepEqual(wifi({ ssid: "x", password: "1234567" }), { error: "badWpa" });
  assert.deepEqual(wifi({ ssid: "x", password: "a".repeat(64) }), { text: `WIFI:T:WPA;S:x;P:${"a".repeat(64)};;` });
  assert.deepEqual(wifi({ ssid: "x", password: "g".repeat(64) }), { error: "badWpa" });
});

test("phone numbers keep digits and a leading plus", () => {
  assert.equal(cleanPhone("+90 (532) 123-45.67"), "+905321234567");
  assert.equal(cleanPhone("0532 123 45 67"), "05321234567");
  assert.equal(cleanPhone("12"), null);
  assert.equal(cleanPhone("abc"), null);
  assert.deepEqual(tel({ phone: "0532 123 45 67" }), { text: "tel:05321234567" });
  assert.deepEqual(tel({ phone: " " }), { error: "needPhone" });
  assert.deepEqual(sms({ phone: "+90 532 123 45 67", message: "Saat 18:00'de" }), { text: "SMSTO:+905321234567:Saat 18:00'de" });
  assert.deepEqual(sms({ phone: "x1" }), { error: "badPhone" });
});

test("mailto percent-encodes subject and body as UTF-8 with CRLF line breaks", () => {
  assert.deepEqual(email({ to: "info@ornek.com", subject: "Sipariş & iade", body: "Merhaba,\nİyi günler" }), {
    text: "mailto:info@ornek.com?subject=Sipari%C5%9F%20%26%20iade&body=Merhaba%2C%0D%0A%C4%B0yi%20g%C3%BCnler",
  });
  assert.deepEqual(email({ to: "info@ornek.com" }), { text: "mailto:info@ornek.com" });
  assert.deepEqual(email({ to: "ornek.com" }), { error: "badEmail" });
  assert.deepEqual(email({ to: "" }), { error: "needEmail" });
});

test("vCard 3.0 escapes text values and needs a name and one way to reach the person", () => {
  assert.equal(vcardEscape("Örnek, Ltd.; Şube\\2\nKat 3"), "Örnek\\, Ltd.\\; Şube\\\\2\\nKat 3");
  assert.deepEqual(vcard({ first: "Ayşe", last: "Yılmaz", phone: "+90 532 123 45 67", mail: "ayse@ornek.com.tr", org: "Örnek, Ltd." }), {
    text: "BEGIN:VCARD\r\nVERSION:3.0\r\nN:Yılmaz;Ayşe;;;\r\nFN:Ayşe Yılmaz\r\nORG:Örnek\\, Ltd.\r\nTEL;TYPE=CELL:+905321234567\r\nEMAIL;TYPE=INTERNET:ayse@ornek.com.tr\r\nEND:VCARD",
  });
  assert.deepEqual(vcard({ org: "Kafe", phone: "0212 000 00 00" }), { text: "BEGIN:VCARD\r\nVERSION:3.0\r\nN:;;;;\r\nFN:Kafe\r\nORG:Kafe\r\nTEL;TYPE=CELL:02120000000\r\nEND:VCARD" });
  assert.deepEqual(vcard({ phone: "1234" }), { error: "needName" });
  assert.deepEqual(vcard({ first: "Ali" }), { error: "needContact" });
  assert.deepEqual(vcard({ first: "Ali", mail: "ali@" }), { error: "badEmail" });
});

test("payload dispatches by type", () => {
  assert.deepEqual(payload("text", { text: "merhaba" }), { text: "merhaba" });
  assert.deepEqual(text({ text: "" }), { error: "needText" });
  assert.throws(() => payload("logo", {}), RangeError);
});

test("colour check flags low contrast and light-on-dark codes", () => {
  assert.deepEqual(parseColor("#0f0"), [0, 255, 0]);
  assert.equal(parseColor("red"), null);
  assert.equal(luminance("#000000"), 0);
  assert.equal(luminance("#ffffff"), 1);
  assert.deepEqual(contrast("#000000", "#ffffff"), { gap: 1, inverted: false, low: false });
  assert.equal(contrast("#ffffff", "#000000").inverted, true);
  assert.equal(contrast("#ffd700", "#ffffff").low, true);
  assert.equal(contrast("#1e3a8a", "#ffffff").low, false);
  assert.equal(contrast("#777777", "#ffffff").low, false);
  assert.equal(contrast("#999999", "#ffffff").low, false);
  assert.equal(contrast("#cccccc", "#ffffff").low, true);
});

test("PNG layout uses whole pixels per module and puts the spare pixels in the quiet zone", () => {
  assert.deepEqual(pngLayout(25, 4, 1024), { scale: 31, offset: 124, px: 1024 });
  assert.deepEqual(pngLayout(21, 4, 29 * 8), { scale: 8, offset: 32, px: 232 });
  assert.deepEqual(pngLayout(177, 0, 177), { scale: 1, offset: 0, px: 177 });
  assert.equal(pngLayout(177, 4, 184), null);
});
