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
        "Options cover line breaks, empty lines and repeated spaces, and the page lists the plain-paste shortcuts for Chrome, Mac apps, Google Docs, Word and Gmail.",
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
        "Satır sonları, boş satırlar ve art arda boşluklar için seçenekleri var; sayfada Chrome, Mac uygulamaları, Google Dokümanlar, Word ve Gmail'in düz yapıştırma kısayolları da duruyor.",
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
  title: "Paste without formatting: remove text formatting online",
  ogTitle: "Paste without formatting",
  description: "Paste text from a web page, Word, Google Docs or Slack and copy it back as clean plain text, with no fonts, colours, sizes or links. Runs in your browser.",
  h1: "Remove formatting from copied text",
  lede: "Paste text from a web page, Word, Google Docs or Slack. You get it back without the font, colour, size or links, ready to paste anywhere. It all happens in this tab and nothing is uploaded.",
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
  why: {
    title: "Why formatting comes along when you copy",
    paragraphs: [
      `Copying puts more than one version of your selection on the clipboard. A browser writes an HTML version, with the fonts, colours, sizes and links, next to a plain text version. Word adds RTF and HTML versions, and Google Docs adds HTML. The ${a(SRC.clipboardSpec, "W3C Clipboard API")} lists both text/plain and text/html as standard clipboard types.`,
      "The app you paste into picks the richest version it can read, so the styling arrives with the words. This page asks for the plain text version only. When a source offers nothing but HTML, it reads the text out of the HTML and keeps paragraphs, list items and line breaks.",
      "A few characters survive even a plain paste: non-breaking spaces from web pages and Word, zero-width spaces, curly quotes and long dashes. The options above clean those up too.",
    ],
  },
  keysTitle: "Shortcuts that paste as plain text",
  keysIntro: "If you only need it once, many apps can drop the formatting themselves.",
  sourceLabel: "Source",
  checkedNote: "Each shortcut was checked against the vendor's own documentation or source code on 29 November 2026.",
  shortcuts: [
    {
      app: "Chrome, Edge and other Chromium browsers",
      lines: [`Paste as plain text: ${k("Ctrl", "Shift", "V")}`, `On a Mac: ${k("Option", "Shift", "Command", "V")}`],
      sources: [
        ["Chromium key bindings", SRC.blinkKeys],
        ["Chrome Mac menu", SRC.chromeMacMenu],
      ],
    },
    {
      app: "Mac apps",
      lines: [`Paste and Match Style: ${k("Option", "Shift", "Command", "V")}. The pasted text takes the style of the text around it.`],
      sources: [["Apple, Mac keyboard shortcuts", SRC.apple.en]],
    },
    {
      app: "Google Docs",
      lines: [`Paste without formatting: ${k("Ctrl", "Shift", "V")}, on a Mac ${k("Command", "Shift", "V")}`, `Clear formatting from a selection: ${k("Ctrl", "\\")}, on a Mac ${k("Command", "\\")}`],
      sources: [["Google Docs Editors Help", SRC.docs.en]],
    },
    {
      app: "Microsoft Word for Windows",
      lines: [`Paste text only: ${k("Ctrl", "Shift", "V")}`, `Remove manual character formatting from a selection: ${k("Ctrl", "Space")}`],
      sources: [["Microsoft Support", SRC.word.en]],
    },
    {
      app: "Gmail",
      lines: [`Remove formatting from the selected text: ${k("Ctrl", "\\")}, on a Mac ${k("Command", "\\")}`],
      sources: [["Gmail Help", SRC.gmail.en]],
    },
  ],
  faqTitle: "Questions",
  faq: [
    {
      q: "What does paste without formatting mean?",
      a: "It means pasting only the characters you copied, without the font, size, colour, links or layout they had in the original. The text takes the style of the place you paste it into, as if you had typed it there.",
    },
    {
      q: "How do I paste without formatting on a Mac?",
      a: `Press ${k("Option", "Shift", "Command", "V")}, which macOS calls Paste and Match Style. Google Docs uses ${k("Command", "Shift", "V")}. If an app supports neither, paste into the box on this page and copy the plain text back.`,
    },
    {
      q: "How do I paste into Gmail without formatting?",
      a: `Paste as usual, select the text and press ${k("Ctrl", "\\")} (${k("Command", "\\")} on a Mac), Gmail's shortcut for removing formatting. Or clean the text on this page first and paste the result into your draft.`,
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
  title: "Düz metin olarak yapıştır: biçimlendirmeyi temizle",
  ogTitle: "Düz metin olarak yapıştır",
  description: "Web sayfası, Word, Google Dokümanlar ya da Slack'ten kopyaladığın metni yapıştır; yazı tipi, renk, boyut ve bağlantı olmadan düz metin olarak geri al.",
  h1: "Kopyaladığın metnin biçimlendirmesini kaldır",
  lede: "Web sayfası, Word, Google Dokümanlar ya da Slack'ten kopyaladığın metni yapıştır. Yazı tipi, renk, boyut ve bağlantılar gider, her yere yapıştırabileceğin düz metin kalır. Her şey bu sekmede olur, hiçbir şey yüklenmez.",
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
  why: {
    title: "Kopyaladığında biçim neden geliyor?",
    paragraphs: [
      `Bir şeyi kopyaladığında panoya tek bir sürüm gitmez. Tarayıcı, seçtiğin metnin yazı tipi, rengi, boyutu ve bağlantılarıyla bir HTML sürümünü, yanına da düz metin sürümünü yazar. Word bunlara RTF ve HTML, Google Dokümanlar da HTML ekler. ${a(SRC.clipboardSpec, "W3C Clipboard API")} belirtiminde text/plain ve text/html standart pano türleri olarak geçer.`,
      "Yapıştırdığın uygulama okuyabildiği en zengin sürümü seçer, biçim de metinle birlikte gelir. Bu sayfa yalnızca düz metin sürümünü alır. Kaynak sadece HTML veriyorsa metni HTML'in içinden çıkarır; paragrafları, liste maddelerini ve satır sonlarını korur.",
      "Bazı karakterler düz yapıştırmada bile kalır: web sayfalarından ve Word'den gelen bölünmez boşluklar, sıfır genişlikli boşluklar, akıllı tırnaklar, uzun tireler. Yukarıdaki seçenekler bunları da temizler.",
    ],
  },
  keysTitle: "Düz metin olarak yapıştırma kısayolları",
  keysIntro: "Bir kerelik lazımsa çoğu uygulama biçimi kendisi de atabilir.",
  sourceLabel: "Kaynak",
  checkedNote: "Her kısayol 29 Kasım 2026'da üreticinin kendi belgelerinden ya da kaynak kodundan kontrol edildi.",
  shortcuts: [
    {
      app: "Chrome, Edge ve diğer Chromium tarayıcılar",
      lines: [`Düz metin olarak yapıştır: ${k("Ctrl", "Shift", "V")}`, `Mac'te: ${k("Option", "Shift", "Command", "V")}`],
      sources: [
        ["Chromium kısayol tablosu", SRC.blinkKeys],
        ["Chrome Mac menüsü", SRC.chromeMacMenu],
      ],
    },
    {
      app: "Mac uygulamaları",
      lines: [`${k("Option", "Shift", "Command", "V")}: yapıştırılan metin, etrafındaki metnin stilini alır.`],
      sources: [["Apple, Mac klavye kestirmeleri", SRC.apple.tr]],
    },
    {
      app: "Google Dokümanlar",
      lines: [`Biçimlendirmesiz yapıştır: ${k("Ctrl", "Shift", "V")}, Mac'te ${k("Command", "Shift", "V")}`, `Seçili metnin biçimlendirmesini temizle: ${k("Ctrl", "\\")}, Mac'te ${k("Command", "\\")}`],
      sources: [["Google Dokümanlar Yardım", SRC.docs.tr]],
    },
    {
      app: "Microsoft Word (Windows)",
      lines: [`Yalnızca metni yapıştır: ${k("Ctrl", "Shift", "V")}`, `Seçili metinde el ile yapılan karakter biçimlendirmesini kaldır: ${k("Ctrl", "Ara Çubuğu")}`],
      sources: [["Microsoft Destek", SRC.word.tr]],
    },
    {
      app: "Gmail",
      lines: [`Seçili metnin biçimlendirmesini kaldır: ${k("Ctrl", "\\")}, Mac'te ${k("Command", "\\")}`],
      sources: [["Gmail Yardım", SRC.gmail.tr]],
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
      a: `Chrome ve Edge'de ${k("Ctrl", "Shift", "V")}, Mac'te ${k("Option", "Shift", "Command", "V")}. Google Dokümanlar'da Mac kısayolu ${k("Command", "Shift", "V")}. Kısayolun çalışmadığı bir uygulamadaysan metni önce bu sayfaya yapıştır, düz hâlini kopyala.`,
    },
    {
      q: "Word'de biçimlendirmeyi nasıl kaldırırım?",
      a: `Yapıştırırken ${k("Ctrl", "Shift", "V")}'ye basarsan Word yalnızca metni yapıştırır. Metin zaten belgedeyse seçip ${k("Ctrl", "Ara Çubuğu")}'na bas; el ile yapılan karakter biçimlendirmesi gider.`,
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

export const pages = {
  list: [enHome, trHome, enTool, trTool, enCompare, trCompare],
  notFound: {
    title: "Page not found: Halit Sever's tools",
    description: "This page does not exist on tools.halit.org. The list of small browser tools by Halit Sever is one click away, in English and in Turkish.",
    h1: "Page not found",
    lede: "This address has no page. Try the list of tools instead.",
    trH1: "Sayfa bulunamadı",
    trLede: "Bu adreste bir sayfa yok. Araç listesine göz at.",
  },
};
