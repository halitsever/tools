/** Page copy for both languages. The Turkish pages are written in Turkish, not translated line by line. */

const k = (...keys) => keys.map((key) => `<kbd>${key}</kbd>`).join("+");
const a = (href, text) => `<a href="${href}" rel="noopener">${text}</a>`;
const REPO = "https://github.com/halitsever/tools";

const SRC = {
  blinkKeys: "https://chromium.googlesource.com/chromium/src/+/main/third_party/blink/renderer/core/editing/editing_behavior.cc",
  chromeMacMenu: "https://chromium.googlesource.com/chromium/src/+/main/chrome/browser/ui/cocoa/main_menu_builder.mm",
  apple: { en: "https://support.apple.com/en-us/102650", tr: "https://support.apple.com/tr-tr/102650" },
  docs: { en: "https://support.google.com/docs/answer/179738?hl=en", tr: "https://support.google.com/docs/answer/179738?hl=tr" },
  word: {
    en: "https://support.microsoft.com/en-us/office/keyboard-shortcuts-in-word-95ef89dd-7142-4b50-afb2-f762f663ceb2",
    tr: "https://support.microsoft.com/tr-tr/office/keyboard-shortcuts-in-word-95ef89dd-7142-4b50-afb2-f762f663ceb2",
  },
  gmail: { en: "https://support.google.com/mail/answer/6594?hl=en", tr: "https://support.google.com/mail/answer/6594?hl=tr" },
  clipboardSpec: "https://www.w3.org/TR/clipboard-apis/",
  edge: { en: "https://support.microsoft.com/en-us/microsoft-edge/keyboard-shortcuts-in-microsoft-edge-50d3edab-30d9-c7e4-21ce-37fe2713cfad", tr: "https://support.microsoft.com/tr-tr/microsoft-edge/keyboard-shortcuts-in-microsoft-edge-50d3edab-30d9-c7e4-21ce-37fe2713cfad" },
  firefox: { en: "https://support.mozilla.org/en-US/kb/keyboard-shortcuts-perform-firefox-tasks-quickly", tr: "https://support.mozilla.org/tr/kb/keyboard-shortcuts-perform-firefox-tasks-quickly" },
  sheets: { en: "https://support.google.com/docs/answer/181110?hl=en", tr: "https://support.google.com/docs/answer/181110?hl=tr" },
  wordPaste: { en: "https://support.microsoft.com/en-us/office/control-the-formatting-when-you-paste-text-20156a41-520e-48a6-8680-fb9ce15bf3d6", tr: "https://support.microsoft.com/tr-tr/office/control-the-formatting-when-you-paste-text-20156a41-520e-48a6-8680-fb9ce15bf3d6" },
  outlookEditor: { en: "https://support.microsoft.com/en-us/outlook/editor-options-advanced", tr: "https://support.microsoft.com/tr-tr/outlook/editor-options-advanced" },
  outlookKeys: { en: "https://support.microsoft.com/en-us/office/keyboard-shortcuts-for-outlook-3cdeb221-7ae5-4c1d-8c1d-9e63216c1efd", tr: "https://support.microsoft.com/tr-tr/office/keyboard-shortcuts-for-outlook-3cdeb221-7ae5-4c1d-8c1d-9e63216c1efd" },
  outlookMac: { en: "https://support.microsoft.com/en-us/office/format-email-messages-in-outlook-for-mac-cb35806b-4174-41d2-9cba-b6b624d988b3", tr: "https://support.microsoft.com/tr-tr/office/format-email-messages-in-outlook-for-mac-cb35806b-4174-41d2-9cba-b6b624d988b3" },
  excel: { en: "https://support.microsoft.com/en-us/office/keyboard-shortcuts-in-excel-1798d9d5-842a-42b8-9c99-9b7213f0040f", tr: "https://support.microsoft.com/tr-tr/office/keyboard-shortcuts-in-excel-1798d9d5-842a-42b8-9c99-9b7213f0040f" },
  powerpoint: { en: "https://support.microsoft.com/en-us/office/use-keyboard-shortcuts-to-create-powerpoint-presentations-ebb3d20e-dcd4-444f-a38e-bb5c5ed180f4", tr: "https://support.microsoft.com/tr-tr/office/use-keyboard-shortcuts-to-create-powerpoint-presentations-ebb3d20e-dcd4-444f-a38e-bb5c5ed180f4" },
  clearAll: { en: "https://support.microsoft.com/en-us/office/clear-all-text-formatting-c094c4da-7f09-4cea-9a8d-c166949c9c80", tr: "https://support.microsoft.com/tr-tr/office/clear-all-text-formatting-c094c4da-7f09-4cea-9a8d-c166949c9c80" },
  powertoys: { en: "https://learn.microsoft.com/en-us/windows/powertoys/advanced-paste", tr: "https://learn.microsoft.com/tr-tr/windows/powertoys/advanced-paste" },
  textedit: { en: "https://support.apple.com/guide/textedit/work-with-html-documents-txted0b6cd61/mac", tr: "https://support.apple.com/tr-tr/guide/textedit/txted0b6cd61/mac" },
};

export const SITE = {
  en: {
    name: "Halit Sever's tools",
    short: "Tools",
    home: "/",
    navLabel: "Site",
    footLabel: "Footer",
    projects: "Projects",
    switchTo: "Türkçe",
    language: "Language",
    toolsTitle: "Tools",
    allTools: "All tools",
    siteTitle: "This site",
    source: "Source code",
    open: "Open the tool",
    count: (n) => (n === 1 ? "1 tool so far" : `${n} tools`),
    howTitle: "How these tools work",
    how: [
      "Every tool here is plain JavaScript that runs in the page you have open. What you paste or type is processed in this tab and is never uploaded or saved on a server, and you need no account. Once a page has loaded, its tool keeps working even if your connection drops. Nothing runs on a server: the site is static HTML, CSS and JavaScript served by GitHub Pages.",
      "Each page ships a Content-Security-Policy that makes the browser block connections to every server except Cloudflare Web Analytics, which counts page views and never sees your text. Settings such as the paste options are remembered in your own browser only.",
      `The code is open source on ${a(REPO, "GitHub")}, so you can read exactly what each tool does or build the site yourself.`,
    ],
  },
  tr: {
    name: "Halit Sever'in araçları",
    short: "Araçlar",
    home: "/tr/",
    navLabel: "Site",
    footLabel: "Alt bilgi",
    projects: "Projeler",
    switchTo: "English",
    language: "Dil",
    toolsTitle: "Araçlar",
    allTools: "Tüm araçlar",
    siteTitle: "Bu site",
    source: "Kaynak kodu",
    open: "Aracı aç",
    count: (n) => (n === 1 ? "Şimdilik 1 araç" : `${n} araç`),
    howTitle: "Bu araçlar nasıl çalışır?",
    how: [
      "Buradaki her araç, açtığın sayfanın içinde çalışan sade bir JavaScript. Yapıştırdığın ya da yazdığın metin bu sekmede işlenir; hiçbir sunucuya yüklenmez, bir yerde saklanmaz. Hesap açman da gerekmez. Sayfa bir kez yüklendikten sonra bağlantın kopsa bile araç çalışmaya devam eder. Sunucuda çalışan bir kod yok: site, GitHub Pages'in sunduğu statik HTML, CSS ve JavaScript dosyalarından oluşuyor.",
      "Her sayfa bir Content-Security-Policy ile gelir. Bu kural, Cloudflare Web Analytics dışındaki bütün sunuculara bağlantıyı tarayıcıya engelletir; Cloudflare yalnızca sayfa görüntülemelerini sayar, metnini görmez. Yapıştırma seçenekleri gibi ayarlar sadece senin tarayıcında kalır.",
      `Kod ${a(REPO, "GitHub'da")} açık kaynak. Her aracın tam olarak ne yaptığını okuyabilir, siteyi kendin de derleyebilirsin.`,
    ],
  },
};

export const TOOLS = [
  {
    id: "paste-without-formatting",
    en: {
      path: "/paste-without-formatting/",
      name: "Paste without formatting",
      blurb: "Strips the font, colour, size and links from copied text and gives you clean plain text to paste anywhere.",
      about: [
        "Paste text copied from a web page, Word, Google Docs or Slack and copy it back as plain text, without the font, colour, size or links.",
        "Use it when the app you are pasting into has no plain-paste shortcut, or when you also want rid of the non-breaking spaces, zero-width characters and curly quotes that survive a plain paste.",
        "The page also lists the paste without formatting shortcuts for Windows and Mac, in browsers, Word, Outlook, Google Docs and Gmail.",
      ],
      demoBefore: "Copied from a web page",
      demoAfter: "Plain text",
      demoTitle: "Weekly notes",
      demoLine1: "Ship the beta on",
      demoLink: "Friday",
      demoLine2: "and tell the team.",
    },
    tr: {
      path: "/tr/duz-metin-olarak-yapistir/",
      name: "Düz metin olarak yapıştır",
      blurb: "Kopyaladığın metindeki yazı tipini, rengi, boyutu ve bağlantıları temizler, her yere yapıştırabileceğin düz metni verir.",
      about: [
        "Web sayfasından, Word'den, Google Dokümanlar'dan ya da Slack'ten kopyaladığın metni yapıştır; yazı tipi, renk, boyut ve bağlantılar gider, düz metin olarak geri kopyalarsın.",
        "Yapıştıracağın uygulamada düz metin kısayolu yoksa ya da düz yapıştırmadan bile sağ çıkan bölünmez boşluklar, sıfır genişlikli karakterler ve akıllı tırnaklar da gitsin istiyorsan işine yarar.",
        "Sayfada Windows ve Mac için düz yapıştırma kısayolları da var: tarayıcılar, Word, Outlook, Google Dokümanlar ve Gmail.",
      ],
      demoBefore: "Web sayfasından kopyalandı",
      demoAfter: "Düz metin",
      demoTitle: "Haftalık notlar",
      demoLine1: "Betayı",
      demoLink: "cuma günü",
      demoLine2: "yayınla, ekibe haber ver.",
    },
  },
  {
    id: "text-compare",
    en: {
      path: "/text-compare/",
      name: "Text compare",
      blurb: "Compares two texts side by side and marks the added and removed lines and words, with options to ignore case and whitespace.",
      about: [
        "Paste two versions of a text and see which lines and words were added, removed or changed, side by side or in one column.",
        "When only the wording matters, turn on ignore case and ignore whitespace. In a long file you can fold the parts that did not change.",
      ],
      demo: "diff",
      demoBefore: "Original",
      demoAfter: "Changed",
      demoLine1: "Ship the beta on",
      demoOld: "Friday",
      demoNew: "Monday",
      demoLine2: "and tell the team.",
    },
    tr: {
      path: "/tr/metin-karsilastirma/",
      name: "Metin karşılaştırma",
      blurb: "İki metni yan yana karşılaştırır, eklenen ve silinen satırları ve kelimeleri işaretler; büyük/küçük harf ve boşluk farkını yok sayabilir.",
      about: [
        "Bir metnin iki sürümünü yapıştır; hangi satırların ve kelimelerin eklendiğini, silindiğini ya da değiştiğini yan yana veya tek sütunda gör.",
        "Sadece kelimeler önemliyse büyük/küçük harf ve boşluk farklarını yok saydırabilirsin. Uzun bir dosyada değişmeyen kısımları katlamak da mümkün.",
      ],
      demo: "diff",
      demoBefore: "Eski metin",
      demoAfter: "Yeni metin",
      demoLine1: "Betayı",
      demoOld: "cuma",
      demoNew: "pazartesi",
      demoLine2: "günü yayınla.",
    },
  },
  {
    id: "kdv-hesaplama",
    en: {
      path: "/tr/kdv-hesaplama/",
      lang: "tr",
      name: "KDV calculator (Turkish VAT)",
      blurb: "Works out Turkish VAT (KDV) at the 20%, 10% and 1% rates from a net or gross amount, with withholding (tevkifat). In Turkish.",
      about: [
        "Works out Turkish VAT (KDV) at the current 20%, 10% and 1% rates, from a net amount, a gross amount or the VAT alone, with the withheld share for tevkifat invoices.",
        "The rates are checked against the Official Gazette (Resmî Gazete). The page is in Turkish only.",
      ],
      demo: "kdv",
      demoBefore: "Net",
      demoAfter: "With 20% KDV",
      demoNet: "1.000,00 TL",
      demoVatLabel: "KDV",
      demoVat: "200,00 TL",
      demoGross: "1.200,00 TL",
      badge: "Turkish",
    },
    tr: {
      path: "/tr/kdv-hesaplama/",
      name: "KDV hesaplama",
      blurb: "KDV dahil ya da hariç tutardan %20, %10 ve %1 oranlarıyla KDV'yi, matrahı ve toplamı hesaplar; tevkifatlı faturada alıcının payını da gösterir.",
      about: [
        "KDV hariç tutardan, KDV dahil tutardan ya da yalnızca KDV tutarından matrahı, KDV'yi ve toplamı %20, %10 veya %1 oranla hesaplar.",
        "Tevkifat oranını seçersen alıcının beyan edeceği KDV'yi ve satıcıya ödenecek tutarı da verir. Oranlar Resmî Gazete'den kontrol edildi.",
      ],
      demo: "kdv",
      demoBefore: "KDV hariç",
      demoAfter: "KDV dahil (%20)",
      demoNet: "1.000,00 TL",
      demoVatLabel: "KDV",
      demoVat: "200,00 TL",
      demoGross: "1.200,00 TL",
    },
  },
  {
    id: "yas-hesaplama",
    en: {
      path: "/tr/yas-hesaplama/",
      lang: "tr",
      name: "Age calculator (Turkish)",
      blurb: "Works out an exact age in years, months and days from a date of birth, with the days left to the next birthday. In Turkish.",
      about: [
        "Works out an exact age in years, months and days from a date of birth, today or on any date you pick, with the days left to the next birthday and the weekday you were born on.",
        "Leap years and 29 February birthdays are handled. The page is in Turkish only.",
      ],
      demo: "yas",
      demoBefore: "Born",
      demoBirth: "15 May 1990",
      demoAfter: "Age on 1 January 2027",
      demoAge: "36 years 7 months 17 days",
      badge: "Turkish",
    },
    tr: {
      path: "/tr/yas-hesaplama/",
      name: "Yaş hesaplama",
      blurb: "Doğum tarihinden yaşı yıl, ay ve gün olarak hesaplar; doğum gününe kalan günleri, toplam yaşanan günü ve hangi gün doğulduğunu da gösterir.",
      about: [
        "Doğum tarihini gir, bugünkü ya da seçtiğin bir tarihteki yaşı yıl, ay ve gün olarak gör.",
        "Sonraki doğum gününe kaç gün kaldığını, toplam kaç gün ve hafta yaşandığını, haftanın hangi günü doğulduğunu da verir. Artık yılları ve 29 Şubat doğumluları doğru sayar.",
      ],
      demo: "yas",
      demoBefore: "Doğum tarihi",
      demoBirth: "15 Mayıs 1990",
      demoAfter: "1 Ocak 2027'deki yaş",
      demoAge: "36 yıl 7 ay 17 gün",
    },
  },
  {
    id: "days-between-dates",
    en: {
      path: "/days-between-dates/",
      name: "Days between dates",
      blurb: "Counts the days between two dates and gives the exact years, months and days, with weeks, weekdays and an option to include the end date.",
      about: [
        "Pick two dates and see the time between them in years, months and days, along with the total days, weeks and weekdays.",
        "It works as an age calculator between two dates too: enter a date of birth, or two of them for an age difference.",
      ],
      demo: "yas",
      demoBefore: "From",
      demoBirth: "May 15, 1990",
      demoAfter: "To July 30, 2026",
      demoAge: "13,225 days",
    },
    tr: {
      path: "/days-between-dates/",
      lang: "en",
      name: "Tarihler arası gün sayısı (İngilizce)",
      blurb: "İki tarih arasındaki günü, haftayı, ayı ve yılı hesaplar; hafta içi günleri ayrıca sayar. Sayfa İngilizce.",
      about: [
        "İki tarih seç; aradaki süreyi yıl, ay ve gün olarak, toplam gün, hafta ve hafta içi gün sayısıyla birlikte gör.",
        "Bitiş gününü sayıma katma seçeneği de var. Sayfa yalnızca İngilizce; tarihler ay, gün, yıl sırasıyla girilir.",
      ],
      demo: "yas",
      demoBefore: "Başlangıç",
      demoBirth: "15 Mayıs 1990",
      demoAfter: "Bitiş: 30 Temmuz 2026",
      demoAge: "13.225 gün",
      badge: "İngilizce",
    },
  },
  {
    id: "remove-line-breaks",
    en: {
      path: "/remove-line-breaks/",
      name: "Remove line breaks",
      blurb: "Joins the broken lines of text copied from a PDF, an email or a narrow column, keeping the paragraphs or making one long line.",
      about: [
        "Paste text copied from a PDF, a plain text email or a narrow web column and get it back without the hard breaks in the middle of each sentence.",
        "Keep the paragraphs or join everything into one line, with a space, nothing, a comma or your own text in place of each break.",
      ],
      demo: "lines",
      demoBefore: "Copied from a PDF",
      demoAfter: "Line breaks removed",
      demoLines: ["Ship the beta on", "Friday and tell", "the team."],
    },
    tr: {
      path: "/remove-line-breaks/",
      lang: "en",
      name: "Satır sonlarını kaldırma (İngilizce)",
      blurb: "PDF'ten ya da e-postadan kopyalanan metindeki satır sonlarını kaldırır; paragrafları korur ya da her şeyi tek satıra indirir. Sayfa İngilizce.",
      about: [
        "PDF'ten, düz metin e-postadan ya da dar bir sütundan kopyaladığın metni yapıştır; cümlelerin ortasındaki satır sonları gitsin.",
        "Paragrafları koruyabilir ya da her şeyi tek satıra indirebilirsin. Sayfa yalnızca İngilizce.",
      ],
      demo: "lines",
      demoBefore: "PDF'ten kopyalandı",
      demoAfter: "Satır sonları kaldırıldı",
      demoLines: ["Betayı cuma", "günü yayınla,", "ekibe haber ver."],
      badge: "İngilizce",
    },
  },
  {
    id: "case-converter",
    en: {
      path: "/title-case-converter/",
      name: "Title case converter",
      blurb: "Converts text to APA title case, sentence case, UPPERCASE or lowercase, keeping acronyms and handling Turkish dotted and dotless i.",
      about: [
        "Paste a headline or a list of titles and get them in APA title case, with short words like of, and and the kept lower case.",
        "It also does sentence case, UPPERCASE, lowercase and Capitalize Each Word, and keeps acronyms like NASA and names like iPhone as typed.",
      ],
      demo: "case",
      demoBefore: "Typed",
      demoAfter: "Title Case (APA)",
      demoFrom: "the lord of the rings",
      demoTo: "The Lord of the Rings",
    },
    tr: {
      path: "/tr/buyuk-kucuk-harf-cevirme/",
      name: "Büyük küçük harf çevirme",
      blurb: "Metni büyük harfe, küçük harfe, başlık ya da cümle düzenine çevirir; Türkçe İ, i, I ve ı harflerini karıştırmaz.",
      about: [
        "Metni yapıştır, büyük harfe ya da küçük harfe çevir. İ ve ı harfleri Türkçe kurala göre döner, \"istanbul\" ISTANBUL değil İSTANBUL olur.",
        "Başlık düzeni TDK'nin kuralını izler: Suç ve Ceza, Leyla ile Mecnun. Cümle düzeni ve her kelimenin ilk harfini büyütme de var.",
      ],
      demo: "case",
      demoBefore: "Yazılan",
      demoAfter: "BÜYÜK HARF",
      demoFrom: "istanbul'da ılık bir gün",
      demoTo: "İSTANBUL'DA ILIK BİR GÜN",
    },
  },
  {
    id: "hex-to-rgb",
    en: {
      path: "/hex-to-rgb/",
      name: "Hex to RGB",
      blurb: "Converts hex color codes to RGB and HSL and back, with 3, 4, 6 and 8 digit hex, alpha, a color picker and the working shown.",
      about: [
        "Type or paste a hex color code and get its RGB and HSL values, or type RGB and get the hex code back.",
        "Short and 8-digit hex codes with transparency work too, and the page shows how each pair of digits turns into a number.",
      ],
      demo: "color",
      demoBefore: "Hex",
      demoAfter: "RGB",
      demoHex: "#1E90FF",
      demoRgb: "rgb(30, 144, 255)",
    },
    tr: {
      path: "/hex-to-rgb/",
      lang: "en",
      name: "Hex to RGB (İngilizce)",
      blurb: "Hex renk kodlarını RGB ve HSL değerlerine, RGB'yi de hex koduna çevirir; 3, 4, 6 ve 8 haneli kodları ve saydamlığı tanır. Sayfa İngilizce.",
      about: [
        "Bir hex renk kodu yaz, RGB ve HSL karşılığını gör; RGB yazarsan hex kodunu verir.",
        "Kısa ve saydamlık içeren 8 haneli kodları da tanır. Sayfa yalnızca İngilizce.",
      ],
      demo: "color",
      demoBefore: "Hex",
      demoAfter: "RGB",
      demoHex: "#1E90FF",
      demoRgb: "rgb(30, 144, 255)",
      badge: "İngilizce",
    },
  },
];

const tool = TOOLS[0];

const pairTool = { en: tool.en.path, tr: tool.tr.path };
const pair = (t) => ({ en: t.en.path, tr: t.tr.path });
const pairHome = { en: "/", tr: "/tr/" };

const person = { "@type": "Person", name: "Halit Sever", url: "https://www.halit.org/", sameAs: ["https://github.com/halitsever"] };

function webApp(lang, page, t = tool) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: page.h1,
    alternateName: t[lang].name,
    url: `https://tools.halit.org${page.path}`,
    description: page.description,
    inLanguage: lang,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    browserRequirements: "Requires JavaScript",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    author: person,
  };
}

const strip = (html) => html.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&");

function faqLd(faq) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: strip(f.a) } })),
  };
}

function collection(lang, page) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: page.title,
    url: `https://tools.halit.org${page.path}`,
    description: page.description,
    inLanguage: lang,
    author: person,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: TOOLS.map((t, i) => ({ "@type": "ListItem", position: i + 1, url: `https://tools.halit.org${t[lang].path}`, name: t[lang].name })),
    },
  };
}

const enHome = {
  kind: "index",
  lang: "en",
  path: "/",
  alternates: pairHome,
  og: "home",
  title: "Halit Sever's tools: small tools that run in your browser",
  ogTitle: "Halit Sever's tools",
  description: "Small tools Halit Sever built for his own work and put online. They run in your browser, need no account, and nothing you paste leaves your device.",
  h1: "Small tools I use myself.",
  lede: "They run in your browser; nothing you paste leaves your device.",
};
enHome.jsonLd = [collection("en", enHome)];

const trHome = {
  kind: "index",
  lang: "tr",
  path: "/tr/",
  alternates: pairHome,
  og: "home-tr",
  title: "Halit Sever'in araçları: tarayıcıda çalışan küçük araçlar",
  ogTitle: "Halit Sever'in araçları",
  description: "Halit Sever'in kendi işi için yazıp yayına aldığı küçük araçlar. Tarayıcında çalışır, hesap istemez, yapıştırdığın hiçbir şey cihazından çıkmaz.",
  h1: "Kendi kullandığım küçük araçlar.",
  lede: "Tarayıcında çalışırlar; yapıştırdığın hiçbir şey cihazından çıkmaz.",
};
trHome.jsonLd = [collection("tr", trHome)];

const enTool = {
  kind: "tool",
  tool: "paste",
  script: "plain-text.js",
  lang: "en",
  path: tool.en.path,
  alternates: pairTool,
  og: "paste-without-formatting",
  title: "How to Paste Without Formatting: Shortcuts and a Tool",
  ogTitle: "Paste without formatting",
  description: "Paste without formatting with Ctrl+Shift+V or Option+Shift+Command+V. Shortcuts for Word, Outlook, Google Docs and Mac apps, plus a plain text converter.",
  h1: "How to paste without formatting",
  lede: "On Windows, Ctrl+Shift+V pastes plain text in Chrome, Edge, Firefox, Word and Google Docs. On a Mac, Option+Shift+Command+V does it in Safari, Chrome and most other apps. The table lists the exceptions, and the converter below cleans text for apps with no shortcut at all. Nothing you paste here is uploaded.",
  ui: {
    toolLabel: "Formatting remover",
    input: "Paste here",
    paste: "Paste from clipboard",
    clear: "Clear",
    placeholder: "Paste text copied from a web page, Word, Google Docs or Slack.",
    output: "Plain text",
    outPlaceholder: "The clean text shows up here.",
    copy: "Copy plain text",
    copied: "Copied",
    zero: "0 characters · 0 words · 0 lines",
    options: "Options",
    reset: "Reset options",
    noscript: "This tool needs JavaScript. Without it, Ctrl+Shift+V in Chrome or Edge (Option+Shift+Command+V on a Mac) pastes plain text in most places.",
    messages: {
      characters: ["character", "characters"],
      words: ["word", "words"],
      lines: ["line", "lines"],
      pasted: "Pasted from the clipboard.",
      clipboardEmpty: "The clipboard has no text.",
      pasteDenied: "The browser did not allow clipboard access. Click the box and press Ctrl+V (Command+V on a Mac).",
      pasteUnsupported: "This browser cannot read the clipboard from a button. Click the box and press Ctrl+V (Command+V on a Mac).",
      cleared: "Cleared.",
      nothingToCopy: "Nothing to copy yet. Paste some text first.",
      copied: "Plain text copied.",
      copyFailed: "Copying failed. Select the plain text and press Ctrl+C (Command+C on a Mac).",
    },
  },
  options: [
    { key: "keepLineBreaks", label: "Keep line breaks", hint: "Off joins everything into one line." },
    { key: "removeEmptyLines", label: "Remove empty lines" },
    { key: "collapseSpaces", label: "Collapse repeated spaces and tabs" },
    { key: "trimLines", label: "Trim spaces at the start and end of each line" },
    { key: "straightenQuotes", label: "Straighten smart quotes and dashes", hint: "“ ” ‘ ’ – — become \" ' -" },
    { key: "removeInvisible", label: "Remove zero-width characters and non-breaking spaces", hint: "Non-breaking spaces become normal spaces." },
  ],
  quick: {
    title: "Paste without formatting shortcuts",
    app: "App",
    win: "Windows",
    mac: "Mac",
    none: "No shortcut",
    rows: [
      { app: "Chrome, Brave and other Chromium browsers", win: k("Ctrl", "Shift", "V"), mac: k("Option", "Shift", "Command", "V") },
      { app: "Microsoft Edge", win: k("Ctrl", "Shift", "V"), mac: k("Command", "Shift", "V") },
      { app: "Firefox", win: k("Ctrl", "Shift", "V"), mac: k("Command", "Shift", "V") },
      { app: "Safari, Mail, Notes, Pages and most Mac apps", win: '<span class="na">Mac only</span>', mac: `${k("Option", "Shift", "Command", "V")} (Paste and Match Style)` },
      { app: "Microsoft Word", win: k("Ctrl", "Shift", "V"), mac: k("Command", "Shift", "V") },
      { app: "Google Docs", win: k("Ctrl", "Shift", "V"), mac: k("Command", "Shift", "V") },
      { app: "Google Sheets (values only)", win: k("Ctrl", "Shift", "V"), mac: k("Command", "Shift", "V") },
      { app: "Gmail", win: `Your browser's shortcut, or ${k("Ctrl", "\\")} on pasted text`, mac: `Your browser's shortcut, or ${k("Command", "\\")} on pasted text` },
      { app: "Outlook", win: "Paste Options button, then Keep Text Only", mac: "Paste control, then Keep Text Only" },
      { app: "Excel (values only)", win: `${k("Ctrl", "Alt", "V")}, then ${k("V")}`, mac: `${k("Command", "Control", "V")}, then Values` },
      { app: "Any Windows app, with PowerToys", win: k("Ctrl", "Win", "Alt", "V"), mac: '<span class="na">Windows only</span>' },
    ],
    sources: [
      ["Chromium source", SRC.blinkKeys],
      ["Chrome Mac menu", SRC.chromeMacMenu],
      ["Microsoft Edge", SRC.edge.en],
      ["Mozilla", SRC.firefox.en],
      ["Apple", SRC.apple.en],
      ["Word", SRC.word.en],
      ["Google Docs", SRC.docs.en],
      ["Google Sheets", SRC.sheets.en],
      ["Gmail", SRC.gmail.en],
      ["Outlook", SRC.outlookEditor.en],
      ["Outlook for Mac", SRC.outlookMac.en],
      ["Excel", SRC.excel.en],
      ["PowerToys", SRC.powertoys.en],
    ],
    note: "Checked against each vendor's own help pages, and the Chromium source for Chrome, on 1 December 2026.",
  },
  toolTitle: "Plain text converter",
  toolIntro: "For apps with no plain paste, or text that needs more cleaning: paste it here, then copy it back as plain text.",
  sourceLabel: "Sources",
  sections: [
    {
      id: "default",
      title: "Make plain text the default",
      paragraphs: ["If you paste from the web every day, one setting saves you the shortcut."],
      rows: [
        {
          app: "Word for Windows",
          lines: [
            `Go to File &gt; Options &gt; Advanced. Under Cut, copy, and paste, set Pasting from other programs to Keep Text Only. From then on ${k("Ctrl", "V")} pastes text from a browser without its formatting.`,
            `For a single paste, press ${k("Ctrl", "V")}, then ${k("Ctrl")} to open the Paste Options button, then ${k("T")} for Keep Text Only.`,
          ],
          sources: [["Microsoft Support", SRC.wordPaste.en]],
        },
        {
          app: "Outlook for Windows",
          lines: [
            "In Outlook's editor options, open Advanced and set Pasting from other programs to Keep Text Only, the same setting as in Word.",
            `Don't reach for ${k("Ctrl", "Shift", "V")} here. In Outlook it moves the selected message to a folder.`,
          ],
          sources: [
            ["Editor options", SRC.outlookEditor.en],
            ["Outlook shortcuts", SRC.outlookKeys.en],
          ],
        },
        {
          app: "Outlook for Mac",
          lines: [`Paste with ${k("Command", "V")}, click the paste control under the text and choose Keep Text Only.`],
          sources: [["Microsoft Support", SRC.outlookMac.en]],
        },
        {
          app: "Any app on Windows",
          lines: [`Microsoft PowerToys includes Advanced Paste. Its paste as plain text shortcut, ${k("Ctrl", "Win", "Alt", "V")}, works in every app. Like the other paste actions that don't use AI, it runs on your PC.`],
          sources: [["Microsoft Learn", SRC.powertoys.en]],
        },
        {
          app: "TextEdit on a Mac",
          lines: ["TextEdit starts documents as rich text. Format &gt; Make Plain Text switches a document to plain text."],
          sources: [["TextEdit User Guide", SRC.textedit.en]],
        },
      ],
    },
    {
      id: "clear",
      title: "Clear formatting from text you already pasted",
      paragraphs: ["If the formatted text is already in your document, select it and strip the formatting there."],
      rows: [
        {
          app: "Word, PowerPoint and Outlook",
          lines: [
            "Home &gt; Clear All Formatting, in the Font group. In classic Outlook the button sits on the Message tab, in the Basic Text group.",
            `Word for Windows also has ${k("Ctrl", "Space")}, which removes manual character formatting from the selection.`,
          ],
          sources: [
            ["Microsoft Support", SRC.clearAll.en],
            ["Word shortcuts", SRC.word.en],
          ],
        },
        {
          app: "Google Docs",
          lines: [`Clear text formatting: ${k("Ctrl", "\\")}, on a Mac ${k("Command", "\\")}`],
          sources: [["Google Docs Editors Help", SRC.docs.en]],
        },
        {
          app: "Gmail",
          lines: [`Remove formatting: ${k("Ctrl", "\\")}, on a Mac ${k("Command", "\\")}`],
          sources: [["Gmail Help", SRC.gmail.en]],
        },
      ],
    },
    {
      id: "why",
      title: "Why formatting comes along when you copy",
      paragraphs: [
        `Copying puts more than one version of your selection on the clipboard. A browser writes an HTML version, with the fonts, colours, sizes and links, next to a plain text version. Word adds RTF and HTML versions, and Google Docs adds HTML. The ${a(SRC.clipboardSpec, "W3C Clipboard API")} lists both text/plain and text/html as standard clipboard types.`,
        "The app you paste into picks the richest version it can read, so the styling arrives with the words. A plain paste shortcut tells it to take the plain text version instead. The converter on this page does the same, and when a source offers nothing but HTML, it reads the text out of the HTML and keeps paragraphs, list items and line breaks.",
        "A few characters survive even a plain paste: non-breaking spaces from web pages and Word, zero-width spaces, curly quotes and long dashes. The converter's options clean those up too.",
      ],
    },
  ],
  faqTitle: "Questions",
  faq: [
    {
      q: "What does paste without formatting mean?",
      a: "It means pasting only the characters you copied, without the font, size, colour, links or layout they had in the original. The text takes the style of the place you paste it into, as if you had typed it there.",
    },
    {
      q: "Why doesn't Ctrl+Shift+V paste plain text everywhere?",
      a: `Windows has no system-wide plain paste, so each app picks its own keys. In Outlook ${k("Ctrl", "Shift", "V")} moves a message to a folder, in PowerPoint it pastes copied formatting, and Excel only offers Paste Special. Use the Keep Text Only paste option there, or install PowerToys for ${k("Ctrl", "Win", "Alt", "V")} in every app.`,
    },
    {
      q: "How do I paste without formatting on a Mac?",
      a: `Press ${k("Option", "Shift", "Command", "V")}, which macOS calls Paste and Match Style. Word, Google Docs, Firefox and Edge use ${k("Command", "Shift", "V")} instead. If an app supports neither, paste into the converter on this page and copy the plain text back.`,
    },
    {
      q: "How do I paste into Gmail without formatting?",
      a: `Use your browser's plain paste shortcut, ${k("Ctrl", "Shift", "V")} in Chrome on Windows. If the text is already in your draft, select it and press ${k("Ctrl", "\\")} (${k("Command", "\\")} on a Mac), Gmail's shortcut for removing formatting.`,
    },
    {
      q: "How do I convert formatted text to plain text?",
      a: "Paste it into the converter on this page and copy the result. Paragraphs and list items stay on their own lines, and the fonts, colours, sizes and links are gone. The options can also straighten curly quotes, remove zero-width characters and join everything into one line. For text from a PDF with a break at the end of every line, <a href=\"/remove-line-breaks/\">Remove line breaks</a> joins the lines and keeps the paragraphs.",
    },
    {
      q: "Is the text I paste sent or saved anywhere?",
      a: "No. The cleaning runs in JavaScript inside this tab, and the page never sends or stores your text. It only remembers your options, in this browser. Page views are counted with Cloudflare Web Analytics, which never sees what you paste.",
    },
  ],
};
enTool.jsonLd = [webApp("en", enTool), faqLd(enTool.faq)];

const trTool = {
  kind: "tool",
  tool: "paste",
  script: "plain-text.js",
  lang: "tr",
  path: tool.tr.path,
  alternates: pairTool,
  og: "duz-metin-olarak-yapistir",
  title: "Düz metin olarak yapıştır: kısayollar ve çevirici",
  ogTitle: "Düz metin olarak yapıştır",
  description: "Windows'ta Ctrl+Shift+V, Mac'te Option+Shift+Command+V. Word, Outlook, Google Dokümanlar ve Mac için düz yapıştırma kısayolları ve bir düz metin çevirici.",
  h1: "Metni biçimlendirme olmadan yapıştır",
  lede: "Windows'ta Chrome, Edge, Firefox, Word ve Google Dokümanlar Ctrl+Shift+V ile düz metin yapıştırır. Mac'te Safari, Chrome ve çoğu uygulamada kısayol Option+Shift+Command+V. İstisnalar tabloda; kısayolu hiç olmayan uygulamalar için aşağıdaki çevirici metni temizler. Buraya yapıştırdığın hiçbir şey yüklenmez.",
  ui: {
    toolLabel: "Biçimlendirme temizleyici",
    input: "Buraya yapıştır",
    paste: "Panodan yapıştır",
    clear: "Temizle",
    placeholder: "Web sayfası, Word, Google Dokümanlar ya da Slack'ten kopyaladığın metni buraya yapıştır.",
    output: "Düz metin",
    outPlaceholder: "Temizlenmiş metin burada görünür.",
    copy: "Düz metni kopyala",
    copied: "Kopyalandı",
    zero: "0 karakter · 0 kelime · 0 satır",
    options: "Seçenekler",
    reset: "Varsayılanlara dön",
    noscript: "Bu araç JavaScript ister. JavaScript yoksa Chrome ve Edge'de Ctrl+Shift+V (Mac'te Option+Shift+Command+V) çoğu yerde düz metin yapıştırır.",
    messages: {
      characters: ["karakter", "karakter"],
      words: ["kelime", "kelime"],
      lines: ["satır", "satır"],
      pasted: "Panodaki metin yapıştırıldı.",
      clipboardEmpty: "Panoda metin yok.",
      pasteDenied: "Tarayıcı panoya erişim izni vermedi. Kutuya tıklayıp Ctrl+V'ye bas (Mac'te Command+V).",
      pasteUnsupported: "Bu tarayıcı panoyu bir düğmeyle okuyamıyor. Kutuya tıklayıp Ctrl+V'ye bas (Mac'te Command+V).",
      cleared: "Temizlendi.",
      nothingToCopy: "Kopyalanacak metin yok. Önce bir şey yapıştır.",
      copied: "Düz metin kopyalandı.",
      copyFailed: "Kopyalanamadı. Düz metni seçip Ctrl+C'ye bas (Mac'te Command+C).",
    },
  },
  options: [
    { key: "keepLineBreaks", label: "Satır sonlarını koru", hint: "Kapalıyken her şey tek satıra iner." },
    { key: "removeEmptyLines", label: "Boş satırları sil" },
    { key: "collapseSpaces", label: "Art arda gelen boşlukları ve sekmeleri teke indir" },
    { key: "trimLines", label: "Satır başındaki ve sonundaki boşlukları kırp" },
    { key: "straightenQuotes", label: "Akıllı tırnakları ve uzun tireleri düzelt", hint: "“ ” ‘ ’ – — yerine \" ' - gelir" },
    { key: "removeInvisible", label: "Sıfır genişlikli karakterleri ve bölünmez boşlukları temizle", hint: "Bölünmez boşluklar normal boşluğa döner." },
  ],
  quick: {
    title: "Düz metin olarak yapıştırma kısayolları",
    app: "Uygulama",
    win: "Windows",
    mac: "Mac",
    none: "Kısayol yok",
    rows: [
      { app: "Chrome, Brave ve diğer Chromium tarayıcılar", win: k("Ctrl", "Shift", "V"), mac: k("Option", "Shift", "Command", "V") },
      { app: "Microsoft Edge", win: k("Ctrl", "Shift", "V"), mac: k("Command", "Shift", "V") },
      { app: "Firefox", win: k("Ctrl", "Shift", "V"), mac: k("Command", "Shift", "V") },
      { app: "Safari, Mail, Notlar, Pages ve çoğu Mac uygulaması", win: '<span class="na">Yalnızca Mac</span>', mac: k("Option", "Shift", "Command", "V") },
      { app: "Microsoft Word", win: k("Ctrl", "Shift", "V"), mac: k("Command", "Shift", "V") },
      { app: "Google Dokümanlar", win: k("Ctrl", "Shift", "V"), mac: k("Command", "Shift", "V") },
      { app: "Google E-Tablolar (yalnızca değerler)", win: k("Ctrl", "Shift", "V"), mac: k("Command", "Shift", "V") },
      { app: "Gmail", win: `Tarayıcının kısayolu ya da yapıştırdıktan sonra ${k("Ctrl", "\\")}`, mac: `Tarayıcının kısayolu ya da yapıştırdıktan sonra ${k("Command", "\\")}` },
      { app: "Outlook", win: "Yapıştırma Seçenekleri düğmesinden Yalnızca Metni Koru", mac: "Yapıştırma simgesinden Yalnızca Metni Koru" },
      { app: "Excel (yalnızca değerler)", win: `${k("Ctrl", "Alt", "V")}, sonra ${k("V")}`, mac: `${k("Command", "Control", "V")}, sonra Değerler` },
      { app: "PowerToys kuruluysa her Windows uygulaması", win: k("Ctrl", "Win", "Alt", "V"), mac: '<span class="na">Yalnızca Windows</span>' },
    ],
    sources: [
      ["Chromium kaynak kodu", SRC.blinkKeys],
      ["Chrome Mac menüsü", SRC.chromeMacMenu],
      ["Microsoft Edge", SRC.edge.tr],
      ["Mozilla", SRC.firefox.tr],
      ["Apple", SRC.apple.tr],
      ["Word", SRC.word.tr],
      ["Google Dokümanlar", SRC.docs.tr],
      ["Google E-Tablolar", SRC.sheets.tr],
      ["Gmail", SRC.gmail.tr],
      ["Outlook", SRC.outlookEditor.tr],
      ["Mac için Outlook", SRC.outlookMac.tr],
      ["Excel", SRC.excel.tr],
      ["PowerToys", SRC.powertoys.tr],
    ],
    note: "Kısayollar 1 Aralık 2026'da üreticilerin kendi yardım sayfalarından, Chrome için de Chromium kaynak kodundan kontrol edildi.",
  },
  toolTitle: "Düz metne çevirici",
  toolIntro: "Kısayolu olmayan bir uygulama için ya da metni biraz daha temizlemek istiyorsan buraya yapıştır, düz hâlini geri kopyala.",
  sourceLabel: "Kaynak",
  sections: [
    {
      id: "default",
      title: "Her yapıştırmayı düz metin yap",
      paragraphs: ["Her gün web'den metin taşıyorsan kısayolu ezberlemek yerine ayarı bir kez değiştirmek daha kolay."],
      rows: [
        {
          app: "Word (Windows)",
          lines: [
            `Dosya &gt; Seçenekler &gt; Gelişmiş'e git. Kes, kopyala ve yapıştır bölümünde Diğer programlardan yapıştırma ayarını Yalnızca Metni Koru yap. Bundan sonra tarayıcıdan aldığın metin ${k("Ctrl", "V")} ile biçimsiz gelir.`,
            `Tek seferlik iş için ${k("Ctrl", "V")} ile yapıştır, ${k("Ctrl")} ile Yapıştırma Seçenekleri düğmesini aç, ${k("T")} ile Yalnızca Metni Koru'yu seç.`,
          ],
          sources: [["Microsoft Destek", SRC.wordPaste.tr]],
        },
        {
          app: "Outlook (Windows)",
          lines: [
            "Outlook'un düzenleyici seçeneklerinde Gelişmiş'i aç, Diğer programlardan yapıştırma ayarını Yalnızca Metni Koru yap. Ayar Word'dekiyle aynı.",
            `Burada ${k("Ctrl", "Shift", "V")} işe yaramaz; Outlook bu kısayolla seçili iletiyi bir klasöre taşır.`,
          ],
          sources: [
            ["Düzenleyici seçenekleri", SRC.outlookEditor.tr],
            ["Outlook kısayolları", SRC.outlookKeys.tr],
          ],
        },
        {
          app: "Mac için Outlook",
          lines: [`${k("Command", "V")} ile yapıştır, metnin altında çıkan yapıştırma simgesine tıkla, Yalnızca Metni Koru'yu seç.`],
          sources: [["Microsoft Destek", SRC.outlookMac.tr]],
        },
        {
          app: "Windows'ta her uygulama",
          lines: [`Microsoft PowerToys'un Gelişmiş Yapıştırma özelliği var. Düz metin olarak yapıştırma kısayolu ${k("Ctrl", "Win", "Alt", "V")} her uygulamada çalışır. Yapay zekâ kullanmayan diğer yapıştırma işlemleri gibi bilgisayarının içinde yapılır.`],
          sources: [["Microsoft Learn", SRC.powertoys.tr]],
        },
        {
          app: "Mac'te TextEdit",
          lines: ["TextEdit yeni belgeyi zengin metin olarak açar. Biçim &gt; Düz Metin Yap komutu belgeyi düz metne çevirir."],
          sources: [["TextEdit Kullanma Kılavuzu", SRC.textedit.tr]],
        },
      ],
    },
    {
      id: "clear",
      title: "Yapıştırılmış metnin biçimlendirmesini temizle",
      paragraphs: ["Biçimli metin belgeye girdiyse onu seçip biçimi orada da kaldırabilirsin."],
      rows: [
        {
          app: "Word, PowerPoint ve Outlook",
          lines: [
            "Giriş sekmesinde, Yazı Tipi grubunda Tüm Biçimlendirmeyi Temizle. Klasik Outlook'ta bu düğme İleti sekmesindeki Temel Metin grubunda durur.",
            `Windows'taki Word'de ${k("Ctrl", "Ara Çubuğu")} de seçili metindeki el ile yapılmış karakter biçimlendirmesini kaldırır.`,
          ],
          sources: [
            ["Microsoft Destek", SRC.clearAll.tr],
            ["Word kısayolları", SRC.word.tr],
          ],
        },
        {
          app: "Google Dokümanlar",
          lines: [`Metin biçimlendirmesini temizle: ${k("Ctrl", "\\")}, Mac'te ${k("Command", "\\")}`],
          sources: [["Google Dokümanlar Yardım", SRC.docs.tr]],
        },
        {
          app: "Gmail",
          lines: [`Biçimlendirmeyi kaldır: ${k("Ctrl", "\\")}, Mac'te ${k("Command", "\\")}`],
          sources: [["Gmail Yardım", SRC.gmail.tr]],
        },
      ],
    },
    {
      id: "why",
      title: "Kopyaladığında biçim neden geliyor?",
      paragraphs: [
        `Bir şeyi kopyaladığında panoya tek bir sürüm gitmez. Tarayıcı, seçtiğin metnin yazı tipi, rengi, boyutu ve bağlantılarıyla bir HTML sürümünü, yanına da düz metin sürümünü yazar. Word bunlara RTF ve HTML, Google Dokümanlar da HTML ekler. ${a(SRC.clipboardSpec, "W3C Clipboard API")} belirtiminde text/plain ve text/html standart pano türleri olarak geçer.`,
        "Yapıştırdığın uygulama okuyabildiği en zengin sürümü seçer, biçim de metinle birlikte gelir. Düz yapıştırma kısayolu uygulamaya düz metin sürümünü almasını söyler. Bu sayfadaki çevirici de aynısını yapar; kaynak sadece HTML veriyorsa metni HTML'in içinden çıkarır, paragrafları, liste maddelerini ve satır sonlarını korur.",
        "Bazı karakterler düz yapıştırmada bile kalır: web sayfalarından ve Word'den gelen bölünmez boşluklar, sıfır genişlikli boşluklar, akıllı tırnaklar, uzun tireler. Çeviricinin seçenekleri bunları da temizler.",
      ],
    },
  ],
  faqTitle: "Sık sorulanlar",
  faq: [
    {
      q: "Düz metin olarak yapıştır ne demek?",
      a: "Kopyaladığın karakterleri, kaynaktaki yazı tipi, boyut, renk, bağlantı ve düzen olmadan yapıştırmak demek. Metin, yapıştırdığın yerin stilini alır; oraya elle yazmışsın gibi görünür.",
    },
    {
      q: "Düz metin olarak yapıştırmanın kısayolu ne?",
      a: `Windows'ta Chrome, Edge, Firefox, Word ve Google Dokümanlar'da ${k("Ctrl", "Shift", "V")}. Mac'te çoğu uygulamada ${k("Option", "Shift", "Command", "V")}; Word, Google Dokümanlar, Firefox ve Edge'de ise ${k("Command", "Shift", "V")}. Kısayolun çalışmadığı bir yerdeysen metni önce bu sayfaya yapıştır, düz hâlini kopyala.`,
    },
    {
      q: "Ctrl+Shift+V neden her yerde çalışmıyor?",
      a: `Windows'ta sistem genelinde bir düz yapıştırma kısayolu yok, her uygulama kendi tuşunu seçiyor. Outlook ${k("Ctrl", "Shift", "V")} ile iletiyi klasöre taşır, PowerPoint kopyalanan biçimi yapıştırır, Excel'de ise yalnızca Özel Yapıştır var. Oralarda Yalnızca Metni Koru seçeneğini kullan ya da PowerToys kurup ${k("Ctrl", "Win", "Alt", "V")} kısayolunu her uygulamada aç.`,
    },
    {
      q: "Word'de biçimlendirmeyi nasıl kaldırırım?",
      a: `Yapıştırırken ${k("Ctrl", "Shift", "V")}'ye basarsan Word yalnızca metni yapıştırır. Metin zaten belgedeyse seçip ${k("Ctrl", "Ara Çubuğu")}'na bas ya da Giriş sekmesindeki Tüm Biçimlendirmeyi Temizle düğmesine tıkla.`,
    },
    {
      q: "Biçimli metni düz metne nasıl çeviririm?",
      a: "Bu sayfadaki çeviriciye yapıştır, sonucu kopyala. Paragraflar ve liste maddeleri kendi satırlarında kalır; yazı tipi, renk, boyut ve bağlantılar gider. Seçeneklerle akıllı tırnakları düzeltebilir, sıfır genişlikli karakterleri silebilir, her şeyi tek satıra indirebilirsin. Her satırın sonunda kırılan PDF metinleri için İngilizce <a href=\"/remove-line-breaks/\" hreflang=\"en\">Remove line breaks</a> aracı satırları birleştirir, paragrafları korur.",
    },
    {
      q: "Yapıştırdığım metin bir yere gönderiliyor ya da kaydediliyor mu?",
      a: "Hayır. Temizleme bu sekmedeki JavaScript ile yapılır, sayfa metni hiçbir yere göndermez ve saklamaz. Hatırladığı tek şey seçeneklerin, onlar da bu tarayıcıda durur. Sayfa görüntülemeleri Cloudflare Web Analytics ile sayılır, yapıştırdığın metni görmez.",
    },
  ],
};
trTool.jsonLd = [webApp("tr", trTool), faqLd(trTool.faq)];

const compare = TOOLS[1];
const c = (code) => `<code>${code}</code>`;
const DIFF_SRC = {
  myers: "https://doi.org/10.1007/BF01840446",
  gitDiff: "https://git-scm.com/docs/git-diff",
  vscode: "https://code.visualstudio.com/docs/configure/command-line",
  word: { en: "https://support.microsoft.com/en-us/word/compare-and-merge-two-versions-of-a-document", tr: "https://support.microsoft.com/tr-tr/word/compare-and-merge-two-versions-of-a-document" },
  docs: { en: "https://support.google.com/docs/answer/18512262?hl=en", tr: "https://support.google.com/docs/answer/18512262?hl=tr" },
};

const enCompare = {
  kind: "tool",
  tool: "compare",
  script: "text-compare.js",
  lang: "en",
  path: compare.en.path,
  alternates: pair(compare),
  og: "text-compare",
  title: "Text compare: find the difference between two texts",
  ogTitle: "Text compare",
  description: "Paste two texts and see the added and removed lines and words side by side. You can ignore case and whitespace. It runs in your browser and uploads nothing.",
  h1: "Compare two texts and see what changed",
  lede: "Paste the original on the left and the new version on the right. Added and removed lines show up as you type, with the changed words marked inside each line. The comparison runs in this tab and nothing is uploaded.",
  ui: {
    toolLabel: "Text compare",
    original: "Original text",
    changed: "Changed text",
    placeholderA: "Paste the original text here.",
    placeholderB: "Paste the changed text here.",
    open: "Open file",
    clear: "Clear",
    swap: "Swap texts",
    options: "Options",
    view: "View",
    split: "Side by side",
    inline: "Inline",
    result: "Differences",
    noscript: "This tool needs JavaScript. Without it, git diff --no-index --word-diff old.txt new.txt compares two files on the command line.",
    messages: {
      original: "Original",
      changed: "Changed",
      text: "Text",
      lineA: "Old line number",
      lineB: "New line number",
      removed: "removed",
      added: "added",
      empty: "Paste two texts to compare them.",
      emptyHint: "The differences show up here as soon as both boxes have text.",
      identical: "The two texts are identical.",
      identicalIgnoring: "The two texts are identical with the chosen options.",
      changedLines: ["line changed", "lines changed"],
      addedLines: ["line added", "lines added"],
      removedLines: ["line removed", "lines removed"],
      wordsAdded: ["word added", "words added"],
      wordsRemoved: ["word removed", "words removed"],
      skipOne: "1 unchanged line",
      skipMany: "{n} unchanged lines",
      swapped: "Texts swapped.",
      cleared: "Cleared.",
      loaded: "Loaded {name}.",
      fileFailed: "That file could not be read as text. Try a plain text file under 5 MB.",
    },
  },
  options: [
    { key: "ignoreCase", label: "Ignore case", hint: "A and a count as the same letter." },
    { key: "ignoreWhitespace", label: "Ignore whitespace", hint: "Extra spaces, tabs and spaces at line ends." },
    { key: "hideUnchanged", label: "Hide unchanged lines", hint: "Keeps three lines around each change." },
  ],
  why: {
    title: "How the comparison works",
    paragraphs: [
      `The tool first lines the two texts up line by line. It finds the longest run of lines that both texts share in the same order, and counts every other line as removed from the original or added in the new version. It uses the algorithm Eugene Myers ${a(DIFF_SRC.myers, "published in 1986")}, which is also the default in ${a(DIFF_SRC.gitDiff, "git diff")}.`,
      "Where a line was removed and another added in the same place, the page shows them as one changed line and compares that pair again word by word. A single edited word is then marked instead of the whole line. Punctuation counts on its own, so a changed comma does not mark the word next to it.",
      "Ignore case treats capital and small letters as equal. Ignore whitespace treats any run of spaces and tabs as one space and skips spaces at the start and end of a line, the same rule as git diff -b. Hide unchanged lines folds long stretches that did not change and keeps three lines of context around each change.",
    ],
  },
  keysTitle: "Other ways to compare text",
  keysIntro: "If the two versions are already files in another app, it may have a comparison built in.",
  sourceLabel: "Source",
  checkedNote: "Each step was checked against the vendor's own documentation on 30 November 2026.",
  shortcuts: [
    {
      app: "Microsoft Word",
      lines: ["Review &gt; Compare &gt; Compare Documents, then pick the original and the revised document. Word opens a new document that shows the differences as revision marks."],
      sources: [["Microsoft Support", DIFF_SRC.word.en]],
    },
    {
      app: "Google Docs",
      lines: ["Tools &gt; Compare documents, then choose the document to compare against. Docs creates a third document with the differences as suggested edits."],
      sources: [["Google Docs Editors Help", DIFF_SRC.docs.en]],
    },
    {
      app: "Visual Studio Code",
      lines: [`${c("code --diff old.txt new.txt")} opens the two files in a diff editor.`],
      sources: [["VS Code command line docs", DIFF_SRC.vscode]],
    },
    {
      app: "Command line (Git)",
      lines: [`${c("git diff --no-index --word-diff old.txt new.txt")} compares two files, even outside a repository, and marks the changed words.`],
      sources: [["git-diff documentation", DIFF_SRC.gitDiff]],
    },
  ],
  faqTitle: "Questions",
  faq: [
    {
      q: "How do I compare two texts?",
      a: "Paste the first version into Original text and the second into Changed text. The differences appear below as you type: removed text is marked with a minus sign, added text with a plus sign. The buttons above the result switch between the side-by-side and inline views.",
    },
    {
      q: "Can I compare two files?",
      a: "Yes, if they are plain text: .txt, .md, .csv, .json, source code and the like. Use Open file above each box. Your browser reads the file on your device and does not upload it. For a Word or PDF document, copy its text into the box, or use Word's own Compare Documents if the formatting matters.",
    },
    {
      q: "Why is a whole word marked when I changed one letter?",
      a: "The tool compares whole words, not single letters, so fixing a typo marks the word that holds it. That keeps the result readable when a line has many small edits.",
    },
    {
      q: "Can I use it to compare code?",
      a: "Yes. Lines are compared exactly, indentation included. Turn on Ignore whitespace when only the indentation or trailing spaces changed and you want to see the real edits.",
    },
    {
      q: "Is the text I paste uploaded or saved?",
      a: "No. The comparison runs in JavaScript inside this tab, and the page never sends or stores your texts. It only remembers your options and the chosen view, in this browser. Page views are counted with Cloudflare Web Analytics, which never sees what you paste.",
    },
  ],
};
enCompare.jsonLd = [webApp("en", enCompare, compare), faqLd(enCompare.faq)];

const trCompare = {
  kind: "tool",
  tool: "compare",
  script: "text-compare.js",
  lang: "tr",
  path: compare.tr.path,
  alternates: pair(compare),
  og: "metin-karsilastirma",
  title: "Metin karşılaştırma: iki metin arasındaki farkı bul",
  ogTitle: "Metin karşılaştırma",
  description: "İki metni yapıştır, eklenen ve silinen satırları ve kelimeleri yan yana gör. Büyük/küçük harf ve boşluk farkı yok sayılabilir. Metinlerin hiçbir yere yüklenmez.",
  h1: "İki metni karşılaştır, neyin değiştiğini gör",
  lede: "Eski metni sola, yeni metni sağa yapıştır. Eklenen ve silinen satırlar sen yazarken belirir; değişen satırlarda hangi kelimenin değiştiği de işaretlenir. Karşılaştırma bu sekmede yapılır, metinlerin hiçbir yere gitmez.",
  ui: {
    toolLabel: "Metin karşılaştırma",
    original: "Eski metin",
    changed: "Yeni metin",
    placeholderA: "İlk metni buraya yapıştır.",
    placeholderB: "Değişmiş metni buraya yapıştır.",
    open: "Dosya aç",
    clear: "Temizle",
    swap: "Yer değiştir",
    options: "Seçenekler",
    view: "Görünüm",
    split: "Yan yana",
    inline: "Tek sütun",
    result: "Farklar",
    noscript: "Bu araç JavaScript ister. JavaScript yoksa komut satırında git diff --no-index --word-diff eski.txt yeni.txt iki dosyayı karşılaştırır.",
    messages: {
      original: "Eski metin",
      changed: "Yeni metin",
      text: "Metin",
      lineA: "Eski satır numarası",
      lineB: "Yeni satır numarası",
      removed: "silindi",
      added: "eklendi",
      empty: "Karşılaştırmak için iki metin yapıştır.",
      emptyHint: "İki kutuda da metin olunca farklar burada görünür.",
      identical: "İki metin birebir aynı.",
      identicalIgnoring: "Seçtiğin ayarlarla iki metin aynı.",
      changedLines: ["satır değişti", "satır değişti"],
      addedLines: ["satır eklendi", "satır eklendi"],
      removedLines: ["satır silindi", "satır silindi"],
      wordsAdded: ["kelime eklendi", "kelime eklendi"],
      wordsRemoved: ["kelime silindi", "kelime silindi"],
      skipOne: "Değişmeyen 1 satır",
      skipMany: "Değişmeyen {n} satır",
      swapped: "Metinlerin yeri değişti.",
      cleared: "Temizlendi.",
      loaded: "{name} açıldı.",
      fileFailed: "Bu dosya metin olarak okunamadı. 5 MB'tan küçük bir düz metin dosyası dene.",
    },
  },
  options: [
    { key: "ignoreCase", label: "Büyük/küçük harfi yok say", hint: "Türkçe kurala göre: I ile ı, İ ile i eşleşir." },
    { key: "ignoreWhitespace", label: "Boşlukları yok say", hint: "Fazladan boşluk, sekme ve satır sonundaki boşluklar." },
    { key: "hideUnchanged", label: "Değişmeyen satırları gizle", hint: "Her değişikliğin çevresinde üç satır kalır." },
  ],
  why: {
    title: "Karşılaştırma nasıl yapılıyor?",
    paragraphs: [
      `Araç önce iki metni satır satır hizalar. İki metinde aynı sırayla geçen en uzun satır dizisini bulur; geri kalan her satır ya eski metinden silinmiş ya da yeni metne eklenmiş sayılır. Bunun için Eugene Myers'ın ${a(DIFF_SRC.myers, "1986'da yayımladığı algoritma")} kullanılıyor. ${a(DIFF_SRC.gitDiff, "git diff")} de varsayılan olarak aynı algoritmayla çalışır.`,
      "Aynı yerde bir satır silinip yerine başka bir satır gelmişse ikisi tek bir değişen satır olarak gösterilir ve kelime kelime bir daha karşılaştırılır. Tek kelimeyi düzelttiğinde bütün satır değil, yalnızca o kelime işaretlenir. Noktalama işaretleri ayrı sayıldığı için değişen bir virgül yanındaki kelimeyi boyamaz.",
      "Büyük/küçük harfi yok say seçeneği Türkçenin kuralını uygular: I küçülünce ı, İ küçülünce i olur. Bu yüzden İSTANBUL ile istanbul aynı, ILIK ile ılık da aynı sayılır. Boşlukları yok say açıkken art arda gelen boşluklar ve sekmeler tek boşluk gibi değerlendirilir, satır başı ve sonundaki boşluklara bakılmaz; git diff -b de böyle yapar. Değişmeyen satırları gizle seçeneği uzun metinlerde aynı kalan bölümleri katlar, her değişikliğin çevresinde üç satır bırakır.",
    ],
  },
  keysTitle: "Başka nasıl karşılaştırılır?",
  keysIntro: "İki sürüm zaten bir uygulamada dosya olarak duruyorsa uygulamanın kendi karşılaştırma özelliği de işini görebilir.",
  sourceLabel: "Kaynak",
  checkedNote: "Adımlar 30 Kasım 2026'da üreticilerin kendi belgelerinden kontrol edildi.",
  shortcuts: [
    {
      app: "Microsoft Word",
      lines: ["Gözden Geçir sekmesinde Karşılaştır &gt; Belgeleri Karşılaştır'ı seç, özgün ve düzeltilmiş belgeyi göster. Word farkları düzeltme işaretleriyle yeni bir belgede açar."],
      sources: [["Microsoft Destek", DIFF_SRC.word.tr]],
    },
    {
      app: "Google Dokümanlar",
      lines: ["Araçlar &gt; Dokümanları karşılaştır'ı aç, karşılaştırılacak dokümanı seç. Farklar, önerilen düzenleme olarak üçüncü bir dokümanda gösterilir."],
      sources: [["Google Dokümanlar Düzenleyicileri Yardım", DIFF_SRC.docs.tr]],
    },
    {
      app: "Visual Studio Code",
      lines: [`${c("code --diff eski.txt yeni.txt")} komutu iki dosyayı fark düzenleyicisinde açar.`],
      sources: [["VS Code komut satırı belgeleri", DIFF_SRC.vscode]],
    },
    {
      app: "Komut satırı (Git)",
      lines: [`${c("git diff --no-index --word-diff eski.txt yeni.txt")} iki dosyayı bir deponun dışında da karşılaştırır, değişen kelimeleri işaretler.`],
      sources: [["git-diff belgeleri", DIFF_SRC.gitDiff]],
    },
  ],
  faqTitle: "Sık sorulanlar",
  faq: [
    {
      q: "İki metin arasındaki fark nasıl bulunur?",
      a: "İlk sürümü Eski metin kutusuna, ikincisini Yeni metin kutusuna yapıştır. Farklar sen yazdıkça aşağıda belirir: silinen kısımların başında eksi, eklenenlerin başında artı işareti olur. Sonucun üstündeki düğmelerle yan yana ya da tek sütun görünümüne geçebilirsin.",
    },
    {
      q: "Word ya da PDF dosyalarını karşılaştırabilir miyim?",
      a: "Dosya aç düğmesi .txt, .md, .csv, .json ve kod dosyaları gibi düz metinleri okur; dosya cihazında okunur, yüklenmez. Word ya da PDF belgesinin metnini kopyalayıp kutuya yapıştırabilirsin. Biçimlendirme farkları da önemliyse Word'ün kendi Belgeleri Karşılaştır özelliği daha uygun.",
    },
    {
      q: "Tek harf değiştirdim, neden bütün kelime işaretlendi?",
      a: "Araç harfleri değil kelimeleri karşılaştırır, bu yüzden bir yazım hatasını düzeltince o kelimenin tamamı işaretlenir. Bir satırda çok sayıda küçük değişiklik olduğunda sonuç böyle daha kolay okunur.",
    },
    {
      q: "Kod karşılaştırma için kullanılabilir mi?",
      a: "Evet. Satırlar girintiyle birlikte birebir karşılaştırılır. Yalnızca girinti ya da satır sonu boşlukları değiştiyse Boşlukları yok say'ı aç, asıl değişiklikler öne çıksın.",
    },
    {
      q: "Yapıştırdığım metinler bir yere yükleniyor mu?",
      a: "Hayır. Karşılaştırma bu sekmedeki JavaScript ile yapılır; sayfa metinlerini hiçbir yere göndermez, saklamaz. Hatırladığı tek şey seçeneklerin ve görünüm tercihin, onlar da bu tarayıcıda durur. Sayfa görüntülemeleri Cloudflare Web Analytics ile sayılır, yapıştırdığın metni görmez.",
    },
  ],
};
trCompare.jsonLd = [webApp("tr", trCompare, compare), faqLd(trCompare.faq)];

const kdv = TOOLS[2];
const KDV_SRC = {
  karar7346: "https://www.resmigazete.gov.tr/eskiler/2023/07/20230707-11.pdf",
  karar2007: "https://www.resmigazete.gov.tr/eskiler/2007/12/20071230-4.htm",
  gibOranlar: "https://cdn.gib.gov.tr/api/gibportal-file/file/getFileResources?objectKey=arsiv%2Fyardim-kaynaklar%2Fyararli-bilgiler%2Fkdv-oranlari.pdf",
  kanun: "https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=3065&MevzuatTur=1&MevzuatTertip=5",
  teblig: "https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=19631&MevzuatTur=9&MevzuatTertip=5",
};
const tebligLink = ["KDV Genel Uygulama Tebliği", KDV_SRC.teblig];

const trKdv = {
  kind: "tool",
  tool: "kdv",
  script: "kdv-hesaplama.js",
  lang: "tr",
  path: kdv.tr.path,
  og: "kdv-hesaplama",
  title: "KDV hesaplama: KDV dahil ve hariç tutar hesapla",
  ogTitle: "KDV hesaplama",
  description: "KDV dahil ya da hariç tutarı yaz, %20, %10 veya %1 oranla KDV'yi, matrahı ve toplamı gör. Tevkifat oranı da seçilebilir. Oranlar Resmî Gazete'den alındı.",
  h1: "KDV dahil, KDV hariç ve tevkifat hesaplama",
  lede: "Tutarı yaz, KDV dahil mi hariç mi olduğunu ve oranı seç; matrah, KDV ve toplam hemen çıkar. Tevkifatlı faturada alıcının beyan edeceği KDV'yi de gösterir. Hesap bu sekmede yapılır, yazdığın tutar hiçbir yere gönderilmez.",
  ui: {
    toolLabel: "KDV hesaplama",
    mode: "Elindeki tutar",
    modes: [
      ["exclusive", "KDV hariç"],
      ["inclusive", "KDV dahil"],
      ["vat", "Sadece KDV"],
    ],
    amount: "Tutar (TL)",
    placeholder: "Örneğin 1.250,50",
    rate: "KDV oranı",
    other: "Diğer",
    customRate: "Oran (%)",
    customPlaceholder: "Örneğin 18",
    withholding: "Tevkifat",
    noWithholding: "Tevkifat yok",
    fullWithholding: "Tam tevkifat (10/10)",
    net: "KDV hariç tutar (matrah)",
    gross: "KDV dahil toplam",
    withheld: "Tevkif edilen KDV (alıcı beyan eder)",
    toSeller: "Satıcıya ödenecek KDV",
    payable: "Satıcıya ödenecek toplam",
    formula: "Hesap",
    noscript: "Bu hesaplayıcı JavaScript ister. Elle hesaplamak için: KDV hariç tutarı oranla çarp (1.000 × 0,20 = 200), KDV dahil tutarı 1 artı oranla böl (1.200 ÷ 1,20 = 1.000).",
    messages: {
      vatLabel: "KDV ({rate})",
      amountHint: {
        exclusive: "KDV eklenmemiş tutar",
        inclusive: "KDV'si içinde olan tutar",
        vat: "Faturadaki KDV tutarı",
      },
      badAmount: "Tutarı 1.250,50 gibi yaz: binlikler için nokta, kuruş için virgül.",
      badRate: "Oranı 0 ile 100 arasında bir sayı olarak yaz, örneğin 18 ya da 0,5.",
      zeroRate: "Oran 0 iken KDV tutarından matrah bulunamaz.",
      formula: {
        exclusive: "{amount} × {fraction} = {vat} KDV, {amount} + {vat} = {gross}",
        inclusive: "{amount} ÷ {factor} = {net} matrah, {amount} - {net} = {vat} KDV",
        vat: "{vat} ÷ {fraction} = {net} matrah, {net} + {vat} = {gross}",
      },
      formulaWithheld: "{vat} × {share} = {withheld} tevkifat",
    },
  },
  sourceLabel: "Kaynak",
  sections: [
    {
      id: "oranlar",
      title: "Güncel KDV oranları",
      paragraphs: [
        `Türkiye'de üç KDV oranı var: genel oran %20, indirimli oranlar %10 ve %1. Bir mal ya da hizmetin hangi orana girdiği 2007/13033 sayılı Kararın eki listelerden bulunur: (I) sayılı listedekiler %1, (II) sayılı listedekiler %10, listelerde olmayan her şey %20. Oranları ${a(KDV_SRC.kanun, "KDV Kanunu'nun 28. maddesi")} uyarınca Cumhurbaşkanı belirler.`,
      ],
      rows: [
        {
          app: "%20 genel oran",
          lines: ["Listelerde sayılmayan bütün mal ve hizmetler. 10 Temmuz 2023'ten önce bu oran %18'di."],
          sources: [
            ["7346 sayılı Cumhurbaşkanı Kararı, Resmî Gazete 7 Temmuz 2023, sayı 32241", KDV_SRC.karar7346],
            ["2007/13033 sayılı Karar", KDV_SRC.karar2007],
          ],
        },
        {
          app: "%10, (II) sayılı liste",
          lines: ["Örneğin giyim eşyası ve ev tekstili, ayakkabı ve çanta, basılı kitap ve okul defteri, sinema, tiyatro ve müze girişi, diş fırçası ve macunu. 10 Temmuz 2023'ten önce bu oran %8'di."],
          sources: [
            ["7346 sayılı Cumhurbaşkanı Kararı", KDV_SRC.karar7346],
            ["GİB, güncel KDV oranları ve listeler", KDV_SRC.gibOranlar],
          ],
        },
        {
          app: "%1, (I) sayılı liste",
          lines: ["Örneğin buğday, bulgur, pirinç, kuru fasulye, nohut, mercimek, zeytinyağı, tavuk yumurtası ve listenin gıda bölümündeki ürünler. Bu gıdalardan özel tüketim vergisine tabi olanlara %10 uygulanır."],
          sources: [["GİB, güncel KDV oranları ve listeler", KDV_SRC.gibOranlar]],
        },
      ],
      note: "Oranlar 30 Kasım 2026'da kontrol edildi. 7346 sayılı Karar 10 Temmuz 2023'te yürürlüğe girdi; o günden bu yana Resmî Gazete'de oranları değiştiren bir karar çıkmadı, yalnızca listelerdeki bazı maddeler değişti.",
    },
    {
      id: "nasil",
      title: "KDV nasıl hesaplanır?",
      paragraphs: [
        "KDV hariç tutardan başlıyorsan tutarı oranla çarparsın. 1.000 TL'lik bir hizmette %20 KDV 1.000 × 0,20 = 200 TL eder, KDV dahil toplam 1.200 TL olur.",
        "KDV dahil bir tutardan KDV'yi ayırmak için tutarı 1 artı oranla bölersin. 1.200 TL'nin içindeki matrah 1.200 ÷ 1,20 = 1.000 TL, KDV de 1.200 - 1.000 = 200 TL'dir. KDV dahil tutarı doğrudan %20 ile çarpmak (1.200 × 0,20 = 240) yanlış sonuç verir, çünkü o tutarın içinde KDV zaten var.",
        "Elinde yalnızca KDV tutarı varsa matrahı KDV'yi orana bölerek bulursun: %20 oranla 200 TL KDV, 200 ÷ 0,20 = 1.000 TL matraha karşılık gelir.",
        "Hesaplayıcı sonuçları kuruşa yuvarlar, yarım kuruşu yukarı alır. KDV dahil tutardan hesap yaparken matrah ile KDV'nin toplamı her zaman yazdığın tutara eşit çıkar. Faturada kalemler tek tek yuvarlanmışsa toplamda bir iki kuruşluk fark görebilirsin.",
      ],
    },
    {
      id: "tevkifat",
      title: "KDV tevkifatı nasıl hesaplanır?",
      paragraphs: [
        `Tevkifatta faturadaki KDV'nin bir kısmını satıcı yerine alıcı beyan edip öder. Hangi işlemde, hangi alıcının, hangi oranda tevkifat yapacağı ${a(KDV_SRC.teblig, "KDV Genel Uygulama Tebliği")}'nin (I/C-2.1.3) bölümünde tek tek sayılır. Orada sayılmayan bir işlemde kısmi tevkifat yapılmaz.`,
        "Örnek: KDV mükellefi bir şirket 10.000 TL + %20 KDV'ye temizlik hizmeti alıyor. Tebliğe göre bu hizmette tevkifat oranı 9/10. KDV 2.000 TL; bunun 2.000 × 9/10 = 1.800 TL'sini alıcı 2 No.lu KDV beyannamesiyle beyan edip öder. Satıcıya kalan 200 TL KDV ile birlikte 10.200 TL ödenir.",
        "İşlemin KDV dahil bedeli, o yıl için Vergi Usul Kanunu'nun 232. maddesine göre belirlenen fatura düzenleme sınırını aşmıyorsa tevkifat uygulanmaz. Sınır aşılırsa tevkifat bedelin tamamı üzerinden yapılır ve bedel sınırın altında kalsın diye parçalara bölünemez.",
        "Aşağıdaki özet Tebliğdeki oranları gösterir. Bazı işlemlerde tevkifatı yalnızca kamu kurumları gibi belirlenmiş alıcılar yapar, bazılarında KDV mükellefleri de yapar. Bunu ve kapsamın ayrıntısını Tebliğin ilgili bölümünden kontrol et.",
      ],
      rows: [
        { app: "2/10", lines: ["Karayoluyla yük taşımacılığı hizmeti (I/C-2.1.3.2.11), Devlet Malzeme Ofisine yapılan diğer teslimler (I/C-2.1.3.3.7)"], sources: [tebligLink] },
        { app: "3/10", lines: ["Ticari reklam hizmetleri (I/C-2.1.3.2.15)"], sources: [tebligLink] },
        { app: "4/10", lines: ["Yapım işleri ile bu işlerle birlikte ifa edilen mühendislik-mimarlık ve etüt-proje hizmetleri (I/C-2.1.3.2.1)"], sources: [tebligLink] },
        {
          app: "5/10",
          lines: ["Yemek servis ve organizasyon hizmetleri (I/C-2.1.3.2.4), servis taşımacılığı (I/C-2.1.3.2.11), Tebliğde ayrıca sayılmayan ve kamu kurumları, bankalar, sigorta şirketleri gibi alıcılara verilen diğer hizmetler (I/C-2.1.3.2.13), ağaç ve orman ürünleri (I/C-2.1.3.3.6), demir-çelik ürünleri (I/C-2.1.3.3.8)"],
          sources: [tebligLink],
        },
        {
          app: "7/10",
          lines: ["Makine, teçhizat, demirbaş ve taşıtların tadil, bakım ve onarımı (I/C-2.1.3.2.3), fason tekstil, konfeksiyon, çanta ve ayakkabı dikimi (I/C-2.1.3.2.7), baskı ve basım hizmetleri (I/C-2.1.3.2.12), külçe metal (I/C-2.1.3.3.1), bakır, çinko, alüminyum ve kurşun ürünleri (I/C-2.1.3.3.2), istisnadan vazgeçilerek yapılan hurda ve atık teslimi (I/C-2.1.3.3.3)"],
          sources: [tebligLink],
        },
        {
          app: "9/10",
          lines: ["Etüt, plan-proje, danışmanlık, denetim ve benzeri hizmetler (I/C-2.1.3.2.2), işgücü temini (I/C-2.1.3.2.5), yapı denetimi (I/C-2.1.3.2.6), turistik mağazalara müşteri bulma ve götürme (I/C-2.1.3.2.8), spor kulüplerinin yayın, reklam ve isim hakkı gelirleri (I/C-2.1.3.2.9), temizlik, çevre ve bahçe bakımı (I/C-2.1.3.2.10), hurda ve atıktan elde edilen hammadde (I/C-2.1.3.3.4), pamuk, tiftik, yün, yapağı, ham post ve deri (I/C-2.1.3.3.5)"],
          sources: [tebligLink],
        },
      ],
      note: "Tevkifat oranları 30 Kasım 2026'da Tebliğin mevzuat.gov.tr'deki güncel metninden alındı. Metindeki son değişiklik 16 Haziran 2026 tarihli Resmî Gazete'de yayımlandı (Seri No: 58).",
    },
  ],
  faqTitle: "Sık sorulanlar",
  faq: [
    {
      q: "KDV dahil fiyattan KDV nasıl ayrılır?",
      a: "Fiyatı 1 artı KDV oranına böl. %20 için 1,20'ye, %10 için 1,10'a, %1 için 1,01'e bölersin; çıkan sonuç matrahtır, fiyattan matrahı çıkarınca KDV kalır. Örneğin 600 TL'lik bir üründe %20 KDV için 600 ÷ 1,20 = 500 TL matrah, 100 TL KDV.",
    },
    {
      q: "KDV oranı şu an yüzde kaç?",
      a: `Genel oran %20, indirimli oranlar %10 ve %1. Bu oranlar ${a(KDV_SRC.karar7346, "7346 sayılı Cumhurbaşkanı Kararı")} ile 10 Temmuz 2023'ten beri uygulanıyor.`,
    },
    {
      q: "Eski faturalarda neden %18 ve %8 yazıyor?",
      a: "10 Temmuz 2023'ten önce genel oran %18, indirimli oranlardan biri %8'di. O tarihten önceki bir faturayı kontrol ediyorsan oran olarak Diğer'i seç ve 18 ya da 8 yaz.",
    },
    {
      q: "Tevkifatlı faturada alıcı satıcıya ne kadar öder?",
      a: "Matrahı ve KDV'nin tevkif edilmeyen kısmını öder. Tevkif edilen kısmı satıcıya vermez, kendi 2 No.lu KDV beyannamesiyle vergi dairesine beyan edip öder. Tevkifat oranını seçince hesaplayıcı bu iki tutarı ayrı ayrı gösterir.",
    },
    {
      q: "Yazdığım tutarlar bir yere kaydediliyor mu?",
      a: "Hayır. Hesap bu sekmedeki JavaScript ile yapılır, tutarlar hiçbir yere gönderilmez ve saklanmaz. Sayfa yalnızca seçtiğin oranı ve tevkifat ayarını bu tarayıcıda hatırlar. Sayfa görüntülemeleri Cloudflare Web Analytics ile sayılır, yazdığın tutarları görmez.",
    },
  ],
};
trKdv.jsonLd = [webApp("tr", trKdv, kdv), faqLd(trKdv.faq)];

const yas = TOOLS[3];
const LAW = {
  tmk: "https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=4721&MevzuatTur=1&MevzuatTertip=5",
  tbk: "https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=6098&MevzuatTur=1&MevzuatTertip=5",
};

const trYas = {
  kind: "tool",
  tool: "yas",
  script: "yas-hesaplama.js",
  lang: "tr",
  path: yas.tr.path,
  og: "yas-hesaplama",
  title: "Yaş hesaplama: kaç yaşındayım? Yıl, ay ve gün olarak",
  ogTitle: "Yaş hesaplama",
  description: "Doğum tarihini gir, yaşını yıl, ay ve gün olarak gör. Doğum gününe kaç gün kaldığını, kaç gün yaşadığını ve hangi gün doğduğunu da gösterir.",
  h1: "Doğum tarihinden yaş hesaplama",
  lede: "Doğum tarihini yaz, yaş yıl, ay ve gün olarak hemen çıksın. Bugün yerine geçmişte ya da ileride bir tarihi de esas alabilirsin. Hesap bu sekmede yapılır; girdiğin tarih hiçbir yere gönderilmez, saklanmaz.",
  ui: {
    toolLabel: "Yaş hesaplama",
    birth: "Doğum tarihi",
    target: "Hesap tarihi",
    day: "Gün",
    month: "Ay",
    year: "Yıl",
    dayPh: "GG",
    monthPh: "Ay seç",
    yearPh: "YYYY",
    months: ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"],
    on: "Hangi tarihteki yaş?",
    onModes: [
      ["today", "Bugün"],
      ["other", "Başka bir tarih"],
    ],
    rule: "Artık olmayan yıllarda doğum günü",
    rules: [
      ["end", "28 Şubat"],
      ["next", "1 Mart"],
    ],
    ruleHint: "29 Şubat doğumlular için. İki kabulün farkı aşağıda anlatılıyor.",
    ageLabel: "Yaş",
    born: "Doğduğu gün",
    next: "Sonraki doğum günü",
    left: "Doğum gününe kalan",
    totalMonths: "Toplam ay",
    totalWeeks: "Toplam hafta",
    totalDays: "Toplam gün",
    day10000: "10.000. gün",
    milestone: "Sıradaki bininci gün",
    formula: "Hesap",
    noscript: "Bu hesaplayıcı JavaScript ister. Elle hesaplamak için içinde bulunduğun yıldan doğum yılını çıkar; bu yılki doğum günün henüz gelmediyse sonuçtan 1 düş.",
    messages: {
      todayHint: "Bugün: {date}",
      ageValue: "{y} yıl {m} ay {d} gün",
      gunAliyor: "{n} yaşından gün alıyor.",
      birthday: "Doğum günü: {n} yaşını tam dolduruyor.",
      newborn: "Doğduğu gün.",
      nextValue: "{date} ({n} yaş)",
      daysValue: "{n} gün",
      monthsValue: "{n} ay {d} gün",
      weeksValue: "{n} hafta {d} gün",
      milestone: "Sıradaki bininci gün",
      milestoneLabel: "{n}. gün",
      formulaMonths: "{birth} + {y} yıl {m} ay = {anchor}",
      formulaDays: "{anchor} + {d} gün = {on}",
      formulaTotal: "{on} - {birth} = {n} gün",
      badBirth: "Doğum tarihini gün, ay ve dört haneli yıl olarak gir, örneğin 15 Mayıs 1990.",
      badTarget: "Hesap tarihini gün, ay ve dört haneli yıl olarak gir.",
      needTarget: "Hesap tarihini de gir.",
      noSuchDay: "{month} {year} {days} gün çekiyor, bu ayda o gün yok.",
      beforeBirth: "Hesap tarihi doğum tarihinden önce olamaz.",
    },
  },
  sections: [
    {
      id: "nasil",
      title: "Yaş nasıl hesaplanır?",
      paragraphs: [
        "Önce doğumdan bu yana dolan tam yıllar sayılır, sonra son doğum gününden bu yana dolan tam aylar, en son da artan günler. 15 Mayıs 1990 doğumlu biri 30 Temmuz 2026'da 36 yıl 2 ay 15 günlüktür: 15 Mayıs 2026'da 36 yaşını doldurmuş, 15 Temmuz'a kadar 2 ay daha geçmiş, üstüne 15 gün eklenmiş.",
        "Toplam günü 365'e bölmek aynı sonucu vermez. Aylar 28 ile 31 gün arasında değişir, şubat da artık yıllarda 29 çeker. Hesaplayıcı bu yüzden günleri bölmez, takvimde ay ay ilerler. Toplam günde doğum günü sayılmaz, hesap günü sayılır: bir bebek doğduğu gün 0 günlük, ertesi gün 1 günlüktür. Yukarıdaki örnekte toplam 13.225 gün, yani 1.889 hafta 2 gün geçmiştir.",
        `Gündelik dilde söylenen yaş, doldurulan tam yıl sayısıdır. 36 yaşını dolduran biri 36 yaşındadır ve 37 yaşından gün alır. Kanun da aynı ölçüyü kullanır: ${a(LAW.tmk, "Türk Medeni Kanunu'nun 11. maddesine")} göre erginlik on sekiz yaşın doldurulmasıyla başlar.`,
      ],
    },
    {
      id: "subat",
      title: "Artık yıllar, 29 Şubat ve ay sonları",
      paragraphs: [
        "Miladi takvimde 4'e bölünen yıllar artık yıldır ve şubat 29 gün çeker. 100'e bölünen yıllar artık yıl sayılmaz, 400'e bölünenler ise yine sayılır. Bu yüzden 2000 artık yıldı, 1900 değildi, 2100 de olmayacak. Hesaplayıcı bu kuralı girdiğin her tarihe uygular.",
        `29 Şubat doğumluların doğum günü takvimde dört yılda bir yer alır. Aradaki yıllar için iki kabul var: doğum günü 28 Şubat'ta ya da 1 Mart'ta sayılır. Hesaplayıcı varsayılan olarak 28 Şubat'ı kullanır. ${a(LAW.tbk, "Türk Borçlar Kanunu'nun 92. maddesi")} de ay ya da yıl olarak belirlenen bir sürede son ayda karşılık gelen gün yoksa sürenin o ayın son günü dolduğunu söyler. Doğum tarihi 29 Şubat olunca 1 Mart'ı seçmek için bir düğme çıkar.`,
        "Örneğin 29 Şubat 2000 doğumlu biri 28 Şubat 2027'de, ilk kabule göre 27 yaşını doldurmuştur. 1 Mart kabulüne göre o gün 26 yıl 11 ay 30 günlüktür ve 27 yaşını ertesi gün doldurur.",
        "Ay hesabında aynı durum ayın 29'unda, 30'unda ya da 31'inde doğanlarda da çıkar. 31 Ocak doğumlu bir bebek şubatta 31. gün olmadığı için 28 Şubat'ta (artık yılda 29 Şubat'ta) 1 aylık, 31 Mart'ta 2 aylık olur. Resmî bir işlem için yaş hesaplıyorsan kurumun hangi kabulü kullandığını ayrıca kontrol et.",
      ],
      note: "Kanun maddeleri 30 Kasım 2026'da mevzuat.gov.tr'deki güncel metinlerden kontrol edildi.",
    },
  ],
  faqTitle: "Sık sorulanlar",
  faq: [
    {
      q: "Kaç yaşındayım, elle nasıl hesaplarım?",
      a: "İçinde bulunduğun yıldan doğum yılını çıkar. Bu yılki doğum günün henüz gelmediyse sonuçtan 1 düş. 1990 doğumlu biri 2026'da doğum gününden sonra 36, öncesinde 35 yaşındadır. Ay ve günü de bilmek istiyorsan son doğum gününden bu yana dolan tam ayları, sonra artan günleri say.",
    },
    {
      q: "Doğum günüme kaç gün kaldı?",
      a: "Doğum tarihini girince hesaplayıcı sonraki doğum gününün tarihini, haftanın hangi gününe denk geldiğini ve kaç gün kaldığını gösterir. Doğum günün bugünse bir sonraki yılınkine kalan günü verir.",
    },
    {
      q: "Hangi gün doğdum?",
      a: "Doğum tarihini girdiğinde Doğduğu gün satırında haftanın günü çıkar. 15 Mayıs 1990 salıya, 1 Ocak 2000 cumartesiye denk gelir.",
    },
    {
      q: "Belirli bir tarihteki yaşı hesaplayabilir miyim?",
      a: "Evet. Hangi tarihteki yaş? sorusunda Başka bir tarih'i seç ve tarihi yaz. Geçmişte bir günde kaç yaşında olduğunu ya da ileride bir sınav veya başvuru tarihinde kaç yaşında olacağını böyle bulursun.",
    },
    {
      q: "Kaç gün yaşadım?",
      a: "Toplam gün satırı doğumdan hesap gününe kadar geçen günleri verir. Doğduğun gün sayılmaz, hesap günü sayılır. Aynı yerde 10.000. gününün hangi tarihe denk geldiğini ve sıradaki bininci günü de görürsün.",
    },
    {
      q: "Girdiğim doğum tarihi bir yere kaydediliyor mu?",
      a: "Hayır. Hesap bu sekmedeki JavaScript ile yapılır; tarih hiçbir sunucuya gönderilmez, tarayıcıda da saklanmaz. Sayfa yalnızca 29 Şubat için seçtiğin kabulü hatırlar. Sayfa görüntülemeleri Cloudflare Web Analytics ile sayılır, girdiğin tarihi görmez.",
    },
  ],
};
trYas.jsonLd = [webApp("tr", trYas, yas), faqLd(trYas.faq)];

const days = TOOLS[4];

const enDays = {
  kind: "tool",
  tool: "dates",
  script: "days-between-dates.js",
  lang: "en",
  path: days.en.path,
  og: "days-between-dates",
  title: "Days Between Dates Calculator: Years, Months and Days",
  ogTitle: "Days between dates",
  description: "Count the days between two dates, or get the exact years, months and days, like an age calculator between two dates. Weeks and weekdays included.",
  h1: "How many days are between two dates?",
  lede: "Pick a start date and an end date to see the time between them in years, months and days, with the total days, weeks and weekdays. The dates stay in this tab and are never sent anywhere.",
  ui: {
    toolLabel: "Days between dates calculator",
    start: "Start date",
    end: "End date",
    day: "Day",
    month: "Month",
    year: "Year",
    dayPh: "DD",
    monthPh: "Month",
    yearPh: "YYYY",
    months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
    today: "Today",
    includeEnd: "Include the end date",
    includeEndHint: "Adds one day, for periods where the last day counts too.",
    resultLabel: "Time between the dates",
    totalDays: "Total days",
    totalWeeks: "Weeks",
    totalMonths: "Months",
    weekdays: "Weekdays (Mon to Fri)",
    weekend: "Weekend days",
    formula: "How it was counted",
    noscript: "This calculator needs JavaScript. To count by hand, take the days left in the start month, add the days of each full month in between, then add the day of the end month.",
    messages: {
      range: "From {from} to {to}, end date not counted.",
      rangeIncl: "From {from} to {to}, end date included.",
      formulaMonths: "{from} + {span} = {anchor}",
      formulaDays: "{anchor} + {span} = {until}",
      dayAfter: "{date} (the day after the end date)",
      formulaWeeks: "{days} = {weeks}, {rest}",
      badStart: "Enter the start date as a month, a day and a four-digit year, for example May 15, 1990.",
      badEnd: "Enter the end date as a month, a day and a four-digit year.",
      needStart: "Enter the start date too.",
      needEnd: "Enter the end date too.",
      noSuchDay: "{month} {year} has {days} days, so that date does not exist.",
      outOfRange: "Both dates need to fall between the years 1 and 9999.",
      swapped: "The end date was before the start date, so the calculator swapped them.",
    },
  },
  sections: [
    {
      id: "how",
      title: "How the days between two dates are counted",
      paragraphs: [
        "The total is the number of days you move forward on the calendar to get from the start date to the end date. Monday to Friday of the same week is 4 days, and January 1 to December 31, 2026 is 364 days. An age is counted the same way: a baby is 0 days old on the day it is born and 1 day old the next morning.",
        "When both dates belong to the period, such as the first and last day of a trip or a contract, tick Include the end date. January 1 to December 31, 2026 then comes to 365 days, which is exactly one year.",
        "Years, months and days come from the calendar itself, not from dividing the total by 365 or 30. The calculator adds whole years and months to the start date, then counts the days that are left. May 15, 1990 to July 30, 2026 is 36 years and 2 months to July 15, 2026, plus 15 days. That is 13,225 days in all, or 1,889 weeks and 2 days.",
        "Weekdays are the Mondays to Fridays among those days and weekend days are the Saturdays and Sundays. Public holidays differ by country and are not taken off, so for business days subtract the holidays that fall in the range yourself.",
      ],
    },
    {
      id: "age",
      title: "Age calculator between two dates",
      paragraphs: [
        "Enter a date of birth as the start date and the years, months and days show the age on the end date. The end date starts as today, so a date of birth alone gives your age right now. Change the end date to see how old someone was on a past date or will be on a future one.",
        "For the age difference between two people, enter both birth dates. The order does not matter: if the later date comes first, the calculator swaps them and tells you. Someone born on March 3, 1988 is 3 years, 8 months and 17 days older than someone born on November 20, 1991.",
        'There is also a Turkish <a href="/tr/yas-hesaplama/" hreflang="tr">age calculator (Yaş hesaplama)</a> that counts down to the next birthday.',
      ],
    },
    {
      id: "calendar",
      title: "Leap years and month ends",
      paragraphs: [
        "A year divisible by 4 is a leap year with a 29 February, except century years, which are leap years only when divisible by 400. So 2000 was a leap year, 1900 was not and 2100 will not be. January 31 to March 1 is 30 days in 2024 and 29 days in 2023.",
        "A month is complete on the same day number in the next month. When that month is too short, as when you start on the 31st or on February 29, it is complete on the month's last day instead. January 31 to February 28, 2023 is 1 month, and February 29, 2024 to February 28, 2025 is 1 year. Some calculators wait until March 1 in these cases, so near a month end their answer can be a day apart from this one.",
        "Every date is counted on the Gregorian calendar, for any year from 1 to 9999. Dates before a country switched from the Julian calendar (1582 in much of Europe, 1752 in Britain and its colonies) are treated as if the Gregorian calendar had always been in use.",
      ],
    },
  ],
  faqTitle: "Questions",
  faq: [
    {
      q: "How do I count the days between two dates by hand?",
      a: "Take the days left in the start month, add the length of each full month in between, then add the day of the month of the end date. From March 10 to May 5 that is 21 days of March, 30 of April and 5 of May: 56 days.",
    },
    {
      q: "Does the count include the end date?",
      a: "Not by default. The total is how many days you move forward from the start date to reach the end date, so from today to tomorrow is 1 day. Tick Include the end date to add that last day, for example when you count the days of a holiday from the first day to the last.",
    },
    {
      q: "How many weeks are between two dates?",
      a: "The Weeks row divides the total days by 7 and shows what is left over. November 30, 2026 to January 1, 2027 is 32 days, which is 4 weeks and 4 days.",
    },
    {
      q: "Can it count business days?",
      a: "The Weekdays row counts the Mondays to Fridays between the two dates, using the same rule as the total, so ticking Include the end date also counts the end date if it falls on a weekday. Public holidays are not removed, because they depend on the country.",
    },
    {
      q: "What happens if the end date is before the start date?",
      a: "The calculator swaps the two dates and gives the same result, with a note saying it did so. You can type the dates in either order.",
    },
    {
      q: "Are the dates I enter saved or sent anywhere?",
      a: "No. The calculation runs in this tab with JavaScript, and the dates are never sent to a server or kept in your browser. The page only remembers whether Include the end date was ticked. Page views are counted with Cloudflare Web Analytics, which does not see the dates.",
    },
  ],
};
enDays.jsonLd = [webApp("en", enDays, days), faqLd(enDays.faq)];

const lines = TOOLS[5];
const LB_SRC = {
  rfc5322: "https://www.rfc-editor.org/rfc/rfc5322#section-2.1.1",
  wordFind: "https://support.microsoft.com/en-us/office/find-and-replace-text-c6728c16-469e-43cd-afe4-7708c6c779b7",
  wordCodes: "https://learn.microsoft.com/en-us/previous-versions/technet-magazine/ff956107(v=msdn.10)",
  excelClean: "https://support.microsoft.com/en-us/office/clean-function-26f3d7c5-475f-4a9c-90e5-4b8ba987ba41",
  excelSubstitute: "https://support.microsoft.com/en-us/office/substitute-function-6434944e-a904-4336-a9b0-1e58df3bc332",
  npp: "https://npp-user-manual.org/docs/editing/",
};

const enLines = {
  kind: "tool",
  tool: "linebreaks",
  script: "remove-line-breaks.js",
  lang: "en",
  path: lines.en.path,
  og: "remove-line-breaks",
  title: "Remove Line Breaks Online: Join Lines, Keep Paragraphs",
  ogTitle: "Remove line breaks",
  description: "Remove line breaks from text copied out of a PDF, an email or a web page. Keep the paragraphs or make one line. It runs in your browser and uploads nothing.",
  h1: "Remove line breaks from text",
  lede: "Paste text with lines broken in the middle of sentences, from a PDF, an email or a narrow column. You get it back as clean paragraphs or as one long line. It all happens in this tab and nothing is uploaded.",
  ui: {
    toolLabel: "Line break remover",
    input: "Paste here",
    paste: "Paste from clipboard",
    clear: "Clear",
    placeholder: "Paste text copied from a PDF, an email or a web page.",
    output: "Without line breaks",
    outPlaceholder: "The joined text shows up here.",
    copy: "Copy text",
    copied: "Copied",
    zero: "0 line breaks removed · 0 characters · 0 words",
    options: "Options",
    reset: "Reset options",
    mode: "Line breaks",
    modes: [
      ["paragraphs", "Keep paragraphs"],
      ["all", "Remove all"],
    ],
    joiner: "Replace each break with",
    joiners: [
      ["space", "Space"],
      ["none", "Nothing"],
      ["comma", "Comma"],
      ["custom", "Other"],
    ],
    custom: "Your text",
    customPh: " | ",
    noscript: "This tool needs JavaScript. Without it, Word's Replace dialog can do the same: search for ^p and replace it with a space.",
    messages: {
      removed: ["line break removed", "line breaks removed"],
      characters: ["character", "characters"],
      words: ["word", "words"],
      pasted: "Pasted from the clipboard.",
      clipboardEmpty: "The clipboard has no text.",
      pasteDenied: "The browser did not allow clipboard access. Click the box and press Ctrl+V (Command+V on a Mac).",
      pasteUnsupported: "This browser cannot read the clipboard from a button. Click the box and press Ctrl+V (Command+V on a Mac).",
      cleared: "Cleared.",
      nothingToCopy: "Nothing to copy yet. Paste some text first.",
      copied: "Text copied.",
      copyFailed: "Copying failed. Select the text and press Ctrl+C (Command+C on a Mac).",
    },
  },
  options: [
    { key: "collapseSpaces", label: "Collapse repeated spaces and tabs" },
    { key: "joinHyphens", label: "Rejoin words split by a hyphen", hint: "\"exam-\" and \"ple\" on the next line become \"example\"." },
  ],
  sections: [
    {
      id: "how",
      title: "How the line breaks are removed",
      paragraphs: [
        `Text copied from a PDF keeps the line ends of the page it came from, so every line stops where the PDF's column stopped. Plain text emails are often wrapped too, because the email standard asks for lines of ${a(LB_SRC.rfc5322, "no more than 78 characters")}. Paste either into a document or a form and you get a hard break in the middle of each sentence.`,
        "With Keep paragraphs on, an empty line marks the end of a paragraph. The lines inside each paragraph are joined with a space, and one empty line stays between paragraphs. Remove all joins everything into a single line, which suits a form field, a spreadsheet cell or a list you want separated by commas.",
        "The spaces at the start and end of every line go before the lines are joined, so you never get two spaces where a break was. Windows (CR LF), Unix and macOS (LF) and old Mac (CR) line endings are all handled, and so are the Unicode line and paragraph separators some PDFs use.",
      ],
    },
    {
      id: "hyphens",
      title: "Words split by a hyphen",
      paragraphs: [
        "Books, papers and other justified PDFs often split a long word at the end of a line, leaving \"exam-\" on one line and \"ple\" on the next. Turn on Rejoin words split by a hyphen and the tool drops the hyphen and joins the two halves whenever the next line starts with a lower-case letter.",
        "It is off by default because it cannot tell a split word from a real compound that happens to break at a line end, like \"well-\" and \"known\", which would come out as \"wellknown\". After using it, check the compound words.",
      ],
    },
    {
      id: "apps",
      title: "Removing line breaks in Word, Excel and Notepad++",
      paragraphs: ["If the text is already in one of these apps, you can join the lines there."],
      rows: [
        {
          app: "Word",
          lines: [
            `Press ${k("Ctrl", "H")} for Replace. Put ^p (paragraph mark) or ^l (manual line break, a lower-case L) in Find what, type a space in Replace with, then choose Replace All. The Special menu in the dialog inserts the same codes.`,
            "To keep paragraphs, first replace ^p^p with a placeholder such as ##, then replace ^p with a space, then replace ## with ^p^p.",
          ],
          sources: [
            ["Find and replace text", LB_SRC.wordFind],
            ["Search strings for special characters", LB_SRC.wordCodes],
          ],
        },
        {
          app: "Excel",
          lines: [
            `A line break inside a cell is the line feed character, CHAR(10). ${c("=SUBSTITUTE(A2,CHAR(10),\" \")")} puts a space in place of each one.`,
            `${c("=CLEAN(A2)")} also removes them, along with the other nonprinting characters 0 to 31, but it leaves no space between the words.`,
          ],
          sources: [
            ["SUBSTITUTE function", LB_SRC.excelSubstitute],
            ["CLEAN function", LB_SRC.excelClean],
          ],
        },
        {
          app: "Notepad++",
          lines: ["Select the lines and choose Edit &gt; Line Operations &gt; Join Lines. For the whole file, Edit &gt; Blank Operations &gt; EOL to Space replaces every line ending with a space."],
          sources: [["Notepad++ User Manual", LB_SRC.npp]],
        },
      ],
      note: "Checked against Microsoft's and the Notepad++ documentation on 1 December 2026.",
    },
  ],
  sourceLabel: "Sources",
  faqTitle: "Questions",
  faq: [
    {
      q: "How do I remove line breaks from text copied from a PDF?",
      a: "Paste the text into the box on this page with Keep paragraphs on. The lines inside each paragraph are joined with spaces and the paragraphs stay apart. If the PDF splits words with hyphens at line ends, also turn on Rejoin words split by a hyphen.",
    },
    {
      q: "How do I turn a list into one line separated by commas?",
      a: "Paste the list with one item per line, choose Remove all and pick Comma under Replace each break with. Apples, pears and plums on three lines come out as \"apples, pears, plums\". Other lets you use any separator, such as a semicolon or a pipe.",
    },
    {
      q: "What is the difference between a line break and a paragraph break?",
      a: "A line break ends a line and a paragraph break ends a paragraph, but in plain text both are the same newline character. That is why this tool treats an empty line, two newlines in a row, as the end of a paragraph. In Word they are different marks: ^l for a manual line break and ^p for a paragraph mark.",
    },
    {
      q: "Can I remove the formatting as well?",
      a: 'Yes. The text you paste here is already plain, so fonts, colours and links are dropped. To clean up the formatting but keep the line breaks, use <a href="/paste-without-formatting/">Paste without formatting</a>.',
    },
    {
      q: "Is the text I paste sent or saved anywhere?",
      a: "No. The line breaks are removed by JavaScript inside this tab, and the page never sends or stores your text. It only remembers your options, in this browser. Page views are counted with Cloudflare Web Analytics, which never sees what you paste.",
    },
  ],
};
enLines.jsonLd = [webApp("en", enLines, lines), faqLd(enLines.faq)];

const cases = TOOLS[6];
const CASE_SRC = {
  apa: "https://apastyle.apa.org/style-grammar-guidelines/capitalization/title-case",
  tdk: "https://tdk.gov.tr/icerik/yazim-kurallari/buyuk-harflerin-kullanildigi-yerler/",
  unicode: "https://www.unicode.org/Public/UCD/latest/ucd/SpecialCasing.txt",
  word: { en: "https://support.microsoft.com/en-us/word/change-the-capitalization-or-case-of-text", tr: "https://support.microsoft.com/tr-tr/word/change-the-capitalization-or-case-of-text" },
  excel: { en: "https://support.microsoft.com/en-us/excel/change-the-case-of-text", tr: "https://support.microsoft.com/tr-tr/excel/change-the-case-of-text" },
  proper: { en: "https://support.microsoft.com/en-us/office/proper-function-52a5a283-e8b2-49be-8506-b2887b889f94", tr: "https://support.microsoft.com/tr-tr/office/proper-function-52a5a283-e8b2-49be-8506-b2887b889f94" },
  docs: { en: "https://support.google.com/docs/answer/1663349?hl=en", tr: "https://support.google.com/docs/answer/1663349?hl=tr" },
};

const caseMessages = {
  en: {
    characters: ["character", "characters"],
    words: ["word", "words"],
    lines: ["line", "lines"],
    pasted: "Pasted from the clipboard.",
    clipboardEmpty: "The clipboard has no text.",
    pasteDenied: "The browser did not allow clipboard access. Click the box and press Ctrl+V (Command+V on a Mac).",
    pasteUnsupported: "This browser cannot read the clipboard from a button. Click the box and press Ctrl+V (Command+V on a Mac).",
    cleared: "Cleared.",
    nothingToCopy: "Nothing to copy yet. Type or paste some text first.",
    copied: "Text copied.",
    copyFailed: "Copying failed. Select the text and press Ctrl+C (Command+C on a Mac).",
  },
  tr: {
    characters: ["karakter", "karakter"],
    words: ["kelime", "kelime"],
    lines: ["satır", "satır"],
    pasted: "Panodaki metin yapıştırıldı.",
    clipboardEmpty: "Panoda metin yok.",
    pasteDenied: "Tarayıcı panoya erişim izni vermedi. Kutuya tıklayıp Ctrl+V'ye bas (Mac'te Command+V).",
    pasteUnsupported: "Bu tarayıcı panoyu bir düğmeyle okuyamıyor. Kutuya tıklayıp Ctrl+V'ye bas (Mac'te Command+V).",
    cleared: "Temizlendi.",
    nothingToCopy: "Kopyalanacak metin yok. Önce bir şey yaz ya da yapıştır.",
    copied: "Metin kopyalandı.",
    copyFailed: "Kopyalanamadı. Metni seçip Ctrl+C'ye bas (Mac'te Command+C).",
  },
};

const enCase = {
  kind: "tool",
  tool: "case",
  script: "case-converter.js",
  lang: "en",
  path: cases.en.path,
  alternates: pair(cases),
  og: "title-case-converter",
  title: "Title Case Converter: APA Title Case and Sentence Case",
  ogTitle: "Title case converter",
  description: "Convert text to APA title case, sentence case, UPPERCASE or lowercase. Short words stay lower case and acronyms keep their capitals. Runs in your browser.",
  h1: "Convert text to title case",
  lede: "Paste a headline or a list of titles and get them in APA title case, sentence case, UPPERCASE or lowercase. Short words like of, and and the stay lower case, acronyms keep their capitals, and nothing leaves this tab.",
  ui: {
    toolLabel: "Case converter",
    mode: "Convert to",
    modes: [
      ["title", "Title Case"],
      ["sentence", "Sentence case"],
      ["upper", "UPPERCASE"],
      ["lower", "lowercase"],
      ["capitalize", "Capitalize Each Word"],
    ],
    input: "Your text",
    paste: "Paste from clipboard",
    clear: "Clear",
    placeholder: "Type or paste a title, a headline or a list with one title per line.",
    output: "Converted",
    outPlaceholder: "The converted text shows up here.",
    copy: "Copy text",
    copied: "Copied",
    zero: "0 characters · 0 words · 0 lines",
    options: "Options",
    reset: "Reset options",
    noscript: "This tool needs JavaScript. Without it, Shift+F3 in Word cycles selected text through lowercase, UPPERCASE and Capitalize Each Word.",
    messages: caseMessages.en,
  },
  options: [
    { key: "keepMixed", default: true, label: "Keep acronyms and brand names", hint: "NASA, PDF and iPhone stay as typed. Ignored on lines written all in capitals." },
    { key: "turkish", default: false, label: "Turkish letters", hint: "i becomes İ and I becomes ı, and Title Case follows the Turkish rule." },
  ],
  sourceLabel: "Sources",
  sections: [
    {
      id: "rules",
      title: "The title case rules it follows",
      paragraphs: [
        `Title Case follows APA Style, 7th edition, section 6.17, as set out on ${a(CASE_SRC.apa, "APA's title case page")}. Every word of four letters or more is capitalized, and so are nouns, verbs, adjectives, adverbs and pronouns of any length. Words of three letters or fewer stay lower case when they are articles (a, an, the), short conjunctions (and, as, but, for, if, nor, or, so, yet) or short prepositions (as, at, by, for, in, of, off, on, per, to, up, via).`,
        "The first word of a title is always capitalized, and so is the first word after a colon, an em dash or end punctuation, which covers subtitles. Both parts of a hyphenated major word get a capital: Self-Report, Well-Being. Each line counts as a separate title, so you can convert a whole list at once.",
        "The converter goes by spelling, not grammar. In Log In or Set Up the short word is part of a verb and APA would capitalize it, but the converter treats it as a preposition, so check phrasal verbs. Other style guides, such as Chicago and AP, keep their own lists of minor words, and a title for a publication that follows one of them may need a small edit.",
      ],
    },
    {
      id: "modes",
      title: "The other modes",
      paragraphs: [
        "Sentence case capitalizes the first word of each sentence and each line and lowercases the rest, except the pronoun I. It cannot recognise names, so put the capitals back on people, places and brands it does not already keep.",
        "Capitalize Each Word gives every word a capital, short ones included, the way Word's Capitalize Each Word and Excel's PROPER function do. UPPERCASE and lowercase change every letter.",
        'Turn on Turkish letters for Turkish text: i and İ, ı and I are separate letter pairs in Turkish, and Title Case then follows the Turkish Language Association\'s rule. The <a href="/tr/buyuk-kucuk-harf-cevirme/" hreflang="tr">Turkish version of this page</a> explains both.',
      ],
    },
    {
      id: "apps",
      title: "Changing case in Word, Excel and Google Docs",
      paragraphs: ["None of these apps has a title case that keeps short words lower case, but they all cover the simpler modes."],
      rows: [
        {
          app: "Word",
          lines: [`Select the text and go to Home &gt; Change Case. ${k("Shift", "F3")} cycles through lowercase, UPPERCASE and Capitalize Each Word (${k("fn", "Shift", "F3")} on a Mac).`],
          sources: [["Microsoft Support", CASE_SRC.word.en]],
        },
        {
          app: "Excel",
          lines: [`${c("=UPPER(A2)")}, ${c("=LOWER(A2)")} and ${c("=PROPER(A2)")}. PROPER capitalizes every letter that follows a character other than a letter, so don't comes out as Don'T.`],
          sources: [
            ["Change the case of text", CASE_SRC.excel.en],
            ["PROPER function", CASE_SRC.proper.en],
          ],
        },
        {
          app: "Google Docs",
          lines: ["Select the text, then Format &gt; Text &gt; Capitalization: lowercase, UPPERCASE or Title Case."],
          sources: [["Google Docs Editors Help", CASE_SRC.docs.en]],
        },
      ],
      note: "Checked against APA's, Microsoft's and Google's own pages on 1 December 2026.",
    },
  ],
  faqTitle: "Questions",
  faq: [
    {
      q: "What is title case?",
      a: "Title case is the capitalization used for the titles of books, articles and headings: the main words start with a capital letter and short minor words stay lower case, as in The Lord of the Rings. Sentence case, used for most headlines on the web, capitalizes only the first word and names.",
    },
    {
      q: "Which words are not capitalized in a title?",
      a: "In APA style, only articles (a, an, the), conjunctions of three letters or fewer (and, but, or, nor, for, so, yet, as, if) and prepositions of three letters or fewer (at, by, for, in, of, off, on, per, to, up, via). Even these get a capital when they are the first word of a title or subtitle.",
    },
    {
      q: "Is \"with\" capitalized in a title?",
      a: "In APA style it is, because APA capitalizes every word of four letters or more: With, From, Between and Into all get a capital. Some other style guides lowercase longer prepositions too, so check which guide your publication uses.",
    },
    {
      q: "Does it keep acronyms like NASA?",
      a: "Yes, with Keep acronyms and brand names on. Words written in capitals of up to five letters, such as NASA or HTML, and words with a capital inside, such as iPhone or McDonald, stay as typed. On a line written all in capitals the option is ignored, so a shouted headline still converts.",
    },
    {
      q: "Is the text I paste sent or saved anywhere?",
      a: "No. The conversion runs in JavaScript inside this tab, and the page never sends or stores your text. It only remembers the mode and options, in this browser. Page views are counted with Cloudflare Web Analytics, which never sees your text.",
    },
  ],
};
enCase.jsonLd = [webApp("en", enCase, cases), faqLd(enCase.faq)];

const trCase = {
  kind: "tool",
  tool: "case",
  script: "case-converter.js",
  lang: "tr",
  path: cases.tr.path,
  alternates: pair(cases),
  og: "buyuk-kucuk-harf-cevirme",
  title: "Büyük Harfe Çevirme: Küçük Harf ve Başlık Düzeni",
  ogTitle: "Büyük küçük harf çevirme",
  description: "Metni büyük harfe, küçük harfe, başlık ya da cümle düzenine çevir. Türkçe İ, i, I ve ı harflerini doğru çevirir; yazdığın metin cihazından çıkmaz.",
  h1: "Büyük harf küçük harf çevirici",
  lede: "Metni yapıştır, büyük harf, küçük harf, başlık düzeni ve cümle düzeni arasında tek tıkla geç. Türkçe harfler yerinde kalır: i büyüyünce İ, I küçülünce ı olur. Metin bu sekmede işlenir, hiçbir yere gönderilmez.",
  ui: {
    toolLabel: "Büyük küçük harf çevirici",
    mode: "Çevir",
    modes: [
      ["upper", "BÜYÜK HARF"],
      ["lower", "küçük harf"],
      ["title", "Başlık Düzeni"],
      ["capitalize", "Her Kelime Büyük"],
      ["sentence", "Cümle düzeni"],
    ],
    input: "Metnin",
    paste: "Panodan yapıştır",
    clear: "Temizle",
    placeholder: "Çevirmek istediğin metni yaz ya da yapıştır.",
    output: "Çevrilmiş metin",
    outPlaceholder: "Çevrilmiş metin burada görünür.",
    copy: "Metni kopyala",
    copied: "Kopyalandı",
    zero: "0 karakter · 0 kelime · 0 satır",
    options: "Seçenekler",
    reset: "Varsayılanlara dön",
    noscript: "Bu araç JavaScript ister. JavaScript yoksa Word'de metni seçip Shift+F3'e basarak küçük harf, BÜYÜK HARF ve her kelimenin ilk harfi büyük arasında geçebilirsin.",
    messages: caseMessages.tr,
  },
  options: [
    { key: "turkish", default: true, label: "Türkçe harf kuralları", hint: "i → İ, I → ı. İngilizce bir metinde kapat; info, İNFO değil INFO olur." },
    { key: "keepMixed", default: true, label: "Kısaltmaları ve marka adlarını koru", hint: "TBMM, PDF ve iPhone olduğu gibi kalır. Tamamı büyük harfle yazılmış satırlarda devreye girmez." },
  ],
  sourceLabel: "Kaynak",
  sections: [
    {
      id: "turkce",
      title: "Türkçede İ ve ı neden karışıyor?",
      paragraphs: [
        "Türkçede i'nin büyüğü İ, ı'nın büyüğü I. İngilizcede noktasız ı yok, i büyüyünce I oluyor. Harfleri İngilizce kuralla çeviren programlar bu yüzden \"istanbul\" kelimesini ISTANBUL, \"IŞIK\" kelimesini de \"işik\" yapıyor. Bazıları İ harfini küçültürken i'nin üstüne ayrı bir nokta işareti bırakıyor; ekranda çoğu zaman fark edilmeyen ama aramada eşleşmeyen bir \"i̇\" çıkıyor.",
        `Unicode bu farkı yalnızca Türkçe ve Azerice için geçerli ayrı bir kural olarak tanımlıyor (${a(CASE_SRC.unicode, "SpecialCasing.txt")}). Bu araç o kuralı kullanır: i → İ, ı → I, İ → i, I → ı. Çevirdiğin metin İngilizceyse Türkçe harf kurallarını kapat; o zaman \"info\" büyük harfe INFO olarak döner.`,
      ],
    },
    {
      id: "baslik",
      title: "Başlık düzeni: TDK'nin kuralı",
      paragraphs: [
        `${a(CASE_SRC.tdk, "TDK'nin yazım kurallarına")} göre kitap, dergi, gazete ve sanat eseri adlarında her kelime büyük harfle başlar. Aynı maddedeki uyarı, bu adlarda geçen ve, ile, ya, veya, yahut, ki, da, de sözleriyle mı, mi, mu, mü soru ekinin küçük yazılacağını söyler: Suç ve Ceza, Leyla ile Mecnun, Ben de Yazdım.`,
        "Başlık Düzeni bu kuralı uygular, ilk kelimeyi ise her zaman büyük harfle başlatır: Ya Devlet Başa ya Kuzgun Leşe. Her Kelime Büyük istisna tanımaz, \"ve\" de \"Ve\" olur. Adın tamamı büyük harfle yazılacaksa BÜYÜK HARF seç; TDK'ye göre o zaman ve, ile gibi sözler de büyük yazılır.",
        "Cümle düzeni her cümlenin ve her satırın ilk harfini büyütür, gerisini küçültür. Özel adları tanıyamaz; Ankara, Ayşe gibi adların baş harfini sonradan düzeltmen gerekebilir.",
      ],
    },
    {
      id: "uygulamalar",
      title: "Word, Excel ve Google Dokümanlar'da büyük küçük harf",
      paragraphs: ["Metin zaten bu uygulamalardan birindeyse harfleri orada da çevirebilirsin."],
      rows: [
        {
          app: "Word",
          lines: [`Metni seç, Giriş sekmesindeki Büyük/küçük harfi değiştir düğmesinden istediğin biçimi seç. ${k("Shift", "F3")} küçük harf, BÜYÜK HARF ve her kelimenin ilk harfi büyük arasında döner; Mac'te ${k("fn", "Shift", "F3")}.`],
          sources: [["Microsoft Destek", CASE_SRC.word.tr]],
        },
        {
          app: "Excel",
          lines: [
            `${c("=BÜYÜKHARF(A2)")} büyük harfe, ${c("=KÜÇÜKHARF(A2)")} küçük harfe, ${c("=YAZIM.DÜZENİ(A2)")} her kelimenin ilk harfi büyük düzene çevirir. Sonucu formül olmadan saklamak için kopyala, ${k("Ctrl", "Alt", "V")} ile Özel Yapıştır'ı aç ve ${k("V")} ile yalnızca değerleri yapıştır.`,
            "YAZIM.DÜZENİ harf olmayan her karakterden sonraki harfi büyütür; bu yüzden kesme işaretinden sonrası da büyür ve \"ankara'da\" Ankara'Da olur.",
          ],
          sources: [
            ["Metnin büyük/küçük harfini değiştirme", CASE_SRC.excel.tr],
            ["YAZIM.DÜZENİ işlevi", CASE_SRC.proper.tr],
            ["Excel kısayolları", SRC.excel.tr],
          ],
        },
        {
          app: "Google Dokümanlar",
          lines: ["Metni seç, Biçim &gt; Metin &gt; Büyük/küçük harf kullanımı menüsünden tümü küçük harf, TÜMÜ BÜYÜK HARF ya da Yalnızca İlk Harfler Büyük seçeneğini seç."],
          sources: [["Google Dokümanlar Yardım", CASE_SRC.docs.tr]],
        },
      ],
      note: "1 Aralık 2026'da TDK, Unicode, Microsoft ve Google'ın kendi sayfalarından kontrol edildi.",
    },
  ],
  faqTitle: "Sık sorulanlar",
  faq: [
    {
      q: "Metni büyük harfe nasıl çeviririm?",
      a: "Metni yukarıdaki kutuya yaz ya da yapıştır, BÜYÜK HARF'i seç ve Metni kopyala'ya bas. Word'de metni seçip Shift+F3'e, Excel'de =BÜYÜKHARF(A2) formülüne de başvurabilirsin.",
    },
    {
      q: "Büyük harfi küçük harfe nasıl çeviririm?",
      a: "Biçimlerden küçük harf'i seç; I harfleri ı, İ harfleri i olur. Excel'de aynı iş için =KÜÇÜKHARF(A2) formülü var.",
    },
    {
      q: "Büyük harfe çevirince i neden I oluyor?",
      a: "Çevirdiğin program İngilizce kuralı kullanıyor demektir. Bu sayfada Türkçe harf kuralları açıkken i harfi İ olur. Metnin İngilizceyse o seçeneği kapat, info yine INFO olsun.",
    },
    {
      q: "Başlıkta \"ve\" büyük mü yazılır?",
      a: "Hayır. TDK'ye göre kitap ve eser adlarında ve, ile, ya, veya, yahut, ki, da, de ile mı, mi, mu, mü küçük yazılır: Suç ve Ceza. Başlık Düzeni bunu kendisi yapar. Adın tamamı büyük harfle yazılıyorsa bu sözler de büyük olur: SUÇ VE CEZA.",
    },
    {
      q: "Yazdığım metin bir yere gönderiliyor mu?",
      a: "Hayır. Çeviri bu sekmedeki JavaScript ile yapılır; sayfa metni hiçbir yere göndermez, saklamaz. Yalnızca seçtiğin biçimi ve seçenekleri bu tarayıcıda hatırlar. Sayfa görüntülemeleri Cloudflare Web Analytics ile sayılır, metnini görmez.",
    },
  ],
};
trCase.jsonLd = [webApp("tr", trCase, cases), faqLd(trCase.faq)];

const colors = TOOLS[7];
const COLOR_SRC = {
  css: "https://www.w3.org/TR/css-color-4/#hex-notation",
  rgb: "https://www.w3.org/TR/css-color-4/#rgb-functions",
  hsl: "https://www.w3.org/TR/css-color-4/#the-hsl-notation",
};

const enHex = {
  kind: "tool",
  tool: "color",
  script: "hex-to-rgb.js",
  lang: "en",
  path: colors.en.path,
  og: "hex-to-rgb",
  title: "Hex to RGB Converter: Hex Color Codes to RGB and Back",
  ogTitle: "Hex to RGB",
  description: "Convert hex color codes to RGB and HSL, or RGB to hex. Works with 3, 4, 6 and 8 digit codes and alpha, and shows the math. Runs in your browser.",
  h1: "Convert a hex color code to RGB",
  lede: "Type or paste a hex code like #1E90FF to get rgb(30, 144, 255), or type an RGB value to get the hex code. Short codes, transparency and HSL are covered, and the working is shown under the result.",
  ui: {
    toolLabel: "Hex to RGB converter",
    hex: "Hex code",
    hexPh: "#1E90FF",
    hexHint: "3, 4, 6 or 8 digits, with or without #.",
    picker: "Pick a color",
    rgb: "RGB",
    rgbPh: "30, 144, 255",
    rgbHint: "rgb(30, 144, 255), 30 144 255 or rgba with alpha.",
    lower: "Lowercase hex letters",
    outHex: "Hex",
    outRgb: "CSS rgb()",
    outHsl: "CSS hsl()",
    outNums: "R, G, B",
    copy: "Copy",
    formula: "How it was worked out",
    noscript: "This converter needs JavaScript. By hand: split the code into pairs and read each pair in base 16, so 1E is 1 × 16 + 14 = 30.",
    messages: {
      badHex: "A hex code has 3, 4, 6 or 8 digits from 0 to 9 and A to F, like #1E90FF or #FFF.",
      badRgb: "Enter three numbers from 0 to 255, like 30, 144, 255. An optional fourth value from 0 to 1 sets the alpha.",
      nothingToCopy: "Nothing to copy yet. Enter a hex code or an RGB value first.",
      copied: "Copied {value}.",
      copyFailed: "Copying failed. Select the value and press Ctrl+C (Command+C on a Mac).",
    },
  },
  sourceLabel: "Sources",
  sections: [
    {
      id: "math",
      title: "How to convert hex to RGB by hand",
      paragraphs: [
        "A six-digit hex code is three pairs of base 16 digits: red, green and blue. The digits run from 0 to 9 and then A to F, where A is 10 and F is 15. Multiply the first digit of a pair by 16 and add the second to get a value from 0 to 255.",
        "Take #1E90FF. Red is 1E: 1 × 16 + 14 = 30. Green is 90: 9 × 16 + 0 = 144. Blue is FF: 15 × 16 + 15 = 255. So #1E90FF is rgb(30, 144, 255), a bright blue. The tool prints these steps under every result.",
        "Going the other way, divide each RGB value by 16. The whole part is the first hex digit and the remainder is the second: 144 / 16 = 9 remainder 0, so 144 is 90. Values under 16 need a leading zero, so 5 is 05, not 5.",
      ],
    },
    {
      id: "forms",
      title: "Short, long and transparent hex codes",
      paragraphs: [
        `${a(COLOR_SRC.css, "CSS Color Module Level 4")} allows hex codes of 3, 4, 6 or 8 digits, and the letters can be upper or lower case. A three-digit code doubles each digit, so #0F8 is #00FF88. Four and eight digits add an alpha channel at the end, where 00 is fully transparent and FF is fully opaque: #0000FFCC is blue at 80% opacity, rgb(0 0 255 / 80%) in modern CSS.`,
        "Alpha in hex has 256 steps, so most percentages do not land on an exact pair. 50% is 128 / 255 in this tool, written 80, which reads back as 0.502. The converter keeps three decimals for alpha.",
        `The ${a(COLOR_SRC.hsl, "hsl()")} value gives the same color as hue, saturation and lightness, which is easier to adjust by hand: raise the last number for a lighter shade of the same color.`,
      ],
    },
  ],
  faqTitle: "Questions",
  faq: [
    {
      q: "What is the RGB value of a hex color?",
      a: "Split the hex code into three pairs and read each pair as a base 16 number from 0 to 255: the first is red, the second green, the third blue. #FF0000 is rgb(255, 0, 0), #000000 is black, rgb(0, 0, 0), and #FFFFFF is white, rgb(255, 255, 255).",
    },
    {
      q: "How do I convert RGB to hex?",
      a: "Type the three values into the RGB box, such as 30, 144, 255, and the hex code appears in the hex box: #1E90FF. Each value becomes two hex digits, with a leading zero for values under 16.",
    },
    {
      q: "Is #FFF the same as #FFFFFF?",
      a: "Yes. A three-digit hex code is shorthand where each digit is doubled, so #FFF is #FFFFFF (white) and #1A3 is #11AA33. Only colors whose pairs repeat a digit can be written the short way.",
    },
    {
      q: "What do the last two digits of an 8-digit hex code mean?",
      a: "They are the alpha channel, the opacity. 00 is fully transparent, FF is fully opaque and 80 is about half. #1E90FF80 is the same blue as #1E90FF at about 50% opacity, rgba(30, 144, 255, 0.502).",
    },
    {
      q: "Are hex codes case sensitive?",
      a: "No. #1e90ff and #1E90FF are the same color in CSS and in design tools. Tick Lowercase hex letters if your code style prefers lower case.",
    },
    {
      q: "Is anything I enter sent or saved?",
      a: "No. The conversion runs in JavaScript inside this tab. The page only remembers the lowercase option, in this browser. Page views are counted with Cloudflare Web Analytics, which does not see the colors you enter.",
    },
  ],
};
enHex.jsonLd = [webApp("en", enHex, colors), faqLd(enHex.faq)];

export const pages = {
  list: [enHome, trHome, enTool, trTool, enCompare, trCompare, trKdv, trYas, enDays, enLines, enCase, trCase, enHex],
  notFound: {
    title: "Page not found: Halit Sever's tools",
    description: "This page does not exist on tools.halit.org. The list of small browser tools by Halit Sever is one click away, in English and in Turkish.",
    h1: "Page not found",
    lede: "This address has no page. Try the list of tools instead.",
    trH1: "Sayfa bulunamadı",
    trLede: "Bu adreste bir sayfa yok. Araç listesine göz at.",
  },
};
