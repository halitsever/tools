/**
 * Renders the 1200x630 social images into public/og/ with headless Chrome. Run it by hand when a title changes:
 * PLAYWRIGHT_CORE=<path to playwright-core/index.mjs> node scripts/og.mjs
 */
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { TOOLS, pages } from "./content.mjs";
import { encodeText, svgPath } from "../src/qr.js";

const pw = process.env.PLAYWRIGHT_CORE ?? `${process.env.HOME}/.cache/seo-cdp/node_modules/playwright-core/index.mjs`;
const { chromium } = await import(pathToFileURL(pw).href);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const signature = (await readFile(new URL("../public/signature.svg", import.meta.url), "utf8")).trim();
const arrow = `<svg viewBox="0 0 12 12" width="22" height="22" fill="none"><path d="M2.25 6h7.5M6.5 2.75 9.75 6 6.5 9.25" stroke="#8a8f98" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const css = `
*{box-sizing:border-box;margin:0;padding:0}
body{width:1200px;height:630px;background:#08090a;color:#f7f8f8;font-family:Geist,sans-serif;-webkit-font-smoothing:antialiased}
.card{position:relative;display:flex;flex-direction:column;height:100%;padding:64px 72px 56px}
.top{display:flex;align-items:center;gap:20px}
.top svg{height:44px;width:auto}
.top span{padding-left:20px;border-left:1px solid rgb(255 255 255 / 0.12);font-size:24px;font-weight:600;line-height:32px}
.body{display:flex;align-items:center;gap:48px;flex:1}
.text{flex:1}
h1{font-size:64px;line-height:1.05;font-weight:700;letter-spacing:-0.04em}
p{margin-top:20px;color:#8a8f98;font-size:26px;line-height:1.4;max-width:24em}
.demo{display:grid;gap:14px;width:420px}
.box{padding:20px 22px;border:1px solid rgb(255 255 255 / 0.12);border-radius:8px;font-size:18px;line-height:1.5}
.tag{display:block;margin-bottom:8px;font-family:Geist,sans-serif;white-space:normal;color:#8a8f98;font-size:15px;font-weight:500}
.r1{font-family:Georgia,serif;font-size:24px;font-weight:700}
.r2{font-style:italic}.r3{text-decoration:underline}.r4{background:#2a2c31;padding:0 4px}
.plain{font-family:"DejaVu Sans Mono",monospace;font-size:16px;white-space:pre-line}
.diff{font-family:"DejaVu Sans Mono",monospace;font-size:17px}
del{background:rgb(220 38 38 / 0.45);text-decoration:none;padding:0 3px;border-radius:2px}ins{background:rgb(22 163 74 / 0.45);text-decoration:none;padding:0 3px;border-radius:2px}
.kdvbox strong{display:block;font-size:30px;font-weight:700;letter-spacing:-0.02em}.kdvbox .sub{display:block;margin-top:4px;color:#8a8f98;font-size:17px}
mark{padding:2px 6px;border-radius:4px;background:#f7f8f8;color:#08090a;font-family:"DejaVu Sans Mono",monospace;font-size:14px;font-weight:700;vertical-align:2px;margin:0 2px}
.chip{display:block;height:22px;margin-top:10px;border-radius:4px;background:#1e90ff}
.qrbox svg{display:block}
.arrow{display:flex;justify-content:center}.arrow svg{transform:rotate(90deg)}
.foot{display:flex;justify-content:space-between;padding-top:24px;border-top:1px solid rgb(255 255 255 / 0.12);color:#8a8f98;font-size:20px;font-weight:500}
`;

function diffDemo(t) {
  return `<div class="demo"><div class="box diff"><span class="tag">${esc(t.demoBefore)}</span>${esc(t.demoLine1)} <del>${esc(t.demoOld)}</del> ${esc(t.demoLine2)}</div>
<div class="arrow">${arrow}</div>
<div class="box diff"><span class="tag">${esc(t.demoAfter)}</span>${esc(t.demoLine1)} <ins>${esc(t.demoNew)}</ins> ${esc(t.demoLine2)}</div></div>`;
}

function kdvDemo(t) {
  return `<div class="demo"><div class="box kdvbox"><span class="tag">${esc(t.demoBefore)}</span><strong>${esc(t.demoNet)}</strong></div>
<div class="arrow">${arrow}</div>
<div class="box kdvbox"><span class="tag">${esc(t.demoAfter)}</span><strong>${esc(t.demoGross)}</strong><span class="sub">${esc(t.demoVatLabel)} ${esc(t.demoVat)}</span></div></div>`;
}

function yasDemo(t) {
  return `<div class="demo"><div class="box kdvbox"><span class="tag">${esc(t.demoBefore)}</span><strong>${esc(t.demoBirth)}</strong></div>
<div class="arrow">${arrow}</div>
<div class="box kdvbox"><span class="tag">${esc(t.demoAfter)}</span><strong>${esc(t.demoAge)}</strong></div></div>`;
}

function linesDemo(t) {
  return `<div class="demo"><div class="box plain"><span class="tag">${esc(t.demoBefore)}</span>${esc(t.demoLines.join("\n"))}</div>
<div class="arrow">${arrow}</div>
<div class="box plain"><span class="tag">${esc(t.demoAfter)}</span>${esc(t.demoLines.join(" "))}</div></div>`;
}

function caseDemo(t) {
  return `<div class="demo"><div class="box plain"><span class="tag">${esc(t.demoBefore)}</span>${esc(t.demoFrom)}</div>
<div class="arrow">${arrow}</div>
<div class="box plain"><span class="tag">${esc(t.demoAfter)}</span>${esc(t.demoTo)}</div></div>`;
}

function pairDemo(t) {
  return `<div class="demo"><div class="box plain"><span class="tag">${esc(t.demoBefore)}</span>${esc(t.demoFromText)}</div>
<div class="arrow">${arrow}</div>
<div class="box plain"><span class="tag">${esc(t.demoAfter)}</span>${esc(t.demoToText)}</div></div>`;
}

function repeatDemo(t) {
  return `<div class="demo"><div class="box plain"><span class="tag">${esc(t.demoBefore)}</span>${esc(t.demoFrom)}</div>
<div class="arrow">${arrow}</div>
<div class="box plain"><span class="tag">${esc(t.demoAfter)}</span>${esc(Array(t.demoCount).fill(t.demoFrom).join("\n"))}</div></div>`;
}

function invisibleDemo(t) {
  const [before, code, after] = t.demoFrom;
  return `<div class="demo"><div class="box plain"><span class="tag">${esc(t.demoBefore)}</span>${esc(before)}<mark>${esc(code)}</mark>${esc(after)}</div>
<div class="arrow">${arrow}</div>
<div class="box plain"><span class="tag">${esc(t.demoAfter)}</span>${esc(t.demoTo)}</div></div>`;
}

function colorDemo(t) {
  return `<div class="demo"><div class="box kdvbox"><span class="tag">${esc(t.demoBefore)}</span><strong>${esc(t.demoHex)}</strong><span class="chip"></span></div>
<div class="arrow">${arrow}</div>
<div class="box kdvbox"><span class="tag">${esc(t.demoAfter)}</span><strong>${esc(t.demoRgb)}</strong></div></div>`;
}

/** A real code from the page's own encoder, so the card shows what the tool makes. */
function qrDemo(t) {
  const qr = encodeText(t.demoFromText, { level: "M" });
  const n = qr.size + 4;
  return `<div class="demo"><div class="box plain"><span class="tag">${esc(t.demoBefore)}</span>${esc(t.demoFromText)}</div>
<div class="arrow">${arrow}</div>
<div class="box qrbox"><span class="tag">${esc(t.demoAfter)}</span><svg viewBox="0 0 ${n} ${n}" width="180" height="180" shape-rendering="crispEdges"><rect width="${n}" height="${n}" fill="#fff"/><path fill="#09090b" d="${svgPath(qr, 2)}"/></svg></div></div>`;
}

function html({ label, title, sub, url, tool }) {
  const demo = tool?.demo === "qr"
    ? qrDemo(tool)
    : tool?.demo === "pair"
    ? pairDemo(tool)
    : tool?.demo === "repeat"
    ? repeatDemo(tool)
    : tool?.demo === "invisible"
    ? invisibleDemo(tool)
    : tool?.demo === "color"
    ? colorDemo(tool)
    : tool?.demo === "case"
    ? caseDemo(tool)
    : tool?.demo === "lines"
    ? linesDemo(tool)
    : tool?.demo === "yas"
    ? yasDemo(tool)
    : tool?.demo === "kdv"
    ? kdvDemo(tool)
    : tool?.demo === "diff"
    ? diffDemo(tool)
    : tool
    ? `<div class="demo"><div class="box"><span class="tag">${esc(tool.demoBefore)}</span><span class="r1">${esc(tool.demoTitle)}</span><br><span class="r2">${esc(tool.demoLine1)}</span> <span class="r3">${esc(tool.demoLink)}</span> <span class="r4">${esc(tool.demoLine2)}</span></div>
<div class="arrow">${arrow}</div>
<div class="box plain"><span class="tag">${esc(tool.demoAfter)}</span>${esc(tool.demoTitle)}
${esc(tool.demoLine1)} ${esc(tool.demoLink)} ${esc(tool.demoLine2)}</div></div>`
    : "";
  return `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400..700&display=swap"><style>${css}</style></head>
<body><div class="card"><div class="top">${signature}<span>${esc(label)}</span></div>
<div class="body"><div class="text"><h1>${esc(title)}</h1><p>${esc(sub)}</p></div>${demo}</div>
<div class="foot"><span>${esc(url)}</span><span>${esc(tool ? tool.name : "")}</span></div></div></body></html>`;
}

const [enHome, trHome] = pages.list;
const [t, cmp, kdv, yas, days, lines, cases, colors, blanks, repeater, reversal, flips, chmods, slugs, specials, counters, frequencies] = TOOLS;
const yuzde = TOOLS.find((x) => x.id === "yuzde-hesaplama");
const ortalama = TOOLS.find((x) => x.id === "ortalama-hesaplama");
const indirim = TOOLS.find((x) => x.id === "indirim-hesaplama");
const vize = TOOLS.find((x) => x.id === "vize-final-hesaplama");
const isGunu = TOOLS.find((x) => x.id === "is-gunu-hesaplama");
const saat = TOOLS.find((x) => x.id === "saat-hesaplama");
const kura = TOOLS.find((x) => x.id === "kura-cekme");
const qrTool = TOOLS.find((x) => x.id === "qr-kod-olusturma");
const sifre = TOOLS.find((x) => x.id === "sifre-olusturucu");
const kalan = TOOLS.find((x) => x.id === "kac-gun-kaldi");
const cards = [
  { file: "home", label: "Tools", title: enHome.h1, sub: enHome.lede, url: "tools.halit.org" },
  { file: "home-tr", label: "Araçlar", title: trHome.h1, sub: trHome.lede, url: "tools.halit.org/tr" },
  { file: "paste-without-formatting", label: "Tools", title: t.en.name, sub: "Strip fonts, colours, sizes and links from copied text.", url: "tools.halit.org/paste-without-formatting", tool: { ...t.en, name: "" } },
  { file: "duz-metin-olarak-yapistir", label: "Araçlar", title: t.tr.name, sub: "Kopyaladığın metindeki yazı tipi, renk ve bağlantıları temizle.", url: "tools.halit.org/tr/duz-metin-olarak-yapistir", tool: { ...t.tr, name: "" } },
  { file: "text-compare", label: "Tools", title: cmp.en.name, sub: "See the added and removed lines and words between two texts.", url: "tools.halit.org/text-compare", tool: { ...cmp.en, name: "" } },
  { file: "kdv-hesaplama", label: "Araçlar", title: kdv.tr.name, sub: "KDV dahil ve hariç tutarı %20, %10 ve %1 oranla hesapla.", url: "tools.halit.org/tr/kdv-hesaplama", tool: { ...kdv.tr, name: "" } },
  { file: "yas-hesaplama", label: "Araçlar", title: yas.tr.name, sub: "Yaşını yıl, ay ve gün olarak, doğum gününe kalan günle birlikte gör.", url: "tools.halit.org/tr/yas-hesaplama", tool: { ...yas.tr, name: "" } },
  { file: "days-between-dates", label: "Tools", title: days.en.name, sub: "Count the days, weeks, months and years between two dates.", url: "tools.halit.org/days-between-dates", tool: { ...days.en, name: "" } },
  { file: "remove-line-breaks", label: "Tools", title: lines.en.name, sub: "Join broken lines from a PDF or email, keep the paragraphs.", url: "tools.halit.org/remove-line-breaks", tool: { ...lines.en, name: "" } },
  { file: "title-case-converter", label: "Tools", title: cases.en.name, sub: "APA title case, sentence case, UPPERCASE and lowercase.", url: "tools.halit.org/title-case-converter", tool: { ...cases.en, name: "" } },
  { file: "buyuk-kucuk-harf-cevirme", label: "Araçlar", title: cases.tr.name, sub: "Büyük harf, küçük harf ve başlık düzeni, Türkçe harflerle.", url: "tools.halit.org/tr/buyuk-kucuk-harf-cevirme", tool: { ...cases.tr, name: "" } },
  { file: "hex-to-rgb", label: "Tools", title: colors.en.name, sub: "Hex color codes to RGB and HSL, and RGB back to hex.", url: "tools.halit.org/hex-to-rgb", tool: { ...colors.en, name: "" } },
  { file: "invisible-character", label: "Tools", title: blanks.en.name, sub: "Copy real blank Unicode characters and find hidden ones in text.", url: "tools.halit.org/invisible-character", tool: { ...blanks.en, name: "" } },
  { file: "gorunmez-harf", label: "Araçlar", title: blanks.tr.name, sub: "Gerçek boş Unicode karakterlerini kopyala, metindeki gizlileri bul.", url: "tools.halit.org/tr/gorunmez-harf", tool: { ...blanks.tr, name: "" } },
  { file: "text-repeater", label: "Tools", title: repeater.en.name, sub: "Repeat any text or emoji up to 10,000 times, with any separator.", url: "tools.halit.org/text-repeater", tool: { ...repeater.en, name: "" } },
  { file: "reverse-text", label: "Tools", title: reversal.en.name, sub: "Write text backwards by letter, word or line. Emoji stay whole.", url: "tools.halit.org/reverse-text", tool: { ...reversal.en, name: "" } },
  { file: "upside-down-text", label: "Tools", title: flips.en.name, sub: "Flip text with Unicode letters that look rotated, then paste it.", url: "tools.halit.org/upside-down-text", tool: { ...flips.en, name: "" } },
  { file: "ters-yazi", label: "Araçlar", title: flips.tr.name, sub: "Yazını baş aşağı çevir; Türkçe harfler de döner.", url: "tools.halit.org/tr/ters-yazi", tool: { ...flips.tr, name: "" } },
  { file: "chmod-calculator", label: "Tools", title: chmods.en.name, sub: "Octal and symbolic Linux permissions, and the chmod command.", url: "tools.halit.org/chmod-calculator", tool: { ...chmods.en, name: "" } },
  { file: "slug-generator", label: "Tools", title: slugs.en.name, sub: "Titles to clean URL slugs, with Turkish and accented letters.", url: "tools.halit.org/slug-generator", tool: { ...slugs.en, name: "" } },
  { file: "remove-special-characters", label: "Tools", title: specials.en.name, sub: "Strip punctuation, symbols and accents. Keep what you choose.", url: "tools.halit.org/remove-special-characters", tool: { ...specials.en, name: "" } },
  { file: "turkce-karakter-temizleme", label: "Araçlar", title: specials.tr.name, sub: "ç, ğ, ı, ö, ş ve ü harflerini İngilizce karakterlere çevir.", url: "tools.halit.org/tr/turkce-karakter-temizleme", tool: { ...specials.tr, name: "" } },
  { file: "karakter-sayaci", label: "Araçlar", title: counters.tr.name, sub: "Kelime, karakter, harf ve cümle sayısı, okuma süresiyle.", url: "tools.halit.org/tr/karakter-sayaci", tool: { ...counters.tr, name: "" } },
  { file: "word-frequency-counter", label: "Tools", title: frequencies.en.name, sub: "Rank every word and phrase by how often it appears.", url: "tools.halit.org/word-frequency-counter", tool: { ...frequencies.en, name: "" } },
  { file: "yuzde-hesaplama", label: "Araçlar", title: yuzde.tr.name, sub: "Yüzde, artış, azalış, indirim ve zam; her sonuç formülüyle.", url: "tools.halit.org/tr/yuzde-hesaplama", tool: { ...yuzde.tr, name: "" } },
  { file: "ortalama-hesaplama", label: "Araçlar", title: ortalama.tr.name, sub: "Aritmetik ve ağırlıklı ortalama, medyan ve açıklık; formülüyle.", url: "tools.halit.org/tr/ortalama-hesaplama", tool: { ...ortalama.tr, name: "" } },
  { file: "indirim-hesaplama", label: "Araçlar", title: indirim.tr.name, sub: "İndirimli fiyat, 20+10 iskonto, indirim oranı ve eski fiyat.", url: "tools.halit.org/tr/indirim-hesaplama", tool: { ...indirim.tr, name: "" } },
  { file: "vize-final-hesaplama", label: "Araçlar", title: vize.tr.name, sub: "Ders ortalaman ve geçmek için gereken final notu.", url: "tools.halit.org/tr/vize-final-hesaplama", tool: { ...vize.tr, name: "" } },
  { file: "gun-hesaplama", label: "Araçlar", title: days.tr.name, sub: "İki tarih arası kaç gün, hafta ve ay; tarihe gün ekle ya da çıkar.", url: "tools.halit.org/tr/gun-hesaplama", tool: { ...days.tr, name: "" } },
  { file: "kac-gun-kaldi", label: "Araçlar", title: kalan.tr.name, sub: "Bugünden bir tarihe kalan gün ve saat; tatil ve okul tarihleri hazır.", url: "tools.halit.org/tr/kac-gun-kaldi", tool: { ...kalan.tr, name: "" } },
  { file: "is-gunu-hesaplama", label: "Araçlar", title: isGunu.tr.name, sub: "İki tarih arası iş günü, hafta sonu ve resmî tatiller hariç; tarihe iş günü ekle.", url: "tools.halit.org/tr/is-gunu-hesaplama", tool: { ...isGunu.tr, name: "" } },
  { file: "saat-hesaplama", label: "Araçlar", title: saat.tr.name, sub: "İki saat arası süre, gece vardiyası ve mola; saate süre ekle, süreleri topla.", url: "tools.halit.org/tr/saat-hesaplama", tool: { ...saat.tr, name: "" } },
  { file: "kura-cekme", label: "Araçlar", title: kura.tr.name, sub: "İsim listesinden asil ve yedek çek, takımlara böl ya da sayı çek.", url: "tools.halit.org/tr/kura-cekme", tool: { ...kura.tr, name: "" } },
  { file: "qr-kod-olusturma", label: "Araçlar", title: qrTool.tr.name, sub: "Bağlantı, Wi-Fi ya da kişi kartı için süresi dolmayan statik QR kod. PNG ve SVG indir.", url: "tools.halit.org/tr/qr-kod-olusturma", tool: { ...qrTool.tr, name: "" } },
  { file: "sifre-olusturucu", label: "Araçlar", title: sifre.tr.name, sub: "Rastgele şifre ve PIN, gücü bit olarak. Tarayıcıda üretilir, hiçbir yere gönderilmez.", url: "tools.halit.org/tr/sifre-olusturucu", tool: { ...sifre.tr, name: "" } },
  { file: "metin-karsilastirma", label: "Araçlar", title: cmp.tr.name, sub: "İki metin arasında eklenen ve silinen satırları, kelimeleri gör.", url: "tools.halit.org/tr/metin-karsilastirma", tool: { ...cmp.tr, name: "" } },
];

const browser = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", headless: true });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await mkdir(new URL("../public/og/", import.meta.url), { recursive: true });
for (const c of cards) {
  await page.setContent(html(c), { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await writeFile(new URL(`../public/og/${c.file}.png`, import.meta.url), await page.screenshot({ type: "png" }));
  console.log(`public/og/${c.file}.png`);
}
await browser.close();
