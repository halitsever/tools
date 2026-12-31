/** Builds tools.halit.org into _site/: static HTML per page and language, sitemap, robots.txt, llms.txt, web manifests and the service worker. */
import { mkdir, writeFile, cp, readFile, readdir, rm } from "node:fs/promises";
import { createHash } from "node:crypto";
import { transform } from "esbuild";
import { pages, TOOLS, SITE } from "./content.mjs";
import { FLAGS } from "./flags.mjs";
import { BLANKS, MAX_COPIES, describe } from "../src/invisible.js";
import { MAX_COUNT, DEFAULTS } from "../src/repeat.js";
import { DEFAULT_WPM, MIN_WPM, MAX_WPM } from "../src/count.js";
import { encodeText, svgPath } from "../src/qr.js";

const ORIGIN = "https://tools.halit.org";
const REPO = "https://github.com/halitsever/tools";
const OUT = new URL("../_site/", import.meta.url);
const read = (p) => readFile(new URL(p, import.meta.url), "utf8");

export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/** Set before first paint so the letters start hidden; removed once the last letter has been written. */
const INTRO = `(function(){try{if(matchMedia("(prefers-reduced-motion: reduce)").matches)return}catch(e){}var d=document.documentElement;d.classList.add("sig-intro");document.addEventListener("animationend",function f(e){if(e.target.matches&&e.target.matches(".signature path:last-child")){d.classList.remove("sig-intro");document.removeEventListener("animationend",f)}})})();`;
const INTRO_HASH = createHash("sha256").update(INTRO).digest("base64");

/** The CSP is the proof behind "nothing you paste leaves your device": the only allowed connection is Cloudflare's page-view beacon. */
const CSP = [
  "default-src 'none'",
  `script-src 'self' 'sha256-${INTRO_HASH}' https://static.cloudflareinsights.com`,
  "style-src 'self'",
  "font-src 'self'",
  "img-src 'self'",
  "manifest-src 'self'",
  "worker-src 'self'",
  "connect-src https://cloudflareinsights.com",
  "base-uri 'none'",
  "form-action 'none'",
].join("; ");

/** Inline style attributes would need 'unsafe-inline', so the letter order moves to nth-child rules in site.css. */
const signature = (await read("../public/signature.svg"))
  .trim()
  .replace(/ style="--i:\d+"/g, "")
  .replace('<svg xmlns="http://www.w3.org/2000/svg"', '<svg class="signature" aria-hidden="true" focusable="false"');

const ARROW = `<svg viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M2.25 6h7.5M6.5 2.75 9.75 6 6.5 9.25" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const GLOBE = `<svg class="globe" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9M12 3c-2.5 2.6-3.8 5.6-3.8 9s1.3 6.4 3.8 9"/></svg>`;
const CHEV = `<svg class="chev" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3 4.5 6 7.5 9 4.5"/></svg>`;
const TICK = `<svg class="tick" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3.5 8.5 6.5 11.5 12.5 4.5"/></svg>`;
const LANGS = [
  ["en", "English"],
  ["tr", "Türkçe"],
];
const DOWNLOAD = `<svg class="install-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/></svg>`;
const SHARE = `<svg class="share-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 3.5v11M8.5 7 12 3.5 15.5 7M8 10H6.5a1.5 1.5 0 0 0-1.5 1.5v7A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5v-7a1.5 1.5 0 0 0-1.5-1.5H16"/></svg>`;
const CHECK = `<svg viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="m2.75 7.25 2.75 2.75 5.75-6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

function check(page) {
  const problems = [];
  if (page.title.length >= 60) problems.push(`title is ${page.title.length} chars`);
  if (page.description.length < 120 || page.description.length > 160) problems.push(`description is ${page.description.length} chars`);
  if (page.h1 && page.h1.trim().toLowerCase() === page.title.trim().toLowerCase()) problems.push("h1 equals title");
  if (problems.length) throw new Error(`${page.path}: ${problems.join(", ")}`);
}

function head(page) {
  const alt = page.alternates
    ? Object.entries(page.alternates)
        .map(([lang, path]) => `<link rel="alternate" hreflang="${lang}" href="${ORIGIN}${path}">`)
        .join("\n") + `\n<link rel="alternate" hreflang="x-default" href="${ORIGIN}${page.alternates.en}">`
    : "";
  const ld = (page.jsonLd ?? []).map((o) => {
    const json = JSON.stringify(o);
    if (json.includes("</")) throw new Error(`${page.path}: JSON-LD must not contain "</"`);
    return `<script type="application/ld+json">${json}</script>`;
  });
  return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>${esc(page.title)}</title>
<meta name="description" content="${esc(page.description)}">
${page.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${ORIGIN}${page.path}">`}
${alt}
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="${MANIFEST[page.lang]}">
<meta name="apple-mobile-web-app-title" content="${esc(SITE[page.lang].short)}">
<meta name="theme-color" content="#08090a">
<meta name="author" content="Halit Sever">
<script>${INTRO}</script>
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(SITE[page.lang].name)}">
<meta property="og:locale" content="${page.lang === "tr" ? "tr_TR" : "en_US"}">
<meta property="og:title" content="${esc(page.ogTitle ?? page.title)}">
<meta property="og:description" content="${esc(page.description)}">
<meta property="og:url" content="${ORIGIN}${page.path}">
<meta property="og:image" content="${ORIGIN}/og/${page.og}.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(page.ogAlt ?? page.title)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="/fonts/geist-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${asset("site.css")}">
${ld.join("\n")}
<script defer src="${asset("nav.js")}"></script>
<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "dd7e54d3f48841c187d72d9dbb92a6b6"}'></script>`;
}

/** Each language links to this page's twin; a page without one (the 404) falls back to the home pages. */
function langMenu(page) {
  const s = SITE[page.lang];
  const items = LANGS.map(([code, name]) => {
    const href = page.alternates?.[code] ?? (code === page.lang && !page.noindex ? page.path : SITE[code].home);
    const current = code === page.lang;
    return `<li><a href="${href}" hreflang="${code}" lang="${code}"${current ? ' aria-current="true"' : ""}>${FLAGS[code]}<span>${esc(name)}</span>${current ? TICK : ""}</a></li>`;
  }).join("");
  return `<div class="lang" data-lang-menu><button type="button" class="lang-btn" aria-expanded="false" aria-controls="lang-list" aria-label="${esc(s.language)}">${GLOBE}<span class="lang-label">${esc(s.language)}</span>${CHEV}</button><ul id="lang-list" class="lang-list" hidden>${items}</ul></div>`;
}

/** Hidden until nav.js learns the browser can install the site, or that it is iOS, where the hint replaces a prompt. */
function installButton(page) {
  const s = SITE[page.lang];
  const [before, after] = s.iosHint;
  return `<div class="install" data-install hidden><button type="button" class="install-btn" aria-label="${esc(s.install)}">${DOWNLOAD}<span class="install-long">${esc(s.install)}</span><span class="install-short">${esc(s.installShort)}</span></button><p class="install-hint" id="install-hint" hidden>${esc(before)} ${SHARE}${esc(after)}</p></div>`;
}

function topbar(page) {
  const s = SITE[page.lang];
  return `<header class="bar">
<div class="wrap bar-in">
<div class="brand"><a class="sig-link" href="https://www.halit.org/" aria-label="Halit Sever">${signature}</a><a class="site-name" href="${s.home}">${esc(s.short)}</a></div>
<nav aria-label="${esc(s.navLabel)}"><a class="wide" href="https://projects.halit.org/">${esc(s.projects)}</a><a class="wide" href="${REPO}">GitHub</a>${installButton(page)}${langMenu(page)}</nav>
</div>
</header>`;
}

function footer(page) {
  const s = SITE[page.lang];
  const col = (title, links) =>
    `<div class="foot-col"><h2>${esc(title)}</h2><ul>${links.map(([t, u, extra = ""]) => `<li><a href="${esc(u)}"${extra}>${esc(t)}</a></li>`).join("")}</ul></div>`;
  const other = page.alternates?.[page.lang === "tr" ? "en" : "tr"] ?? SITE[page.lang === "tr" ? "en" : "tr"].home;
  const otherLang = page.lang === "tr" ? "en" : "tr";
  return `<footer class="foot">
<div class="wrap foot-in">
<nav class="foot-cols" aria-label="${esc(s.footLabel)}">
${col(s.toolsTitle, [[s.allTools, s.home], ...TOOLS.map((t) => [t[page.lang].name, t[page.lang].path, t[page.lang].lang && t[page.lang].lang !== page.lang ? ` hreflang="${t[page.lang].lang}"` : ""])])}
${col("Halit Sever", [
  ["halit.org", "https://www.halit.org/"],
  ["projects.halit.org", "https://projects.halit.org/"],
  ["GitHub", "https://github.com/halitsever"],
])}
${col(s.siteTitle, [
  [s.source, REPO],
  ["sitemap.xml", "/sitemap.xml"],
  ["llms.txt", "/llms.txt"],
])}
</nav>
<div class="foot-base"><p>Copyright &copy; ${new Date().getFullYear()} Halit Sever.</p><a href="${other}" hreflang="${otherLang}" lang="${otherLang}">${esc(s.switchTo)}</a></div>
</div>
</footer>`;
}

function shell(page, body, scripts = "") {
  check(page);
  return `<!doctype html>
<html lang="${page.lang}">
<head>
${head(page)}
${scripts}
</head>
<body>
${topbar(page)}
<main id="main">
${body}
</main>
${footer(page)}
</body>
</html>
`;
}

function demo(t) {
  if (t.demo === "yas") {
    return `<div class="demo" aria-hidden="true">
<div class="demo-box demo-figure"><span class="tag">${esc(t.demoBefore)}</span><strong>${esc(t.demoBirth)}</strong></div>
${ARROW}
<div class="demo-box demo-figure"><span class="tag">${esc(t.demoAfter)}</span><strong>${esc(t.demoAge)}</strong></div>
</div>`;
  }
  if (t.demo === "kdv") {
    return `<div class="demo" aria-hidden="true">
<div class="demo-box demo-figure"><span class="tag">${esc(t.demoBefore)}</span><strong>${esc(t.demoNet)}</strong></div>
${ARROW}
<div class="demo-box demo-figure"><span class="tag">${esc(t.demoAfter)}</span><strong>${esc(t.demoGross)}</strong><span class="sub">${esc(t.demoVatLabel)} ${esc(t.demoVat)}</span></div>
</div>`;
  }
  if (t.demo === "qr") {
    const qr = encodeText(t.demoFromText, { level: "M" });
    const n = qr.size + 4;
    return `<div class="demo" aria-hidden="true">
<div class="demo-box demo-plain"><span class="tag">${esc(t.demoBefore)}</span>${esc(t.demoFromText)}</div>
${ARROW}
<div class="demo-box demo-qr"><span class="tag">${esc(t.demoAfter)}</span><svg viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" focusable="false"><rect width="${n}" height="${n}" fill="#fff"/><path fill="#09090b" d="${svgPath(qr, 2)}"/></svg></div>
</div>`;
  }
  if (t.demo === "pair") {
    return `<div class="demo" aria-hidden="true">
<div class="demo-box demo-plain"><span class="tag">${esc(t.demoBefore)}</span>${esc(t.demoFromText)}</div>
${ARROW}
<div class="demo-box demo-plain"><span class="tag">${esc(t.demoAfter)}</span>${esc(t.demoToText)}</div>
</div>`;
  }
  if (t.demo === "repeat") {
    return `<div class="demo" aria-hidden="true">
<div class="demo-box demo-plain"><span class="tag">${esc(t.demoBefore)}</span>${esc(t.demoFrom)}</div>
${ARROW}
<div class="demo-box demo-plain"><span class="tag">${esc(t.demoAfter)}</span>${esc(Array(t.demoCount).fill(t.demoFrom).join("\n"))}</div>
</div>`;
  }
  if (t.demo === "invisible") {
    const [before, code, after] = t.demoFrom;
    return `<div class="demo" aria-hidden="true">
<div class="demo-box demo-plain"><span class="tag">${esc(t.demoBefore)}</span>${esc(before)}<mark class="hid">${esc(code)}</mark>${esc(after)}</div>
${ARROW}
<div class="demo-box demo-plain"><span class="tag">${esc(t.demoAfter)}</span>${esc(t.demoTo)}</div>
</div>`;
  }
  if (t.demo === "color") {
    return `<div class="demo" aria-hidden="true">
<div class="demo-box demo-figure demo-color"><span class="tag">${esc(t.demoBefore)}</span><strong>${esc(t.demoHex)}</strong><span class="chip"></span></div>
${ARROW}
<div class="demo-box demo-figure"><span class="tag">${esc(t.demoAfter)}</span><strong>${esc(t.demoRgb)}</strong></div>
</div>`;
  }
  if (t.demo === "case") {
    return `<div class="demo" aria-hidden="true">
<div class="demo-box demo-plain"><span class="tag">${esc(t.demoBefore)}</span>${esc(t.demoFrom)}</div>
${ARROW}
<div class="demo-box demo-plain"><span class="tag">${esc(t.demoAfter)}</span>${esc(t.demoTo)}</div>
</div>`;
  }
  if (t.demo === "lines") {
    return `<div class="demo" aria-hidden="true">
<div class="demo-box demo-plain"><span class="tag">${esc(t.demoBefore)}</span>${esc(t.demoLines.join("\n"))}</div>
${ARROW}
<div class="demo-box demo-plain"><span class="tag">${esc(t.demoAfter)}</span>${esc(t.demoLines.join(" "))}</div>
</div>`;
  }
  if (t.demo === "diff") {
    return `<div class="demo" aria-hidden="true">
<div class="demo-box demo-diff"><span class="tag">${esc(t.demoBefore)}</span>${esc(t.demoLine1)} <del>${esc(t.demoOld)}</del> ${esc(t.demoLine2)}</div>
${ARROW}
<div class="demo-box demo-diff"><span class="tag">${esc(t.demoAfter)}</span>${esc(t.demoLine1)} <ins>${esc(t.demoNew)}</ins> ${esc(t.demoLine2)}</div>
</div>`;
  }
  return `<div class="demo" aria-hidden="true">
<div class="demo-box demo-rich"><span class="tag">${esc(t.demoBefore)}</span><span class="r1">${esc(t.demoTitle)}</span><br><span class="r2">${esc(t.demoLine1)}</span> <span class="r3">${esc(t.demoLink)}</span> <span class="r4">${esc(t.demoLine2)}</span></div>
${ARROW}
<div class="demo-box demo-plain"><span class="tag">${esc(t.demoAfter)}</span>${esc(t.demoTitle)}
${esc(t.demoLine1)} ${esc(t.demoLink)} ${esc(t.demoLine2)}</div>
</div>`;
}

function indexPage(page) {
  const s = SITE[page.lang];
  const items = TOOLS.map((tool) => {
    const t = tool[page.lang];
    const other = t.lang && t.lang !== page.lang ? ` hreflang="${t.lang}"` : "";
    const badge = t.badge ? ` <span class="badge">${esc(t.badge)}</span>` : "";
    return `<li class="tool-card"><div><h3><a href="${t.path}"${other}>${esc(t.name)}</a>${badge}</h3><p>${esc(t.about.join(" "))}</p><span class="arrow" aria-hidden="true">${esc(s.open)}${ARROW}</span></div>${demo(t)}</li>`;
  }).join("");
  return shell(
    page,
    `<div class="wrap">
<section class="hero">
<h1>${esc(page.h1)}</h1>
<p class="lede">${esc(page.lede)}</p>
</section>
<section aria-labelledby="list-title">
<div class="list-head"><h2 id="list-title">${esc(s.toolsTitle)}</h2><p>${esc(s.count(TOOLS.length))}</p></div>
<ul class="tools-list">${items}</ul>
</section>
<section class="section how" aria-labelledby="how">
<div class="prose">
<h2 id="how">${esc(s.howTitle)}</h2>
${s.how.map((p) => `<p>${p}</p>`).join("\n")}
</div>
</section>
</div>`,
  );
}

const checkbox = (o) =>
  `<label class="opt"><input type="checkbox" data-option="${o.key}"${o.default === undefined ? "" : ` data-default="${o.default}"`}><span>${esc(o.label)}${o.hint ? `<small>${esc(o.hint)}</small>` : ""}</span></label>`;

/** Input and output panes shared by the text cleaning tools. */
function textPanes(u) {
  return `<div class="panes">
<div class="pane">
<div class="pane-head"><label for="src">${esc(u.input)}</label><div class="pane-actions"><button type="button" class="btn btn-outline" id="paste">${esc(u.paste)}</button><button type="button" class="btn btn-quiet" id="clear">${esc(u.clear)}</button></div></div>
<textarea id="src" spellcheck="false" autocomplete="off" placeholder="${esc(u.placeholder)}"></textarea>
</div>
<div class="pane out">
<div class="pane-head"><label for="out">${esc(u.output)}</label>${u.picture ? `<div class="pane-actions"><button type="button" class="btn btn-outline" id="picture">${esc(u.picture)}</button>` : ""}<button type="button" class="btn btn-primary" id="copy"><span class="idle">${esc(u.copy)}</span><span class="done">${CHECK}${esc(u.copied)}</span></button>${u.picture ? "</div>" : ""}</div>
<textarea id="out" readonly spellcheck="false" placeholder="${esc(u.outPlaceholder)}"></textarea>
</div>
</div>
<div class="meta-row"><span id="counts">${esc(u.zero)}</span><span class="status" id="status" role="status" aria-live="polite"></span></div>`;
}

function pasteTool(page) {
  const u = page.ui;
  return `<section class="tool" aria-label="${esc(u.toolLabel)}">
${textPanes(u)}
<fieldset class="options">
<div class="options-head"><legend>${esc(u.options)}</legend><button type="button" class="btn btn-quiet" id="reset">${esc(u.reset)}</button></div>
<div class="opt-grid">${page.options.map(checkbox).join("")}</div>
</fieldset>
</section>`;
}

function lineBreaksTool(page) {
  const u = page.ui;
  const group = (name, legend, items) => `<fieldset class="field"><legend>${esc(legend)}</legend><div class="seg seg-radio">${items.map(([v, l], i) => radio(name, v, l, i === 0)).join("")}</div>`;
  return `<section class="tool" aria-label="${esc(u.toolLabel)}">
${textPanes(u)}
<fieldset class="options">
<div class="options-head"><legend>${esc(u.options)}</legend><button type="button" class="btn btn-quiet" id="reset">${esc(u.reset)}</button></div>
<div class="lb-grid">
${group("mode", u.mode, u.modes)}</fieldset>
${group("joiner", u.joiner, u.joiners)}
<div class="field custom" id="custom-field" hidden><label for="custom">${esc(u.custom)}</label><input id="custom" class="input" type="text" autocomplete="off" spellcheck="false" placeholder="${esc(u.customPh)}"></div></fieldset>
</div>
<div class="opt-grid">${page.options.map(checkbox).join("")}</div>
</fieldset>
</section>`;
}

function caseTool(page) {
  const u = page.ui;
  return `<section class="tool" aria-label="${esc(u.toolLabel)}">
<fieldset class="case-modes"><legend class="sr-only">${esc(u.mode)}</legend><div class="seg seg-radio seg-wrap">${u.modes.map(([v, l], i) => radio("mode", v, l, i === 0)).join("")}</div></fieldset>
${textPanes(u)}
<fieldset class="options">
<div class="options-head"><legend>${esc(u.options)}</legend><button type="button" class="btn btn-quiet" id="reset">${esc(u.reset)}</button></div>
<div class="opt-grid">${page.options.map(checkbox).join("")}</div>
</fieldset>
</section>`;
}

const COPY = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="5.5" y="5.5" width="8" height="8" rx="1.5"/><path d="M10.5 3.5v-.5a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h.5"/></svg>`;

function colorTool(page) {
  const u = page.ui;
  const row = (id, label) =>
    `<div class="calc-row color-row"><dt id="${id}-label">${esc(label)}</dt><dd><code id="${id}">-</code><button type="button" class="btn btn-quiet copy-mini" data-copy="${id}" aria-labelledby="copy-label ${id}-label">${COPY}</button></dd></div>`;
  return `<section class="tool" aria-label="${esc(u.toolLabel)}">
<span id="copy-label" hidden>${esc(u.copy)}</span>
<div class="calc">
<div class="calc-in">
<div class="field"><label for="hex">${esc(u.hex)}</label><div class="hex-row"><input id="hex" class="input mono" type="text" autocomplete="off" spellcheck="false" autocapitalize="off" maxlength="12" placeholder="${esc(u.hexPh)}" aria-describedby="hex-hint"><input id="picker" class="picker" type="color" value="#1e90ff" aria-label="${esc(u.picker)}"></div><small id="hex-hint">${esc(u.hexHint)}</small></div>
<div class="field"><label for="rgb">${esc(u.rgb)}</label><input id="rgb" class="input mono" type="text" autocomplete="off" spellcheck="false" autocapitalize="off" placeholder="${esc(u.rgbPh)}" aria-describedby="rgb-hint"><small id="rgb-hint">${esc(u.rgbHint)}</small></div>
<label class="opt"><input type="checkbox" id="lower"><span>${esc(u.lower)}</span></label>
</div>
<div class="calc-out">
<div class="swatch" aria-hidden="true"><div id="swatch"></div></div>
<dl>
${row("out-hex", u.outHex)}
${row("out-rgb", u.outRgb)}
${row("out-hsl", u.outHsl)}
${row("out-nums", u.outNums)}
</dl>
<p class="formula" id="formula" aria-label="${esc(u.formula)}"></p>
<p class="status calc-status" id="status" role="status" aria-live="polite"></p>
</div>
</div>
</section>`;
}

/** Checkbox grid, number and letters stay in sync; the outputs on the right are what people copy into a terminal. */
function chmodTool(page) {
  const u = page.ui;
  const classes = [["u", u.owner, 6], ["g", u.group, 3], ["o", u.others, 0]];
  const perms = [["r", u.read, 4], ["w", u.write, 2], ["x", u.execute, 1]];
  const head = classes.map(([c, name]) => `<th scope="col">${esc(name)}<small>${c}</small></th>`).join("");
  const body = perms
    .map(([p, name, v]) => `<tr><th scope="row">${esc(name)}<small>${v}</small></th>${classes.map(([c, cname, shift]) => `<td><label class="perm"><input type="checkbox" data-bit="${v << shift}" aria-label="${esc(`${cname}: ${name}`)}"><span aria-hidden="true">${p}</span></label></td>`).join("")}</tr>`)
    .join("");
  const special = u.specials.map(([bit, label, hint]) => `<label class="opt"><input type="checkbox" data-bit="${bit}"><span>${esc(label)}<small>${esc(hint)}</small></span></label>`).join("");
  const copyRow = (id, label) =>
    `<div class="calc-row color-row"><dt id="${id}-label">${esc(label)}</dt><dd><code id="${id}">-</code><button type="button" class="btn btn-quiet copy-mini" data-copy="${id}" aria-labelledby="copy-label ${id}-label">${COPY}</button></dd></div>`;
  const row = (id, label) => `<div class="calc-row"><dt>${esc(label)}</dt><dd id="${id}">-</dd></div>`;
  return `<section class="tool" aria-label="${esc(u.toolLabel)}">
<span id="copy-label" hidden>${esc(u.copy)}</span>
<div class="calc">
<div class="calc-in">
<div class="mode-fields">
<div class="field"><label for="octal">${esc(u.octal)}</label><input id="octal" class="input mono" type="text" inputmode="numeric" autocomplete="off" spellcheck="false" maxlength="4" placeholder="755" aria-describedby="octal-hint"><small id="octal-hint">${esc(u.octalHint)}</small></div>
<div class="field"><label for="symbolic">${esc(u.symbolic)}</label><input id="symbolic" class="input mono" type="text" autocomplete="off" spellcheck="false" autocapitalize="off" placeholder="rwxr-xr-x" aria-describedby="symbolic-hint"><small id="symbolic-hint">${esc(u.symbolicHint)}</small></div>
</div>
<div class="field"><span class="field-label" id="presets-label">${esc(u.presets)}</span><div class="presets" role="group" aria-labelledby="presets-label">${u.presetModes.map((m) => `<button type="button" class="btn btn-outline" data-mode="${m}">${m}</button>`).join("")}</div></div>
<fieldset class="field"><legend>${esc(u.grid)}</legend><table class="perm-grid"><thead><tr><td></td>${head}</tr></thead><tbody>${body}</tbody></table></fieldset>
<fieldset class="field"><legend>${esc(u.special)}</legend><div class="opt-grid one">${special}</div></fieldset>
<div class="field"><label for="change">${esc(u.change)}</label><div class="hex-row"><input id="change" class="input mono" type="text" autocomplete="off" spellcheck="false" autocapitalize="off" placeholder="g+w,o-rwx" aria-describedby="change-hint"><button type="button" class="btn btn-outline" id="apply">${esc(u.apply)}</button></div><small id="change-hint">${esc(u.changeHint)}</small></div>
<div class="field"><label for="file">${esc(u.file)}</label><input id="file" class="input mono" type="text" autocomplete="off" spellcheck="false" autocapitalize="off" placeholder="${esc(u.filePh)}"></div>
<div class="opt-grid one">${page.options.map(checkbox).join("")}</div>
</div>
<div class="calc-out">
<div class="age-main"><span>${esc(u.modeLabel)}</span><strong id="out-octal" class="mono">-</strong><p id="out-ls" class="mono"></p></div>
<dl>
${copyRow("out-cmd", u.outCmd)}
${copyRow("out-sym", u.outSym)}
${row("out-u", u.owner)}
${row("out-g", u.group)}
${row("out-o", u.others)}
${row("out-s", u.special)}
</dl>
<p class="formula" id="formula" aria-label="${esc(u.formula)}"></p>
<p class="status calc-status" id="status" role="status" aria-live="polite"></p>
</div>
</div>
</section>`;
}

/** Copy cards for the blank characters, then the detector; card facts come from src/invisible.js so the page and the tests agree. */
function invisibleTool(page) {
  const u = page.ui;
  const yes = (v) => (v ? u.yes : u.no);
  const cards = BLANKS.map((cp) => {
    const d = describe(cp);
    const use = page.blanks[d.hex];
    if (!use) throw new Error(`${page.path}: no copy text for ${d.hex}`);
    const fact = (label, value) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`;
    return `<li class="blank-card">
<div class="blank-head"><code class="blank-cp">${d.hex}</code><span class="blank-name">${esc(d.name)}</span></div>
<div class="blank-preview" aria-hidden="true"><span class="edge"></span><span class="glyph">&#x${cp.toString(16)};</span><span class="edge"></span></div>
<p class="blank-use">${use}</p>
<dl class="blank-facts">${fact(u.category, `${d.category}, ${u.categories[d.category]}`)}${fact(u.whiteSpace, yes(d.whiteSpace))}${fact(u.ignorable, yes(d.ignorable))}${fact(u.trim, yes(d.trimmed))}</dl>
<button type="button" class="btn btn-outline blank-copy" data-cp="${cp}" aria-label="${esc(u.copyOne.replace("{hex}", d.hex).replace("{name}", d.name))}">${COPY}<span>${esc(u.copyCard)}</span></button>
</li>`;
  }).join("\n");
  return `<section class="tool-block" aria-labelledby="copy-title">
<div class="tool-head"><h2 id="copy-title">${esc(u.copyTitle)}</h2><p>${esc(u.copyIntro)}</p></div>
<div class="blank-bar"><div class="field"><label for="times">${esc(u.times)}</label><input id="times" class="input" type="number" inputmode="numeric" min="1" max="${MAX_COPIES}" step="1" value="1"></div><p class="status" id="copy-status" role="status" aria-live="polite"></p></div>
<ul class="blank-grid">
${cards}
</ul>
</section>
<section class="tool-block" aria-labelledby="detect-title">
<div class="tool-head"><h2 id="detect-title">${esc(u.detectTitle)}</h2><p>${esc(u.detectIntro)}</p></div>
<div class="tool" role="group" aria-label="${esc(u.toolLabel)}">
${textPanes(u)}
<div class="reveal-wrap">
<h3 class="reveal-title">${esc(u.revealTitle)}</h3>
<div class="reveal" id="reveal" aria-live="off">${esc(u.revealEmpty)}</div>
<p class="tag-text" id="tag-text" hidden></p>
<div class="found-wrap" id="found-wrap" hidden><table class="found"><thead><tr><th scope="col">${esc(u.colChar)}</th><th scope="col">${esc(u.colName)}</th><th scope="col">${esc(u.colKind)}</th><th scope="col" class="n">${esc(u.colCount)}</th></tr></thead><tbody id="found"></tbody></table></div>
</div>
<fieldset class="options">
<div class="options-head"><legend>${esc(u.options)}</legend><button type="button" class="btn btn-quiet" id="reset">${esc(u.reset)}</button></div>
<div class="lb-grid">
<fieldset class="field"><legend>${esc(u.spaces)}</legend><div class="seg seg-radio">${u.spaceModes.map(([v, l], i) => radio("spaces", v, l, i === 0)).join("")}</div></fieldset>
<div class="opt-grid one">${checkbox({ key: "keepEmoji", label: u.keepEmoji, hint: u.keepEmojiHint, default: true })}</div>
</div>
</fieldset>
</div>
</section>`;
}

/** Count and separator above the panes, since they change the output more than any other option. */
function repeaterTool(page) {
  const u = page.ui;
  return `<section class="tool" aria-label="${esc(u.toolLabel)}">
<div class="rep-bar">
<div class="field"><label for="times">${esc(u.times)}</label><div class="rep-times"><input id="times" class="input" type="number" inputmode="numeric" min="1" max="${MAX_COUNT}" step="1" value="${DEFAULTS.count}" aria-describedby="times-hint">${u.presets.map((n) => `<button type="button" class="btn btn-outline" data-times="${n}">${esc(n.toLocaleString(page.lang === "tr" ? "tr" : "en"))}</button>`).join("")}</div><small id="times-hint">${esc(u.timesHint)}</small></div>
<fieldset class="field"><legend>${esc(u.separator)}</legend><div class="seg seg-radio seg-wrap">${u.separators.map(([v, l], i) => radio("separator", v, l, i === 0)).join("")}</div>
<div class="field custom" id="custom-field" hidden><label for="custom">${esc(u.custom)}</label><input id="custom" class="input" type="text" autocomplete="off" spellcheck="false" placeholder="${esc(u.customPh)}"></div></fieldset>
</div>
${textPanes(u)}
<fieldset class="options">
<div class="options-head"><legend>${esc(u.options)}</legend><button type="button" class="btn btn-quiet" id="reset">${esc(u.reset)}</button></div>
<div class="opt-grid">${page.options.map(checkbox).join("")}</div>
</fieldset>
</section>`;
}

/** Separator and length above the panes, the less common switches below them. */
function slugTool(page) {
  const u = page.ui;
  return `<section class="tool" aria-label="${esc(u.toolLabel)}">
<div class="rep-bar">
<fieldset class="field"><legend>${esc(u.separator)}</legend><div class="seg seg-radio">${u.separators.map(([v, l], i) => radio("separator", v, l, i === 0)).join("")}</div></fieldset>
<div class="field"><label for="max">${esc(u.max)}</label><input id="max" class="input" type="number" inputmode="numeric" min="1" max="500" step="1" placeholder="${esc(u.maxPh)}" aria-describedby="max-hint"><small id="max-hint">${esc(u.maxHint)}</small></div>
</div>
${textPanes(u)}
<fieldset class="options">
<div class="options-head"><legend>${esc(u.options)}</legend><button type="button" class="btn btn-quiet" id="reset">${esc(u.reset)}</button></div>
<div class="opt-grid">${page.options.map(checkbox).join("")}</div>
</fieldset>
</section>`;
}

/** Switches first, then the keep list, which only matters while special characters are being removed. */
function specialTool(page) {
  const u = page.ui;
  return `<section class="tool" aria-label="${esc(u.toolLabel)}">
${textPanes(u)}
<fieldset class="options">
<div class="options-head"><legend>${esc(u.options)}</legend><button type="button" class="btn btn-quiet" id="reset">${esc(u.reset)}</button></div>
<div class="opt-grid">${page.options.map(checkbox).join("")}</div>
<div class="field keep-row"><label for="keep">${esc(u.keep)}</label><input id="keep" class="input mono" type="text" autocomplete="off" spellcheck="false" autocapitalize="off" maxlength="200" placeholder="${esc(u.keepPh)}" aria-describedby="keep-hint"><small id="keep-hint">${esc(u.keepHint)}</small></div>
</fieldset>
</section>`;
}

/** Text on the left, counts on the right; the speed and limit fields sit under the counts they change. */
function counterTool(page) {
  const u = page.ui;
  const row = (id, label, cls = "") => `<div class="calc-row${cls}"><dt>${esc(label)}</dt><dd id="${id}">0</dd></div>`;
  return `<section class="tool" aria-label="${esc(u.toolLabel)}">
<div class="calc counter">
<div class="pane">
<div class="pane-head"><label for="src">${esc(u.input)}</label><div class="pane-actions"><button type="button" class="btn btn-outline" id="paste">${esc(u.paste)}</button><button type="button" class="btn btn-quiet" id="clear">${esc(u.clear)}</button></div></div>
<textarea id="src" spellcheck="false" autocomplete="off" placeholder="${esc(u.placeholder)}"></textarea>
</div>
<div class="calc-out">
<dl>
${row("words", u.words, " total")}
${row("characters", u.characters, " total")}
${row("noSpaces", u.noSpaces)}
${row("letters", u.letters)}
${row("sentences", u.sentences)}
${row("paragraphs", u.paragraphs)}
${row("reading", u.reading)}
</dl>
<div class="counter-fields">
<div class="field"><label for="wpm">${esc(u.wpm)}</label><input id="wpm" class="input" type="number" inputmode="numeric" min="${MIN_WPM}" max="${MAX_WPM}" step="1" placeholder="${DEFAULT_WPM}" aria-describedby="wpm-hint"><small id="wpm-hint">${esc(u.wpmHint)}</small></div>
<div class="field"><label for="limit">${esc(u.limit)}</label><input id="limit" class="input" type="number" inputmode="numeric" min="1" step="1" placeholder="${esc(u.limitPh)}" aria-describedby="limit-hint"><small id="limit-hint">${esc(u.limitHint)}</small></div>
</div>
<p class="status calc-status" id="status" role="status" aria-live="polite"></p>
</div>
</div>
</section>`;
}

/** Phrase length and minimum length above the panes, the ranked table where the output text would be. */
function frequencyTool(page) {
  const u = page.ui;
  return `<section class="tool" aria-label="${esc(u.toolLabel)}">
<div class="rep-bar">
<fieldset class="field"><legend>${esc(u.size)}</legend><div class="seg seg-radio">${u.sizes.map(([v, l], i) => radio("size", v, l, i === 0)).join("")}</div></fieldset>
<div class="field"><label for="min">${esc(u.min)}</label><input id="min" class="input" type="number" inputmode="numeric" min="1" max="100" step="1" placeholder="${esc(u.minPh)}" aria-describedby="min-hint"><small id="min-hint">${esc(u.minHint)}</small></div>
</div>
<div class="panes">
<div class="pane">
<div class="pane-head"><label for="src">${esc(u.input)}</label><div class="pane-actions"><button type="button" class="btn btn-outline" id="paste">${esc(u.paste)}</button><button type="button" class="btn btn-quiet" id="clear">${esc(u.clear)}</button></div></div>
<textarea id="src" spellcheck="false" autocomplete="off" placeholder="${esc(u.placeholder)}"></textarea>
</div>
<div class="pane out">
<div class="pane-head"><span class="pane-title" id="freq-title">${esc(u.output)}</span><div class="pane-actions"><button type="button" class="btn btn-outline" id="csv">${esc(u.csv)}</button><button type="button" class="btn btn-primary" id="copy"><span class="idle">${esc(u.copy)}</span><span class="done">${CHECK}${esc(u.copied)}</span></button></div></div>
<div class="freq-wrap" role="region" aria-labelledby="freq-title" tabindex="0">
<p class="freq-empty" id="empty">${esc(u.empty)}</p>
<table class="found freq" id="table" hidden><thead><tr><th scope="col" class="n">${esc(u.rank)}</th><th scope="col" id="col-word">${esc(u.word)}</th><th scope="col" class="n">${esc(u.count)}</th><th scope="col" class="n">${esc(u.share)}</th></tr></thead><tbody id="rows"></tbody></table>
</div>
</div>
</div>
<div class="meta-row"><span id="counts">${esc(u.zero)}</span><span class="status" id="status" role="status" aria-live="polite"></span></div>
<fieldset class="options">
<div class="options-head"><legend>${esc(u.options)}</legend><button type="button" class="btn btn-quiet" id="reset">${esc(u.reset)}</button></div>
<div class="opt-grid">${page.options.map(checkbox).join("")}</div>
</fieldset>
</section>`;
}

const SWAP = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M2.5 5.5h10M10 3l2.5 2.5L10 8M13.5 10.5h-10M6 8l-2.5 2.5L6 13"/></svg>`;
const OPEN = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M9 2.5H4.5a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h7a1 1 0 0 0 1-1V6M9 2.5 12.5 6M9 2.5V6h3.5"/></svg>`;
const MINUS = `<svg class="sign" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M3 6h6"/></svg>`;
const PLUS = `<svg class="sign" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M3 6h6M6 3v6"/></svg>`;

function comparePane(id, label, placeholder, u) {
  return `<div class="pane">
<div class="pane-head"><label for="${id}">${esc(label)}</label><div class="pane-actions"><label class="btn btn-outline file-btn">${OPEN}<span>${esc(u.open)}</span><input type="file" class="sr-only" data-file="${id}" accept=".txt,.md,.csv,.tsv,.json,.xml,.html,.css,.js,.ts,.yml,.yaml,.log,.ini,.sql,.srt,text/*"></label><button type="button" class="btn btn-quiet" data-clear="${id}">${esc(u.clear)}</button></div></div>
<textarea id="${id}" spellcheck="false" autocomplete="off" placeholder="${esc(placeholder)}"></textarea>
</div>`;
}

function compareTool(page) {
  const u = page.ui;
  return `<section class="tool" aria-label="${esc(u.toolLabel)}">
<div class="panes">
${comparePane("a", u.original, u.placeholderA, u)}
${comparePane("b", u.changed, u.placeholderB, u)}
</div>
<fieldset class="options cmp-options">
<legend class="sr-only">${esc(u.options)}</legend>
<div class="cmp-row">
<div class="opt-row">${page.options.map(checkbox).join("")}</div>
<div class="cmp-actions">
<div class="seg" role="group" aria-label="${esc(u.view)}"><button type="button" class="btn" data-view="split" aria-pressed="true">${esc(u.split)}</button><button type="button" class="btn" data-view="inline" aria-pressed="false">${esc(u.inline)}</button></div>
<button type="button" class="btn btn-outline" id="swap">${SWAP}${esc(u.swap)}</button>
</div>
</div>
</fieldset>
<div class="meta-row"><span id="summary"></span><span class="status" id="status" role="status" aria-live="polite"></span></div>
<div class="diff" id="result" role="region" aria-label="${esc(u.result)}" aria-live="off"></div>
</section>
<template id="icon-delete">${MINUS}</template>
<template id="icon-insert">${PLUS}</template>`;
}

const radio = (name, value, label, checked) =>
  `<label><input type="radio" class="sr-only" name="${name}" value="${value}"${checked ? " checked" : ""}><span>${esc(label)}</span></label>`;

function kdvTool(page) {
  const u = page.ui;
  const shares = [2, 3, 4, 5, 7, 9].map((n) => `<option value="${n}">${n}/10</option>`).join("");
  const row = (id, label, cls = "") => `<div class="calc-row${cls}"><dt${id === "vat" ? ' id="vat-label"' : ""}>${esc(label)}</dt><dd id="${id}">-</dd></div>`;
  return `<section class="tool" aria-label="${esc(u.toolLabel)}">
<div class="calc">
<div class="calc-in">
<fieldset class="field"><legend>${esc(u.mode)}</legend><div class="seg seg-radio">${u.modes.map(([v, l], i) => radio("mode", v, l, i === 0)).join("")}</div></fieldset>
<div class="field"><label for="amount">${esc(u.amount)}</label><input id="amount" class="input" type="text" inputmode="decimal" autocomplete="off" spellcheck="false" placeholder="${esc(u.placeholder)}" aria-describedby="amount-hint"><small id="amount-hint"></small></div>
<fieldset class="field"><legend>${esc(u.rate)}</legend><div class="seg seg-radio">${radio("rate", "20", "%20", true)}${radio("rate", "10", "%10")}${radio("rate", "1", "%1")}${radio("rate", "other", u.other)}</div>
<div class="field custom" id="custom-rate" hidden><label for="rate">${esc(u.customRate)}</label><input id="rate" class="input" type="text" inputmode="decimal" autocomplete="off" placeholder="${esc(u.customPlaceholder)}"></div></fieldset>
<div class="field"><label for="withholding">${esc(u.withholding)}</label><select id="withholding" class="input"><option value="0">${esc(u.noWithholding)}</option>${shares}<option value="10">${esc(u.fullWithholding)}</option></select></div>
</div>
<div class="calc-out">
<dl>
${row("net", u.net)}
${row("vat", u.messages.vatLabel.replace("{rate}", "%20"))}
${row("gross", u.gross, " total")}
<div class="kdv-withheld" hidden>
${row("withheld", u.withheld)}
${row("to-seller", u.toSeller)}
${row("payable", u.payable, " total")}
</div>
</dl>
<p class="formula" id="formula" aria-label="${esc(u.formula)}"></p>
<p class="status calc-status" id="status" role="status" aria-live="polite"></p>
</div>
</div>
</section>`;
}

/**
 * Day, month and year as separate fields: typing a birth year is quicker than scrolling a date picker back decades.
 * English pages put the month first, as US dates are written, and the day field takes a whole pasted date.
 */
function dateFields(prefix, legend, u, { hidden = false, monthFirst = false, today = "" } = {}) {
  const months = u.months.map((m, i) => `<option value="${i + 1}">${esc(m)}</option>`).join("");
  const auto = (part) => (prefix === "birth" ? `bday-${part}` : "off");
  const day = `<label><span>${esc(u.day)}</span><input id="${prefix}-d" class="input" type="text" inputmode="${monthFirst ? "text" : "numeric"}" autocomplete="${auto("day")}" maxlength="${monthFirst ? 20 : 10}" placeholder="${esc(u.dayPh)}"></label>`;
  const month = `<label><span>${esc(u.month)}</span><select id="${prefix}-m" class="input" autocomplete="${auto("month")}"><option value="">${esc(u.monthPh)}</option>${months}</select></label>`;
  const year = `<label><span>${esc(u.year)}</span><input id="${prefix}-y" class="input" type="text" inputmode="numeric" autocomplete="${auto("year")}" maxlength="4" placeholder="${esc(u.yearPh)}"></label>`;
  const head = today
    ? `<legend class="legend-row"><span id="${prefix}-legend">${esc(legend)}</span><button type="button" class="btn btn-quiet today-btn" data-today="${prefix}" aria-label="${esc(`${today}: ${legend}`)}">${esc(today)}</button></legend>`
    : `<legend>${esc(legend)}</legend>`;
  return `<fieldset class="field" id="${prefix}-fields"${today ? ` aria-labelledby="${prefix}-legend"` : ""}${hidden ? " hidden" : ""}>${head}
<div class="date-fields${monthFirst ? " month-first" : ""}">
${monthFirst ? month + "\n" + day : day + "\n" + month}
${year}
</div></fieldset>`;
}

function yasTool(page) {
  const u = page.ui;
  const row = (id, label, cls = "") => `<div class="calc-row${cls}"><dt id="${id}-label">${esc(label)}</dt><dd id="${id}">-</dd></div>`;
  return `<section class="tool" aria-label="${esc(u.toolLabel)}">
<div class="calc">
<div class="calc-in">
${dateFields("birth", u.birth, u)}
<fieldset class="field"><legend>${esc(u.on)}</legend><div class="seg seg-radio">${u.onModes.map(([v, l], i) => radio("on", v, l, i === 0)).join("")}</div>
<small id="today-hint"></small></fieldset>
${dateFields("target", u.target, u, { hidden: true })}
<fieldset class="field" id="rule-field" hidden><legend>${esc(u.rule)}</legend><div class="seg seg-radio">${u.rules.map(([v, l], i) => radio("rule", v, l, i === 0)).join("")}</div><small>${esc(u.ruleHint)}</small></fieldset>
</div>
<div class="calc-out">
<div class="age-main"><span>${esc(u.ageLabel)}</span><strong id="age">-</strong><p id="age-sub"></p></div>
<dl>
${row("born", u.born)}
${row("next", u.next)}
${row("left", u.left, " total")}
${row("months", u.totalMonths)}
${row("weeks", u.totalWeeks)}
${row("days", u.totalDays, " total")}
${row("day10000", u.day10000)}
${row("milestone", u.milestone)}
</dl>
<p class="formula" id="formula" aria-label="${esc(u.formula)}"></p>
<p class="status calc-status" id="status" role="status" aria-live="polite"></p>
</div>
</div>
</section>`;
}

/** Days between two dates on top, a date plus or minus some days below, as on the Turkish twin: "date calculator" searches want both. */
function datesTool(page) {
  const u = page.ui;
  const row = (id, label, cls = "") => `<div class="calc-row${cls}"><dt>${esc(label)}</dt><dd id="${id}">-</dd></div>`;
  return `<section class="tool pct" aria-label="${esc(u.toolLabel)}">
<div class="calc pct-card" id="between">
<div class="calc-in">
<div class="pct-head"><h3>${esc(u.between.title)}</h3><p>${esc(u.between.question)}</p></div>
${dateFields("start", u.start, u, { monthFirst: true, today: u.today })}
${dateFields("end", u.end, u, { monthFirst: true, today: u.today })}
<label class="opt"><input type="checkbox" id="include-end"><span>${esc(u.includeEnd)}<small>${esc(u.includeEndHint)}</small></span></label>
</div>
<div class="calc-out">
<div class="age-main"><span>${esc(u.resultLabel)}</span><strong id="ymd">-</strong><p id="range"></p></div>
<dl>
${row("days", u.totalDays, " total")}
${row("weeks", u.totalWeeks)}
${row("months", u.totalMonths)}
${row("weekdays", u.weekdays)}
${row("weekend", u.weekend)}
</dl>
<p class="formula" id="formula" aria-label="${esc(u.formula)}"></p>
<p class="status calc-status" id="status" role="status" aria-live="polite"></p>
</div>
</div>
<div class="calc pct-card" id="shift">
<div class="calc-in">
<div class="pct-head"><h3>${esc(u.shift.title)}</h3><p>${esc(u.shift.question)}</p></div>
${dateFields("base", u.base, u, { monthFirst: true, today: u.today })}
<div class="seg seg-radio pct-dir" role="radiogroup" aria-label="${esc(u.opLabel)}">${u.ops.map(([v, l], i) => radio("op", v, l, i === 0)).join("")}</div>
<div class="field"><label for="shift-days">${esc(u.shiftDays)}</label><input id="shift-days" class="input" type="text" inputmode="numeric" autocomplete="off" maxlength="9" placeholder="${esc(u.shiftPh)}"></div>
</div>
<div class="calc-out">
<div class="age-main"><span>${esc(u.shift.result)}</span><strong id="shift-out">-</strong><p id="shift-sub"></p></div>
<p class="formula" id="shift-formula" aria-label="${esc(u.formula)}"></p>
<p class="status calc-status" id="shift-status" role="status" aria-live="polite"></p>
</div>
</div>
</section>`;
}

/** Small calculators stacked in one panel: searchers phrase the same question many ways, and each card answers one. */
function pctTool(page) {
  const u = page.ui;
  const field = (card, key) => {
    const f = card[key];
    return `<div class="field"><label for="${card.id}-${key}">${esc(f.label)}</label><input id="${card.id}-${key}" class="input" type="text" inputmode="${f.signed ? "text" : "decimal"}" autocomplete="off" spellcheck="false" placeholder="${esc(f.ph)}"${f.value ? ` value="${esc(f.value)}"` : ""}></div>`;
  };
  const cards = u.cards
    .map((c) => {
      const dir = c.dir ? `<div class="seg seg-radio pct-dir" role="radiogroup" aria-label="${esc(u.dirLabel)}">${u.dirs.map(([v, l], i) => radio(`${c.id}-dir`, v, l, i === 0)).join("")}</div>` : "";
      const rows = (c.rows ?? []).map((r) => `<div class="calc-row"><dt id="${c.id}-${r}-label">${esc(u.rowLabels[r])}</dt><dd id="${c.id}-${r}">-</dd></div>`).join("");
      return `<div class="calc pct-card" id="${c.id}" data-mode="${c.id}">
<div class="calc-in">
<div class="pct-head"><h3>${esc(c.title)}</h3><p>${esc(c.question)}</p></div>
${dir}
<div class="pct-fields">${(c.fields ?? ["a", "b"]).map((k) => field(c, k)).join("")}</div>
</div>
<div class="calc-out">
<div class="age-main"><span id="${c.id}-label">${esc(c.result)}</span><strong id="${c.id}-out">-</strong><p id="${c.id}-sub"></p></div>
${rows ? `<dl>${rows}</dl>` : ""}
<p class="formula" id="${c.id}-formula" aria-label="${esc(u.formula)}"></p>
<p class="status calc-status" id="${c.id}-status" role="status" aria-live="polite"></p>
</div>
</div>`;
    })
    .join("\n");
  const digits = [0, 1, 2, 3, 4].map((n) => `<option value="${n}"${n === 2 ? " selected" : ""}>${n}</option>`).join("");
  return `<section class="tool pct" aria-label="${esc(u.toolLabel)}">
<div class="pct-bar"><p>${esc(u.barHint)}</p><label for="digits">${esc(u.digits)}</label><select id="digits" class="input">${digits}</select></div>
${cards}
</section>`;
}

const REMOVE = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="m4.5 4.5 7 7M11.5 4.5l-7 7"/></svg>`;

/** One weighted-mean row; the page script clones the first one, so the labels carry a {n} the script fills in. */
function avgRow(u, n) {
  const label = (tpl) => esc(tpl.replace("{n}", n));
  return `<div class="avg-row"><input class="input" type="text" inputmode="text" autocomplete="off" spellcheck="false" data-k="value" aria-label="${label(u.messages.valueRow)}" placeholder="${esc(u.valuePh[n - 1] ?? "")}"><input class="input" type="text" inputmode="decimal" autocomplete="off" spellcheck="false" data-k="weight" aria-label="${label(u.messages.weightRow)}" placeholder="${esc(u.weightPh[n - 1] ?? "")}"><button type="button" class="btn btn-quiet avg-del" aria-label="${label(u.messages.removeRow)}">${REMOVE}</button></div>`;
}

function avgTool(page) {
  const u = page.ui;
  const row = (card, id) => `<div class="calc-row"><dt>${esc(u.rowLabels[id])}</dt><dd id="${card}-${id}">-</dd></div>`;
  const out = (card, label, rows) => `<div class="calc-out">
<div class="age-main"><span>${esc(label)}</span><strong id="${card}-out">-</strong><p id="${card}-sub"></p></div>
<dl>${rows.map((r) => row(card, r)).join("")}</dl>
<p class="formula" id="${card}-formula" aria-label="${esc(u.formula)}"></p>
<p class="status calc-status" id="${card}-status" role="status" aria-live="polite"></p>
</div>`;
  const digits = [0, 1, 2, 3, 4].map((n) => `<option value="${n}"${n === 2 ? " selected" : ""}>${n}</option>`).join("");
  return `<section class="tool pct" aria-label="${esc(u.toolLabel)}">
<div class="pct-bar"><p>${esc(u.barHint)}</p><label for="digits">${esc(u.digits)}</label><select id="digits" class="input">${digits}</select></div>
<div class="calc pct-card" id="aritmetik">
<div class="calc-in">
<div class="pct-head"><h3 id="aritmetik-title">${esc(u.mean.title)}</h3><p>${esc(u.mean.question)}</p></div>
<div class="field"><label for="list">${esc(u.mean.label)}</label><textarea id="list" class="input avg-list" rows="6" autocomplete="off" spellcheck="false" placeholder="${esc(u.mean.ph)}" aria-describedby="list-hint"></textarea><small id="list-hint">${esc(u.mean.hint)}</small></div>
</div>
${out("aritmetik", u.mean.result, ["count", "sum", "median", "mode", "min", "max", "range"])}
</div>
<div class="calc pct-card" id="agirlikli">
<div class="calc-in">
<div class="pct-head"><h3>${esc(u.weighted.title)}</h3><p>${esc(u.weighted.question)}</p></div>
<div class="avg-rows" role="group" aria-label="${esc(u.weighted.title)}">
<div class="avg-row avg-head" aria-hidden="true"><span>${esc(u.valueHead)}</span><span>${esc(u.weightHead)}</span><span></span></div>
${[1, 2, 3].map((n) => avgRow(u, n)).join("\n")}
</div>
<div><button type="button" class="btn btn-outline" id="add-row">${PLUS}${esc(u.addRow)}</button></div>
</div>
${out("agirlikli", u.weighted.result, ["weights", "products", "plain"])}
</div>
</section>`;
}

/** The Turkish date page: days between two dates on top, a date plus or minus some days below, for "tarih hesaplama" searches. */
function gunTool(page) {
  const u = page.ui;
  const row = (id, label, cls = "") => `<div class="calc-row${cls}"><dt>${esc(label)}</dt><dd id="${id}">-</dd></div>`;
  return `<section class="tool pct" aria-label="${esc(u.toolLabel)}">
<div class="calc pct-card" id="between">
<div class="calc-in">
<div class="pct-head"><h3>${esc(u.between.title)}</h3><p>${esc(u.between.question)}</p></div>
${dateFields("start", u.start, u, { today: u.today })}
${dateFields("end", u.end, u, { today: u.today })}
<label class="opt"><input type="checkbox" id="include-end"><span>${esc(u.includeEnd)}<small>${esc(u.includeEndHint)}</small></span></label>
</div>
<div class="calc-out">
<div class="age-main"><span>${esc(u.resultLabel)}</span><strong id="days-main">-</strong><p id="range"></p></div>
<dl>
${row("ymd", u.ymd)}
${row("weeks", u.totalWeeks)}
${row("months", u.totalMonths)}
${row("weekdays", u.weekdays)}
${row("weekend", u.weekend)}
</dl>
<p class="formula" id="formula" aria-label="${esc(u.formula)}"></p>
<p class="status calc-status" id="status" role="status" aria-live="polite"></p>
</div>
</div>
<div class="calc pct-card" id="shift">
<div class="calc-in">
<div class="pct-head"><h3>${esc(u.shift.title)}</h3><p>${esc(u.shift.question)}</p></div>
${dateFields("base", u.base, u, { today: u.today })}
<div class="seg seg-radio pct-dir" role="radiogroup" aria-label="${esc(u.opLabel)}">${u.ops.map(([v, l], i) => radio("op", v, l, i === 0)).join("")}</div>
<div class="field"><label for="shift-days">${esc(u.shiftDays)}</label><input id="shift-days" class="input" type="text" inputmode="numeric" autocomplete="off" maxlength="9" placeholder="${esc(u.shiftPh)}"></div>
</div>
<div class="calc-out">
<div class="age-main"><span>${esc(u.shift.result)}</span><strong id="shift-out">-</strong><p id="shift-sub"></p></div>
<p class="formula" id="shift-formula" aria-label="${esc(u.formula)}"></p>
<p class="status calc-status" id="shift-status" role="status" aria-live="polite"></p>
</div>
</div>
<div class="calc pct-card" id="convert">
<div class="calc-in">
<div class="pct-head"><h3>${esc(u.convert.title)}</h3><p>${esc(u.convert.question)}</p></div>
<fieldset class="field"><legend>${esc(u.convert.legend)}</legend>
<div class="date-fields dur-fields">
${u.convert.units.map(([k, l]) => `<label><span>${esc(l)}</span><input id="dur-${k}" class="input" type="text" inputmode="numeric" autocomplete="off" maxlength="7" placeholder="0"></label>`).join("\n")}
</div></fieldset>
<p class="dur-note">${esc(u.convert.hint)}</p>
</div>
<div class="calc-out">
<div class="age-main"><span>${esc(u.convert.result)}</span><strong id="dur-out">-</strong></div>
<dl>
${row("dur-weeks", u.convert.asWeeks)}
${row("dur-months", u.convert.asMonths)}
</dl>
<p class="formula" id="dur-formula" aria-label="${esc(u.formula)}"></p>
<p class="status calc-status" id="dur-status" role="status" aria-live="polite"></p>
</div>
</div>
</section>`;
}

/** Days left: one date, presets for the next holidays and school dates, the count and a live clock. The preset buttons come prerendered from content.mjs. */
function kalanTool(page) {
  const u = page.ui;
  const row = (id, label) => `<div class="calc-row"><dt>${esc(label)}</dt><dd id="${id}">-</dd></div>`;
  return `<section class="tool pct kalan" aria-label="${esc(u.toolLabel)}">
<div class="calc pct-card" id="countdown">
<div class="calc-in">
<div class="pct-head"><h3>${esc(u.title)}</h3><p id="today-text">${esc(u.todayText)}</p></div>
${dateFields("target", u.target, u)}
<div class="field"><span class="field-label" id="picks-label">${esc(u.picks)}</span><div class="presets kalan-picks" id="picks" role="group" aria-labelledby="picks-label">${u.picksHtml}</div></div>
</div>
<div class="calc-out">
<div class="age-main"><span id="main-label">${esc(u.messages.leftLabel)}</span><strong id="left-main">-</strong><p id="target-long"></p></div>
<dl>
${row("weeks", u.weeks)}
${row("ym", u.ymd)}
${row("weekdays", u.weekdays)}
<div class="calc-row"><dt>${esc(u.clock)}<small>${esc(u.clockHint)}</small></dt><dd id="clock">-</dd></div>
</dl>
<p class="status calc-status" id="status" role="status" aria-live="polite"></p>
</div>
</div>
</section>`;
}

/** Holiday rows for one result; the page script fills the body and keeps the wrapper hidden while it is empty. */
function holTable(id, title, u) {
  return `<div class="found-wrap isg-hol" id="${id}-wrap" hidden><table class="found"><caption>${esc(title)}</caption><thead><tr><th scope="col">${esc(u.holDate)}</th><th scope="col">${esc(u.holName)}</th><th scope="col">${esc(u.holEffect)}</th></tr></thead><tbody id="${id}-body"></tbody></table><p class="isg-more" id="${id}-more"></p></div>`;
}

/** Business days: shared counting options on top, then the range count and the date shift, as on the gün hesaplama page. */
function isgunuTool(page) {
  const u = page.ui;
  const row = (id, label) => `<div class="calc-row"><dt>${esc(label)}</dt><dd id="${id}">-</dd></div>`;
  const check = (id, label, hint, on) => `<label class="opt"><input type="checkbox" id="${id}"${on ? " checked" : ""}><span>${esc(label)}<small>${esc(hint)}</small></span></label>`;
  return `<section class="tool pct isg" aria-label="${esc(u.toolLabel)}">
<div class="isg-bar" role="group" aria-label="${esc(u.optionsLabel)}">
${check("holidays", u.holidays, u.holidaysHint, true)}
${check("saturday", u.saturday, u.saturdayHint, false)}
<div class="isg-arefe"><span class="field-label" id="arefe-label">${esc(u.arefe)}</span><div class="seg seg-radio" role="radiogroup" aria-labelledby="arefe-label">${u.arefes.map(([v, l], i) => radio("arefe", v, l, i === 0)).join("")}</div></div>
</div>
<div class="calc pct-card" id="between">
<div class="calc-in">
<div class="pct-head"><h3>${esc(u.between.title)}</h3><p>${esc(u.between.question)}</p></div>
${dateFields("start", u.start, u, { today: u.today })}
${dateFields("end", u.end, u, { today: u.today })}
${check("include-start", u.includeStart, u.includeStartHint, true)}
</div>
<div class="calc-out">
<div class="age-main"><span>${esc(u.resultLabel)}</span><strong id="count-main">-</strong><p id="range"></p></div>
<dl>
${row("cal", u.calendar)}
${row("we", u.weekend)}
${row("hol", u.holidayRow)}
${row("half", u.halfRow)}
</dl>
<p class="formula" id="formula" aria-label="${esc(u.formula)}"></p>
<p class="status calc-status" id="status" role="status" aria-live="polite"></p>
<p class="calc-status isg-note" id="years-note"></p>
${holTable("hol", u.holTitle, u)}
</div>
</div>
<div class="calc pct-card" id="shift">
<div class="calc-in">
<div class="pct-head"><h3>${esc(u.shift.title)}</h3><p>${esc(u.shift.question)}</p></div>
${dateFields("base", u.base, u, { today: u.today })}
<div class="seg seg-radio pct-dir" role="radiogroup" aria-label="${esc(u.opLabel)}">${u.ops.map(([v, l], i) => radio("op", v, l, i === 0)).join("")}</div>
<div class="field"><label for="shift-days">${esc(u.shiftDays)}</label><input id="shift-days" class="input" type="text" inputmode="numeric" autocomplete="off" maxlength="9" placeholder="${esc(u.shiftPh)}"></div>
</div>
<div class="calc-out">
<div class="age-main"><span>${esc(u.shift.result)}</span><strong id="shift-out">-</strong><p id="shift-sub"></p></div>
<dl>
${row("shift-cal", u.shiftCalendar)}
</dl>
<p class="formula" id="shift-formula" aria-label="${esc(u.formula)}"></p>
<p class="status calc-status" id="shift-status" role="status" aria-live="polite"></p>
<p class="calc-status isg-note" id="shift-years"></p>
${holTable("shift-hol", u.shiftHolTitle, u)}
</div>
</div>
</section>`;
}

/** One duration row for the sum card; the page script clones the first one, so the labels carry a {n} the script fills in. */
function durRow(u, n) {
  const label = (tpl) => esc(tpl.replace("{n}", n));
  const input = (k, tpl, ph) => `<input class="input" type="text" inputmode="numeric" autocomplete="off" spellcheck="false" maxlength="7" data-k="${k}" aria-label="${label(tpl)}" placeholder="${esc(ph[n - 1] ?? "")}">`;
  return `<div class="avg-row">${input("h", u.messages.hRow, u.hPh)}${input("m", u.messages.mRow, u.mPh)}<button type="button" class="btn btn-quiet avg-del" aria-label="${label(u.messages.removeRow)}">${REMOVE}</button></div>`;
}

/** Three time calculators in one panel: the span between two times, a time moved by a duration, and a sum of durations. */
function saatTool(page) {
  const u = page.ui;
  const row = (id, label) => `<div class="calc-row"><dt>${esc(label)}</dt><dd id="${id}">-</dd></div>`;
  const field = (id, f, mode = "decimal", max = 5) =>
    `<div class="field"><label for="${id}">${esc(f.label)}</label><input id="${id}" class="input" type="text" inputmode="${mode}" autocomplete="off" spellcheck="false" maxlength="${max}" placeholder="${esc(f.ph)}"${f.hint ? ` aria-describedby="${id}-hint"` : ""}>${f.hint ? `<small id="${id}-hint">${esc(f.hint)}</small>` : ""}</div>`;
  const out = (id, label, rows) => `<div class="calc-out">
<div class="age-main"><span>${esc(label)}</span><strong id="${id}-out">-</strong><p id="${id}-sub"></p></div>
<dl>
${rows.map(([r, l]) => row(`${id}-${r}`, l)).join("\n")}
</dl>
<p class="formula" id="${id}-formula" aria-label="${esc(u.formula)}"></p>
<p class="status calc-status" id="${id}-status" role="status" aria-live="polite"></p>
</div>`;
  return `<section class="tool pct saat" aria-label="${esc(u.toolLabel)}">
<div class="pct-bar"><p>${esc(u.barHint)}</p></div>
<div class="calc pct-card" id="span">
<div class="calc-in">
<div class="pct-head"><h3>${esc(u.span.title)}</h3><p>${esc(u.span.question)}</p></div>
<div class="pct-fields">${field("start", u.start)}${field("end", u.end)}</div>
${field("break", u.brk, "numeric", 4)}
</div>
${out("span", u.span.result, [
  ["gross", u.rows.gross],
  ["break", u.rows.brk],
  ["min", u.rows.minutes],
  ["dec", u.rows.decimal],
])}
</div>
<div class="calc pct-card" id="el">
<div class="calc-in">
<div class="pct-head"><h3>${esc(u.el.title)}</h3><p>${esc(u.el.question)}</p></div>
${dateFields("from", u.el.from, u, { today: u.today })}
${field("from-time", u.el.fromTime)}
${dateFields("to", u.el.to, u, { today: u.today })}
${field("to-time", u.el.toTime)}
</div>
${out("el", u.el.result, [
  ["ymd", u.rows.ymd],
  ["hours", u.rows.hours],
  ["min", u.rows.minutes],
])}
</div>
<div class="calc pct-card" id="shift">
<div class="calc-in">
<div class="pct-head"><h3>${esc(u.shift.title)}</h3><p>${esc(u.shift.question)}</p></div>
${field("base", u.base)}
<div class="seg seg-radio pct-dir" role="radiogroup" aria-label="${esc(u.opLabel)}">${u.ops.map(([v, l], i) => radio("op", v, l, i === 0)).join("")}</div>
<div class="pct-fields">${field("shift-h", u.hours, "numeric", 7)}${field("shift-m", u.minutes, "numeric", 7)}</div>
</div>
${out("shift", u.shift.result, [["dur", u.rows.duration]])}
</div>
<div class="calc pct-card" id="sum">
<div class="calc-in">
<div class="pct-head"><h3>${esc(u.sum.title)}</h3><p>${esc(u.sum.question)}</p></div>
<div class="avg-rows" role="group" aria-label="${esc(u.sum.title)}">
<div class="avg-row avg-head" aria-hidden="true"><span>${esc(u.hourHead)}</span><span>${esc(u.minuteHead)}</span><span></span></div>
${[1, 2, 3].map((n) => durRow(u, n)).join("\n")}
</div>
<div><button type="button" class="btn btn-outline" id="add-row">${PLUS}${esc(u.addRow)}</button></div>
</div>
${out("sum", u.sum.result, [
  ["hm", u.rows.hm],
  ["min", u.rows.minutes],
  ["dec", u.rows.decimal],
])}
</div>
</section>`;
}

/** One list feeds the name draw and the team split; the number draw swaps the list for a range. The result is filled in only when Kura çek is pressed. */
function kuraTool(page) {
  const u = page.ui;
  const num = (id, f, value, mode = "numeric") =>
    `<div class="field"><label for="${id}">${esc(f.label)}</label><input id="${id}" class="input" type="text" inputmode="${mode}" autocomplete="off" spellcheck="false" maxlength="14" value="${esc(value)}"${f.hint ? ` aria-describedby="${id}-hint"` : ""}>${f.hint ? `<small id="${id}-hint">${esc(f.hint)}</small>` : ""}</div>`;
  return `<section class="tool kura" aria-label="${esc(u.toolLabel)}">
<div class="pct-bar kura-bar"><div class="seg seg-radio kura-modes" role="radiogroup" aria-label="${esc(u.modeLabel)}">${u.modes.map(([v, l], i) => radio("mode", v, l, i === 0)).join("")}</div></div>
<div class="calc">
<div class="calc-in">
<div class="field" data-for="names groups"><label for="list">${esc(u.list)}</label><textarea id="list" class="input avg-list kura-list" rows="9" autocomplete="off" spellcheck="false" placeholder="${esc(u.listPh)}" aria-describedby="list-count"></textarea><small id="list-count">${esc(u.messages.countEmpty)}</small></div>
<label class="opt" data-for="names groups"><input type="checkbox" id="dedupe" checked><span>${esc(u.dedupe)}<small>${esc(u.dedupeHint)}</small></span></label>
<div class="pct-fields" data-for="names">${num("winners", u.winners, "1")}${num("reserves", u.reserves, "0")}</div>
<div class="pct-fields" data-for="groups" hidden>${num("groups", u.groups, "2")}</div>
<div class="pct-fields" data-for="numbers" hidden>${num("min", u.min, "1", "text")}${num("max", u.max, "100", "text")}</div>
<div class="pct-fields" data-for="numbers" hidden>${num("count", u.count, "1")}</div>
<label class="opt" data-for="numbers" hidden><input type="checkbox" id="repeat"><span>${esc(u.repeat)}<small>${esc(u.repeatHint)}</small></span></label>
<div class="kura-actions"><button type="button" class="btn btn-primary" id="draw">${esc(u.draw)}</button></div>
</div>
<div class="calc-out">
<div class="age-main"><span id="out-label">${esc(u.result)}</span><strong id="out">-</strong><p id="stamp"></p></div>
<div class="kura-result" id="result"><p class="kura-empty">${esc(u.empty)}</p></div>
<div class="kura-copy"><button type="button" class="btn btn-outline" id="copy"><span class="idle">${esc(u.copy)}</span><span class="done">${CHECK}${esc(u.copied)}</span></button></div>
<p class="status calc-status" id="status" role="status" aria-live="polite"></p>
</div>
</div>
</section>`;
}

/** Content fields on the left, one set per type; look and print settings under them. The code on the right redraws on every edit. */
function qrTool(page) {
  const u = page.ui;
  const input = (id, f, { type = "text", mode = "", auto = "off", max = 0 } = {}) =>
    `<div class="field"><label for="${id}">${esc(f.label)}</label><input id="${id}" class="input" type="${type}"${mode ? ` inputmode="${mode}"` : ""} autocomplete="${auto}" spellcheck="false" autocapitalize="off"${max ? ` maxlength="${max}"` : ""}${f.ph ? ` placeholder="${esc(f.ph)}"` : ""}${f.hint ? ` aria-describedby="${id}-hint"` : ""}>${f.hint ? `<small id="${id}-hint">${esc(f.hint)}</small>` : ""}</div>`;
  const area = (id, f, rows = 3) =>
    `<div class="field"><label for="${id}">${esc(f.label)}</label><textarea id="${id}" class="input qr-area" rows="${rows}" autocomplete="off" spellcheck="false"${f.ph ? ` placeholder="${esc(f.ph)}"` : ""}${f.hint ? ` aria-describedby="${id}-hint"` : ""}></textarea>${f.hint ? `<small id="${id}-hint">${esc(f.hint)}</small>` : ""}</div>`;
  const group = (type, html, hidden = true) => `<div class="qr-group" data-for="${type}"${hidden ? " hidden" : ""}>${html}</div>`;
  const option = ([v, l], cur) => `<option value="${v}"${v === cur ? " selected" : ""}>${esc(l)}</option>`;
  const color = (id, f, value) =>
    `<div class="field"><label for="${id}">${esc(f.label)}</label><div class="hex-row"><input id="${id}" class="input mono" type="text" autocomplete="off" spellcheck="false" autocapitalize="off" maxlength="7" value="${value}"><input id="${id}-pick" class="picker" type="color" value="${value}" aria-label="${esc(f.picker)}"></div></div>`;
  const row = (id, label) => `<div class="calc-row"><dt>${esc(label)}</dt><dd id="${id}">-</dd></div>`;
  return `<section class="tool qr" aria-label="${esc(u.toolLabel)}">
<div class="calc">
<div class="calc-in">
<fieldset class="field"><legend>${esc(u.typeLabel)}</legend><div class="seg seg-radio seg-wrap qr-types">${u.types.map(([v, l], i) => radio("type", v, l, i === 0)).join("")}</div></fieldset>
${group("text", area("q-text", u.text, 4), false)}
${group("wifi", `${input("w-ssid", u.ssid, { max: 32 })}${input("w-pass", u.pass, { max: 64 })}<div class="field"><label for="w-auth">${esc(u.auth.label)}</label><select id="w-auth" class="input">${u.auth.options.map((o) => option(o, "WPA")).join("")}</select></div><label class="opt"><input type="checkbox" id="w-hidden"><span>${esc(u.hidden)}<small>${esc(u.hiddenHint)}</small></span></label>`)}
${group("email", `${input("m-to", u.mailTo, { type: "email", mode: "email" })}${input("m-subject", u.subject)}${area("m-body", u.body)}`)}
${group("tel", input("t-phone", u.phone, { type: "tel", mode: "tel" }))}
${group("sms", `${input("s-phone", u.phone, { type: "tel", mode: "tel" })}${area("s-body", u.smsBody)}`)}
${group("vcard", `<div class="pct-fields">${input("v-first", u.first)}${input("v-last", u.last)}</div>${input("v-phone", u.vPhone, { type: "tel", mode: "tel" })}${input("v-mail", u.vMail, { type: "email", mode: "email" })}${input("v-org", u.org)}`)}
<div class="qr-settings">
<h3>${esc(u.settings)}</h3>
<fieldset class="field"><legend>${esc(u.level)}</legend><div class="seg seg-radio">${u.levels.map(([v, l]) => radio("level", v, l, v === "M")).join("")}</div><small>${esc(u.levelHint)}</small></fieldset>
<div class="pct-fields">
<div class="field"><label for="border">${esc(u.border.label)}</label><select id="border" class="input">${u.border.options.map((o) => option(o, "4")).join("")}</select></div>
<div class="field"><label for="px">${esc(u.px.label)}</label><select id="px" class="input">${u.px.options.map((o) => option(o, "1024")).join("")}</select></div>
</div>
<div class="pct-fields">${color("fg", u.fg, "#000000")}${color("bg", u.bg, "#ffffff")}</div>
<p class="qr-note" id="contrast"></p>
</div>
</div>
<div class="calc-out">
<div class="qr-stage"><div class="qr-box" id="qr-box"><p class="qr-empty" id="qr-empty">${esc(u.empty)}</p></div></div>
<dl>
${row("version", u.version)}
${row("fill", u.fill)}
${row("ecl", u.eclRow)}
</dl>
<div class="qr-raw"><span>${esc(u.raw)}</span><p class="formula" id="raw"></p></div>
<div class="qr-actions"><button type="button" class="btn btn-primary" id="png" disabled>${esc(u.png)}</button><button type="button" class="btn btn-outline" id="svg" disabled>${esc(u.svg)}</button><button type="button" class="btn btn-outline" id="copy" disabled hidden><span class="idle">${esc(u.copy)}</span><span class="done">${CHECK}${esc(u.copied)}</span></button></div>
<p class="status calc-status" id="status" role="status" aria-live="polite"></p>
</div>
</div>
</section>`;
}

/** Settings on the left, passwords and their entropy on the right. Rows come from a template so the copy icons stay SVG. */
function sifreTool(page) {
  const u = page.ui;
  const sample = ([chars, note]) => `<small><span class="mono">${esc(chars)}</span>${note ? ` ${esc(note)}` : ""}</small>`;
  const set = ([id, label, chars, note]) => `<label class="opt"><input type="checkbox" id="${id}" checked><span>${esc(label)}${sample([chars, note])}</span></label>`;
  const row = (id, label, note) => `<div class="calc-row"><dt>${esc(label)}${note ? `<small>${esc(note)}</small>` : ""}</dt><dd id="${id}">-</dd></div>`;
  return `<section class="tool sifre" aria-label="${esc(u.toolLabel)}">
<div class="pct-bar"><div class="seg seg-radio sifre-modes" role="radiogroup" aria-label="${esc(u.modeLabel)}">${u.modes.map(([v, l], i) => radio("mode", v, l, i === 0)).join("")}</div></div>
<div class="calc">
<div class="calc-in">
<div class="field"><label for="length">${esc(u.length)}</label><div class="sifre-length"><input id="length-range" type="range" min="4" max="128" value="16" aria-label="${esc(u.length)}" aria-describedby="length-hint"><input id="length" class="input" type="text" inputmode="numeric" autocomplete="off" spellcheck="false" maxlength="3" value="16" aria-describedby="length-hint"></div><small id="length-hint">${esc(u.lengthHint)}</small></div>
<fieldset class="field" data-for="password"><legend>${esc(u.setsLabel)}</legend><div class="opt-grid">${u.sets.map(set).join("")}</div></fieldset>
<label class="opt" data-for="password"><input type="checkbox" id="each-set" checked><span>${esc(u.eachSet)}<small>${esc(u.eachSetHint)}</small></span></label>
<label class="opt" data-for="password"><input type="checkbox" id="no-lookalike"><span>${esc(u.noLookalike)}${sample(u.noLookalikeHint)}</span></label>
<fieldset class="field"><legend>${esc(u.countLabel)}</legend><div class="seg seg-radio sifre-count">${u.counts.map(([v, l]) => radio("count", v, l, v === "5")).join("")}</div></fieldset>
<div class="sifre-actions"><button type="button" class="btn btn-primary" id="regen">${esc(u.regen)}</button><button type="button" class="btn btn-outline" id="copy"><span class="idle">${esc(u.copyAll)}</span><span class="done">${CHECK}${esc(u.copied)}</span></button></div>
</div>
<div class="calc-out">
<ol class="sifre-list" id="list" aria-label="${esc(u.listLabel)}"></ol>
<div class="age-main sifre-strength"><span>${esc(u.strength)}</span><strong id="bits">-</strong><p id="label"></p></div>
<dl>
${row("pool", u.pool)}
${row("time", u.time, u.timeNote)}
</dl>
<p class="sifre-note" id="note"></p>
<p class="status calc-status" id="status" role="status" aria-live="polite"></p>
</div>
</div>
<template id="row"><li><code class="pw"></code><button type="button" class="btn btn-quiet copy-mini"><span class="idle">${COPY}</span><span class="done">${CHECK}</span></button></li></template>
</section>`;
}

const TOOL_BODY = { paste: pasteTool, linebreaks: lineBreaksTool, case: caseTool, color: colorTool, invisible: invisibleTool, repeater: repeaterTool, chmod: chmodTool, slug: slugTool, special: specialTool, counter: counterTool, frequency: frequencyTool, reverse: caseTool, flip: pasteTool, compare: compareTool, kdv: kdvTool, yas: yasTool, dates: datesTool, yuzde: pctTool, indirim: pctTool, vize: pctTool, ortalama: avgTool, gun: gunTool, kalan: kalanTool, isgunu: isgunuTool, saat: saatTool, kura: kuraTool, qr: qrTool, sifre: sifreTool };

/** Prose, a list of titled rows with sources, and a dated note; the paste and compare pages build theirs from why and shortcuts. */
function infoSection(page, sec) {
  const rows = sec.rows
    ? `<ul class="keys">${sec.rows
        .map(
          (r) => `<li class="key-row"><h3>${esc(r.app)}</h3><div><ul>${r.lines.map((l) => `<li>${l}</li>`).join("")}</ul><p class="src">${esc(page.sourceLabel)}: ${r.sources
            .map(([t, href]) => `<a href="${esc(href)}" rel="noopener">${esc(t)}</a>`)
            .join(", ")}</p></div></li>`,
        )
        .join("")}</ul>`
    : "";
  return `<section class="section" aria-labelledby="${sec.id}">
<div class="prose">
<h2 id="${sec.id}">${esc(sec.title)}</h2>
${(sec.paragraphs ?? []).map((p) => `<p>${p}</p>`).join("\n")}
</div>
${rows}
${sec.html ?? ""}
${sec.note ? `<p class="checked">${esc(sec.note)}</p>` : ""}
</section>`;
}

/** The quick answer for how-to searches: one row per app, a Windows and a Mac column, sources under the table. */
function quickTable(page) {
  const q = page.quick;
  const cell = (v, label) => `<td data-label="${esc(label)}"><span>${v ?? `<span class="na">${esc(q.none)}</span>`}</span></td>`;
  const rows = q.rows.map((r) => `<tr><th scope="row">${esc(r.app)}</th>${cell(r.win, q.win)}${cell(r.mac, q.mac)}</tr>`).join("");
  return `<section class="quick" aria-labelledby="quick">
<h2 id="quick">${esc(q.title)}</h2>
<div class="quick-table"><table>
<thead><tr><th scope="col">${esc(q.app)}</th><th scope="col">${esc(q.win)}</th><th scope="col">${esc(q.mac)}</th></tr></thead>
<tbody>${rows}</tbody>
</table></div>
<p class="src">${esc(page.sourceLabel)}: ${q.sources.map(([t, href]) => `<a href="${esc(href)}" rel="noopener">${esc(t)}</a>`).join(", ")}</p>
<p class="checked">${esc(q.note)}</p>
</section>`;
}

function toolPage(page) {
  const u = page.ui;
  const strings = JSON.stringify(u.messages);
  if (strings.includes("</")) throw new Error("strings must not contain </");
  const sections = page.sections ?? [
    { id: "why", title: page.why.title, paragraphs: page.why.paragraphs },
    { id: "keys", title: page.keysTitle, paragraphs: [esc(page.keysIntro)], rows: page.shortcuts, note: page.checkedNote },
  ];
  const faq = page.faq.map((f) => `<div class="faq-item"><h3>${esc(f.q)}</h3><p class="answer">${f.a}</p></div>`).join("");
  return shell(
    page,
    `<div class="wrap">
<section class="hero">
<h1>${esc(page.h1)}</h1>
<p class="lede">${esc(page.lede)}</p>
</section>
${page.quick ? quickTable(page) : ""}
<div class="tool-wrap">
${page.toolTitle ? `<div class="tool-head"><h2 id="tool">${esc(page.toolTitle)}</h2><p>${esc(page.toolIntro)}</p></div>` : ""}
${TOOL_BODY[page.tool](page)}
<noscript><p class="noscript">${esc(u.noscript)}</p></noscript>
</div>
${sections.map((sec) => infoSection(page, sec)).join("\n")}
<section class="section" aria-labelledby="faq">
<h2 id="faq">${esc(page.faqTitle)}</h2>
<div class="faq">${faq}</div>
</section>
</div>`,
    `<script type="application/json" id="strings">${strings}</script>
<script type="module" src="${asset(page.script)}"></script>`,
  );
}

function notFound() {
  const page = { lang: "en", path: "/404.html", noindex: true, og: "home", ...pages.notFound };
  return shell(
    page,
    `<div class="wrap">
<section class="lost" aria-labelledby="lost-en"><h1 id="lost-en">${esc(page.h1)}</h1><p>${esc(page.lede)}</p>
<div class="links"><a class="arrow" href="/">${esc(SITE.en.allTools)}${ARROW}</a>${TOOLS.map((t) => `<a class="arrow" href="${t.en.path}"${t.en.lang ? ` hreflang="${t.en.lang}"` : ""}>${esc(t.en.name)}${ARROW}</a>`).join("")}</div></section>
<section class="lost" lang="tr" aria-labelledby="lost-tr"><h2 id="lost-tr" class="h1">${esc(page.trH1)}</h2><p>${esc(page.trLede)}</p>
<div class="links"><a class="arrow" href="/tr/" hreflang="tr">${esc(SITE.tr.allTools)}${ARROW}</a>${TOOLS.map((t) => `<a class="arrow" href="${t.tr.path}" hreflang="tr">${esc(t.tr.name)}${ARROW}</a>`).join("")}</div></section>
</div>`,
  );
}

function sitemap(list) {
  const today = new Date().toISOString().slice(0, 10);
  const urls = list
    .filter((p) => !p.noindex)
    .map((p) => {
      const alt = p.alternates
        ? Object.entries(p.alternates)
            .map(([lang, path]) => `\n    <xhtml:link rel="alternate" hreflang="${lang}" href="${ORIGIN}${path}"/>`)
            .join("") + `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${ORIGIN}${p.alternates.en}"/>`
        : "";
      return `  <url>\n    <loc>${ORIGIN}${p.path}</loc>\n    <lastmod>${today}</lastmod>${alt}\n  </url>`;
    });
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join("\n")}
</urlset>
`;
}

function llms() {
  const line = (t) => `- [${t.name}](${ORIGIN}${t.path}): ${t.blurb}`;
  return `# Halit Sever's tools

> Small tools Halit Sever uses himself, at tools.halit.org. Each one runs in the browser, needs no account and sends nothing the visitor pastes to a server.

## Tools

${TOOLS.map((t) => line(t.en)).join("\n")}

## Türkçe

${TOOLS.map((t) => line(t.tr)).join("\n")}

## Optional

- [Source code](${REPO})
- [Open source projects](https://projects.halit.org/)
- [Personal site](https://www.halit.org/)
`;
}

function minifyCss(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .replace(/\s*([{};,>])\s*/g, "$1")
    .replace(/:\s+/g, ":")
    .replace(/;}/g, "}")
    .trim();
}

const MANIFEST = { en: "/site.webmanifest", tr: "/tr/site.webmanifest" };
const FONTS = (await readdir(new URL("../public/fonts/", import.meta.url))).filter((f) => f.endsWith(".woff2")).map((f) => `/fonts/${f}`);
const ICONS = ["/icons/icon-192x192.png", "/icons/icon-512x512.png", "/icons/icon-maskable-512x512.png"];

/** One app per language: the id keeps a Turkish install opening at /tr/ and stops the two manifests from overwriting each other. */
function manifest(lang) {
  const s = SITE[lang];
  const home = pages.list.find((p) => p.kind === "index" && p.lang === lang);
  const shortcuts = TOOLS.map((t) => t[lang])
    .filter((t) => !t.lang || t.lang === lang)
    .slice(0, 4)
    .map((t) => ({ name: t.name, url: t.path }));
  return {
    id: s.home,
    name: s.name,
    short_name: s.short,
    description: home.description,
    lang,
    dir: "ltr",
    start_url: s.home,
    scope: "/",
    display: "standalone",
    background_color: "#08090a",
    theme_color: "#08090a",
    categories: ["utilities", "productivity"],
    icons: [
      { src: ICONS[0], sizes: "192x192", type: "image/png" },
      { src: ICONS[1], sizes: "512x512", type: "image/png" },
      { src: ICONS[2], sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts,
  };
}

const SCRIPTS = ["clean.js", "plain-text.js", "diff.js", "text-compare.js", "kdv.js", "kdv-hesaplama.js", "yas.js", "yas-hesaplama.js", "date-diff.js", "days-between-dates.js", "line-breaks.js", "remove-line-breaks.js", "case.js", "case-converter.js", "color.js", "hex-to-rgb.js", "invisible.js", "invisible-character.js", "repeat.js", "text-repeater.js", "reverse.js", "reverse-text.js", "flip.js", "upside-down-text.js", "chmod.js", "chmod-calculator.js", "slug.js", "slug-generator.js", "special.js", "remove-special-characters.js", "count.js", "karakter-sayaci.js", "frequency.js", "word-frequency-counter.js", "sayi.js", "yuzde.js", "yuzde-hesaplama.js", "indirim.js", "indirim-hesaplama.js", "vize.js", "vize-final-hesaplama.js", "ortalama.js", "ortalama-hesaplama.js", "sure.js", "gun-hesaplama.js", "kalan.js", "kac-gun-kaldi.js", "is-gunu.js", "is-gunu-hesaplama.js", "saat.js", "saat-hesaplama.js", "kura.js", "kura-cekme.js", "qr.js", "qr-payload.js", "qr-kod-olusturma.js", "sifre.js", "sifre-olusturucu.js", "nav.js"];
const sha = (...parts) => {
  const h = createHash("sha256");
  for (const p of parts) h.update(p);
  return h.digest("hex").slice(0, 12);
};

const css = minifyCss((await read("../tokens.css")) + "\n" + (await read("../public/site.css")));
const scripts = {};
for (const f of SCRIPTS) scripts[f] = (await transform(await read(`../src/${f}`), { minify: true, format: "esm", target: "es2022" })).code;

/** Asset URLs carry this hash, so a service worker from the previous deploy can never answer them from its cache. */
const ASSET_V = sha(css, ...SCRIPTS.map((f) => f + scripts[f]));
const asset = (f) => `/${f}?v=${ASSET_V}`;
const versionImports = (code) => code.replace(/(from|import)\s*"\.\/([\w-]+\.js)"/g, (_, kw, f) => `${kw}"${asset(f)}"`);

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
await cp(new URL("../public/", import.meta.url), OUT, { recursive: true });
await rm(new URL("signature.svg", OUT));
await writeFile(new URL("site.css", OUT), css);
for (const f of SCRIPTS) await writeFile(new URL(f, OUT), versionImports(scripts[f]));

const built = [];
for (const page of pages.list) {
  const html = page.kind === "index" ? indexPage(page) : toolPage(page);
  const file = new URL(`.${page.path}index.html`, OUT);
  await mkdir(new URL(".", file), { recursive: true });
  await writeFile(file, html);
  built.push(page);
}
await writeFile(new URL("404.html", OUT), notFound());
await writeFile(new URL("sitemap.xml", OUT), sitemap(built));
await writeFile(new URL("robots.txt", OUT), `User-agent: *\nAllow: /\n\nSitemap: ${ORIGIN}/sitemap.xml\n`);
await writeFile(new URL("llms.txt", OUT), llms());
for (const lang of ["en", "tr"]) await writeFile(new URL(`.${MANIFEST[lang]}`, OUT), JSON.stringify(manifest(lang), null, 2) + "\n");

/** Everything a tool needs offline. The cache name hashes these files, so any change to them installs a new worker. */
const PRECACHE = [...built.map((p) => p.path), "/site.css", ...SCRIPTS, ...Object.values(MANIFEST), ...ICONS, ...FONTS, "/favicon.ico", "/favicon.svg", "/apple-touch-icon.png"].map((u) =>
  u.endsWith(".css") || u.endsWith(".js") ? asset(u.replace(/^\//, "")) : u,
);
const files = await Promise.all(PRECACHE.map((u) => readFile(new URL(`.${u.replace(/\?.*$/, "").replace(/\/$/, "/index.html")}`, OUT))));
const BUILD = sha(...PRECACHE, ...files);
const sw = (await read("../src/sw.js")).replace('const BUILD = "dev";', () => `const BUILD = ${JSON.stringify(BUILD)};`).replace("const PRECACHE = [];", () => `const PRECACHE = ${JSON.stringify(PRECACHE)};`);
if (!sw.includes(BUILD) || sw.includes("const PRECACHE = [];")) throw new Error("sw.js placeholders not found");
await writeFile(new URL("sw.js", OUT), (await transform(sw, { minify: true, target: "es2022" })).code);
await writeFile(new URL(".nojekyll", OUT), "");
console.log(`${built.length} pages, ${TOOLS.length} tool(s), 404, sitemap, robots.txt, llms.txt, sw.js ${BUILD} (${PRECACHE.length} files)`);
