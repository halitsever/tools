/**
 * Local check of the installable app in _site/: manifests, service worker, offline pages, cache turnover, install button.
 * Lighter than browser-check.mjs. Same env: PLAYWRIGHT_CORE=<path> CHROME=<path> node scripts/pwa-check.mjs [shots dir]
 */
import { createServer } from "node:http";
import { readFile, mkdir, mkdtemp, rm } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("../_site/", import.meta.url));
const shots = process.argv[2] ?? "shots";
const pw = process.env.PLAYWRIGHT_CORE ?? `${process.env.HOME}/.cache/seo-cdp/node_modules/playwright-core/index.mjs`;
const { chromium } = await import(pathToFileURL(pw).href);
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon", ".webmanifest": "application/manifest+json", ".woff2": "font/woff2" };

/** `down` drops every connection like a lost network; `deploy` serves a changed sw.js and page, as after a new build. */
const state = { down: false, deploy: false };
const server = createServer(async (req, res) => {
  if (state.down) return req.socket.destroy();
  let path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (path.endsWith("/")) path += "index.html";
  try {
    let body = await readFile(join(root, path));
    if (state.deploy && path === "/sw.js") body = String(body).replace(/BUILD="(\w+)"/, 'BUILD="$1next"');
    if (state.deploy && path === "/text-compare/index.html") body = String(body).replace("<main", '<p id="deployed">new</p><main');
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

const sw = String(await readFile(join(root, "sw.js")));
const PRECACHE = JSON.parse(sw.match(/PRECACHE=(\[[^\]]*\])/)[1]);
const PAGES = PRECACHE.filter((u) => u.endsWith("/"));

async function context(width, ua) {
  const ctx = await browser.newContext({ viewport: { width, height: width > 500 ? 900 : 844 }, deviceScaleFactor: width > 500 ? 1 : 2, userAgent: ua });
  await ctx.route("https://static.cloudflareinsights.com/**", (r) => r.fulfill({ status: 200, contentType: "text/javascript", body: "" }));
  const page = await ctx.newPage();
  const errors = [];
  await page.exposeFunction("__cspReport", (v) => errors.push(`CSP ${v}`));
  await page.addInitScript(() => document.addEventListener("securitypolicyviolation", (e) => window.__cspReport(`${e.violatedDirective} ${e.blockedURI}`)));
  page.on("console", (m) => m.type() === "error" && errors.push(`${page.url()}: ${m.text()}`));
  page.on("pageerror", (e) => errors.push(`${page.url()}: ${e.message}`));
  return { ctx, page, errors };
}

const controlled = (page) => page.waitForFunction(() => navigator.serviceWorker.controller !== null, null, { timeout: 15000 });

// Manifests: linked on every page, valid, with what Chrome needs to install.
for (const path of [...PAGES, "/404.html"]) {
  const html = String(await readFile(join(root, path.endsWith("/") ? `${path}index.html` : path)));
  const tr = path.startsWith("/tr/");
  expect(html.includes(`<link rel="manifest" href="${tr ? "/tr/site.webmanifest" : "/site.webmanifest"}">`), `${path}: manifest link`);
  expect(html.includes('name="apple-mobile-web-app-title"') && html.includes('rel="apple-touch-icon"') && html.includes('name="theme-color"'), `${path}: apple meta`);
  expect(html.includes("worker-src 'self'"), `${path}: CSP worker-src`);
}
for (const [file, lang, start] of [["site.webmanifest", "en", "/"], ["tr/site.webmanifest", "tr", "/tr/"]]) {
  const m = JSON.parse(await readFile(join(root, file), "utf8"));
  expect(m.display === "standalone" && m.scope === "/" && m.start_url === start && m.id === start && m.lang === lang, `${file}: display, scope, start or id`);
  expect(m.name && m.short_name && m.short_name.length <= 12 && /^#[0-9a-f]{6}$/.test(m.theme_color) && /^#[0-9a-f]{6}$/.test(m.background_color), `${file}: names or colours`);
  expect(["192x192", "512x512"].every((s) => m.icons.some((i) => i.sizes === s && i.type === "image/png" && !i.purpose)) && m.icons.some((i) => i.purpose === "maskable"), `${file}: icons`);
  for (const i of m.icons) expect(PRECACHE.includes(i.src), `${file}: icon ${i.src} not precached`);
  expect(m.shortcuts.length >= 2 && m.shortcuts.every((s) => s.name && PAGES.includes(s.url) && s.url.startsWith(lang === "tr" ? "/tr/" : "/") && (lang === "tr" || !s.url.startsWith("/tr/"))), `${file}: shortcuts`);
}

// Chrome's own installability verdict and manifest parse, then the service worker and offline use of every page.
{
  const { ctx, page, errors } = await context(1280);
  for (const [path, manifest] of [["/", "/site.webmanifest"], ["/tr/", "/tr/site.webmanifest"]]) {
    await page.goto(base + path, { waitUntil: "load" });
    await controlled(page);
    const cdp = await ctx.newCDPSession(page);
    const parsed = await cdp.send("Page.getAppManifest");
    expect(parsed.url.endsWith(manifest) && parsed.errors.length === 0, `${path}: manifest errors ${JSON.stringify(parsed.errors)}`);
    await cdp.detach();
  }
  const scope = await page.evaluate(async () => (await navigator.serviceWorker.getRegistration()).scope);
  expect(scope === `${base}/`, `service worker scope ${scope}`);
  const keys = await page.evaluate(() => caches.keys());
  const cached = await page.evaluate(async (k) => (await (await caches.open(k)).keys()).map((r) => new URL(r.url).pathname + new URL(r.url).search), keys[0]);
  expect(keys.length === 1 && PRECACHE.every((u) => cached.includes(u)), `precache incomplete: ${PRECACHE.filter((u) => !cached.includes(u)).join(" ")}`);

  state.down = true;
  await ctx.setOffline(true);
  for (const path of PAGES) {
    await page.goto(base + path, { waitUntil: "load" });
    const ok = await page.evaluate(async () => {
      await document.fonts.ready;
      return { h1: document.querySelector("h1")?.textContent ?? "", css: getComputedStyle(document.querySelector(".bar")).position, tool: !!document.querySelector(".tool, .tools-list"), font: [...document.fonts].some((f) => f.family === "Geist" && f.status === "loaded") };
    });
    expect(ok.h1 && ok.css === "sticky" && ok.tool && ok.font, `${path}: offline page broken ${JSON.stringify(ok)}`);
  }
  await page.goto(`${base}/text-compare/`, { waitUntil: "load" });
  await page.fill("#a", "Ship on Friday");
  await page.fill("#b", "Ship on Monday");
  await page.waitForTimeout(400);
  expect((await page.locator("#result ins").allTextContents()).join("|") === "Monday", "text compare does not run offline");
  await page.goto(`${base}/tr/kdv-hesaplama/`, { waitUntil: "load" });
  await page.screenshot({ path: `${shots}/pwa-offline-kdv-1280.png` });
  await page.goto(`${base}/tr/missing`, { waitUntil: "load" });
  expect((await page.evaluate(() => location.pathname)) === "/tr/missing" && (await page.locator(".tools-list").count()) === 1, "offline unknown TR page does not fall back to /tr/");
  await page.reload({ waitUntil: "load" });
  expect((await page.locator(".tools-list").count()) === 1, "offline reload failed");
  await ctx.setOffline(false);
  state.down = false;

  // Network first: a changed page shows at once, and a new worker replaces the old cache.
  state.deploy = true;
  await page.goto(`${base}/text-compare/`, { waitUntil: "load" });
  expect((await page.locator("#deployed").count()) === 1, "changed page hidden behind the cache");
  await page.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => r.update()));
  let after = [];
  for (let i = 0; i < 80 && !(after.length === 1 && after[0] !== keys[0]); i++) {
    await page.waitForTimeout(250);
    after = await page.evaluate(() => caches.keys());
  }
  expect(after.length === 1 && after[0] === `${keys[0]}next`, `cache after deploy ${after}`);
  state.deploy = false;
  expect(errors.length === 0, `console or CSP errors: ${errors.join(" | ")}`);
  await ctx.close();
}

// Chrome refuses to install from incognito, which every newContext is, so this verdict needs a profile on disk.
{
  const dir = await mkdtemp(join(process.env.PWA_PROFILE_DIR ?? fileURLToPath(new URL("../", import.meta.url)), ".pwa-profile-"));
  const ctx = await chromium.launchPersistentContext(dir, { executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", headless: true });
  const page = ctx.pages()[0] ?? (await ctx.newPage());
  for (const path of ["/", "/tr/"]) {
    await page.goto(base + path, { waitUntil: "load" });
    await controlled(page);
    const cdp = await ctx.newCDPSession(page);
    const { installabilityErrors } = await cdp.send("Page.getInstallabilityErrors");
    expect(installabilityErrors.length === 0, `${path}: installability ${JSON.stringify(installabilityErrors)}`);
    await cdp.detach();
  }
  await ctx.close();
  await rm(dir, { recursive: true, force: true });
}

// Install button: hidden until the browser offers a prompt, used once, never shown in the installed app.
const fakePrompt = () => {
  const e = new Event("beforeinstallprompt", { cancelable: true });
  e.prompt = () => ((window.__prompted = true), Promise.resolve({ outcome: "accepted" }));
  window.dispatchEvent(e);
};
for (const [lang, path] of [["en", "/text-compare/"], ["tr", "/tr/kdv-hesaplama/"]]) {
  for (const width of [1280, 390]) {
    const label = `${lang} install ${width}`;
    const { ctx, page, errors } = await context(width);
    await page.goto(base + path, { waitUntil: "load" });
    const btn = page.locator(".install-btn");
    expect(!(await btn.isVisible()), `${label}: visible before any prompt`);
    await page.evaluate(fakePrompt);
    expect(await btn.isVisible(), `${label}: not shown after beforeinstallprompt`);
    const box = await page.locator(".bar-in").boundingBox();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(overflow <= 0 && box.height <= 57, `${label}: bar overflows`);
    await page.screenshot({ path: `${shots}/pwa-install-${lang}-${width}.png` });
    await btn.click();
    expect((await page.evaluate(() => window.__prompted)) && !(await btn.isVisible()), `${label}: prompt not used or button still shown`);
    expect(errors.length === 0, `${label}: errors ${errors.join(" | ")}`);
    await ctx.close();
  }
}
{
  const { ctx, page } = await context(1280);
  await page.addInitScript(() => {
    const mm = window.matchMedia.bind(window);
    window.matchMedia = (q) => (q.includes("display-mode: standalone") ? { matches: true, media: q, addEventListener() {} } : mm(q));
  });
  await page.goto(`${base}/`, { waitUntil: "load" });
  await page.evaluate(fakePrompt);
  expect(!(await page.locator(".install-btn").isVisible()), "install button shown in standalone mode");
  await ctx.close();
}
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1";
for (const [lang, path] of [["en", "/"], ["tr", "/tr/"]]) {
  const { ctx, page, errors } = await context(390, IPHONE);
  await page.goto(base + path, { waitUntil: "load" });
  const btn = page.locator(".install-btn");
  expect(await btn.isVisible(), `${lang} iOS: button hidden`);
  await btn.click();
  const hint = page.locator(".install-hint");
  expect((await hint.isVisible()) && (await hint.locator("svg").count()) === 1, `${lang} iOS: hint not shown`);
  await page.screenshot({ path: `${shots}/pwa-ios-hint-${lang}-390.png` });
  await page.keyboard.press("Escape");
  expect(!(await hint.isVisible()), `${lang} iOS: Escape did not close the hint`);
  expect(errors.length === 0, `${lang} iOS: errors ${errors.join(" | ")}`);
  await ctx.close();
}

await browser.close();
server.close();
if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log(`pwa check passed: ${PAGES.length} pages offline, screenshots in ${shots}/`);
