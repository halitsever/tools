/**
 * Local browser check of _site/ at 1440 and 390 px, English and Turkish: every tool, options, language menu, layout, CSP.
 * Needs playwright-core and Chrome, which CI does not have: PLAYWRIGHT_CORE=<path> CHROME=<path> node scripts/browser-check.mjs [shots dir]
 * QR_DECODERS=<node_modules folder with jsqr and pngjs> also decodes the QR codes the page downloads.
 */
import { createServer } from "node:http";
import { readFile, mkdir } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";
import { upcoming } from "../src/kalan.js";
import { addDays as shiftDate } from "../src/yas.js";

const root = fileURLToPath(new URL("../_site/", import.meta.url));
const shots = process.argv[2] ?? "shots";
const pw = process.env.PLAYWRIGHT_CORE ?? `${process.env.HOME}/.cache/seo-cdp/node_modules/playwright-core/index.mjs`;
const { chromium } = await import(pathToFileURL(pw).href);
const decoders = {};
if (process.env.QR_DECODERS) {
  const req = createRequire(`${process.env.QR_DECODERS}/`);
  decoders.jsQR = req("jsqr").default ?? req("jsqr");
  decoders.PNG = req("pngjs").PNG;
}
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon", ".xml": "application/xml", ".txt": "text/plain", ".webmanifest": "application/manifest+json", ".woff2": "font/woff2" };

const server = createServer(async (req, res) => {
  let path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (path.endsWith("/")) path += "index.html";
  try {
    const body = await readFile(join(root, path));
    res.writeHead(200, { "content-type": TYPES[extname(path)] ?? "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404, { "content-type": TYPES[".html"] });
    res.end(await readFile(join(root, "404.html")));
  }
}).listen(0, "127.0.0.1");
await new Promise((r) => server.once("listening", r));
const base = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", headless: true });
await mkdir(shots, { recursive: true });
const failures = [];
const expect = (cond, msg) => {
  if (!cond) failures.push(msg);
};

const TOOL = { en: "/paste-without-formatting/", tr: "/tr/duz-metin-olarak-yapistir/" };
const COMPARE = { en: "/text-compare/", tr: "/tr/metin-karsilastirma/" };
const KDV = "/tr/kdv-hesaplama/";
const YAS = "/tr/yas-hesaplama/";
const YUZDE = "/tr/yuzde-hesaplama/";
const ORTALAMA = "/tr/ortalama-hesaplama/";
const INDIRIM = "/tr/indirim-hesaplama/";
const VIZE = "/tr/vize-final-hesaplama/";
const GUN = "/tr/gun-hesaplama/";
const ISG = "/tr/is-gunu-hesaplama/";
const KALAN = "/tr/kac-gun-kaldi/";
const SAAT = "/tr/saat-hesaplama/";
const KURA = "/tr/kura-cekme/";
const QR = "/tr/qr-kod-olusturma/";
const SIFRE = "/tr/sifre-olusturucu/";
const DAYS = "/days-between-dates/";
const LINES = "/remove-line-breaks/";
const HEX = "/hex-to-rgb/";
const CASE = { en: "/title-case-converter/", tr: "/tr/buyuk-kucuk-harf-cevirme/" };
const HOME = { en: "/", tr: "/tr/" };
const OTHER = ["/", "/tr/", "/missing-page"];

async function open(width, path, label, { colorScheme = "light" } = {}) {
  const context = await browser.newContext({ viewport: { width, height: width > 500 ? 900 : 844 }, deviceScaleFactor: width > 500 ? 1 : 2, colorScheme });
  await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: base });
  // The analytics beacon is stubbed so a local run never reports a page view.
  await context.route("https://static.cloudflareinsights.com/**", (r) => r.fulfill({ status: 200, contentType: "text/javascript", body: "" }));
  const page = await context.newPage();
  const errors = [];
  // Reported through a binding so violations on pages the menu test navigates away from still count.
  await page.exposeFunction("__cspReport", (v) => errors.push(`CSP ${v}`));
  await page.addInitScript(() => document.addEventListener("securitypolicyviolation", (e) => window.__cspReport(`${e.violatedDirective} ${e.blockedURI}`)));
  // The 404 page answers with status 404 on purpose, which Chrome logs as a failed resource.
  page.on("console", (m) => m.type() === "error" && !(path === "/missing-page" && /status of 404/.test(m.text())) && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(base + path, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow <= 0, `${label}: horizontal scroll ${overflow}px`);
  return { context, page, errors };
}

function finish(errors, label) {
  expect(errors.length === 0, `${label}: console errors or CSP violations ${errors.join(" | ")}`);
}

/** Opens, closes and follows the language menu; `pair` is where each language should lead. */
async function langMenu(page, label, lang, pair, shot) {
  const btn = page.locator(".lang-btn");
  const list = page.locator("#lang-list");
  expect((await btn.getAttribute("aria-controls")) === "lang-list", `${label}: aria-controls missing`);
  expect(!(await list.isVisible()), `${label}: menu open on load`);
  await btn.click();
  expect((await btn.getAttribute("aria-expanded")) === "true" && (await list.isVisible()), `${label}: menu did not open`);
  const links = await list.locator("a").evaluateAll((as) => as.map((a) => ({ lang: a.lang, href: a.getAttribute("href"), text: a.textContent, current: a.getAttribute("aria-current"), flag: !!a.querySelector("svg.flag"), tick: !!a.querySelector("svg.tick") })));
  expect(links.map((l) => l.text).join(",") === "English,Türkçe", `${label}: menu items ${links.map((l) => l.text)}`);
  for (const l of links) {
    expect(l.href === pair[l.lang], `${label}: ${l.lang} links to ${l.href}`);
    expect(l.flag, `${label}: ${l.lang} has no flag`);
    expect((l.current === "true") === (l.lang === lang) && l.tick === (l.lang === lang), `${label}: current marker wrong on ${l.lang}`);
  }
  const box = await list.boundingBox();
  const vw = page.viewportSize().width;
  expect(box.x >= 0 && box.x + box.width <= vw, `${label}: menu leaves the viewport`);
  if (shot) await page.screenshot({ path: shot });
  await page.mouse.click(5, 400);
  expect(!(await list.isVisible()) && (await btn.getAttribute("aria-expanded")) === "false", `${label}: outside click did not close`);
  await btn.click();
  await page.keyboard.press("Escape");
  expect(!(await list.isVisible()), `${label}: Escape did not close`);
  expect(await btn.evaluate((b) => b === document.activeElement), `${label}: Escape did not return focus`);
  await btn.click();
  const other = lang === "en" ? "tr" : "en";
  await Promise.all([page.waitForURL(base + pair[other]), list.locator(`a[lang="${other}"]`).click()]);
  await page.goBack({ waitUntil: "networkidle" });
  expect(!(await page.locator("#lang-list").isVisible()), `${label}: menu open after going back`);
}

const pasteEvent = (types) =>
  `(() => { const dt = new DataTransfer(); for (const [t, v] of Object.entries(${JSON.stringify(types)})) dt.setData(t, v);
  const src = document.getElementById("src"); src.focus();
  src.dispatchEvent(new ClipboardEvent("paste", { clipboardData: dt, bubbles: true, cancelable: true })); return document.getElementById("out").value; })()`;

for (const lang of ["en", "tr"]) {
  for (const width of [1440, 390]) {
    const label = `${lang} tool ${width}`;
    const { context, page, errors } = await open(width, TOOL[lang], label);

    expect((await page.locator(".quick-table tbody tr").count()) === 11, `${label}: shortcut table rows`);
    expect((await page.locator(".quick-table kbd").count()) > 20, `${label}: shortcut table keys`);
    const styled = '<meta charset="utf-8"><p style="font-family:Georgia;color:#c00;font-size:20px">Hello <b>bold</b> and <a href="https://example.com">a link</a>.</p><p>Second&nbsp;line\u200B here</p>';
    let out = await page.evaluate(pasteEvent({ "text/html": styled, "text/plain": "Hello bold and a link.\n\nSecond\u00A0line\u200B here" }));
    expect(out === "Hello bold and a link.\n\nSecond line here", `${label}: plain paste gave ${JSON.stringify(out)}`);
    expect(!/[<>]/.test(out), `${label}: output has markup`);

    await page.click("#clear");
    out = await page.evaluate(pasteEvent({ "text/html": '<h1 style="color:blue">Title</h1><ul><li>One</li><li>Two</li></ul><p>Line<br>break \u{1F680}</p>' }));
    expect(out === "Title\n\nOne\nTwo\n\nLine\nbreak \u{1F680}", `${label}: html-only paste gave ${JSON.stringify(out)}`);

    const counts = await page.textContent("#counts");
    expect(/^\d/.test(counts) && counts.includes("\u00B7"), `${label}: counts ${counts}`);

    await page.click("#copy");
    await page.waitForTimeout(150);
    const clip = await page.evaluate(() => navigator.clipboard.readText());
    expect(clip === out, `${label}: clipboard has ${JSON.stringify(clip)}`);
    expect((await page.getAttribute("#copy", "data-state")) === "copied", `${label}: no copied state`);
    if (width === 1440) await page.screenshot({ path: `${shots}/${lang}-tool-${width}-copied.png` });

    await page.uncheck('input[data-option="keepLineBreaks"]');
    out = await page.inputValue("#out");
    expect(out === "Title One Two Line break \u{1F680}", `${label}: one-line option gave ${JSON.stringify(out)}`);
    expect(await page.isDisabled('input[data-option="removeEmptyLines"]'), `${label}: removeEmptyLines not disabled`);
    await page.check('input[data-option="straightenQuotes"]');
    await page.reload({ waitUntil: "networkidle" });
    expect(!(await page.isChecked('input[data-option="keepLineBreaks"]')), `${label}: option not remembered`);
    expect(await page.isChecked('input[data-option="straightenQuotes"]'), `${label}: quote option not remembered`);
    await page.click("#reset");
    expect(await page.isChecked('input[data-option="keepLineBreaks"]'), `${label}: reset did not restore`);

    await page.evaluate(() => navigator.clipboard.writeText("\u201CFrom\u201D the\u00A0clipboard"));
    await page.click("#paste");
    await page.waitForTimeout(150);
    expect((await page.inputValue("#out")) === "\u201CFrom\u201D the clipboard", `${label}: paste button gave ${JSON.stringify(await page.inputValue("#out"))}`);

    await page.click("#clear");
    await page.keyboard.press("Tab");
    await page.screenshot({ path: `${shots}/${lang}-tool-${width}.png`, fullPage: true });
    await langMenu(page, label, lang, TOOL, null);
    finish(errors, label);
    await context.close();
  }
}

for (const lang of ["en", "tr"]) {
  for (const width of [1440, 390]) {
    const label = `${lang} compare ${width}`;
    const { context, page, errors } = await open(width, COMPARE[lang], label);
    const settle = () => page.waitForTimeout(250);
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: "networkidle" });
    expect((await page.locator("#result[data-state=empty]").count()) === 1, `${label}: no empty state`);

    if (width < 640) expect((await page.getAttribute('button[data-view="inline"]', "aria-pressed")) === "true", `${label}: phone does not start inline`);
    await page.click('button[data-view="split"]');
    await page.fill("#a", "Ship the beta on Friday\nand tell the team.\nKeep this line.\nOld last line");
    await page.fill("#b", "Ship the beta on Monday\nand tell the team.\nKeep this line.\nNew line here");
    await settle();
    expect((await page.locator("#result del").allTextContents()).join("|") === "Friday|Old last", `${label}: del ${await page.locator("#result del").allTextContents()}`);
    expect((await page.locator("#result ins").allTextContents()).join("|") === "Monday|New| here", `${label}: ins ${await page.locator("#result ins").allTextContents()}`);
    expect((await page.locator("#result tr.change").count()) === 2, `${label}: change rows`);
    expect(/2/.test(await page.textContent("#summary")), `${label}: summary ${await page.textContent("#summary")}`);
    expect((await page.locator("#result svg.sign").count()) === 4, `${label}: sign icons`);

    if (width === 1440) await page.screenshot({ path: `${shots}/${lang}-compare-${width}-split.png` });
    await page.click('button[data-view="inline"]');
    expect((await page.locator("#result table.inline tr.delete").count()) === 2 && (await page.locator("#result table.inline tr.insert").count()) === 2, `${label}: inline rows`);
    expect((await page.getAttribute('button[data-view="inline"]', "aria-pressed")) === "true", `${label}: inline not pressed`);
    await page.click('button[data-view="split"]');

    await page.fill("#a", "İSTANBUL  ILIK\nhello");
    await page.fill("#b", "istanbul ılık \nHELLO");
    await settle();
    await page.check('input[data-option="ignoreCase"]');
    await page.check('input[data-option="ignoreWhitespace"]');
    const same = await page.getAttribute("#result", "data-state");
    // the Turkish locale folds I to ı; the English page folds it to i, so only the second line matches there
    if (lang === "tr") expect(same === "identical", `${label}: Turkish case folding gave ${same}`);
    else expect((await page.locator("#result tr.change").count()) === 1, `${label}: English case folding`);
    await page.reload({ waitUntil: "networkidle" });
    expect(await page.isChecked('input[data-option="ignoreCase"]'), `${label}: option not remembered`);
    expect((await page.getAttribute('button[data-view="split"]', "aria-pressed")) === "true", `${label}: view not remembered`);

    const long = Array.from({ length: 30 }, (_, i) => `line ${i + 1}`);
    const edited = [...long];
    edited[14] = "line fifteen";
    await page.fill("#a", long.join("\n"));
    await page.fill("#b", edited.join("\n"));
    await page.check('input[data-option="hideUnchanged"]');
    await settle();
    const skips = await page.locator("#result tr.skip").allTextContents();
    expect(skips.length === 2 && skips.every((t) => /11/.test(t) || /12/.test(t)), `${label}: skip rows ${skips}`);
    await page.uncheck('input[data-option="hideUnchanged"]');
    await page.click('button[data-view="split"]');

    await page.click("#swap");
    await settle();
    expect((await page.inputValue("#a")).includes("line fifteen"), `${label}: swap failed`);

    await page.setInputFiles('input[data-file="b"]', { name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("from a file\n") });
    await settle();
    expect((await page.inputValue("#b")) === "from a file\n", `${label}: file open gave ${JSON.stringify(await page.inputValue("#b"))}`);

    await page.click('button[data-clear="a"]');
    await page.click('button[data-clear="b"]');
    await page.uncheck('input[data-option="ignoreCase"]');
    await page.uncheck('input[data-option="ignoreWhitespace"]');
    await page.fill("#a", "The quick brown fox\njumps over\nthe lazy dog.");
    await page.fill("#b", "The quick red fox\njumps over\nthe lazy dog.\nA new line.");
    await settle();
    await page.screenshot({ path: `${shots}/${lang}-compare-${width}.png`, fullPage: true });
    await langMenu(page, label, lang, COMPARE, null);
    finish(errors, label);
    await context.close();
  }
}

for (const width of [1440, 390]) {
  const label = `kdv ${width}`;
  const { context, page, errors } = await open(width, KDV, label);
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "networkidle" });
  const val = (id) => page.textContent(`#${id}`);
  const pick = (name, value) => page.locator(`input[name="${name}"][value="${value}"]`).check({ force: true });

  await page.fill("#amount", "1.000");
  expect((await val("vat")) === "200,00 TL" && (await val("gross")) === "1.200,00 TL", `${label}: hariç gave ${await val("vat")} ${await val("gross")}`);
  await pick("mode", "inclusive");
  await page.fill("#amount", "1.200,00");
  expect((await val("net")) === "1.000,00 TL" && (await val("vat")) === "200,00 TL", `${label}: dahil gave ${await val("net")}`);
  await pick("rate", "10");
  expect((await val("net")) === "1.090,91 TL" && (await val("vat-label")) === "KDV (%10)", `${label}: %10 gave ${await val("net")}`);
  await pick("rate", "1");
  expect((await val("net")) === "1.188,12 TL", `${label}: %1 gave ${await val("net")}`);
  await pick("mode", "vat");
  await pick("rate", "20");
  await page.fill("#amount", "200");
  expect((await val("net")) === "1.000,00 TL", `${label}: vat mode gave ${await val("net")}`);

  await pick("mode", "exclusive");
  await page.fill("#amount", "10.000");
  await page.selectOption("#withholding", "9");
  expect(await page.isVisible(".kdv-withheld"), `${label}: withholding rows hidden`);
  expect((await val("withheld")) === "1.800,00 TL" && (await val("to-seller")) === "200,00 TL" && (await val("payable")) === "10.200,00 TL", `${label}: tevkifat gave ${await val("withheld")} ${await val("payable")}`);
  expect((await page.textContent("#formula")).includes("9/10"), `${label}: formula missing tevkifat`);
  expect((await page.textContent("#status")).includes("12.000 TL"), `${label}: no notice at the withholding floor`);
  await page.screenshot({ path: `${shots}/tr-kdv-sinir-${width}.png` });
  await page.fill("#amount", "20.000");
  expect((await page.textContent("#status")) === "" && (await val("withheld")) === "3.600,00 TL", `${label}: notice stays above the floor`);
  expect((await page.locator(".kod-table tbody tr").count()) === 27, `${label}: code table incomplete`);
  await page.fill("#amount", "10.000");

  await pick("rate", "other");
  expect(await page.isVisible("#rate"), `${label}: custom rate hidden`);
  await page.fill("#rate", "18");
  expect((await val("vat")) === "1.800,00 TL", `${label}: custom 18 gave ${await val("vat")}`);
  await page.fill("#amount", "12,345");
  expect((await page.textContent("#status")).length > 10 && (await val("vat")) === "-", `${label}: bad amount not reported`);
  await page.reload({ waitUntil: "networkidle" });
  expect(await page.isChecked('input[name="rate"][value="other"]'), `${label}: rate not remembered`);
  expect((await page.inputValue("#withholding")) === "9", `${label}: withholding not remembered`);
  expect((await page.inputValue("#amount")) === "", `${label}: amount was kept`);

  await pick("rate", "20");
  await page.selectOption("#withholding", "0");
  await page.fill("#amount", "1.250,50");
  await page.screenshot({ path: `${shots}/tr-kdv-${width}.png`, fullPage: true });
  await langMenu(page, label, "tr", { en: "/", tr: KDV }, null);
  finish(errors, label);
  await context.close();
}

for (const width of [1440, 390]) {
  const label = `yas ${width}`;
  const { context, page, errors } = await open(width, YAS, label);
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "networkidle" });
  const val = (id) => page.textContent(`#${id}`);
  const pick = (name, value) => page.locator(`input[name="${name}"][value="${value}"]`).check({ force: true });
  const setDate = async (p, d, m, y) => {
    await page.fill(`#${p}-d`, d);
    await page.selectOption(`#${p}-m`, m);
    await page.fill(`#${p}-y`, y);
  };

  expect(!(await page.isVisible("#target-fields")) && !(await page.isVisible("#rule-field")), `${label}: optional fields shown on load`);
  expect((await page.textContent("#today-hint")).startsWith("Bugün: "), `${label}: no today hint`);
  await setDate("birth", "15", "5", "1990");
  await pick("on", "other");
  expect(await page.isVisible("#target-fields"), `${label}: target fields hidden`);
  expect((await page.inputValue("#target-y")).length === 4, `${label}: target not prefilled with today`);
  await setDate("target", "30", "7", "2026");
  expect((await val("age")) === "36 yıl 2 ay 15 gün", `${label}: age gave ${await val("age")}`);
  expect((await val("age-sub")) === "37 yaşından gün alıyor.", `${label}: sub gave ${await val("age-sub")}`);
  expect((await val("born")) === "Salı", `${label}: weekday gave ${await val("born")}`);
  expect((await val("next")) === "15 Mayıs 2027, Cumartesi (37 yaş)", `${label}: next gave ${await val("next")}`);
  expect((await val("left")) === "289 gün", `${label}: left gave ${await val("left")}`);
  expect((await val("days")) === "13.225 gün" && (await val("weeks")) === "1.889 hafta 2 gün" && (await val("months")) === "434 ay 15 gün", `${label}: totals gave ${await val("days")} ${await val("weeks")} ${await val("months")}`);
  expect((await val("day10000")) === "30 Eylül 2017, Cumartesi", `${label}: 10.000 gave ${await val("day10000")}`);
  expect((await val("milestone-label")) === "14.000. gün", `${label}: milestone label ${await val("milestone-label")}`);
  expect((await val("formula")).includes("15 Mayıs 1990 + 36 yıl 2 ay = 15 Temmuz 2026"), `${label}: formula ${await val("formula")}`);
  expect(!(await page.isVisible("#rule-field")), `${label}: rule shown for a normal birthday`);

  await page.fill("#birth-d", "29.02.2000");
  expect((await page.inputValue("#birth-d")) === "29" && (await page.inputValue("#birth-m")) === "2" && (await page.inputValue("#birth-y")) === "2000", `${label}: pasted date not spread`);
  await page.fill("#target-d", "28.02.2027");
  expect(await page.isVisible("#rule-field"), `${label}: rule hidden for 29 February`);
  expect((await val("age")) === "27 yıl 0 ay 0 gün" && (await val("age-sub")).startsWith("Doğum günü"), `${label}: 29 Feb end gave ${await val("age")}`);
  await pick("rule", "next");
  expect((await val("age")) === "26 yıl 11 ay 30 gün" && (await val("left")) === "1 gün", `${label}: 29 Feb next gave ${await val("age")} ${await val("left")}`);

  await setDate("birth", "31", "2", "2023");
  expect((await val("status")).includes("28 gün") && (await val("age")) === "-", `${label}: 31 Feb gave ${await val("status")}`);
  await setDate("birth", "1", "1", "2030");
  expect((await val("status")).includes("önce olamaz"), `${label}: future birth gave ${await val("status")}`);

  await page.reload({ waitUntil: "networkidle" });
  expect(await page.isChecked('input[name="rule"][value="next"]'), `${label}: rule not remembered`);
  expect((await page.inputValue("#birth-d")) === "" && (await page.inputValue("#birth-y")) === "", `${label}: birth date was kept`);
  const now = await page.evaluate(() => [new Date().getDate(), new Date().getMonth() + 1, new Date().getFullYear()]);
  await setDate("birth", String(now[0]), String(now[1]), String(now[2] - 30));
  expect((await val("age")) === "30 yıl 0 ay 0 gün" && (await val("age-sub")) === "Doğum günü: 30 yaşını tam dolduruyor.", `${label}: birthday today gave ${await val("age")} ${await val("age-sub")}`);

  const table = await page.evaluate(() => {
    const t = document.getElementById("yas-tablo");
    const wrap = t.closest(".found-wrap");
    return { year: Number(t.dataset.year), y1990: t.querySelector('td[data-born="1990"]').textContent, fits: wrap.scrollWidth <= wrap.clientWidth };
  });
  expect(table.year === now[2] && table.y1990 === String(now[2] - 1990), `${label}: age table gave ${JSON.stringify(table)}`);
  expect(table.fits, `${label}: age table scrolls sideways`);

  await setDate("birth", "15", "5", "1990");
  await page.screenshot({ path: `${shots}/tr-yas-${width}.png`, fullPage: true });
  await langMenu(page, label, "tr", { en: "/", tr: YAS }, null);
  finish(errors, label);
  await context.close();
}

for (const width of [1440, 390]) {
  const label = `days ${width}`;
  const { context, page, errors } = await open(width, DAYS, label);
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "networkidle" });
  const val = (id) => page.textContent(`#${id}`);
  const setDate = async (p, m, d, y) => {
    await page.selectOption(`#${p}-m`, m);
    await page.fill(`#${p}-d`, d);
    await page.fill(`#${p}-y`, y);
  };
  const now = await page.evaluate(() => [new Date().getMonth() + 1, new Date().getDate(), new Date().getFullYear()]);

  expect((await page.inputValue("#end-y")) === String(now[2]) && (await page.inputValue("#end-m")) === String(now[0]), `${label}: end date not prefilled with today`);
  expect((await val("ymd")) === "-" && (await val("status")) === "Enter the start date too.", `${label}: empty start gave ${await val("ymd")} ${await val("status")}`);
  await setDate("start", "5", "15", "1990");
  await setDate("end", "7", "30", "2026");
  expect((await val("ymd")) === "36 years, 2 months, 15 days", `${label}: ymd gave ${await val("ymd")}`);
  expect((await val("range")) === "From Tuesday, May 15, 1990 to Thursday, July 30, 2026, end date not counted.", `${label}: range gave ${await val("range")}`);
  expect((await val("days")) === "13,225 days" && (await val("weeks")) === "1,889 weeks, 2 days" && (await val("months")) === "434 months, 15 days", `${label}: totals gave ${await val("days")} ${await val("weeks")} ${await val("months")}`);
  expect((await val("weekdays")) === "9,447 days" && (await val("weekend")) === "3,778 days", `${label}: weekdays gave ${await val("weekdays")} ${await val("weekend")}`);
  expect((await val("formula")).includes("May 15, 1990 + 36 years 2 months = July 15, 2026"), `${label}: formula ${await val("formula")}`);

  await page.fill("#start-d", "2026-12-31");
  await page.fill("#end-d", "January 1, 2026");
  expect((await page.inputValue("#start-m")) === "12" && (await page.inputValue("#start-d")) === "31" && (await page.inputValue("#end-y")) === "2026", `${label}: pasted dates not spread`);
  expect((await val("ymd")) === "0 years, 11 months, 30 days" && (await val("days")) === "364 days" && (await val("status")).includes("swapped"), `${label}: swapped year gave ${await val("ymd")} ${await val("status")}`);
  await page.check("#include-end");
  expect((await val("ymd")) === "1 year, 0 months, 0 days" && (await val("days")) === "365 days" && (await val("weekdays")) === "261 days", `${label}: included end gave ${await val("ymd")} ${await val("days")} ${await val("weekdays")}`);
  expect((await val("formula")).includes("January 1, 2027 (the day after the end date)"), `${label}: formula with end ${await val("formula")}`);

  await setDate("start", "2", "29", "2024");
  await setDate("end", "2", "28", "2025");
  expect((await val("ymd")) === "1 year, 0 months, 1 day" && (await val("days")) === "366 days", `${label}: leap day gave ${await val("ymd")} ${await val("days")}`);
  await page.uncheck("#include-end");
  expect((await val("ymd")) === "1 year, 0 months, 0 days" && (await val("days")) === "365 days", `${label}: leap day without end gave ${await val("ymd")} ${await val("days")}`);
  await setDate("start", "2", "29", "2023");
  expect((await val("status")).includes("has 28 days") && (await val("ymd")) === "-", `${label}: 29 Feb 2023 gave ${await val("status")}`);
  await setDate("start", "11", "30", "2026");
  await setDate("end", "11", "30", "2026");
  expect((await val("ymd")) === "0 years, 0 months, 0 days" && (await val("days")) === "0 days", `${label}: same day gave ${await val("days")}`);
  await setDate("end", "1", "1", "0001");
  expect((await val("days")) === "739,949 days", `${label}: year 1 gave ${await val("days")}`);
  await setDate("end", "12", "31", "9999");
  await page.check("#include-end");
  expect((await val("status")).includes("between the years 1 and 9999"), `${label}: past 9999 gave ${await val("status")}`);

  await page.reload({ waitUntil: "networkidle" });
  expect(await page.isChecked("#include-end"), `${label}: include end not remembered`);
  expect((await page.inputValue("#start-d")) === "" && (await page.inputValue("#start-y")) === "", `${label}: start date was kept`);
  await page.uncheck("#include-end");
  await setDate("start", "1", "1", "2000");
  await page.click('[data-today="start"]');
  expect((await page.inputValue("#start-y")) === String(now[2]) && (await val("days")) === "0 days", `${label}: today button gave ${await val("days")}`);

  expect((await page.inputValue("#base-y")) === String(now[2]) && (await page.inputValue("#base-m")) === String(now[0]), `${label}: base date not prefilled with today`);
  await setDate("base", "12", "1", "2026");
  await page.fill("#shift-days", "90");
  expect((await val("shift-out")) === "March 1, 2027" && (await val("shift-sub")) === "Monday", `${label}: add gave ${await val("shift-out")} ${await val("shift-sub")}`);
  expect((await val("shift-formula")) === "December 1, 2026 + 90 days = March 1, 2027", `${label}: add formula ${await val("shift-formula")}`);
  await page.locator('label:has(input[name="op"][value="sub"]) span').click();
  await page.fill("#shift-days", "30");
  expect((await val("shift-out")) === "November 1, 2026" && (await val("shift-formula")).includes("- 30 days"), `${label}: sub gave ${await val("shift-out")}`);
  await page.fill("#shift-days", "abc");
  expect((await val("shift-out")) === "-" && (await val("shift-status")).length > 10, `${label}: bad shift not reported`);
  await page.reload({ waitUntil: "networkidle" });
  expect(await page.isChecked('input[name="op"][value="sub"]'), `${label}: op not remembered`);
  await page.locator('label:has(input[name="op"][value="add"]) span').click();
  expect((await page.locator("#offsets tr[data-n]").count()) === 10, `${label}: offset table rows missing`);
  const todayLong = await page.evaluate(() => new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" }));
  expect((await page.textContent("#offsets caption")).includes(todayLong), `${label}: offset table not counted from today (${todayLong})`);

  await setDate("start", "5", "15", "1990");
  await setDate("end", "7", "30", "2026");
  await page.fill("#shift-days", "90");
  await page.screenshot({ path: `${shots}/en-days-${width}.png`, fullPage: true });
  await langMenu(page, label, "en", { en: DAYS, tr: GUN }, null);
  finish(errors, label);
  await context.close();
}

for (const width of [1440, 390]) {
  const label = `en lines ${width}`;
  const { context, page, errors } = await open(width, LINES, label);
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "networkidle" });
  const out = () => page.inputValue("#out");
  await page.fill("#src", "The quick brown fox  \r\njumps over the lazy\r\ndog.\r\n\r\n  A second exam-\nple paragraph.");
  expect((await out()) === "The quick brown fox jumps over the lazy dog.\n\nA second exam- ple paragraph.", `${label}: default gave ${JSON.stringify(await out())}`);
  expect((await page.textContent("#counts")).startsWith("3 line breaks removed"), `${label}: counts ${await page.textContent("#counts")}`);
  await page.check('input[data-option="joinHyphens"]');
  expect((await out()).endsWith("A second example paragraph."), `${label}: hyphen option gave ${JSON.stringify(await out())}`);
  await page.click('label:has(input[name="mode"][value="all"])');
  expect(!(await out()).includes("\n"), `${label}: remove all left a break`);
  await page.fill("#src", "apples\npears\nplums");
  await page.click('label:has(input[name="joiner"][value="comma"])');
  expect((await out()) === "apples, pears, plums", `${label}: comma gave ${JSON.stringify(await out())}`);
  expect(await page.isHidden("#custom-field"), `${label}: custom field shown`);
  await page.click('label:has(input[name="joiner"][value="custom"])');
  expect(await page.isVisible("#custom-field"), `${label}: custom field hidden`);
  expect((await out()) === "apples | pears | plums", `${label}: custom default gave ${JSON.stringify(await out())}`);
  await page.fill("#custom", "; ");
  expect((await out()) === "apples; pears; plums", `${label}: custom gave ${JSON.stringify(await out())}`);
  await page.click('label:has(input[name="joiner"][value="none"])');
  expect((await out()) === "applespearsplums", `${label}: nothing gave ${JSON.stringify(await out())}`);

  await page.click("#copy");
  await page.waitForTimeout(150);
  expect((await page.evaluate(() => navigator.clipboard.readText())) === "applespearsplums", `${label}: clipboard`);
  await page.reload({ waitUntil: "networkidle" });
  expect(await page.isChecked('input[name="mode"][value="all"]'), `${label}: mode not remembered`);
  expect(await page.isChecked('input[name="joiner"][value="none"]') && (await page.inputValue("#custom")) === "; ", `${label}: joiner not remembered`);
  expect((await page.inputValue("#src")) === "", `${label}: text was stored`);
  await page.click("#reset");
  expect(await page.isChecked('input[name="mode"][value="paragraphs"]') && await page.isChecked('input[name="joiner"][value="space"]') && !(await page.isChecked('input[data-option="joinHyphens"]')), `${label}: reset did not restore`);

  await page.evaluate(() => navigator.clipboard.writeText("one\ntwo\n\nthree"));
  await page.click("#paste");
  await page.waitForTimeout(150);
  expect((await out()) === "one two\n\nthree", `${label}: paste button gave ${JSON.stringify(await out())}`);
  await page.screenshot({ path: `${shots}/en-lines-${width}.png`, fullPage: true });
  await langMenu(page, label, "en", { en: LINES, tr: "/tr/" }, null);
  finish(errors, label);
  await context.close();
}

for (const lang of ["en", "tr"]) {
  for (const width of [1440, 390]) {
    const label = `${lang} case ${width}`;
    const { context, page, errors } = await open(width, CASE[lang], label);
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: "networkidle" });
    const out = () => page.inputValue("#out");
    const mode = (m) => page.click(`label:has(input[name="mode"][value="${m}"])`);
    expect(await page.isChecked(`input[name="mode"][value="${lang === "en" ? "title" : "upper"}"]`), `${label}: wrong default mode`);
    expect((await page.isChecked('input[data-option="turkish"]')) === (lang === "tr"), `${label}: wrong Turkish default`);
    expect(await page.isChecked('input[data-option="keepMixed"]'), `${label}: keep acronyms off`);
    await page.fill("#src", "istanbul ılık bir gün");
    if (lang === "tr") expect((await out()) === "İSTANBUL ILIK BİR GÜN", `${label}: upper gave ${await out()}`);
    else expect((await out()) === "Istanbul Ilık Bir Gün", `${label}: English title gave ${await out()}`);
    await mode("lower");
    await page.fill("#src", "İSTANBUL IŞIK");
    expect((await out()) === (lang === "tr" ? "istanbul ışık" : "istanbul işik"), `${label}: lower gave ${await out()}`);
    await page.click('input[data-option="turkish"]');
    expect((await out()) === (lang === "tr" ? "istanbul işik" : "istanbul ışık"), `${label}: Turkish toggle gave ${await out()}`);
    await page.click('input[data-option="turkish"]');
    await mode("title");
    await page.fill("#src", lang === "tr" ? "suç ve ceza\nleyla ile mecnun" : "the lord of the rings: a NASA story\nself-report measures");
    const want = lang === "tr" ? "Suç ve Ceza\nLeyla ile Mecnun" : "The Lord of the Rings: A NASA Story\nSelf-Report Measures";
    expect((await out()) === want, `${label}: title gave ${JSON.stringify(await out())}`);
    await page.uncheck('input[data-option="keepMixed"]');
    if (lang === "en") expect((await out()).includes("A Nasa Story"), `${label}: keep acronyms off gave ${await out()}`);
    await mode("sentence");
    await page.fill("#src", "HELLO THERE. HOW ARE YOU?");
    expect((await out()) === "Hello there. How are you?", `${label}: sentence gave ${await out()}`);
    await mode("capitalize");
    expect((await out()) === "Hello There. How Are You?", `${label}: capitalize gave ${await out()}`);
    await page.click("#copy");
    await page.waitForTimeout(150);
    expect((await page.evaluate(() => navigator.clipboard.readText())) === "Hello There. How Are You?", `${label}: clipboard`);
    await page.reload({ waitUntil: "networkidle" });
    expect(await page.isChecked('input[name="mode"][value="capitalize"]'), `${label}: mode not remembered`);
    expect(!(await page.isChecked('input[data-option="keepMixed"]')), `${label}: option not remembered`);
    expect((await page.inputValue("#src")) === "", `${label}: text was stored`);
    await page.click("#reset");
    expect(await page.isChecked('input[data-option="keepMixed"]'), `${label}: reset did not restore`);
    await page.evaluate(() => navigator.clipboard.writeText("iyi günler"));
    await page.click("#paste");
    await page.waitForTimeout(150);
    expect((await out()) === (lang === "tr" ? "İYİ GÜNLER" : "Iyi Günler"), `${label}: paste button gave ${await out()}`);
    await page.screenshot({ path: `${shots}/${lang}-case-${width}.png`, fullPage: true });
    await langMenu(page, label, lang, CASE, null);
    finish(errors, label);
    await context.close();
  }
}

for (const width of [1440, 390]) {
  const label = `en hex ${width}`;
  const { context, page, errors } = await open(width, HEX, label);
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "networkidle" });
  const txt = (id) => page.textContent(`#${id}`);
  expect((await page.inputValue("#hex")).toUpperCase() === "#1E90FF" && (await txt("out-rgb")) === "rgb(30, 144, 255)", `${label}: default gave ${await txt("out-rgb")}`);
  expect((await txt("formula")).includes("1E = 1 \u00D7 16 + 14 = 30"), `${label}: formula ${await txt("formula")}`);
  expect((await page.evaluate(() => getComputedStyle(document.getElementById("swatch")).backgroundColor)) === "rgb(30, 144, 255)", `${label}: swatch not painted`);
  await page.fill("#hex", "0f8");
  expect((await txt("out-hex")) === "#00FF88" && (await page.inputValue("#rgb")) === "rgb(0, 255, 136)", `${label}: short hex gave ${await txt("out-hex")}`);
  await page.fill("#hex", "#0000ffcc");
  expect((await txt("out-rgb")) === "rgba(0, 0, 255, 0.8)" && (await txt("out-hsl")) === "hsla(240, 100%, 50%, 0.8)", `${label}: alpha gave ${await txt("out-rgb")} ${await txt("out-hsl")}`);
  expect((await txt("formula")).includes("A: CC"), `${label}: alpha formula ${await txt("formula")}`);
  await page.fill("#hex", "#12345");
  expect((await txt("status")).includes("3, 4, 6 or 8 digits"), `${label}: bad hex status ${await txt("status")}`);
  await page.fill("#rgb", "rgb(255 0 0 / 50%)");
  expect((await page.inputValue("#hex")) === "#FF000080" && (await txt("status")) === "", `${label}: rgb gave ${await page.inputValue("#hex")}`);
  await page.fill("#rgb", "300, 0, 0");
  expect((await txt("status")).includes("0 to 255"), `${label}: bad rgb status ${await txt("status")}`);
  await page.fill("#rgb", "5, 10, 15");
  expect((await page.inputValue("#hex")) === "#050A0F", `${label}: padding gave ${await page.inputValue("#hex")}`);
  await page.check("#lower");
  expect((await txt("out-hex")) === "#050a0f" && (await page.inputValue("#hex")) === "#050a0f", `${label}: lowercase gave ${await txt("out-hex")}`);
  await page.locator("#picker").evaluate((el) => { el.value = "#ff8800"; el.dispatchEvent(new Event("input", { bubbles: true })); });
  expect((await page.inputValue("#hex")) === "#ff8800" && (await txt("out-rgb")) === "rgb(255, 136, 0)", `${label}: picker gave ${await page.inputValue("#hex")}`);
  await page.click('[data-copy="out-rgb"]');
  await page.waitForTimeout(150);
  expect((await page.evaluate(() => navigator.clipboard.readText())) === "rgb(255, 136, 0)", `${label}: copy`);
  await page.fill("#hex", "");
  expect((await txt("out-hex")) === "-", `${label}: empty input kept a result`);
  await page.reload({ waitUntil: "networkidle" });
  expect(await page.isChecked("#lower"), `${label}: lowercase not remembered`);
  await page.screenshot({ path: `${shots}/en-hex-${width}.png`, fullPage: true });
  await langMenu(page, label, "en", { en: HEX, tr: "/tr/" }, null);
  finish(errors, label);
  await context.close();
}

const INVISIBLE = { en: "/invisible-character/", tr: "/tr/gorunmez-harf/" };
const tagText = (s) => [...s].map((c) => String.fromCodePoint(0xe0000 + c.charCodeAt(0))).join("");
for (const lang of ["en", "tr"]) {
  for (const width of [1440, 390]) {
    const label = `${lang} invisible ${width}`;
    const { context, page, errors } = await open(width, INVISIBLE[lang], label);
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: "networkidle" });
    const cards = await page.locator(".blank-card").evaluateAll((els) => els.map((el) => ({ cp: Number(el.querySelector(".blank-copy").dataset.cp), glyph: el.querySelector(".glyph").textContent.codePointAt(0), hex: el.querySelector(".blank-cp").textContent })));
    expect(cards.length === 15 && cards.every((c) => c.cp === c.glyph && c.hex === "U+" + c.cp.toString(16).toUpperCase().padStart(4, "0")), `${label}: cards ${JSON.stringify(cards.slice(0, 3))}`);
    expect(cards[0].cp === 0x3164 && cards[1].cp === 0x2800, `${label}: card order`);
    await page.fill("#times", "3");
    await page.click('.blank-copy[data-cp="12644"]');
    await page.waitForTimeout(150);
    expect((await page.evaluate(() => navigator.clipboard.readText())) === "\u3164\u3164\u3164", `${label}: copy x3`);
    expect((await page.textContent("#copy-status")).includes("U+3164"), `${label}: copy status ${await page.textContent("#copy-status")}`);
    await page.fill("#times", "5000");
    await page.locator("#times").dispatchEvent("change");
    expect((await page.inputValue("#times")) === "1000", `${label}: times not capped`);
    await page.fill("#times", "1");
    await page.click('.blank-copy[data-cp="8203"]');
    await page.waitForTimeout(150);
    expect((await page.evaluate(() => navigator.clipboard.readText())) === "\u200B", `${label}: copy zwsp`);
    expect((await page.textContent("#reveal")).length > 10 && (await page.locator("#found-wrap").isHidden()), `${label}: empty state`);
    const dirty = "pass\u200Bword\u00A0here \u{1F468}\u200D\u{1F469}" + tagText("hi") + "\u2028end";
    await page.fill("#src", dirty);
    expect((await page.inputValue("#out")) === "password here \u{1F468}\u200D\u{1F469}\nend", `${label}: cleaned ${JSON.stringify(await page.inputValue("#out"))}`);
    const marks = await page.locator("#reveal mark.hid").evaluateAll((ms) => ms.map((m) => `${m.textContent}:${m.dataset.kind}`));
    expect(marks.join(",") === "200B:format,00A0:space,200D:emoji,E0068:tag,E0069:tag,2028:space", `${label}: marks ${marks}`);
    expect((await page.locator("#found tr").count()) === 6, `${label}: table rows ${await page.locator("#found tr").count()}`);
    expect((await page.textContent("#found")).includes("ZERO WIDTH SPACE"), `${label}: table names`);
    expect((await page.isVisible("#tag-text")) && (await page.textContent("#tag-text")).includes('"hi"'), `${label}: tag text ${await page.textContent("#tag-text")}`);
    expect((await page.textContent("#counts")).startsWith("6 "), `${label}: counts ${await page.textContent("#counts")}`);
    await page.uncheck('input[data-option="keepEmoji"]');
    expect(!(await page.inputValue("#out")).includes("\u200D"), `${label}: emoji joiner kept with option off`);
    await page.locator('input[name="spaces"][value="remove"]').check({ force: true });
    expect((await page.inputValue("#out")).startsWith("passwordhere "), `${label}: remove spaces gave ${JSON.stringify(await page.inputValue("#out"))}`);
    await page.reload({ waitUntil: "networkidle" });
    expect(!(await page.isChecked('input[data-option="keepEmoji"]')) && (await page.isChecked('input[name="spaces"][value="remove"]')), `${label}: options not remembered`);
    await page.click("#reset");
    expect((await page.isChecked('input[data-option="keepEmoji"]')) && (await page.isChecked('input[name="spaces"][value="normal"]')), `${label}: reset`);
    await page.fill("#src", "a\u202Eb\u0000c" + "x".repeat(60000));
    expect((await page.locator("#reveal mark.hid").count()) === 2 && (await page.locator("#reveal .reveal-more").count()) === 1, `${label}: long text`);
    await page.fill("#src", "no hidden characters here");
    expect((await page.locator("#reveal mark").count()) === 0 && (await page.locator("#found-wrap").isHidden()) && (await page.isHidden("#tag-text")), `${label}: clean text flagged`);
    await page.fill("#src", "x\u200By");
    await page.click("#copy");
    await page.waitForTimeout(150);
    expect((await page.evaluate(() => navigator.clipboard.readText())) === "xy", `${label}: copy cleaned`);
    await page.screenshot({ path: `${shots}/${lang}-invisible-${width}.png`, fullPage: true });
    await langMenu(page, label, lang, INVISIBLE, null);
    finish(errors, label);
    await context.close();
  }
}

const REPEAT = "/text-repeater/";
for (const width of [1440, 390]) {
  const label = `en repeater ${width}`;
  const { context, page, errors } = await open(width, REPEAT, label);
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "networkidle" });
  expect((await page.inputValue("#times")) === "10" && (await page.inputValue("#out")) === "", `${label}: defaults`);
  await page.fill("#src", "Hello");
  expect((await page.inputValue("#out")) === Array(10).fill("Hello").join("\n"), `${label}: 10 lines`);
  expect((await page.textContent("#counts")).startsWith("10 copies"), `${label}: counts ${await page.textContent("#counts")}`);
  await page.fill("#times", "3");
  await page.locator('input[name="separator"][value="space"]').check({ force: true });
  expect((await page.inputValue("#out")) === "Hello Hello Hello", `${label}: space gave ${JSON.stringify(await page.inputValue("#out"))}`);
  await page.locator('input[name="separator"][value="custom"]').check({ force: true });
  expect(await page.isVisible("#custom"), `${label}: custom field hidden`);
  await page.fill("#custom", "-");
  expect((await page.inputValue("#out")) === "Hello-Hello-Hello", `${label}: custom gave ${await page.inputValue("#out")}`);
  await page.locator('input[name="separator"][value="newline"]').check({ force: true });
  await page.check('input[data-option="numbered"]');
  expect((await page.inputValue("#out")) === "1. Hello\n2. Hello\n3. Hello", `${label}: numbered gave ${JSON.stringify(await page.inputValue("#out"))}`);
  await page.uncheck('input[data-option="numbered"]');
  await page.check('input[data-option="perLine"]');
  await page.fill("#times", "2");
  await page.fill("#src", "a\nb");
  expect((await page.inputValue("#out")) === "a\na\nb\nb", `${label}: per line gave ${JSON.stringify(await page.inputValue("#out"))}`);
  await page.click('[data-times="1000"]');
  expect((await page.inputValue("#times")) === "1000" && (await page.inputValue("#out")).split("\n").length === 2000, `${label}: preset`);
  await page.fill("#times", "99999");
  await page.locator("#times").dispatchEvent("change");
  expect((await page.inputValue("#times")) === "10000", `${label}: count not capped`);
  await page.uncheck('input[data-option="perLine"]');
  /** Laying out a 5 MB textarea keeps the main thread busy for up to ~20 s on a slow CI-class CPU, and the fill waits for it. */
  await page.fill("#src", "x".repeat(1000), { timeout: 90000 });
  expect((await page.textContent("#status", { timeout: 90000 })).includes("5 million") && (await page.inputValue("#out")).length <= 5000000, `${label}: output cap ${await page.textContent("#status")}`);
  await page.fill("#times", "0");
  await page.fill("#src", "\u{1F468}\u200D\u{1F469}");
  expect((await page.inputValue("#out")) === "\u{1F468}\u200D\u{1F469}" && (await page.textContent("#status")) === "", `${label}: zero count or emoji`);
  await page.fill("#times", "4");
  await page.click("#copy");
  await page.waitForTimeout(150);
  expect((await page.evaluate(() => navigator.clipboard.readText())) === Array(4).fill("\u{1F468}\u200D\u{1F469}").join("\n"), `${label}: copy`);
  await page.reload({ waitUntil: "networkidle" });
  expect((await page.inputValue("#times")) === "4", `${label}: count not remembered`);
  await page.click("#reset");
  expect((await page.inputValue("#times")) === "10" && (await page.isChecked('input[name="separator"][value="newline"]')), `${label}: reset`);
  await page.fill("#src", "Hello");
  await page.screenshot({ path: `${shots}/en-repeater-${width}.png`, fullPage: true });
  await langMenu(page, label, "en", { en: REPEAT, tr: "/tr/" }, null);
  finish(errors, label);
  await context.close();
}

const REVERSE = "/reverse-text/";
for (const width of [1440, 390]) {
  const label = `en reverse ${width}`;
  const { context, page, errors } = await open(width, REVERSE, label);
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "networkidle" });
  const mode = (m) => page.locator(`input[name="mode"][value="${m}"]`).check({ force: true });
  await page.fill("#src", "Hello, (world) \u{1F468}\u200D\u{1F469}\u200D\u{1F467}!\nsecond line");
  expect((await page.inputValue("#out")) === "enil dnoces\n!\u{1F468}\u200D\u{1F469}\u200D\u{1F467} )dlrow( ,olleH", `${label}: whole text gave ${JSON.stringify(await page.inputValue("#out"))}`);
  await page.check('input[data-option="mirror"]');
  expect((await page.inputValue("#out")).includes(" (dlrow) "), `${label}: mirror gave ${JSON.stringify(await page.inputValue("#out"))}`);
  await mode("words");
  expect((await page.inputValue("#out")) === "\u{1F468}\u200D\u{1F469}\u200D\u{1F467}! (world) Hello,\nline second", `${label}: words gave ${JSON.stringify(await page.inputValue("#out"))}`);
  await mode("letters");
  expect((await page.inputValue("#out")).startsWith("olleH, (dlrow)"), `${label}: letters gave ${JSON.stringify(await page.inputValue("#out"))}`);
  await mode("lines");
  expect((await page.inputValue("#out")) === "second line\nHello, (world) \u{1F468}\u200D\u{1F469}\u200D\u{1F467}!", `${label}: lines gave ${JSON.stringify(await page.inputValue("#out"))}`);
  await page.reload({ waitUntil: "networkidle" });
  expect((await page.isChecked('input[name="mode"][value="lines"]')) && (await page.isChecked('input[data-option="mirror"]')), `${label}: options not remembered`);
  await page.click("#reset");
  expect((await page.isChecked('input[name="mode"][value="characters"]')) && !(await page.isChecked('input[data-option="mirror"]')), `${label}: reset`);
  await page.fill("#src", "İstanbul");
  await page.click("#copy");
  await page.waitForTimeout(150);
  expect((await page.evaluate(() => navigator.clipboard.readText())) === "lubnatsİ", `${label}: copy`);
  await page.fill("#src", "");
  expect((await page.inputValue("#out")) === "", `${label}: empty`);
  await page.fill("#src", "Hello, world!");
  await page.screenshot({ path: `${shots}/en-reverse-${width}.png`, fullPage: true });
  await langMenu(page, label, "en", { en: REVERSE, tr: "/tr/" }, null);
  finish(errors, label);
  await context.close();
}

const FLIP = { en: "/upside-down-text/", tr: "/tr/ters-yazi/" };
for (const lang of ["en", "tr"]) {
  for (const width of [1440, 390]) {
    const label = `${lang} upside down ${width}`;
    const { context, page, errors } = await open(width, FLIP[lang], label);
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: "networkidle" });
    expect((await page.getAttribute("#out", "placeholder")).length > 5, `${label}: placeholder`);
    await page.fill("#src", "Hello, World!");
    expect((await page.inputValue("#out")) === "¡plɹoM 'ollǝH", `${label}: flip gave ${JSON.stringify(await page.inputValue("#out"))}`);
    await page.fill("#src", "çğıİöşü");
    expect((await page.inputValue("#out")) === "n\u0324s\u0312o\u0324Ịıƃ\u032Fɔ\u0312", `${label}: Turkish gave ${JSON.stringify(await page.inputValue("#out"))}`);
    await page.fill("#src", "ab\ncd \u{1F600}");
    expect((await page.inputValue("#out")) === "\u{1F600} pɔ\nqɐ", `${label}: lines gave ${JSON.stringify(await page.inputValue("#out"))}`);
    await page.uncheck('input[data-option="reverse"]');
    expect((await page.inputValue("#out")) === "ɐq\nɔp \u{1F600}", `${label}: no reverse gave ${JSON.stringify(await page.inputValue("#out"))}`);
    await page.reload({ waitUntil: "networkidle" });
    expect(!(await page.isChecked('input[data-option="reverse"]')), `${label}: option not remembered`);
    await page.click("#reset");
    expect(await page.isChecked('input[data-option="reverse"]'), `${label}: reset`);
    expect((await page.locator(".flip-table tbody tr").count()) === 80, `${label}: table rows ${await page.locator(".flip-table tbody tr").count()}`);
    await page.click('.flip-char[data-char="\u0250"]');
    await page.waitForTimeout(150);
    expect((await page.evaluate(() => navigator.clipboard.readText())) === "\u0250", `${label}: letter copy`);
    await page.fill("#src", "Lamp\nsecond line");
    const [picture] = await Promise.all([page.waitForEvent("download"), page.click("#picture")]);
    expect(picture.suggestedFilename() === "upside-down-text.png", `${label}: picture name`);
    await picture.saveAs(`${shots}/${lang}-flip-picture-${width}.png`);
    await page.fill("#src", "upside down");
    await page.click("#copy");
    await page.waitForTimeout(150);
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied === "uʍop ǝpᴉsdn", `${label}: copy ${JSON.stringify(copied)}`);
    await page.fill("#src", copied);
    expect((await page.inputValue("#out")) === "upside down", `${label}: flip back gave ${await page.inputValue("#out")}`);
    await page.screenshot({ path: `${shots}/${lang}-flip-${width}.png`, fullPage: true });
    await langMenu(page, label, lang, FLIP, null);
    finish(errors, label);
    await context.close();
  }
}

const CHMOD = "/chmod-calculator/";
for (const width of [1440, 390]) {
  const label = `en chmod ${width}`;
  const { context, page, errors } = await open(width, CHMOD, label);
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "networkidle" });
  const txt = (id) => page.textContent(`#${id}`);
  expect((await page.inputValue("#octal")) === "755" && (await page.inputValue("#symbolic")) === "rwxr-xr-x", `${label}: default ${await page.inputValue("#octal")}`);
  expect((await txt("out-cmd")) === "chmod 755 file" && (await txt("out-sym")) === "chmod u=rwx,g=rx,o=rx file", `${label}: commands ${await txt("out-cmd")}`);
  expect((await page.locator("input[data-bit]:checked").count()) === 7, `${label}: default boxes`);
  await page.fill("#octal", "644");
  expect((await page.inputValue("#symbolic")) === "rw-r--r--" && (await txt("out-ls")) === "-rw-r--r--", `${label}: 644 gave ${await page.inputValue("#symbolic")}`);
  expect((await txt("out-g")) === "read" && (await txt("out-u")) === "read, write", `${label}: 644 words ${await txt("out-u")}`);
  await page.click('input[data-bit="64"]');
  expect((await page.inputValue("#octal")) === "744", `${label}: owner execute box gave ${await page.inputValue("#octal")}`);
  await page.click('input[data-bit="2048"]');
  expect((await page.inputValue("#octal")) === "4744" && (await page.inputValue("#symbolic")) === "rwsr--r--", `${label}: setuid gave ${await page.inputValue("#octal")}`);
  await page.fill("#symbolic", "-rwxrwsr-x 2 halit dev 4096 Dec  1 shared");
  expect((await page.inputValue("#octal")) === "2775", `${label}: ls line gave ${await page.inputValue("#octal")}`);
  await page.fill("#symbolic", "drwxrwxrwt");
  expect((await txt("out-octal")) === "1777" && (await txt("out-ls")) === "drwxrwxrwt" && (await page.isChecked('input[data-option="dir"]')), `${label}: sticky dir gave ${await txt("out-octal")}`);
  await page.fill("#octal", "8");
  expect((await txt("status")).includes("0 to 7"), `${label}: bad octal status ${await txt("status")}`);
  await page.click('[data-mode="600"]');
  expect((await page.inputValue("#octal")) === "600" && (await txt("status")) === "", `${label}: preset gave ${await page.inputValue("#octal")}`);
  await page.fill("#change", "u+x,go+rX");
  await page.click("#apply");
  expect((await page.inputValue("#octal")) === "755", `${label}: change gave ${await page.inputValue("#octal")}`);
  await page.fill("#change", "q+z");
  await page.press("#change", "Enter");
  expect((await txt("status")).includes("u+x"), `${label}: bad change status ${await txt("status")}`);
  expect((await txt("formula")).includes("00755"), `${label}: directory note ${await txt("formula")}`);
  await page.fill("#file", "my site");
  await page.check('input[data-option="recursive"]');
  expect((await txt("out-cmd")) === "chmod -R 755 'my site'", `${label}: command gave ${await txt("out-cmd")}`);
  await page.click('[data-copy="out-cmd"]');
  await page.waitForTimeout(150);
  expect((await page.evaluate(() => navigator.clipboard.readText())) === "chmod -R 755 'my site'", `${label}: copy`);
  expect(page.url().endsWith("#755"), `${label}: hash ${page.url()}`);
  await page.goto(base + CHMOD + "#640", { waitUntil: "networkidle" });
  await page.reload({ waitUntil: "networkidle" });
  expect((await page.inputValue("#symbolic")) === "rw-r-----" && (await page.isChecked('input[data-option="recursive"]')), `${label}: hash or options not restored`);
  await page.evaluate(() => localStorage.clear());
  await page.goto(base + CHMOD, { waitUntil: "networkidle" });
  expect((await page.locator(".mode-table tbody tr").count()) === 10, `${label}: mode table rows`);
  await page.screenshot({ path: `${shots}/en-chmod-${width}.png`, fullPage: true });
  await langMenu(page, label, "en", { en: CHMOD, tr: "/tr/" }, null);
  finish(errors, label);
  await context.close();
}

const SLUG = "/slug-generator/";
for (const width of [1440, 390]) {
  const label = `en slug ${width}`;
  const { context, page, errors } = await open(width, SLUG, label);
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "networkidle" });
  const out = () => page.inputValue("#out");
  await page.fill("#src", "İstanbul'da Işık ve Çiçek Şöleni: 10 Tips!");
  expect((await out()) === "istanbulda-isik-ve-cicek-soleni-10-tips", `${label}: Turkish gave ${await out()}`);
  expect((await page.textContent("#counts")).includes("1 slug"), `${label}: counts ${await page.textContent("#counts")}`);
  await page.fill("#src", "The Art of the Deal\nCrème Brûlée à la Française\n\nÜber Größe");
  expect((await out()) === "the-art-of-the-deal\ncreme-brulee-a-la-francaise\n\nuber-grosse", `${label}: lines gave ${JSON.stringify(await out())}`);
  await page.check('input[data-option="stopwords"]');
  await page.check('input[data-option="german"]');
  expect((await out()) === "art-deal\ncreme-brulee-la-francaise\n\nueber-groesse", `${label}: options gave ${JSON.stringify(await out())}`);
  await page.locator('input[name="separator"][value="underscore"]').check({ force: true });
  expect((await out()).startsWith("art_deal\n"), `${label}: underscore gave ${JSON.stringify(await out())}`);
  await page.fill("#max", "12");
  expect((await out()).split("\n")[1] === "creme_brulee", `${label}: max gave ${JSON.stringify(await out())}`);
  await page.reload({ waitUntil: "networkidle" });
  expect((await page.isChecked('input[name="separator"][value="underscore"]')) && (await page.inputValue("#max")) === "12" && (await page.isChecked('input[data-option="german"]')), `${label}: options not remembered`);
  await page.click("#reset");
  expect((await page.isChecked('input[name="separator"][value="hyphen"]')) && (await page.inputValue("#max")) === "" && !(await page.isChecked('input[data-option="stopwords"]')), `${label}: reset`);
  await page.check('input[data-option="accents"]');
  await page.fill("#src", "Gemüse kaufen");
  expect((await out()) === "gemüse-kaufen" && (await page.textContent("#status")).includes("percent-encoded"), `${label}: accents gave ${await out()}`);
  await page.uncheck('input[data-option="accents"]');
  await page.fill("#src", "  How to Write a Good URL Slug?  ");
  await page.click("#copy");
  await page.waitForTimeout(150);
  expect((await page.evaluate(() => navigator.clipboard.readText())) === "how-to-write-a-good-url-slug", `${label}: copy`);
  await page.fill("#src", "");
  expect((await out()) === "", `${label}: empty`);
  await page.fill("#src", "How to Write a Good URL Slug");
  await page.screenshot({ path: `${shots}/en-slug-${width}.png`, fullPage: true });
  await langMenu(page, label, "en", { en: SLUG, tr: "/tr/" }, null);
  finish(errors, label);
  await context.close();
}

const SPECIAL = { en: "/remove-special-characters/", tr: "/tr/turkce-karakter-temizleme/" };
for (const lang of ["en", "tr"]) {
  for (const width of [1440, 390]) {
    const label = `${lang} special ${width}`;
    const { context, page, errors } = await open(width, SPECIAL[lang], label);
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: "networkidle" });
    const out = () => page.inputValue("#out");
    await page.fill("#src", "İstanbul'da IŞIK, Çiğdem & Ünye! 100%");
    const first = lang === "en" ? "Istanbulda ISIK Cigdem Unye 100" : "Istanbul'da ISIK, Cigdem & Unye! 100%";
    expect((await out()) === first, `${label}: default gave ${await out()}`);
    expect((await page.textContent("#counts")).startsWith(lang === "en" ? "5 letters converted · 5 characters removed" : "5 harf çevrildi"), `${label}: counts ${await page.textContent("#counts")}`);
    if (lang === "tr") {
      await page.check('input[data-option="symbols"]');
      await page.check('input[data-option="spaces"]');
    }
    await page.check('input[data-option="lowercase"]');
    expect((await out()) === "istanbulda isik cigdem unye 100", `${label}: lowercase gave ${await out()}`);
    await page.fill("#keep", "@ . -");
    await page.fill("#src", "mail@site.com, 2026-12-01 #tag");
    expect((await out()) === "mail@site.com 2026-12-01 tag", `${label}: keep gave ${await out()}`);
    await page.fill("#keep", "");
    await page.check('input[data-option="space"]');
    await page.fill("#src", "one/two,three");
    expect((await out()) === "one two three", `${label}: space gave ${await out()}`);
    await page.reload({ waitUntil: "networkidle" });
    expect((await page.isChecked('input[data-option="space"]')) && (await page.isChecked('input[data-option="lowercase"]')), `${label}: options not remembered`);
    await page.click("#reset");
    expect(!(await page.isChecked('input[data-option="space"]')) && (await page.isChecked('input[data-option="accents"]')) && (await page.isChecked('input[data-option="symbols"]')) === (lang === "en"), `${label}: reset`);
    expect((await page.isDisabled("#keep")) === (lang === "tr"), `${label}: keep list state`);
    if (lang === "tr") {
      await page.fill("#src", "BaÅŸÄ±mÄ±n aÄŸrÄ±sÄ± Ä°stanbul &#305; Ýzmir");
      expect((await page.textContent("#status")).includes("Bozuk görünen harfleri düzelt"), `${label}: no garbled hint`);
      await page.check('input[data-option="repair"]');
      expect((await page.textContent("#status")) === "", `${label}: garbled hint stays`);
      await page.uncheck('input[data-option="accents"]');
      expect((await out()) === "Başımın ağrısı İstanbul ı İzmir", `${label}: repair gave ${await out()}`);
      expect((await page.textContent("#counts")).startsWith("9 harf düzeltildi"), `${label}: repair counts ${await page.textContent("#counts")}`);
      await page.check('input[data-option="accents"]');
      expect((await out()) === "Basimin agrisi Istanbul i Izmir", `${label}: repair and convert gave ${await out()}`);
      await page.click("#reset");
    } else {
      await page.uncheck('input[data-option="accents"]');
      await page.fill("#src", "Crème brûlée, s'il vous plaît!");
      expect((await out()) === "Crème brûlée sil vous plaît", `${label}: punctuation only gave ${await out()}`);
      await page.click("#reset");
      await page.check('input[data-option="ascii"]');
      await page.fill("#src", "Привет, café 2");
      expect((await out()) === "cafe 2", `${label}: ascii gave ${await out()}`);
      await page.click("#reset");
    }
    await page.fill("#src", "  Şişli’de   güneş  ");
    await page.click("#copy");
    await page.waitForTimeout(150);
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied === (lang === "en" ? "Sislide gunes" : "  Sisli’de   gunes  "), `${label}: copy ${JSON.stringify(copied)}`);
    await page.fill("#src", "");
    expect((await out()) === "", `${label}: empty`);
    await page.fill("#src", lang === "en" ? "Crème brûlée, 100%! Über Größe @home #2026" : "Çiğdem Işık'ın şiiri: \"Güneşli günler\" İzmir'de, 2026!");
    await page.screenshot({ path: `${shots}/${lang}-special-${width}.png`, fullPage: true });
    await langMenu(page, label, lang, SPECIAL, null);
    finish(errors, label);
    await context.close();
  }
}

const COUNTER = "/tr/karakter-sayaci/";
for (const width of [1280, 390]) {
  const label = `tr counter ${width}`;
  const { context, page, errors } = await open(width, COUNTER, label);
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "networkidle" });
  const read = () => page.evaluate(() => Object.fromEntries(["words", "characters", "noSpaces", "letters", "sentences", "paragraphs", "reading"].map((id) => [id, document.getElementById(id).textContent])));
  await page.fill("#src", "Merhaba dünya. Bugün hava çok güzel!\n\nİstanbul'da 3 gün kaldım.");
  let r = await read();
  expect(r.words === "10" && r.characters === "63" && r.noSpaces === "53" && r.letters === "48" && r.sentences === "3" && r.paragraphs === "2" && r.reading === "3 sn", `${label}: counts ${JSON.stringify(r)}`);
  await page.fill("#src", "e-posta 2026-12-01 Işık’ın 👨‍👩‍👧 🇹🇷 - 1.000");
  r = await read();
  expect(r.words === "4" && r.characters === "38" && r.letters === "12", `${label}: edge counts ${JSON.stringify(r)}`);
  await page.fill("#src", "kelime ".repeat(1000));
  r = await read();
  expect(r.words === "1.000" && r.reading === "5 dk", `${label}: long text ${JSON.stringify(r)}`);
  await page.fill("#wpm", "250");
  expect((await read()).reading === "4 dk", `${label}: wpm ${JSON.stringify(await read())}`);
  await page.fill("#wpm", "10");
  expect((await read()).reading === "5 dk" && (await page.textContent("#wpm-hint")).includes("50 ile 1.000"), `${label}: wpm range`);
  await page.fill("#wpm", "250");
  await page.fill("#limit", "7000");
  expect((await page.textContent("#limit-hint")) === "0 karakter kaldı.", `${label}: limit ${await page.textContent("#limit-hint")}`);
  await page.fill("#limit", "6990");
  expect((await page.textContent("#limit-hint")) === "Sınır 10 karakter aşıldı.", `${label}: over ${await page.textContent("#limit-hint")}`);
  await page.reload({ waitUntil: "networkidle" });
  expect((await page.inputValue("#wpm")) === "250" && (await page.inputValue("#limit")) === "6990", `${label}: settings not remembered`);
  await page.fill("#src", "Bir iki üç dört beş");
  await page.focus("#src");
  await page.evaluate(() => document.getElementById("src").setSelectionRange(0, 7));
  await page.waitForTimeout(100);
  expect((await page.textContent("#status")) === "Seçili kısım: 2 kelime, 7 karakter", `${label}: selection ${await page.textContent("#status")}`);
  await page.click("#clear");
  r = await read();
  expect(r.words === "0" && r.characters === "0" && r.reading === "0 sn", `${label}: clear ${JSON.stringify(r)}`);
  await page.evaluate(() => navigator.clipboard.writeText("Panodan gelen metin."));
  await page.click("#paste");
  await page.waitForTimeout(150);
  expect((await read()).words === "3", `${label}: paste ${JSON.stringify(await read())}`);
  const big = "Uzun bir metin, çok uzun. ".repeat(4000);
  await page.fill("#src", big);
  await page.waitForTimeout(600);
  expect((await read()).words === "20.000", `${label}: big text ${JSON.stringify(await read())}`);
  await page.fill("#wpm", "");
  await page.fill("#limit", "");
  await page.fill("#src", "Yazarken kelime, karakter ve cümle sayısı güncellenir. İstanbul'da 3 gün kaldım!\n\nOkuma süresi dakikada 200 kelimeye göre hesaplanır.");
  await page.screenshot({ path: `${shots}/tr-counter-${width}.png`, fullPage: true });
  await langMenu(page, label, "tr", { en: "/", tr: COUNTER }, null);
  finish(errors, label);
  await context.close();
}

const FREQUENCY = "/word-frequency-counter/";
for (const width of [1280, 390]) {
  const label = `en frequency ${width}`;
  const { context, page, errors } = await open(width, FREQUENCY, label);
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "networkidle" });
  const rows = () => page.$$eval("#rows tr", (trs) => trs.map((tr) => [...tr.children].map((td) => td.textContent)));
  expect(await page.isVisible("#empty"), `${label}: empty note hidden`);
  await page.fill("#src", "The cat and the hat. The cat sat. Don't stop, don’t!");
  let r = await rows();
  expect(JSON.stringify(r.slice(0, 3)) === JSON.stringify([["1", "the", "3", "27.27"], ["2", "cat", "2", "18.18"], ["3", "don't", "2", "18.18"]]), `${label}: words ${JSON.stringify(r.slice(0, 3))}`);
  expect((await page.textContent("#counts")) === "11 words · 7 unique", `${label}: counts ${await page.textContent("#counts")}`);
  await page.check('input[data-option="stopwords"]');
  r = await rows();
  expect(r.map((x) => x[1]).join(",") === "cat,hat,sat,stop", `${label}: stop words ${JSON.stringify(r)}`);
  await page.locator('input[name="size"][value="2"]').check({ force: true });
  await page.fill("#src", "Word frequency counter. A word frequency counter counts words.");
  r = await rows();
  expect(r[0][1] === "frequency counter" && r[0][2] === "2" && r[1][1] === "word frequency" && (await page.textContent("#col-word")) === "Phrase", `${label}: phrases ${JSON.stringify(r)}`);
  await page.reload({ waitUntil: "networkidle" });
  expect((await page.isChecked('input[name="size"][value="2"]')) && (await page.isChecked('input[data-option="stopwords"]')), `${label}: options not remembered`);
  await page.click("#reset");
  expect((await page.isChecked('input[name="size"][value="1"]')) && !(await page.isChecked('input[data-option="stopwords"]')), `${label}: reset`);
  await page.fill("#src", "IŞIK ışık İzmir izmir 2026 a");
  expect((await rows()).map((x) => x[1]).join(",") === "izmir,2026,a,işik,ışık", `${label}: english casing ${JSON.stringify(await rows())}`);
  await page.check('input[data-option="turkish"]');
  await page.uncheck('input[data-option="numbers"]');
  await page.fill("#min", "2");
  expect((await rows()).map((x) => x[1]).join(",") === "ışık,izmir", `${label}: turkish ${JSON.stringify(await rows())}`);
  await page.click("#reset");
  await page.fill("#src", "Alpha beta beta");
  await page.click("#copy");
  await page.waitForTimeout(150);
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied === "Rank\tWord\tCount\tPercent\n1\tbeta\t2\t66.67\n2\talpha\t1\t33.33", `${label}: copy ${JSON.stringify(copied)}`);
  const [download] = await Promise.all([page.waitForEvent("download"), page.click("#csv")]);
  const file = await download.path();
  const { readFile: rf } = await import("node:fs/promises");
  const csv = (await rf(file, "utf8")).replace(/^\uFEFF/, "");
  expect(download.suggestedFilename() === "word-frequency.csv" && csv === "Rank,Word,Count,Percent\r\n1,beta,2,66.67\r\n2,alpha,1,33.33", `${label}: csv ${JSON.stringify(csv)}`);
  const words = Array.from({ length: 700 }, (_, i) => `w${i}`).join(" ");
  await page.fill("#src", words);
  expect((await page.locator("#rows tr").count()) === 500 && (await page.textContent("#counts")).includes("showing the top 500"), `${label}: row cap`);
  await page.fill("#src", "");
  expect(await page.isVisible("#empty"), `${label}: empty after clear`);
  await page.fill("#src", "A word frequency counter shows how often each word appears in a text. Paste a text, and the counter ranks every word, so the words you repeat most stand out. The counter also counts phrases.");
  await page.screenshot({ path: `${shots}/en-frequency-${width}.png`, fullPage: true });
  await langMenu(page, label, "en", { en: FREQUENCY, tr: "/tr/" }, null);
  finish(errors, label);
  await context.close();
}

for (const width of [1440, 390]) {
  const label = `yuzde ${width}`;
  const { context, page, errors } = await open(width, YUZDE, label);
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "networkidle" });
  const val = (id) => page.textContent(`#${id}`);
  const pick = (name, value) => page.locator(`label:has(input[name="${name}"][value="${value}"]) span`).click();

  await page.fill("#oran-a", "200");
  await page.fill("#oran-b", "%15");
  expect((await val("oran-out")) === "30" && (await val("oran-formula")).includes("200 × 15 ÷ 100 = 30"), `${label}: oran gave ${await val("oran-out")}`);
  await page.fill("#kaci-a", "1");
  await page.fill("#kaci-b", "3");
  expect((await val("kaci-out")) === "%33,33" && (await val("kaci-formula")).includes("≈"), `${label}: kaci gave ${await val("kaci-out")}`);
  await page.fill("#kaci-b", "0");
  expect((await val("kaci-out")) === "-" && (await val("kaci-status")).includes("sıfıra"), `${label}: zero not reported`);
  await page.fill("#degisim-a", "100");
  await page.fill("#degisim-b", "80");
  expect((await val("degisim-out")) === "%20" && (await val("degisim-sub")) === "Azalış" && (await val("degisim-diff")) === "-20", `${label}: degisim gave ${await val("degisim-out")}`);
  await page.fill("#fiyat-a", "1.200");
  await page.fill("#fiyat-b", "15");
  expect((await val("fiyat-out")) === "1.020" && (await val("fiyat-amount")) === "180", `${label}: indirim gave ${await val("fiyat-out")}`);
  await pick("fiyat-dir", "zam");
  expect((await val("fiyat-out")) === "1.380" && (await val("fiyat-label")) === "Zamlı fiyat", `${label}: zam gave ${await val("fiyat-out")}`);
  await pick("once-dir", "zam");
  await page.fill("#once-a", "1.200");
  await page.fill("#once-b", "20");
  expect((await val("once-out")) === "1.000" && (await val("once-amount")) === "200", `${label}: once gave ${await val("once-out")}`);
  await page.fill("#oran-a", "12,345");
  await page.fill("#oran-b", "10");
  expect((await val("oran-out")) === "1,23", `${label}: decimal comma gave ${await val("oran-out")}`);
  await page.selectOption("#digits", "4");
  expect((await val("oran-out")) === "1,2345", `${label}: digits gave ${await val("oran-out")}`);
  await page.fill("#oran-a", "abc");
  expect((await val("oran-out")) === "-" && (await val("oran-status")).length > 10, `${label}: bad number not reported`);

  await page.reload({ waitUntil: "networkidle" });
  expect((await page.inputValue("#digits")) === "4", `${label}: digits not remembered`);
  expect(await page.isChecked('input[name="fiyat-dir"][value="zam"]'), `${label}: zam not remembered`);
  expect((await page.inputValue("#oran-a")) === "", `${label}: number was kept`);

  await page.selectOption("#digits", "2");
  await pick("fiyat-dir", "indirim");
  await pick("once-dir", "indirim");
  await page.fill("#oran-a", "200");
  await page.fill("#oran-b", "15");
  await page.fill("#kaci-a", "30");
  await page.fill("#kaci-b", "200");
  await page.fill("#degisim-a", "80");
  await page.fill("#degisim-b", "100");
  await page.fill("#fiyat-a", "1.200");
  await page.fill("#fiyat-b", "15");
  await page.fill("#once-a", "1.020");
  await page.fill("#once-b", "15");
  await page.screenshot({ path: `${shots}/tr-yuzde-${width}.png`, fullPage: true });
  await langMenu(page, label, "tr", { en: "/", tr: YUZDE }, null);
  finish(errors, label);
  await context.close();
}

for (const width of [1440, 390]) {
  const label = `indirim ${width}`;
  const { context, page, errors } = await open(width, INDIRIM, label);
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "networkidle" });
  const val = (id) => page.textContent(`#${id}`);

  await page.fill("#fiyat-a", "1.000");
  await page.fill("#fiyat-b", "20+x");
  expect((await val("fiyat-out")) === "-" && (await val("fiyat-status")).includes("20+10"), `${label}: bad rate not reported`);
  await page.fill("#fiyat-b", "20+10");
  expect((await val("fiyat-out")) === "720" && (await val("fiyat-amount")) === "280" && (await val("fiyat-net")) === "%28", `${label}: chain gave ${await val("fiyat-out")}`);
  expect((await val("fiyat-formula")).includes("1.000 × 0,8 × 0,9 = 720"), `${label}: chain formula ${await val("fiyat-formula")}`);
  await page.fill("#oran-a", "800");
  await page.fill("#oran-b", "900");
  expect((await val("oran-out")) === "-" && (await val("oran-status")).includes("zam"), `${label}: raised price not reported`);
  await page.fill("#oran-b", "600");
  expect((await val("oran-out")) === "%25" && (await val("oran-amount")) === "200", `${label}: rate gave ${await val("oran-out")}`);
  await page.fill("#once-a", "630");
  await page.fill("#once-b", "%25");
  expect((await val("once-out")) === "840" && (await val("once-amount")) === "210", `${label}: before gave ${await val("once-out")}`);
  await page.screenshot({ path: `${shots}/tr-indirim-${width}.png`, fullPage: true });
  await langMenu(page, label, "tr", { en: "/", tr: INDIRIM }, null);
  finish(errors, label);
  await context.close();
}

for (const width of [1440, 390]) {
  const label = `vize ${width}`;
  const { context, page, errors } = await open(width, VIZE, label);
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "networkidle" });
  const val = (id) => page.textContent(`#${id}`);

  await page.fill("#ortalama-a", "50");
  await page.fill("#ortalama-c", "80");
  expect((await val("ortalama-out")) === "68" && (await val("ortalama-final")) === "48", `${label}: mark gave ${await val("ortalama-out")}`);
  await page.fill("#gereken-a", "45");
  await page.fill("#gereken-c", "50");
  expect((await val("gereken-out")) === "53,33" && (await val("gereken-sub")).includes("54") && (await val("gereken-formula")).includes("(50 - 18) × 100 ÷ 60 ≈ 53,33"), `${label}: needed gave ${await val("gereken-out")}`);
  await page.fill("#gereken-d", "60");
  expect((await val("gereken-out")) === "60" && (await val("gereken-sub")).includes("baraj"), `${label}: floor gave ${await val("gereken-out")}`);
  await page.fill("#gereken-d", "");
  await page.fill("#gereken-b", "50");
  expect((await page.inputValue("#ortalama-b")) === "50" && (await val("ortalama-out")) === "65" && (await val("gereken-out")) === "55", `${label}: share is not shared`);
  await page.fill("#gereken-a", "0");
  await page.fill("#gereken-c", "60");
  expect((await val("gereken-out")) === "-" && (await val("gereken-status")).includes("ortalaman 50"), `${label}: out of reach not reported`);
  await page.fill("#ortalama-a", "101");
  expect((await val("ortalama-out")) === "-" && (await val("ortalama-status")).length > 10, `${label}: mark above 100 not reported`);
  await page.reload({ waitUntil: "networkidle" });
  expect((await page.inputValue("#gereken-b")) === "50" && (await page.inputValue("#ortalama-a")) === "", `${label}: share not remembered or mark kept`);
  await page.fill("#gereken-b", "40");
  await page.fill("#ortalama-a", "50");
  await page.fill("#ortalama-c", "80");
  await page.fill("#gereken-a", "45");
  await page.fill("#gereken-c", "50");
  await page.screenshot({ path: `${shots}/tr-vize-${width}.png`, fullPage: true });
  await langMenu(page, label, "tr", { en: "/", tr: VIZE }, null);
  finish(errors, label);
  await context.close();
}

for (const width of [1440, 390]) {
  const label = `ortalama ${width}`;
  const { context, page, errors } = await open(width, ORTALAMA, label);
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "networkidle" });
  const val = (id) => page.textContent(`#${id}`);
  const row = (n, k) => page.locator(`.avg-row:not(.avg-head)`).nth(n).locator(`[data-k="${k}"]`);

  await page.fill("#list", "10\n12\n11\n87");
  expect((await val("aritmetik-out")) === "30" && (await val("aritmetik-median")) === "11,5" && (await val("aritmetik-range")) === "77", `${label}: mean gave ${await val("aritmetik-out")}`);
  expect((await val("aritmetik-formula")).includes("(10 + 12 + 11 + 87) ÷ 4 = 30"), `${label}: mean formula ${await val("aritmetik-formula")}`);
  await page.fill("#list", "1, 2, 2");
  expect((await val("aritmetik-out")) === "1,67" && (await val("aritmetik-mode")).startsWith("2") && (await val("aritmetik-formula")).includes("≈"), `${label}: rounding gave ${await val("aritmetik-out")}`);
  await page.fill("#list", "1,5 -2,5");
  expect((await val("aritmetik-out")) === "-0,5" && (await val("aritmetik-formula")).includes("(1,5 + (-2,5))"), `${label}: negatives gave ${await val("aritmetik-out")}`);
  await page.fill("#list", "3,4,5");
  expect((await val("aritmetik-out")) === "-" && (await val("aritmetik-status")).includes("3,4,5"), `${label}: bad list not reported`);

  await row(0, "value").fill("50");
  await row(0, "weight").fill("40");
  await row(1, "value").fill("80");
  await row(1, "weight").fill("60");
  expect((await val("agirlikli-out")) === "68" && (await val("agirlikli-plain")) === "65", `${label}: weighted gave ${await val("agirlikli-out")}`);
  await page.click("#add-row");
  expect((await page.locator(".avg-row:not(.avg-head)").count()) === 4, `${label}: row not added`);
  await row(3, "value").fill("100");
  expect((await val("agirlikli-status")).includes("4."), `${label}: half row not reported`);
  await row(3, "weight").fill("0");
  expect((await val("agirlikli-out")) === "68", `${label}: zero weight changed the mean`);
  await page.locator(".avg-row:not(.avg-head)").nth(3).locator(".avg-del").click();
  expect((await page.locator(".avg-row:not(.avg-head)").count()) === 3, `${label}: row not removed`);
  await row(1, "weight").fill("-1");
  expect((await val("agirlikli-out")) === "-" && (await val("agirlikli-status")).length > 5, `${label}: negative weight not reported`);
  await row(1, "weight").fill("60");
  await page.selectOption("#digits", "0");
  await page.reload({ waitUntil: "networkidle" });
  expect((await page.inputValue("#digits")) === "0", `${label}: digits not remembered`);
  expect((await page.inputValue("#list")) === "", `${label}: list was kept`);

  await page.selectOption("#digits", "2");
  await page.fill("#list", "12\n15\n9\n14\n10");
  await row(0, "value").fill("50");
  await row(0, "weight").fill("40");
  await row(1, "value").fill("80");
  await row(1, "weight").fill("60");
  await page.screenshot({ path: `${shots}/tr-ortalama-${width}.png`, fullPage: true });
  await langMenu(page, label, "tr", { en: "/", tr: ORTALAMA }, null);
  finish(errors, label);
  await context.close();
}

for (const width of [1440, 390]) {
  const label = `gun ${width}`;
  const { context, page, errors } = await open(width, GUN, label);
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "networkidle" });
  const val = (id) => page.textContent(`#${id}`);
  const setDate = async (p, d, m, y) => {
    await page.fill(`#${p}-d`, String(d));
    await page.selectOption(`#${p}-m`, String(m));
    await page.fill(`#${p}-y`, String(y));
  };
  const now = new Date();
  expect((await page.inputValue("#start-y")) === String(now.getFullYear()), `${label}: start is not today`);

  await setDate("start", 15, 5, 1990);
  await setDate("end", 30, 7, 2026);
  expect((await val("days-main")) === "13.225 gün" && (await val("ymd")) === "36 yıl 2 ay 15 gün", `${label}: between gave ${await val("days-main")} ${await val("ymd")}`);
  expect((await val("weeks")) === "1.889 hafta 2 gün", `${label}: weeks gave ${await val("weeks")}`);
  await page.check("#include-end");
  expect((await val("days-main")) === "13.226 gün", `${label}: include end gave ${await val("days-main")}`);
  await page.uncheck("#include-end");
  await setDate("start", 1, 1, 2027);
  await setDate("end", 30, 11, 2026);
  expect((await val("days-main")) === "32 gün" && (await val("status")).length > 10, `${label}: swap gave ${await val("days-main")}`);
  await page.fill("#end-d", "15.05.1990");
  expect((await page.inputValue("#end-m")) === "5" && (await page.inputValue("#end-y")) === "1990", `${label}: pasted date not spread`);
  await setDate("end", 31, 2, 2023);
  expect((await val("status")).includes("28 gün"), `${label}: missing day not reported`);

  await setDate("base", 2, 12, 2026);
  await page.fill("#shift-days", "90");
  expect((await val("shift-out")) === "2 Mart 2027" && (await val("shift-sub")) === "Salı", `${label}: add gave ${await val("shift-out")} ${await val("shift-sub")}`);
  await page.locator('label:has(input[name="op"][value="sub"]) span').click();
  await page.fill("#shift-days", "30");
  expect((await val("shift-out")) === "2 Kasım 2026" && (await val("shift-formula")).includes("- 30 gün"), `${label}: sub gave ${await val("shift-out")}`);
  await page.fill("#shift-days", "abc");
  expect((await val("shift-out")) === "-" && (await val("shift-status")).length > 10, `${label}: bad shift not reported`);
  await page.reload({ waitUntil: "networkidle" });
  expect(await page.isChecked('input[name="op"][value="sub"]'), `${label}: op not remembered`);

  await page.fill("#dur-m", "4");
  await page.fill("#dur-d", "29");
  expect((await val("dur-out")) === "149 gün" && (await val("dur-weeks")) === "21 hafta 2 gün" && (await val("dur-months")) === "4 ay 29 gün", `${label}: convert gave ${await val("dur-out")} ${await val("dur-weeks")} ${await val("dur-months")}`);
  expect((await val("dur-formula")) === "4 ay × 30 + 29 gün = 149 gün", `${label}: convert formula ${await val("dur-formula")}`);
  await page.fill("#dur-m", "");
  await page.fill("#dur-d", "");
  await page.fill("#dur-w", "2");
  await page.fill("#dur-d", "3");
  expect((await val("dur-out")) === "17 gün" && (await val("dur-months")) === "17 gün", `${label}: weeks gave ${await val("dur-out")} ${await val("dur-months")}`);
  await page.fill("#dur-y", "1,5");
  expect((await val("dur-out")) === "-" && (await val("dur-status")).length > 10, `${label}: bad duration not reported`);
  await page.fill("#dur-y", "");

  await page.locator('label:has(input[name="op"][value="add"]) span').click();
  await setDate("start", 15, 5, 1990);
  await setDate("end", 30, 7, 2026);
  await page.fill("#shift-days", "90");
  expect((await page.locator(`a[href="${ISG}"]`).count()) >= 2, `${label}: no link to iş günü hesaplama`);
  await page.screenshot({ path: `${shots}/tr-gun-${width}.png`, fullPage: true });
  await langMenu(page, label, "tr", { en: DAYS, tr: GUN }, null);
  finish(errors, label);
  await context.close();
}

for (const width of [1440, 390]) {
  const label = `isg ${width}`;
  const { context, page, errors } = await open(width, ISG, label);
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "networkidle" });
  const val = (id) => page.textContent(`#${id}`);
  const setDate = async (p, d, m, y) => {
    await page.fill(`#${p}-d`, String(d));
    await page.selectOption(`#${p}-m`, String(m));
    await page.fill(`#${p}-y`, String(y));
  };
  const pick = (name, value) => page.locator(`label:has(input[name="${name}"][value="${value}"]) span`).click();
  expect((await page.inputValue("#start-y")) === String(new Date().getFullYear()), `${label}: start is not today`);
  expect((await page.locator(".hol-table:not(.isg-ay) tbody tr").count()) === 14, `${label}: bayram table rows`);
  const ay = page.locator(".isg-ay");
  expect((await ay.locator("tbody tr").count()) === 12 && (await ay.locator("tbody tr").nth(4).locator("td").first().textContent()) === "15,5" && (await ay.locator("tfoot td").first().textContent()) === "249,5", `${label}: month table`);
  expect((await page.locator('a[href="/tr/gun-hesaplama/"]').count()) >= 1, `${label}: no link to gün hesaplama`);

  await setDate("start", 1, 1, 2026);
  await setDate("end", 31, 1, 2026);
  expect((await val("count-main")) === "21 iş günü" && (await val("we")) === "9 gün" && (await val("hol")) === "1 gün", `${label}: January gave ${await val("count-main")}`);
  expect((await page.locator("#hol-body tr").count()) === 1 && (await val("hol-body")).includes("Yılbaşı"), `${label}: holiday list`);
  await setDate("start", 2, 1, 2026);
  expect((await val("count-main")) === "21 iş günü", `${label}: from 2 January gave ${await val("count-main")}`);
  await page.uncheck("#include-start");
  expect((await val("count-main")) === "20 iş günü" && (await val("range")).includes("hariç"), `${label}: excluded start gave ${await val("count-main")}`);
  await page.check("#include-start");

  await setDate("start", 1, 1, 2026);
  await setDate("end", 31, 12, 2026);
  expect((await val("count-main")) === "249,5 iş günü" && (await val("half")) === "3 gün", `${label}: 2026 gave ${await val("count-main")}`);
  await pick("arefe", "work");
  expect((await val("count-main")) === "251 iş günü", `${label}: arefe as work gave ${await val("count-main")}`);
  await pick("arefe", "off");
  expect((await val("count-main")) === "248 iş günü", `${label}: arefe off gave ${await val("count-main")}`);
  await pick("arefe", "half");
  await page.check("#saturday");
  expect((await val("count-main")) === "299,5 iş günü", `${label}: saturday gave ${await val("count-main")}`);
  await page.uncheck("#saturday");
  await page.uncheck("#holidays");
  expect((await val("count-main")) === "261 iş günü" && !(await page.isVisible("#hol-wrap")), `${label}: no holidays gave ${await val("count-main")}`);
  await page.check("#holidays");

  await setDate("start", 1, 12, 2035);
  await setDate("end", 10, 1, 2037);
  expect((await val("years-note")).includes("2036-2037"), `${label}: uncovered years not noted: ${await val("years-note")}`);
  await setDate("start", 31, 1, 2026);
  await setDate("end", 1, 1, 2026);
  expect((await val("count-main")) === "21 iş günü" && (await val("status")).length > 10, `${label}: swap gave ${await val("count-main")}`);
  await setDate("end", 31, 2, 2023);
  expect((await val("status")).includes("28 gün"), `${label}: missing day not reported`);

  await setDate("base", 2, 12, 2026);
  await page.fill("#shift-days", "20");
  expect((await val("shift-out")) === "30 Aralık 2026" && (await val("shift-sub")) === "Çarşamba, 28 takvim günü sonra", `${label}: add gave ${await val("shift-out")} ${await val("shift-sub")}`);
  await setDate("base", 18, 3, 2026);
  await page.fill("#shift-days", "1");
  expect((await val("shift-out")) === "23 Mart 2026" && (await val("shift-status")).includes("1,5") && (await page.locator("#shift-hol-body tr").count()) === 4, `${label}: arefe shift gave ${await val("shift-out")}`);
  await pick("op", "sub");
  await setDate("base", 23, 3, 2026);
  expect((await val("shift-out")) === "18 Mart 2026" && (await val("shift-formula")).includes("- 1 iş günü"), `${label}: sub gave ${await val("shift-out")}`);
  await page.fill("#shift-days", "abc");
  expect((await val("shift-out")) === "-" && (await val("shift-status")).length > 10, `${label}: bad shift not reported`);
  await pick("arefe", "work");
  await page.reload({ waitUntil: "networkidle" });
  expect(await page.isChecked('input[name="op"][value="sub"]'), `${label}: op not remembered`);
  expect(await page.isChecked('input[name="arefe"][value="work"]'), `${label}: arefe not remembered`);

  await pick("op", "add");
  await pick("arefe", "half");
  await setDate("start", 1, 3, 2026);
  await setDate("end", 31, 5, 2026);
  await setDate("base", 2, 12, 2026);
  await page.fill("#shift-days", "20");
  await page.screenshot({ path: `${shots}/tr-isg-${width}.png`, fullPage: true });
  await langMenu(page, label, "tr", { en: "/", tr: ISG }, null);
  finish(errors, label);
  await context.close();
}

for (const width of [1280, 390]) {
  const label = `saat ${width}`;
  const { context, page, errors } = await open(width, SAAT, label);
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "networkidle" });
  const val = (id) => page.textContent(`#${id}`);
  const row = (n, k) => page.locator(".avg-row:not(.avg-head)").nth(n).locator(`[data-k="${k}"]`);
  const pick = (value) => page.locator(`label:has(input[name="op"][value="${value}"]) span`).click();
  expect((await page.locator(`a[href="${ISG}"]`).count()) >= 1 && (await page.locator(`a[href="${GUN}"]`).count()) >= 1, `${label}: no links to the date tools`);
  expect((await page.locator(".saat-table:not(.saat-gun) tbody tr").count()) === 12, `${label}: minute table rows`);
  expect((await page.locator(".saat-gun tbody tr").nth(5).locator("td").textContent()) === "4 gün 4 saat", `${label}: 100 hours not 4 gün 4 saat`);

  await page.fill("#start", "08:30");
  await page.fill("#end", "17:00");
  expect((await val("span-out")) === "8 saat 30 dakika" && (await val("span-dec")) === "8,5 saat" && (await val("span-break")) === "Yok", `${label}: span gave ${await val("span-out")}`);
  await page.fill("#break", "60");
  expect((await val("span-out")) === "7 saat 30 dakika" && (await val("span-min")) === "450 dakika" && (await val("span-dec")) === "7,5 saat", `${label}: break gave ${await val("span-out")}`);
  expect((await val("span-formula")).includes("8 saat 30 dakika - 60 dakika mola = 7 saat 30 dakika"), `${label}: span formula ${await val("span-formula")}`);
  await page.fill("#break", "600");
  expect((await val("span-out")) === "-" && (await val("span-status")).includes("uzun olamaz"), `${label}: long break not reported`);
  await page.fill("#break", "");
  await page.fill("#start", "22:00");
  await page.fill("#end", "0600");
  expect((await val("span-out")) === "8 saat" && (await val("span-sub")).includes("ertesi gün") && (await val("span-status")).includes("ertesi güne"), `${label}: night gave ${await val("span-out")}`);
  await page.fill("#start", "9:20");
  await page.fill("#end", "10:00");
  expect((await val("span-dec")) === "0,67 saat" && (await val("span-formula")).includes("≈"), `${label}: rounding gave ${await val("span-dec")}`);
  await page.fill("#end", "25:00");
  expect((await val("span-out")) === "-" && (await val("span-status")).includes("Bitiş"), `${label}: bad end not reported`);
  await page.fill("#end", "8:");
  expect((await val("span-status")) === "", `${label}: half typed time reported`);

  await page.fill("#from-d", "14.02.2024");
  expect((await page.inputValue("#from-m")) === "2" && (await page.inputValue("#from-y")) === "2024", `${label}: pasted date not spread`);
  expect((await val("el-out")).includes("gün") && (await val("el-sub")).includes("geçti"), `${label}: elapsed to now gave ${await val("el-out")}`);
  await page.fill("#from-time", "20:00");
  await page.fill("#to-d", "25.12.2026");
  await page.fill("#to-time", "09:00");
  expect((await val("el-out")) === "1.044 gün 13 saat" && (await val("el-hours")) === "25.069 saat" && (await val("el-ymd")) === "2 yıl 10 ay 10 gün", `${label}: elapsed gave ${await val("el-out")} ${await val("el-hours")} ${await val("el-ymd")}`);
  await page.fill("#to-d", "1.1.2020");
  expect((await val("el-status")).includes("önce"), `${label}: swapped dates not reported`);
  await page.fill("#to-d", "");
  expect((await val("el-out")) === "-", `${label}: half a date still gave a result`);
  await page.fill("#to-y", "");
  await page.selectOption("#to-m", "");
  expect((await val("el-status")).includes("bitiş tarihini"), `${label}: end time without a date not reported`);
  await page.fill("#to-time", "");
  await page.fill("#from-d", "1.1.2999");
  expect((await val("el-sub")).includes("kaldı"), `${label}: future date not a countdown`);
  await page.click('[data-today="to"]');
  expect((await page.inputValue("#to-y")).length === 4, `${label}: today button did nothing`);
  await page.fill("#to-d", "25.12.2026");
  await page.fill("#to-time", "09:00");
  await page.fill("#from-d", "14.02.2024");

  await page.fill("#base", "22:00");
  await page.fill("#shift-h", "3");
  await page.fill("#shift-m", "30");
  expect((await val("shift-out")) === "01:30" && (await val("shift-sub")) === "Ertesi gün" && (await val("shift-formula")).includes("(ertesi gün)"), `${label}: add gave ${await val("shift-out")}`);
  await page.fill("#shift-m", "90");
  expect((await val("shift-out")) === "02:30" && (await val("shift-dur")) === "4 saat 30 dakika", `${label}: minute overflow gave ${await val("shift-out")}`);
  await pick("sub");
  await page.fill("#base", "01:00");
  await page.fill("#shift-h", "50");
  await page.fill("#shift-m", "");
  expect((await val("shift-out")) === "23:00" && (await val("shift-sub")) === "3 gün önce", `${label}: sub gave ${await val("shift-out")} ${await val("shift-sub")}`);
  await page.fill("#shift-h", "x");
  expect((await val("shift-out")) === "-" && (await val("shift-status")).length > 5, `${label}: bad hours not reported`);
  await page.reload({ waitUntil: "networkidle" });
  expect(await page.isChecked('input[name="op"][value="sub"]'), `${label}: op not remembered`);
  expect((await page.inputValue("#start")) === "", `${label}: times were kept`);
  await pick("add");

  await row(0, "h").fill("7");
  await row(0, "m").fill("45");
  await row(1, "h").fill("8");
  await row(1, "m").fill("30");
  await page.click("#add-row");
  expect((await page.locator(".avg-row:not(.avg-head)").count()) === 4, `${label}: row not added`);
  await row(3, "m").fill("90");
  expect((await val("sum-out")) === "17 saat 45 dakika" && (await val("sum-hm")) === "17:45" && (await val("sum-dec")) === "17,75 saat" && (await val("sum-status")).includes("60"), `${label}: sum gave ${await val("sum-out")}`);
  await row(2, "h").fill("-2");
  expect((await val("sum-out")) === "-" && (await val("sum-status")).includes("3."), `${label}: bad row not reported`);
  await page.locator(".avg-row:not(.avg-head)").nth(2).locator(".avg-del").click();
  expect((await page.locator(".avg-row:not(.avg-head)").count()) === 3 && (await val("sum-out")) === "17 saat 45 dakika", `${label}: row not removed`);

  await page.fill("#from-d", "14.02.2024");
  await page.fill("#from-time", "20:00");
  await page.fill("#to-d", "25.12.2026");
  await page.fill("#to-time", "09:00");
  await page.fill("#start", "08:30");
  await page.fill("#end", "17:00");
  await page.fill("#break", "60");
  await page.fill("#base", "22:00");
  await page.fill("#shift-h", "3");
  await page.fill("#shift-m", "30");
  await page.screenshot({ path: `${shots}/tr-saat-${width}.png`, fullPage: true });
  await langMenu(page, label, "tr", { en: "/", tr: SAAT }, null);
  finish(errors, label);
  await context.close();
}

for (const width of [1280, 390]) {
  const label = `kura ${width}`;
  const { context, page, errors } = await open(width, KURA, label);
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "networkidle" });
  const val = (id) => page.textContent(`#${id}`);
  const pick = (value) => page.locator(`label:has(input[name="mode"][value="${value}"]) span`).click();
  const items = (sel) => page.locator(sel).allTextContents();
  expect((await page.locator(`a[href="${COMPARE.tr}"]`).count()) >= 1, `${label}: no link to metin karşılaştırma`);
  expect((await page.isVisible("#winners")) && !(await page.isVisible("#groups")) && !(await page.isVisible("#min")), `${label}: names mode shows the wrong fields`);

  await page.click("#draw");
  expect((await val("status")).includes("en az bir isim") && (await val("out")) === "-", `${label}: empty list not reported`);
  const names = ["Ayşe", "Mehmet", "Zeynep", "Can", "Elif", "Burak", "Deniz", "Selin"];
  await page.fill("#list", [...names, "", "  ayşe  ", "IŞIK", "Işık"].join("\n"));
  expect((await val("list-count")) === "9 isim. 2 tekrar eden isim ve 1 boş satır sayılmadı.", `${label}: count ${await val("list-count")}`);
  await page.fill("#winners", "3");
  await page.fill("#reserves", "2");
  await page.click("#draw");
  const w = await items("#result .kura-block:nth-child(1) li");
  const r = await items("#result .kura-block:nth-child(2) li");
  const pool = [...names, "IŞIK"];
  expect(w.length === 3 && r.length === 2 && new Set([...w, ...r]).size === 5 && [...w, ...r].every((n) => pool.includes(n)), `${label}: draw gave ${w} / ${r}`);
  expect((await val("out")) === "3 asil, 2 yedek" && (await val("out-label")) === "9 isim arasından", `${label}: head ${await val("out")}`);
  expect(/^Çekiliş zamanı: \d{1,2} \S+ \d{4} \S+, \d{2}:\d{2}:\d{2}$/.test(await val("stamp")), `${label}: stamp ${await val("stamp")}`);
  expect((await val("draw")) === "Yeniden çek", `${label}: button not relabelled`);
  await page.click("#copy");
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied.startsWith("Kura sonucu\nÇekiliş zamanı:") && copied.includes(`Asiller\n1. ${w[0]}\n2. ${w[1]}\n3. ${w[2]}`) && copied.includes(`Yedekler\n1. ${r[0]}\n2. ${r[1]}`), `${label}: copy gave ${copied}`);
  const firsts = new Set();
  for (let i = 0; i < 20; i++) {
    await page.click("#draw");
    firsts.add(await page.textContent("#result li"));
  }
  expect(firsts.size > 1, `${label}: redraws always gave ${[...firsts]}`);

  await page.fill("#winners", "1");
  await page.fill("#reserves", "0");
  expect((await val("status")).includes("değişti"), `${label}: stale result not flagged`);
  await page.click("#draw");
  expect((await val("out")) === (await page.textContent("#result li")) && (await page.locator("#result .kura-block").count()) === 1, `${label}: single winner not shown as the head`);
  await page.fill("#winners", "20");
  await page.click("#draw");
  expect((await page.locator("#result li").count()) === 9 && (await val("status")).includes("boş kaldı"), `${label}: short list not reported`);
  await page.fill("#winners", "0");
  await page.click("#draw");
  expect((await val("out")) === "-" && (await val("status")).includes("Asil sayısını"), `${label}: zero winners not refused`);
  await page.fill("#winners", "3");
  await page.uncheck("#dedupe");
  expect((await val("list-count")).startsWith("11 isim."), `${label}: dedupe off gave ${await val("list-count")}`);
  await page.check("#dedupe");

  await pick("groups");
  expect((await page.isVisible("#groups")) && !(await page.isVisible("#winners")) && (await val("out")) === "-", `${label}: groups mode`);
  await page.fill("#groups", "4");
  await page.click("#draw");
  const sizes = await page.locator("#result .kura-block").evaluateAll((bs) => bs.map((b) => b.querySelectorAll("li").length));
  expect(sizes.join(",") === "3,2,2,2" && (await val("out")) === "4 takım", `${label}: groups ${sizes}`);
  await page.fill("#groups", "12");
  await page.click("#draw");
  expect((await val("status")).includes("en az 12 isim"), `${label}: too many groups not reported`);

  await pick("numbers");
  expect((await page.isVisible("#min")) && !(await page.isVisible("#list")), `${label}: numbers mode`);
  await page.fill("#min", "1");
  await page.fill("#max", "10");
  await page.fill("#count", "10");
  await page.click("#draw");
  const nums = (await items("#result .kura-nums li")).map(Number);
  expect([...nums].sort((a, b) => a - b).join(",") === "1,2,3,4,5,6,7,8,9,10" && (await val("result")).includes("Küçükten büyüğe: 1, 2, 3"), `${label}: numbers ${nums}`);
  await page.fill("#count", "11");
  await page.click("#draw");
  expect((await val("status")).includes("10 sayı var"), `${label}: too many unique numbers not reported`);
  await page.check("#repeat");
  await page.click("#draw");
  expect((await page.locator("#result .kura-nums li").count()) === 11, `${label}: repeating draw`);
  await page.fill("#min", "50");
  await page.click("#draw");
  expect((await val("status")).includes("büyük olamaz"), `${label}: backwards range not reported`);
  await page.fill("#min", "1");
  await page.fill("#max", "100");
  await page.fill("#count", "1");
  await page.press("#count", "Enter");
  const one = Number(await val("out"));
  expect(one >= 1 && one <= 100, `${label}: single number ${one}`);
  await page.reload({ waitUntil: "networkidle" });
  expect((await page.isChecked('input[name="mode"][value="numbers"]')) && (await page.isChecked("#repeat")), `${label}: options not remembered`);
  expect((await val("out")) === "-", `${label}: result was kept`);

  await pick("names");
  await page.fill("#list", names.join("\n"));
  await page.fill("#winners", "3");
  await page.fill("#reserves", "2");
  await page.click("#draw");
  await page.screenshot({ path: `${shots}/tr-kura-${width}.png`, fullPage: true });
  await pick("groups");
  await page.fill("#groups", "3");
  await page.click("#draw");
  await page.locator(".kura").screenshot({ path: `${shots}/tr-kura-groups-${width}.png` });
  await langMenu(page, label, "tr", { en: "/", tr: KURA }, null);
  finish(errors, label);
  await context.close();
}

for (const width of [1280, 390]) {
  const label = `qr ${width}`;
  const { context, page, errors } = await open(width, QR, label);
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "networkidle" });
  const val = (id) => page.textContent(`#${id}`);
  const pick = (name, value) => page.locator(`label:has(input[name="${name}"][value="${value}"]) span`).click();
  const ready = () => page.waitForFunction(() => new Promise((r) => requestAnimationFrame(() => r(true))));
  const raw = () => page.textContent("#raw");
  /** Downloads the PNG and returns what jsQR reads from it, or null when no decoder is configured. */
  async function decodePng(name) {
    const [download] = await Promise.all([page.waitForEvent("download"), page.click("#png")]);
    const file = `${shots}/qr-${name}-${width}.png`;
    await download.saveAs(file);
    expect(/^qr-kod-[\w-]+\.png$/.test(download.suggestedFilename()), `${label}: PNG file name ${download.suggestedFilename()}`);
    const png = decoders.PNG?.sync.read(await readFile(file));
    if (!png) return null;
    expect(png.width === Number(await page.inputValue("#px")), `${label}: PNG is ${png.width}px`);
    const got = decoders.jsQR(new Uint8ClampedArray(png.data), png.width, png.height);
    return got ? Buffer.from(got.binaryData).toString("utf8") : "";
  }
  async function roundTrip(name, want) {
    await ready();
    const got = await decodePng(name);
    if (got !== null) expect(got === want, `${label}: ${name} PNG decodes to ${JSON.stringify(got)}, want ${JSON.stringify(want)}`);
  }

  expect((await page.locator('a[href="/tr/turkce-karakter-temizleme/"]').count()) >= 1, `${label}: no link to Türkçe karakter temizleme`);
  expect((await page.textContent("main")).includes("DENSO WAVE INCORPORATED"), `${label}: trademark note missing`);
  expect((await page.isDisabled("#png")) && (await page.isDisabled("#svg")) && (await page.locator("#qr").count()) === 0, `${label}: empty state has a code`);
  expect((await val("qr-empty")).includes("Yazmaya başlayınca"), `${label}: empty message ${await val("qr-empty")}`);

  const turkish = "ğüşıöç İ ĞÜŞIÖÇ: QR kod denemesi";
  await page.fill("#q-text", turkish);
  await ready();
  expect((await page.locator("#qr path").count()) === 1 && !(await page.isDisabled("#png")), `${label}: no preview after typing`);
  expect((await val("fill")).startsWith("44 / ") && (await val("ecl")) === "M, yaklaşık %15" && /^\d+ \(\d+ × \d+ kare\)$/.test(await val("version")), `${label}: info rows ${await val("version")} | ${await val("fill")}`);
  await roundTrip("turkish", turkish);
  await page.screenshot({ path: `${shots}/tr-qr-${width}.png`, fullPage: true });

  const longUrl = `https://www.example.com/kampanya/kis-indirimi?utm_source=brosur&utm_medium=qr&urun=${"kahve-makinesi-".repeat(16)}son`;
  await page.fill("#q-text", longUrl);
  await roundTrip("long-url", longUrl);

  await page.fill("#q-text", "a".repeat(2400));
  await ready();
  expect((await page.isDisabled("#png")) && (await val("qr-empty")).includes("2.331") && (await val("qr-empty")).includes("L düzeyini"), `${label}: too long not reported: ${await val("qr-empty")}`);
  await pick("level", "L");
  await ready();
  expect((await page.locator("#qr").count()) === 1 && (await val("ecl")).startsWith("L"), `${label}: level L did not fit 2400 bytes`);
  await page.fill("#q-text", "a".repeat(3000));
  await ready();
  expect((await val("qr-empty")).includes("Metni kısaltman"), `${label}: over the L limit ${await val("qr-empty")}`);
  await pick("level", "M");

  await pick("type", "wifi");
  expect((await page.isVisible("#w-ssid")) && !(await page.isVisible("#q-text")), `${label}: wifi fields not shown`);
  await page.fill("#w-ssid", 'Ev Ağı; 5G');
  await page.fill("#w-pass", 'şifre:1234,"x"');
  const wifiText = 'WIFI:T:WPA;S:Ev Ağı\\; 5G;P:şifre\\:1234\\,\\"x\\";;';
  await ready();
  expect((await raw()) === wifiText, `${label}: wifi payload ${await raw()}`);
  await roundTrip("wifi", wifiText);
  await page.fill("#w-pass", "kısa");
  await ready();
  expect((await val("qr-empty")).includes("8 ile 63") && (await page.isDisabled("#png")), `${label}: short WPA password accepted`);
  await page.selectOption("#w-auth", "nopass");
  await page.check("#w-hidden");
  await ready();
  expect((await raw()) === "WIFI:T:nopass;S:Ev Ağı\\; 5G;H:true;;", `${label}: open hidden network ${await raw()}`);

  await pick("type", "vcard");
  await page.fill("#v-first", "Ayşe");
  await page.fill("#v-last", "Yılmaz");
  await page.fill("#v-phone", "+90 532 123 45 67");
  await page.fill("#v-mail", "ayse@ornek.com.tr");
  await page.fill("#v-org", "Örnek, Ltd.");
  const card = "BEGIN:VCARD\r\nVERSION:3.0\r\nN:Yılmaz;Ayşe;;;\r\nFN:Ayşe Yılmaz\r\nORG:Örnek\\, Ltd.\r\nTEL;TYPE=CELL:+905321234567\r\nEMAIL;TYPE=INTERNET:ayse@ornek.com.tr\r\nEND:VCARD";
  await ready();
  expect((await page.evaluate(() => document.getElementById("raw").textContent)) === card, `${label}: vcard ${JSON.stringify(await raw())}`);
  await roundTrip("vcard", card);

  await pick("type", "email");
  await page.fill("#m-to", "info@ornek.com");
  await page.fill("#m-subject", "Sipariş");
  await ready();
  expect((await raw()) === "mailto:info@ornek.com?subject=Sipari%C5%9F", `${label}: mailto ${await raw()}`);
  await pick("type", "tel");
  await page.fill("#t-phone", "0532 123 45 67");
  await ready();
  expect((await raw()) === "tel:05321234567", `${label}: tel ${await raw()}`);
  await pick("type", "sms");
  await page.fill("#s-phone", "+90 532 123 45 67");
  await page.fill("#s-body", "Saat 18:00'de geliyorum");
  await ready();
  expect((await raw()) === "SMSTO:+905321234567:Saat 18:00'de geliyorum", `${label}: sms ${await raw()}`);
  await roundTrip("sms", await raw());

  await page.fill("#fg", "#ffd700");
  await ready();
  expect((await page.getAttribute("#contrast", "class")).includes("warn") && (await val("contrast")).includes("en az %40"), `${label}: yellow not flagged: ${await val("contrast")}`);
  expect((await page.getAttribute("#qr path", "fill")) === "#ffd700", `${label}: preview ignores the colour`);
  await page.fill("#fg", "#ffffff");
  await page.fill("#bg", "#000000");
  await ready();
  expect((await val("contrast")).includes("Kareler zeminden açık"), `${label}: inverted not flagged: ${await val("contrast")}`);
  await page.fill("#fg", "#1e3a8a");
  await page.fill("#bg", "#ffffff");
  await page.selectOption("#border", "0");
  await ready();
  expect(!(await page.getAttribute("#contrast", "class")).includes("warn") && (await val("contrast")).includes("4 karenin altında"), `${label}: border note ${await val("contrast")}`);
  expect((await page.getAttribute("#qr", "viewBox")) === "0 0 33 33", `${label}: border 0 viewBox ${await page.getAttribute("#qr", "viewBox")}`);
  await page.selectOption("#border", "4");
  await page.selectOption("#px", "512");
  await roundTrip("sms-blue", await raw());

  const [svgDl] = await Promise.all([page.waitForEvent("download"), page.click("#svg")]);
  const svgFile = `${shots}/qr-sms-${width}.svg`;
  await svgDl.saveAs(svgFile);
  const svg = await readFile(svgFile, "utf8");
  expect(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 41 41" width="512" height="512"') && svg.includes('fill="#1e3a8a"'), `${label}: SVG ${svg.slice(0, 120)}`);
  if (decoders.PNG) {
    const shot = await browser.newPage({ viewport: { width: 600, height: 600 } });
    await shot.setContent(`<body style="margin:0;background:#fff">${svg}</body>`);
    const png = decoders.PNG.sync.read(await shot.screenshot({ clip: { x: 0, y: 0, width: 512, height: 512 } }));
    await shot.close();
    const got = decoders.jsQR(new Uint8ClampedArray(png.data), png.width, png.height);
    expect(got && Buffer.from(got.binaryData).toString("utf8") === (await raw()), `${label}: SVG decodes to ${got?.data}`);
  }

  if (await page.isVisible("#copy")) {
    await page.click("#copy");
    await page.waitForFunction(() => document.getElementById("status").textContent.includes("panoya"));
    expect((await val("status")) === "Görsel panoya kopyalandı.", `${label}: copy ${await val("status")}`);
    const types = await page.evaluate(async () => (await navigator.clipboard.read()).flatMap((i) => i.types));
    expect(types.includes("image/png"), `${label}: clipboard holds ${types}`);
  } else expect(false, `${label}: copy button hidden in Chrome`);

  await page.reload({ waitUntil: "networkidle" });
  expect((await page.isChecked('input[name="type"][value="sms"]')) && (await page.inputValue("#px")) === "512" && (await page.inputValue("#fg")) === "#1e3a8a", `${label}: settings not remembered`);
  expect((await page.inputValue("#s-phone")) === "" && (await page.locator("#qr").count()) === 0, `${label}: content was kept`);
  await page.evaluate(() => localStorage.clear());

  await pick("type", "text");
  await page.fill("#q-text", "https://tools.halit.org/tr/qr-kod-olusturma/");
  await ready();
  await page.locator(".qr").screenshot({ path: `${shots}/tr-qr-tool-${width}.png` });
  await langMenu(page, label, "tr", { en: "/", tr: QR }, null);
  finish(errors, label);
  await context.close();

  const dark = await open(width, QR, `${label} dark`, { colorScheme: "dark" });
  await dark.page.fill("#q-text", "https://tools.halit.org/tr/qr-kod-olusturma/");
  await dark.page.waitForSelector("#qr");
  await dark.page.screenshot({ path: `${shots}/tr-qr-${width}-dark.png`, fullPage: true });
  finish(dark.errors, `${label} dark`);
  await dark.context.close();
}
if (!decoders.PNG) console.warn("QR decoding skipped: set QR_DECODERS to a node_modules folder with jsqr and pngjs to decode the downloaded codes.");

for (const width of [1280, 390]) {
  const label = `şifre ${width}`;
  const { context, page, errors } = await open(width, SIFRE, label);
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "networkidle" });
  const val = (id) => page.textContent(`#${id}`);
  const pick = (name, value) => page.locator(`label:has(input[name="${name}"][value="${value}"]) span`).click();
  const rows = () => page.locator("#list code").allTextContents();
  const LOOK = /[0Oo1lI|]/;

  expect((await page.locator(`a[href="${QR}"]`).count()) >= 1 && (await page.locator(`a[href="${KURA}"]`).count()) >= 1, `${label}: related tool links missing`);
  expect((await page.locator('a[href^="https://pages.nist.gov/800-63-4/sp800-63b.html"]').count()) === 1, `${label}: NIST link missing`);
  let pw = await rows();
  expect(pw.length === 5 && pw.every((p) => p.length === 16 && /[a-z]/.test(p) && /[A-Z]/.test(p) && /\d/.test(p) && /[^a-zA-Z\d]/.test(p)), `${label}: default passwords ${pw}`);
  expect((await val("bits")) === "104 bit" && (await val("label")) === "Çok güçlü" && (await val("pool")) === "94 karakter" && (await val("time")) === "97 trilyon yıl", `${label}: strength ${await val("bits")} | ${await val("time")}`);
  expect((await val("status")) === "5 şifre oluşturuldu." && (await val("copy")).includes("Tümünü kopyala"), `${label}: status ${await val("status")}`);
  await page.click("#regen");
  expect((await rows()).join() !== pw.join(), `${label}: Yeniden oluştur gave the same passwords`);

  pw = await rows();
  await page.locator("#list li:nth-child(2) button").click();
  expect((await page.evaluate(() => navigator.clipboard.readText())) === pw[1] && (await val("status")) === "Panoya kopyalandı.", `${label}: row copy`);
  expect((await page.getAttribute("#list li:nth-child(2) button", "aria-label")) === "2. şifreyi kopyala", `${label}: row button label`);
  await page.click("#copy");
  expect((await page.evaluate(() => navigator.clipboard.readText())) === pw.join("\n") && (await val("status")).startsWith("5 şifre panoya"), `${label}: copy all`);

  await pick("count", "10");
  expect((await rows()).length === 10, `${label}: count 10`);
  await pick("count", "1");
  expect((await rows()).length === 1 && (await val("copy")).includes("Kopyala") && !(await val("copy")).includes("Tümünü"), `${label}: count 1`);
  await pick("count", "5");

  await page.fill("#length", "128");
  pw = await rows();
  expect(pw.every((p) => p.length === 128) && (await page.inputValue("#length-range")) === "128" && (await page.locator("#time sup").count()) === 1, `${label}: length 128 ${await val("time")}`);
  expect((await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, `${label}: 128 characters overflow`);
  await page.locator(".sifre").screenshot({ path: `${shots}/tr-sifre-128-${width}.png` });
  await page.fill("#length", "3");
  expect((await val("status")).includes("4 ile 128") && (await rows()).length === 0 && (await val("bits")) === "-" && (await page.isDisabled("#copy")), `${label}: too short accepted`);
  await page.fill("#length-range", "40");
  expect((await page.inputValue("#length")) === "40" && (await rows()).every((p) => p.length === 40), `${label}: slider did not drive the length`);

  for (const id of ["lower", "upper", "digits", "symbols"]) await page.uncheck(`#${id}`);
  expect((await val("status")) === "En az bir karakter türü seç." && (await rows()).length === 0, `${label}: no sets not reported`);
  await page.check("#lower");
  await page.check("#digits");
  await page.check("#no-lookalike");
  await page.uncheck("#each-set");
  await page.fill("#length", "4");
  pw = await rows();
  expect(pw.every((p) => /^[a-z2-9]{4}$/.test(p) && !LOOK.test(p)), `${label}: look-alikes ${pw}`);
  expect((await val("pool")) === "32 karakter" && (await val("bits")) === "20 bit" && (await val("label")) === "Zayıf" && (await val("time")) === "1 saniyeden kısa" && (await val("note")).includes("15 karakter"), `${label}: small pool ${await val("bits")} ${await val("pool")}`);
  await page.check("#each-set");
  await page.fill("#length", "24");
  for (let i = 0; i < 10; i++) {
    await page.click("#regen");
    expect((await rows()).every((p) => /[a-z]/.test(p) && /\d/.test(p) && !LOOK.test(p)), `${label}: each set missing`);
  }

  await pick("mode", "pin");
  expect(!(await page.isVisible("#symbols")) && !(await page.isVisible("#each-set")) && (await page.inputValue("#length")) === "6" && (await page.getAttribute("#length-range", "max")) === "12", `${label}: PIN mode fields`);
  pw = await rows();
  expect(pw.length === 5 && pw.every((p) => /^\d{6}$/.test(p)) && (await val("bits")) === "19 bit" && (await val("pool")) === "10 rakam" && (await val("note")).includes("deneme sınırı"), `${label}: PIN ${pw} ${await val("bits")}`);
  expect((await val("length-hint")) === "4 ile 12 rakam arası." && (await val("status")) === "5 PIN oluşturuldu.", `${label}: PIN hint ${await val("length-hint")}`);
  await page.fill("#length", "13");
  expect((await val("status")).includes("4 ile 12"), `${label}: PIN 13 accepted`);
  await page.fill("#length", "4");
  pw = await rows();
  await page.screenshot({ path: `${shots}/tr-sifre-pin-${width}.png`, fullPage: true });

  await page.reload({ waitUntil: "networkidle" });
  const stored = await page.evaluate(() => localStorage.getItem("tools.sifre-olusturucu.options") ?? "");
  expect((await page.isChecked('input[name="mode"][value="pin"]')) && (await page.inputValue("#length")) === "4", `${label}: settings not remembered`);
  expect(!pw.some((p) => stored.includes(p)) && Object.keys(JSON.parse(stored)).join() === "mode,count,lengths,sets,eachSet,noLookalike", `${label}: storage holds a password: ${stored}`);
  await pick("mode", "password");
  expect((await page.inputValue("#length")) === "24" && (await page.isChecked("#no-lookalike")) && !(await page.isChecked("#upper")), `${label}: password settings lost after PIN`);
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "networkidle" });
  await page.screenshot({ path: `${shots}/tr-sifre-${width}.png`, fullPage: true });
  await langMenu(page, label, "tr", { en: "/", tr: SIFRE }, null);
  finish(errors, label);
  await context.close();

  const dark = await open(width, SIFRE, `${label} dark`, { colorScheme: "dark" });
  await dark.page.waitForSelector("#list code");
  await dark.page.screenshot({ path: `${shots}/tr-sifre-${width}-dark.png`, fullPage: true });
  finish(dark.errors, `${label} dark`);
  await dark.context.close();
}

for (const width of [1440, 390]) {
  const label = `kalan ${width}`;
  const { context, page, errors } = await open(width, KALAN, label);
  const val = (id) => page.textContent(`#${id}`);
  const setDate = async (date) => {
    await page.fill("#target-d", String(date.d));
    await page.selectOption("#target-m", String(date.m));
    await page.fill("#target-y", String(date.y));
  };
  const now = new Date();
  const today = { y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() };
  const first = upcoming(today)[0];
  expect((await page.inputValue("#target-d")) === String(first.date.d) && (await page.inputValue("#target-y")) === String(first.date.y), `${label}: default target is not ${first.name}`);
  expect((await page.locator("#picks button").count()) === 8 && (await page.locator("#upcoming-body tr").count()) >= 9, `${label}: presets or upcoming table`);
  expect((await page.locator("#months table").count()) === 4, `${label}: month grids`);
  expect((await page.locator('a[href="/tr/gun-hesaplama/"]').count()) >= 1 && (await page.locator(`a[href="${ISG}"]`).count()) >= 1, `${label}: no links to the date tools`);

  await setDate(shiftDate(today, 60));
  expect((await val("left-main")) === "60 gün" && (await val("weeks")) === "8 hafta 4 gün", `${label}: 60 days gave ${await val("left-main")} ${await val("weeks")}`);
  expect((await val("clock")).startsWith("59 gün "), `${label}: clock gave ${await val("clock")}`);
  expect((await page.evaluate(() => location.hash)).length === 11, `${label}: hash not written`);
  await setDate(shiftDate(today, 1));
  expect((await val("left-main")) === "1 gün" && (await val("ym")) === "1 gün", `${label}: tomorrow gave ${await val("left-main")} ${await val("ym")}`);
  await setDate(shiftDate(today, -9));
  expect((await val("left-main")) === "9 gün" && (await val("main-label")) === "Geçen gün", `${label}: past date gave ${await val("main-label")} ${await val("left-main")}`);
  await setDate({ y: 2027, m: 2, d: 31 });
  expect((await val("left-main")) === "-" && (await val("status")).includes("28 gün"), `${label}: missing day not reported`);

  const day = page.locator("#months table").nth(1).locator("button").first();
  const shown = await day.locator(".l").textContent();
  await day.click();
  expect((await val("left-main")) === shown, `${label}: calendar click gave ${await val("left-main")}, cell says ${shown}`);
  await page.locator("#picks button").first().click();
  expect((await page.inputValue("#target-d")) === String(first.date.d), `${label}: preset click`);

  await page.goto("about:blank");
  await page.goto(`${base}${KALAN}#2030-01-01`, { waitUntil: "networkidle" });
  expect((await page.inputValue("#target-y")) === "2030" && (await page.inputValue("#target-d")) === "1", `${label}: hash date not loaded`);
  await page.goto(base + KALAN, { waitUntil: "networkidle" });
  await page.screenshot({ path: `${shots}/tr-kalan-${width}.png`, fullPage: true });
  await langMenu(page, label, "tr", { en: "/", tr: KALAN }, null);
  finish(errors, label);
  await context.close();
}

for (const path of OTHER) {
  for (const width of [1440, 390]) {
    const label = `${path} ${width}`;
    const { context, page, errors } = await open(width, path, label);
    await page.screenshot({ path: `${shots}/page${path.replace(/\//g, "_")}-${width}.png`, fullPage: true });
    if (path !== "/missing-page") expect((await page.locator(".tool-card").count()) === 27, `${label}: index does not list every tool`);
    if (path !== "/missing-page") expect((await page.locator('.tool-card a[href="/tr/kdv-hesaplama/"]').count()) === 1, `${label}: index does not link KDV`);
    if (path !== "/missing-page") expect((await page.locator('.tool-card a[href="/tr/yas-hesaplama/"]').count()) === 1, `${label}: index does not link yaş hesaplama`);
    if (path !== "/missing-page") expect((await page.locator(`.tool-card a[href="${path === "/tr/" ? GUN : DAYS}"]`).count()) === 1, `${label}: index does not link days between dates`);
    if (path !== "/missing-page") expect((await page.locator('.tool-card a[href="/remove-line-breaks/"]').count()) === 1, `${label}: index does not link remove line breaks`);
    if (path !== "/missing-page") expect((await page.locator(`.tool-card a[href="${INVISIBLE[path === "/tr/" ? "tr" : "en"]}"]`).count()) === 1, `${label}: index does not link the invisible character page`);
    if (path !== "/missing-page") expect((await page.locator('.tool-card a[href="/text-repeater/"]').count()) === 1, `${label}: index does not link the text repeater`);
    if (path !== "/missing-page") expect((await page.locator('.tool-card a[href="/reverse-text/"]').count()) === 1, `${label}: index does not link reverse text`);
    if (path !== "/missing-page") expect((await page.locator(`.tool-card a[href="${FLIP[path === "/tr/" ? "tr" : "en"]}"]`).count()) === 1, `${label}: index does not link upside down text`);
    if (path !== "/missing-page") expect((await page.locator('.tool-card a[href="/chmod-calculator/"]').count()) === 1, `${label}: index does not link the chmod calculator`);
    if (path !== "/missing-page") expect((await page.locator('.tool-card a[href="/slug-generator/"]').count()) === 1, `${label}: index does not link the slug generator`);
    if (path !== "/missing-page") expect((await page.locator(`.tool-card a[href="${SPECIAL[path === "/tr/" ? "tr" : "en"]}"]`).count()) === 1, `${label}: index does not link the special character remover`);
    if (path !== "/missing-page") expect((await page.locator('.tool-card a[href="/tr/karakter-sayaci/"]').count()) === 1, `${label}: index does not link the counter`);
    if (path !== "/missing-page") expect((await page.locator('.tool-card a[href="/word-frequency-counter/"]').count()) === 1, `${label}: index does not link the word frequency counter`);
    if (path !== "/missing-page") expect((await page.locator('.tool-card a[href="/tr/yuzde-hesaplama/"]').count()) === 1, `${label}: index does not link yüzde hesaplama`);
    if (path !== "/missing-page") expect((await page.locator('.tool-card a[href="/tr/ortalama-hesaplama/"]').count()) === 1, `${label}: index does not link ortalama hesaplama`);
    if (path !== "/missing-page") expect((await page.locator(`.tool-card a[href="${ISG}"]`).count()) === 1, `${label}: index does not link iş günü hesaplama`);
    if (path !== "/missing-page") expect((await page.locator(`.tool-card a[href="${SAAT}"]`).count()) === 1, `${label}: index does not link saat hesaplama`);
    if (path !== "/missing-page") expect((await page.locator(`.tool-card a[href="${KALAN}"]`).count()) === 1, `${label}: index does not link kaç gün kaldı`);
    if (path !== "/missing-page") for (const p of [INDIRIM, VIZE]) expect((await page.locator(`.tool-card a[href="${p}"]`).count()) === 1, `${label}: index does not link ${p}`);
    if (path !== "/missing-page") expect((await page.locator(`.tool-card a[href="${KURA}"]`).count()) === 1, `${label}: index does not link kura çekme`);
    if (path !== "/missing-page") expect((await page.locator(`.tool-card a[href="${QR}"]`).count()) === 1 && (await page.locator(".tool-card .demo-qr svg path").count()) === 1, `${label}: index does not link QR kod oluşturma`);
    if (path !== "/missing-page") expect((await page.locator(`.tool-card a[href="${SIFRE}"]`).count()) === 1, `${label}: index does not link şifre oluşturucu`);
    const lang = path === "/tr/" ? "tr" : "en";
    await langMenu(page, label, lang, HOME, `${shots}/menu${path.replace(/\//g, "_")}-${width}.png`);
    finish(errors, label);
    await context.close();
  }
}

await browser.close();
server.close();
if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log(`browser check passed, screenshots in ${shots}/`);
