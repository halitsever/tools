/**
 * Local browser check of _site/ at 1440 and 390 px, English and Turkish: paste, copy, options, layout.
 * Needs playwright-core and Chrome, which CI does not have: PLAYWRIGHT_CORE=<path> CHROME=<path> node scripts/browser-check.mjs [shots dir]
 */
import { createServer } from "node:http";
import { readFile, mkdir } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("../_site/", import.meta.url));
const shots = process.argv[2] ?? "shots";
const pw = process.env.PLAYWRIGHT_CORE ?? `${process.env.HOME}/.cache/seo-cdp/node_modules/playwright-core/index.mjs`;
const { chromium } = await import(pathToFileURL(pw).href);
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon", ".xml": "application/xml", ".txt": "text/plain", ".webmanifest": "application/manifest+json" };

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
const OTHER = ["/", "/tr/", "/missing-page"];

async function open(width, path, label) {
  const context = await browser.newContext({ viewport: { width, height: width > 500 ? 900 : 844 }, deviceScaleFactor: width > 500 ? 1 : 2 });
  await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: base });
  // The analytics beacon is stubbed so a local run never reports a page view.
  await context.route("https://static.cloudflareinsights.com/**", (r) => r.fulfill({ status: 200, contentType: "text/javascript", body: "" }));
  const page = await context.newPage();
  const errors = [];
  // The 404 page answers with status 404 on purpose, which Chrome logs as a failed resource.
  page.on("console", (m) => m.type() === "error" && !(path === "/missing-page" && /status of 404/.test(m.text())) && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(base + path, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow <= 0, `${label}: horizontal scroll ${overflow}px`);
  return { context, page, errors };
}

const pasteEvent = (types) =>
  `(() => { const dt = new DataTransfer(); for (const [t, v] of Object.entries(${JSON.stringify(types)})) dt.setData(t, v);
  const src = document.getElementById("src"); src.focus();
  src.dispatchEvent(new ClipboardEvent("paste", { clipboardData: dt, bubbles: true, cancelable: true })); return document.getElementById("out").value; })()`;

for (const lang of ["en", "tr"]) {
  for (const width of [1440, 390]) {
    const label = `${lang} tool ${width}`;
    const { context, page, errors } = await open(width, TOOL[lang], label);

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
    expect(errors.length === 0, `${label}: console errors ${errors.join(" | ")}`);
    await context.close();
  }
}

for (const path of OTHER) {
  for (const width of [1440, 390]) {
    const label = `${path} ${width}`;
    const { context, page, errors } = await open(width, path, label);
    await page.screenshot({ path: `${shots}/page${path.replace(/\//g, "_")}-${width}.png`, fullPage: true });
    expect(errors.length === 0, `${label}: console errors ${errors.join(" | ")}`);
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
