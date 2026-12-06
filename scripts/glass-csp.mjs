/**
 * Prints the CSP hashes of the <style> elements the glass adds at runtime, for `styles` in scripts/glass.mjs.
 * Build first. Needs playwright-core and Chrome, like browser-check.mjs: PLAYWRIGHT_CORE=<path> CHROME=<path> node scripts/glass-csp.mjs
 */
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { extname, join, normalize } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("../_site/", import.meta.url));
const pw = process.env.PLAYWRIGHT_CORE ?? `${process.env.HOME}/.cache/seo-cdp/node_modules/playwright-core/index.mjs`;
const { chromium } = await import(pathToFileURL(pw).href);
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".woff2": "font/woff2" };

const server = createServer(async (req, res) => {
  let path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (path.endsWith("/")) path += "index.html";
  try {
    const body = await readFile(join(root, path));
    res.writeHead(200, { "content-type": TYPES[extname(path)] ?? "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404);
    res.end();
  }
}).listen(0, "127.0.0.1");
await new Promise((r) => server.once("listening", r));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", headless: true });

const hashes = new Set();
// Pages with every island kind in use; the menu is opened because its popup brings a style of its own.
for (const path of ["/tr/kura-cekme/", "/text-compare/"]) {
  const page = await browser.newPage();
  await page.route("https://static.cloudflareinsights.com/**", (r) => r.fulfill({ status: 200, contentType: "text/javascript", body: "" }));
  await page.goto(`${base}${path}?glass=on`, { waitUntil: "networkidle" });
  await page.waitForFunction(() => [...document.querySelectorAll("[data-glass-island]")].every((el) => el.hasAttribute("data-glass-mounted")), null, { timeout: 20000 });
  await page.locator('[data-glass-island="menu"] button').first().click();
  await page.waitForTimeout(1500);
  for (const text of await page.evaluate(() => [...document.querySelectorAll("style")].map((s) => s.textContent))) {
    hashes.add(`sha256-${createHash("sha256").update(text).digest("base64")}`);
  }
  await page.close();
}
console.log(JSON.stringify([...hashes], null, 2));
await browser.close();
server.close();
