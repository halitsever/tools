/** Page copy for both languages. The Turkish pages are written in Turkish, not translated line by line. */
import { flipText, FLIP_TABLE } from "../src/flip.js";
import { toSymbolic } from "../src/chmod.js";
import { STOPWORDS } from "../src/frequency.js";
import { BAYRAMS, BAYRAM_NAMES, SOURCE_YEARS, countBusinessDays, yearTotal, formatValue } from "../src/is-gunu.js";
import { picksHtml, upcomingHtml, monthsHtml, ramazanText } from "../src/kalan.js";
import { MONTHS as AYLAR, WEEKDAYS as GUNLER, addDays, weekday, formatDate as tarih } from "../src/yas.js";
import { decimalHours, isExactHours } from "../src/saat.js";
import { offsetRows, formatLong as enLong } from "../src/date-diff.js";
import { MAX_BYTES, encodeText } from "../src/qr.js";
import { entropyBits, searchTime, LOOKALIKE } from "../src/sifre.js";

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
    install: "Install app",
    installShort: "Install",
    iosHint: ["Tap Share", ", then Add to Home Screen."],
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
      "Every tool here is plain JavaScript that runs in the page you have open. What you paste or type is processed in this tab and is never uploaded or saved on a server, and you need no account. After your first visit every tool works offline too, and Chrome, Edge or Safari can install the site as an app on your computer or phone. Nothing runs on a server: the site is static HTML, CSS and JavaScript served by GitHub Pages.",
      "Each page ships a Content-Security-Policy that makes the browser block connections to every server except Cloudflare Web Analytics, which counts page views and never sees your text. Settings such as the paste options are remembered in your own browser only.",
      `The code is open source on ${a(REPO, "GitHub")}, so you can read exactly what each tool does or build the site yourself.`,
    ],
  },
  tr: {
    name: "Halit Sever'in araçları",
    short: "Araçlar",
    home: "/tr/",
    install: "Uygulamayı yükle",
    installShort: "Yükle",
    iosHint: ["Paylaş", " simgesine, ardından Ana Ekrana Ekle'ye dokun."],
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
      "Buradaki her araç, açtığın sayfanın içinde çalışan sade bir JavaScript. Yapıştırdığın ya da yazdığın metin bu sekmede işlenir; hiçbir sunucuya yüklenmez, bir yerde saklanmaz. Hesap açman da gerekmez. İlk ziyaretten sonra bütün araçlar internet olmadan da çalışır; Chrome, Edge ya da Safari ile siteyi bilgisayarına veya telefonuna uygulama olarak yükleyebilirsin. Sunucuda çalışan bir kod yok: site, GitHub Pages'in sunduğu statik HTML, CSS ve JavaScript dosyalarından oluşuyor.",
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
      blurb: "Counts the days between two dates in years, months and days, with weeks and weekdays, and adds or subtracts days from a date.",
      about: [
        "Pick two dates and see the time between them in years, months and days, along with the total days, weeks and weekdays.",
        "Add or subtract days to find the date 90 days from today or 30 days before a deadline. It works as an age calculator between two dates too.",
      ],
      demo: "yas",
      demoBefore: "From",
      demoBirth: "May 15, 1990",
      demoAfter: "To July 30, 2026",
      demoAge: "13,225 days",
    },
    tr: {
      path: "/tr/gun-hesaplama/",
      name: "Gün hesaplama",
      blurb: "İki tarih arasındaki günü, haftayı, ayı ve yılı hesaplar, hafta içi günleri ayrıca sayar; bir tarihe gün ekler ya da çıkarır.",
      about: [
        "İki tarih seç; aradaki süreyi gün, hafta, ay ve yıl olarak, hafta içi ve hafta sonu günleriyle birlikte gör.",
        "Bir tarihe gün ekleyip çıkararak 90 gün sonrasının ya da 30 gün öncesinin hangi tarihe denk geldiğini de bulursun.",
      ],
      demo: "yas",
      demoBefore: "Başlangıç",
      demoBirth: "15 Mayıs 1990",
      demoAfter: "Bitiş: 30 Temmuz 2026",
      demoAge: "13.225 gün",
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
  {
    id: "invisible-character",
    en: {
      path: "/invisible-character/",
      name: "Invisible character",
      blurb: "Copies real blank Unicode characters such as U+3164 and U+200B with their code points and properties, and finds hidden characters in pasted text.",
      about: [
        "Copy a blank character such as the Hangul filler or a zero width space, with its code point and what Unicode says about it.",
        "Paste any text to see the hidden characters in it, from zero width spaces to direction marks, and copy a cleaned version.",
      ],
      demo: "invisible",
      demoBefore: "Pasted",
      demoAfter: "Cleaned",
      demoFrom: ["pass", "200B", "word"],
      demoTo: "password",
    },
    tr: {
      path: "/tr/gorunmez-harf/",
      name: "Görünmez harf",
      blurb: "U+3164 gibi gerçek boş Unicode karakterlerini kod noktası ve özellikleriyle kopyalar, yapıştırılan metindeki gizli karakterleri bulur.",
      about: [
        "Hangul dolgu harfi ya da sıfır genişlikli boşluk gibi boş bir karakteri, kod noktası ve Unicode'un onun hakkında söyledikleriyle kopyala.",
        "Bir metni yapıştır, içindeki gizli karakterleri gör ve temizlenmiş hâlini kopyala.",
      ],
      demo: "invisible",
      demoBefore: "Yapıştırılan",
      demoAfter: "Temiz",
      demoFrom: ["şif", "200B", "re"],
      demoTo: "şifre",
    },
  },
  {
    id: "text-repeater",
    en: {
      path: "/text-repeater/",
      name: "Text repeater",
      blurb: "Repeats a word, a sentence or an emoji up to 10,000 times, on new lines, with spaces, with nothing between or your own separator, optionally numbered.",
      about: [
        "Type a word, a sentence or an emoji and get it repeated as many times as you need, up to 10,000.",
        "Put each copy on a new line, separate them with spaces or your own text, number them, or repeat every line of a list in place.",
      ],
      demo: "repeat",
      demoBefore: "Text",
      demoAfter: "3 times",
      demoFrom: "Hello",
      demoCount: 3,
    },
    tr: {
      path: "/text-repeater/",
      lang: "en",
      name: "Text repeater (İngilizce)",
      blurb: "Bir kelimeyi, cümleyi ya da emojiyi 10.000 kereye kadar tekrarlar; alt alta, boşlukla ya da kendi ayıracınla, istersen numaralı. Sayfa İngilizce.",
      about: [
        "Bir kelime, cümle ya da emoji yaz, istediğin kadar tekrarlansın; en fazla 10.000 kez.",
        "Her kopyayı yeni satıra koyabilir, boşlukla ayırabilir ya da numaralandırabilirsin. Sayfa yalnızca İngilizce.",
      ],
      demo: "repeat",
      demoBefore: "Metin",
      demoAfter: "3 kez",
      demoFrom: "Merhaba",
      demoCount: 3,
      badge: "İngilizce",
    },
  },
  {
    id: "reverse-text",
    en: {
      path: "/reverse-text/",
      name: "Reverse text",
      blurb: "Writes text backwards: the whole text letter by letter, the word order, the letters of each word or the order of lines, with emoji and accents kept whole.",
      about: [
        "Type or paste text and get it backwards: letter by letter, word order, each word on its own or line order.",
        "Emoji, flags and accented letters stay whole, and brackets can be turned back the right way.",
      ],
      demo: "pair",
      demoBefore: "Text",
      demoAfter: "Reversed",
      demoFromText: "Hello, world!",
      demoToText: "!dlrow ,olleH",
    },
    tr: {
      path: "/reverse-text/",
      lang: "en",
      name: "Reverse text (İngilizce)",
      blurb: "Metni tersten yazar: harf harf, kelime sırası, her kelimenin harfleri ya da satır sırası; emojiler ve aksanlı harfler bozulmaz. Sayfa İngilizce.",
      about: [
        "Metni yaz ya da yapıştır, tersten yazılmış hâlini al: harf harf, kelime sırasıyla ya da satır satır.",
        "Emojiler ve aksanlı harfler bozulmaz. Sayfa yalnızca İngilizce.",
      ],
      demo: "pair",
      demoBefore: "Metin",
      demoAfter: "Tersten",
      demoFromText: "Merhaba dünya",
      demoToText: "aynüd abahreM",
      badge: "İngilizce",
    },
  },
  {
    id: "upside-down-text",
    en: {
      path: "/upside-down-text/",
      name: "Upside down text",
      blurb: "Turns text upside down with Unicode letters that look rotated, accents and capitals included, so it can be pasted into any app as plain text.",
      about: [
        "Type text and get it upside down, ready to paste into a message, a bio or a game name.",
        "Every letter is a real Unicode character, many of them officially named TURNED, and accents move to the other side.",
      ],
      demo: "pair",
      demoBefore: "Text",
      demoAfter: "Upside down",
      demoFromText: "Hello world",
      demoToText: flipText("Hello world"),
    },
    tr: {
      path: "/tr/ters-yazi/",
      name: "Ters yazı",
      blurb: "Yazıyı baş aşağı çevirir; Türkçe harfler, büyük harfler ve işaretler de döner. Sonuç düz metin olduğu için her uygulamaya yapıştırılır.",
      about: [
        "Yazını yaz, baş aşağı hâlini al; mesaja, profile ya da oyun ismine yapıştırmaya hazır.",
        "Her harf gerçek bir Unicode karakteri; ç, ğ, ı, İ, ö, ş ve ü da dönüyor.",
      ],
      demo: "pair",
      demoBefore: "Metin",
      demoAfter: "Ters",
      demoFromText: "Merhaba dünya",
      demoToText: flipText("Merhaba dünya"),
    },
  },
  {
    id: "chmod-calculator",
    en: {
      path: "/chmod-calculator/",
      name: "Chmod calculator",
      blurb: "Converts Linux file permissions between checkboxes, octal like 755 and symbolic like rwxr-xr-x, with setuid, setgid, the sticky bit and the chmod command.",
      about: [
        "Tick who may read, write and execute, or type 755 or rwxr-xr-x, and get the other forms and the chmod command.",
        "Covers setuid, setgid and the sticky bit, and applies changes like g+w or o-rwx.",
      ],
      demo: "pair",
      demoBefore: "Permissions",
      demoAfter: "Command",
      demoFromText: "rwxr-xr-x",
      demoToText: "chmod 755 file",
    },
    tr: {
      path: "/chmod-calculator/",
      lang: "en",
      name: "Chmod calculator (İngilizce)",
      blurb: "Linux dosya izinlerini kutucuklar, 755 gibi sayılar ve rwxr-xr-x gibi harfler arasında çevirir; setuid, setgid, sticky bit ve chmod komutuyla. Sayfa İngilizce.",
      about: [
        "Kimin okuyup yazabileceğini ve çalıştırabileceğini işaretle ya da 755 yaz; harfli hâlini ve chmod komutunu al.",
        "setuid, setgid ve sticky bit de var. Sayfa yalnızca İngilizce.",
      ],
      demo: "pair",
      demoBefore: "İzinler",
      demoAfter: "Komut",
      demoFromText: "rwxr-xr-x",
      demoToText: "chmod 755 file",
      badge: "İngilizce",
    },
  },
  {
    id: "slug-generator",
    en: {
      path: "/slug-generator/",
      name: "Slug generator",
      blurb: "Turns titles into URL slugs: lowercase, hyphens, accents and Turkish letters made plain, optional stop word removal and a length limit, one slug per line.",
      about: [
        "Type or paste a title and get a clean URL slug, or paste a list for one slug per line.",
        "Accented and Turkish letters become plain ones, and the length limit keeps whole words.",
      ],
      demo: "pair",
      demoBefore: "Title",
      demoAfter: "Slug",
      demoFromText: "Çiçek Şöleni: 10 Tips!",
      demoToText: "cicek-soleni-10-tips",
    },
    tr: {
      path: "/slug-generator/",
      lang: "en",
      name: "Slug generator (İngilizce)",
      blurb: "Başlıkları URL slug'ına çevirir: küçük harf, tire, Türkçe ve aksanlı harfler sadeleşir; istersen gereksiz kelimeler çıkar, uzunluk sınırlanır. Sayfa İngilizce.",
      about: [
        "Bir başlık yaz ya da liste yapıştır, her satır için temiz bir URL slug'ı al.",
        "ç, ğ, ı, ö, ş ve ü sade harflere döner. Sayfa yalnızca İngilizce.",
      ],
      demo: "pair",
      demoBefore: "Başlık",
      demoAfter: "Slug",
      demoFromText: "Çiçek Şöleni: 10 İpucu!",
      demoToText: "cicek-soleni-10-ipucu",
      badge: "İngilizce",
    },
  },
  {
    id: "remove-special-characters",
    en: {
      path: "/remove-special-characters/",
      name: "Remove special characters",
      blurb: "Removes punctuation, symbols and emoji from text and turns accented letters into plain ones, with a list of characters to keep. Handles Turkish ı and İ too.",
      about: [
        "Paste text and get it back with only letters, digits and spaces, or keep the characters you list.",
        "Accents come off too: é becomes e, ş becomes s and ı becomes i.",
      ],
      demo: "pair",
      demoBefore: "Text",
      demoAfter: "Cleaned",
      demoFromText: "Crème brûlée, 100%!",
      demoToText: "Creme brulee 100",
    },
    tr: {
      path: "/tr/turkce-karakter-temizleme/",
      name: "Türkçe karakter temizleme",
      blurb: "ç, ğ, ı, İ, ö, ş ve ü harflerini c, g, i, I, o, s ve u yapar. İstersen özel karakterleri siler, Ã¼ gibi bozuk görünen harfleri düzeltir.",
      about: [
        "Metni yapıştır, Türkçe harfleri İngilizce karakterlere çevrilmiş hâlini al.",
        "Özel karakterleri silebilir, Ã¼ ve Ä± gibi bozuk görünen harfleri de düzeltebilirsin.",
      ],
      demo: "pair",
      demoBefore: "Metin",
      demoAfter: "Temiz",
      demoFromText: "Çiğdem Işık'ın şiiri",
      demoToText: "Cigdem Isik'in siiri",
    },
  },
  {
    id: "karakter-sayaci",
    en: {
      path: "/tr/karakter-sayaci/",
      lang: "tr",
      name: "Word and character counter (Turkish)",
      blurb: "Counts words, characters with and without spaces, letters, sentences and paragraphs as you type, with a reading time. In Turkish.",
      about: [
        "Counts words, characters with and without spaces, letters, sentences and paragraphs as you type, plus a reading time at a speed you set.",
        "Apostrophes such as İstanbul'da keep a word whole. The page is in Turkish only.",
      ],
      demo: "pair",
      demoBefore: "Text",
      demoAfter: "Count",
      demoFromText: "İstanbul'da 3 gün kaldım.",
      demoToText: "4 words · 25 characters",
      badge: "Turkish",
    },
    tr: {
      path: "/tr/karakter-sayaci/",
      name: "Kelime ve karakter sayacı",
      blurb: "Yazarken kelime, boşluklu ve boşluksuz karakter, harf, cümle ve paragraf sayısını gösterir; okuma süresini ve karakter sınırına kalanı da hesaplar.",
      about: [
        "Metni yaz ya da yapıştır; kelime, karakter, boşluksuz karakter, harf, cümle ve paragraf sayısı yazdıkça güncellenir.",
        "Okuma süresini seçtiğin hıza göre hesaplar, karakter sınırı koyarsan kaç karakter kaldığını söyler.",
      ],
      demo: "pair",
      demoBefore: "Metin",
      demoAfter: "Sayım",
      demoFromText: "İstanbul'da 3 gün kaldım.",
      demoToText: "4 kelime · 25 karakter",
    },
  },
  {
    id: "word-frequency-counter",
    en: {
      path: "/word-frequency-counter/",
      name: "Word frequency counter",
      blurb: "Ranks every word in a text by how often it appears, with counts and percentages, two- and three-word phrases, stop word filtering and CSV export.",
      about: [
        "Paste text and see every word ranked by how often it appears, with its count and its share of all words.",
        "Counts two- and three-word phrases too, skips stop words on request and exports the table as CSV.",
      ],
      demo: "pair",
      demoBefore: "Text",
      demoAfter: "Most frequent",
      demoFromText: "the cat and the hat",
      demoToText: "the 2 · and 1 · cat 1",
    },
    tr: {
      path: "/word-frequency-counter/",
      lang: "en",
      name: "Kelime sıklığı sayacı (İngilizce)",
      blurb: "Metindeki her kelimeyi kaç kez geçtiğine göre sıralar; sayı ve yüzdeyle, iki ve üç kelimelik ifadelerle, CSV olarak indirme seçeneğiyle. Sayfa İngilizce.",
      about: [
        "Metni yapıştır, her kelimenin kaç kez geçtiğini ve tüm kelimeler içindeki payını gör.",
        "İki ve üç kelimelik ifadeleri de sayar, tabloyu CSV olarak verir. Türkçe büyük-küçük harf seçeneği var; sayfa yalnızca İngilizce.",
      ],
      demo: "pair",
      demoBefore: "Metin",
      demoAfter: "En sık",
      demoFromText: "bir elma bir armut",
      demoToText: "bir 2 · armut 1 · elma 1",
      badge: "İngilizce",
    },
  },
  {
    id: "yuzde-hesaplama",
    en: {
      path: "/tr/yuzde-hesaplama/",
      lang: "tr",
      name: "Percentage calculator (Turkish)",
      blurb: "Works out a percentage of a number, what percent one number is of another, percent change and discounted or raised prices. In Turkish.",
      about: [
        "Works out a percentage of a number, what percent one number is of another, the percent change between two values, a discounted or raised price and the price before a discount.",
        "Each result shows the formula with your numbers. The page is in Turkish only.",
      ],
      demo: "yas",
      demoBefore: "Price",
      demoBirth: "1.200 TL",
      demoAfter: "With 15% off",
      demoAge: "1.020 TL",
      badge: "Turkish",
    },
    tr: {
      path: "/tr/yuzde-hesaplama/",
      name: "Yüzde hesaplama",
      blurb: "Bir sayının yüzdesini, yüzde kaç ettiğini, yüzde artış ve azalışı, indirimli ve zamlı fiyatı hesaplar; her sonucun formülünü gösterir.",
      about: [
        "Bir sayının yüzdesini, bir sayının ötekinin yüzde kaçı olduğunu, yüzde artış ve azalışı, indirimli ya da zamlı fiyatı ve indirimden önceki fiyatı hesaplar.",
        "Her sonucun altında kullanılan formül senin sayılarınla yazılır. Ondalık ve eksi sayılar Türkçe yazımla girilir.",
      ],
      demo: "yas",
      demoBefore: "Fiyat",
      demoBirth: "1.200 TL",
      demoAfter: "%15 indirimle",
      demoAge: "1.020 TL",
    },
  },
  {
    id: "ortalama-hesaplama",
    en: {
      path: "/tr/ortalama-hesaplama/",
      lang: "tr",
      name: "Average calculator (Turkish)",
      blurb: "Works out the arithmetic mean, median, mode and range of a list of numbers, and a weighted average from values and weights. In Turkish.",
      about: [
        "Paste a list of numbers for the mean, median, mode and range, or enter values with weights for a weighted average.",
        "Each result shows the formula with your numbers. The page is in Turkish only.",
      ],
      demo: "yas",
      demoBefore: "Numbers",
      demoBirth: "70, 80, 90",
      demoAfter: "Mean",
      demoAge: "80",
      badge: "Turkish",
    },
    tr: {
      path: "/tr/ortalama-hesaplama/",
      name: "Ortalama hesaplama",
      blurb: "Sayıların aritmetik ortalamasını, medyanını, tepe değerini ve açıklığını, değer ve ağırlıklardan da ağırlıklı ortalamayı hesaplar.",
      about: [
        "Sayıları yapıştır; ortalama, medyan, tepe değer ve açıklık çıksın. Değer ve ağırlık girerek ağırlıklı ortalama da hesaplarsın.",
        "Her sonucun altında kullanılan formül senin sayılarınla yazılır.",
      ],
      demo: "yas",
      demoBefore: "Sayılar",
      demoBirth: "70; 80; 90",
      demoAfter: "Ortalama",
      demoAge: "80",
    },
  },
  {
    id: "indirim-hesaplama",
    en: {
      path: "/tr/indirim-hesaplama/",
      lang: "tr",
      name: "Discount calculator (Turkish)",
      blurb: "Works out a discounted price, chained discounts such as 20+10, the discount rate between two prices and the price before a discount. In Turkish.",
      about: [
        "Works out the price after one discount or a chain such as 20+10, the rate between an old and a new price, and the price before a discount.",
        "Each result shows the formula with your numbers. The page is in Turkish only.",
      ],
      demo: "yas",
      demoBefore: "Price",
      demoBirth: "1.000 TL",
      demoAfter: "With 20+10% off",
      demoAge: "720 TL",
      badge: "Turkish",
    },
    tr: {
      path: "/tr/indirim-hesaplama/",
      name: "İndirim hesaplama",
      blurb: "İndirimli fiyatı, 20+10 gibi art arda iskontoları, iki fiyat arasındaki indirim oranını ve indirimden önceki fiyatı hesaplar.",
      about: [
        "Tek bir indirimi ya da 20+10 gibi art arda gelen iskontoları uygular, iki fiyat arasındaki indirim oranını ve indirimden önceki fiyatı bulur.",
        "Her sonucun altında kullanılan formül senin sayılarınla yazılır.",
      ],
      demo: "yas",
      demoBefore: "Fiyat",
      demoBirth: "1.000 TL",
      demoAfter: "%20+10 iskontoyla",
      demoAge: "720 TL",
    },
  },
  {
    id: "vize-final-hesaplama",
    en: {
      path: "/tr/vize-final-hesaplama/",
      lang: "tr",
      name: "Midterm and final calculator (Turkish)",
      blurb: "Works out a course mark from the midterm and the final, and the final mark needed to pass, with the shares your school uses. In Turkish.",
      about: [
        "Enter the midterm, its share and the final for the course mark, or enter the pass mark to see what the final has to be.",
        "The share is yours to set, since each university has its own. The page is in Turkish only.",
      ],
      demo: "yas",
      demoBefore: "Midterm 45 (40%)",
      demoBirth: "Pass 50",
      demoAfter: "Final needed",
      demoAge: "53,33",
      badge: "Turkish",
    },
    tr: {
      path: "/tr/vize-final-hesaplama/",
      name: "Vize final hesaplama",
      blurb: "Vize ve finalden ders ortalamanı, geçmek için finalden en az kaç alman gerektiğini hesaplar. Yüzdeyi kendi okuluna göre yazarsın.",
      about: [
        "Vize notunu, vizenin yüzdesini ve finali yaz, ders ortalaman çıksın. Geçme notunu yazarsan finalden en az kaç alman gerektiğini söyler.",
        "Yüzdeyi sen girersin, çünkü her üniversitenin oranı farklı. Final barajını da hesaba katar.",
      ],
      demo: "yas",
      demoBefore: "Vize 45 (%40)",
      demoBirth: "Geçme notu 50",
      demoAfter: "Gereken final",
      demoAge: "53,33",
    },
  },
  {
    id: "is-gunu-hesaplama",
    en: {
      path: "/tr/is-gunu-hesaplama/",
      lang: "tr",
      name: "Business day calculator (Turkish)",
      blurb: "Counts the work days between two dates without weekends and Turkish public holidays, and adds work days to a date. In Turkish.",
      about: [
        "Counts Monday to Friday between two dates and takes out Turkish public holidays, with the bayram dates Diyanet publishes for 2022 to 2035.",
        "Adds or subtracts work days, with options for Saturday work and the half-day arefe. The page is in Turkish only.",
      ],
      demo: "yas",
      demoBefore: "January 2026",
      demoBirth: "31 days",
      demoAfter: "Work days",
      demoAge: "21",
      badge: "Turkish",
    },
    tr: {
      path: "/tr/is-gunu-hesaplama/",
      name: "İş günü hesaplama",
      blurb: "İki tarih arasındaki iş gününü hafta sonu ve resmî tatiller hariç sayar, bir tarihe iş günü ekler ya da çıkarır; arefe yarım gün sayılır.",
      about: [
        "İki tarih arasındaki iş gününü hafta sonlarını ve resmî tatilleri düşerek sayar. 2022-2035 bayram tarihleri Diyanet'in resmî tatil listelerinden gelir.",
        "Bir tarihe iş günü ekler ya da çıkarır. Cumartesiyi iş günü sayabilir, arefeyi yarım gün, tam gün ya da tatil olarak seçebilirsin.",
      ],
      demo: "yas",
      demoBefore: "Ocak 2026",
      demoBirth: "31 gün",
      demoAfter: "İş günü",
      demoAge: "21",
    },
  },
  {
    id: "saat-hesaplama",
    en: {
      path: "/tr/saat-hesaplama/",
      lang: "tr",
      name: "Time calculator (Turkish)",
      blurb: "Works out the hours and minutes between two times, with night shifts and breaks, adds time to a clock time and adds up durations. In Turkish.",
      about: [
        "Gives the time between two clock times in hours and minutes, total minutes and decimal hours. An end before the start counts as the next day, and a break can be taken off.",
        "Adds or subtracts hours and minutes from a time and adds up a list of durations, such as a week of shifts. The page is in Turkish only.",
      ],
      demo: "yas",
      demoBefore: "Shift",
      demoBirth: "08:30 - 17:00",
      demoAfter: "Minus a 1 hour break",
      demoAge: "7.5 hours",
      badge: "Turkish",
    },
    tr: {
      path: "/tr/saat-hesaplama/",
      name: "Saat hesaplama",
      blurb: "İki saat arasındaki süreyi saat, dakika ve ondalık saat olarak verir; gece vardiyasını ve molayı hesaba katar, saate süre ekler, süreleri toplar.",
      about: [
        "İki saat arasındaki süreyi saat ve dakika, toplam dakika ve ondalık saat olarak verir. Bitiş başlangıçtan önceyse ertesi gün sayılır, mola dakikası da düşülebilir.",
        "Bir saate süre ekler ya da çıkarır, haftalık mesai gibi birden çok süreyi toplar.",
      ],
      demo: "yas",
      demoBefore: "Mesai",
      demoBirth: "08:30 - 17:00",
      demoAfter: "1 saat mola düşülünce",
      demoAge: "7,5 saat",
    },
  },
  {
    id: "kura-cekme",
    en: {
      path: "/tr/kura-cekme/",
      lang: "tr",
      name: "Random draw (Turkish)",
      blurb: "Draws winners and reserves from a list of names, splits a list into even teams or draws numbers from a range, with the browser's secure random generator. In Turkish.",
      about: [
        "Paste a list of names, one per line, and draw winners and reserves in order. Repeated names and blank lines are left out, and the result shows the date and time of the draw.",
        "It can also split the list into teams whose sizes differ by at most one, or draw numbers from a range. The page is in Turkish only.",
      ],
      demo: "pair",
      demoBefore: "List",
      demoFromText: "Ayşe\nBurak\nCan\nDeniz\nElif",
      demoAfter: "Drawn",
      demoToText: "Winner: Deniz\nReserve: Ayşe",
      badge: "Turkish",
    },
    tr: {
      path: "/tr/kura-cekme/",
      name: "Kura çekme",
      blurb: "İsim listesinden asil ve yedek çeker, listeyi eşit takımlara böler ya da iki sayı arasından sayı çeker. Kura, tarayıcının güvenli rastgele sayı üreticisiyle çekilir.",
      about: [
        "Her satıra bir isim yaz, istediğin kadar asil ve yedeği sırasıyla çek. Tekrar eden isimler ve boş satırlar sayılmaz, sonucun altında çekilişin tarihi ve saati yazar.",
        "Aynı listeyi kişi sayıları en fazla bir farkla takımlara böler ya da iki sayı arasından sayı çeker.",
      ],
      demo: "pair",
      demoBefore: "Liste",
      demoFromText: "Ayşe\nBurak\nCan\nDeniz\nElif",
      demoAfter: "Kura sonucu",
      demoToText: "Asil: Deniz\nYedek: Ayşe",
    },
  },
  {
    id: "qr-kod-olusturma",
    en: {
      path: "/tr/qr-kod-olusturma/",
      lang: "tr",
      name: "QR code generator (Turkish)",
      blurb: "Makes static QR codes for links, text, Wi-Fi, e-mail, phone, SMS and contact cards, with PNG and SVG download. The code is built in the browser and never expires. In Turkish.",
      about: [
        "Type a link or text and the QR code redraws as you type. Wi-Fi, e-mail, phone, SMS and vCard codes have their own fields, and the error correction level, quiet zone and colours can be changed.",
        "The codes are static: the content sits in the image, so they never expire and no service counts the scans. The page is in Turkish only.",
      ],
      demo: "qr",
      demoBefore: "Link",
      demoFromText: "https://tools.halit.org",
      demoAfter: "QR code",
      badge: "Turkish",
    },
    tr: {
      path: "/tr/qr-kod-olusturma/",
      name: "QR kod oluşturma",
      blurb: "Bağlantı, metin, Wi-Fi, e-posta, telefon, SMS ve kişi kartı için statik QR kod oluşturur, PNG ya da SVG olarak indirir. Kod tarayıcıda üretilir ve süresi dolmaz.",
      about: [
        "Bağlantıyı ya da metni yaz, QR kod sen yazarken oluşsun. Wi-Fi, e-posta, telefon, SMS ve kişi kartı için ayrı alanlar var. Hata düzeltme düzeyini, kenar boşluğunu ve renkleri de sen seçersin.",
        "Kodlar statik. İçerik görüntünün içinde durduğu için süreleri dolmaz, okutmaları da kimse saymaz.",
      ],
      demo: "qr",
      demoBefore: "Bağlantı",
      demoFromText: "https://tools.halit.org",
      demoAfter: "QR kod",
    },
  },
  {
    id: "sifre-olusturucu",
    en: {
      path: "/tr/sifre-olusturucu/",
      lang: "tr",
      name: "Password generator (Turkish)",
      blurb: "Generates random passwords and PINs in the browser with its secure random generator, and shows their entropy in bits. Nothing is sent or stored. In Turkish.",
      about: [
        "Pick a length from 4 to 128 and the character sets, and get one, five or ten random passwords with a copy button each. A PIN mode makes digit-only codes.",
        "The strength is the entropy in bits worked out from the pool and the length, with the time a full search would take. The page is in Turkish only.",
      ],
      demo: "pair",
      demoBefore: "Settings",
      demoFromText: "16 characters\nletters, digits, symbols",
      demoAfter: "Password",
      demoToText: "q7#Lm2v!Xe9@tPz4\n104 bits",
      badge: "Turkish",
    },
    tr: {
      path: "/tr/sifre-olusturucu/",
      name: "Şifre oluşturucu",
      blurb: "Tarayıcının güvenli rastgele sayı üreticisiyle rastgele şifre ve PIN oluşturur, gücünü bit olarak gösterir. Şifreler hiçbir yere gönderilmez, saklanmaz.",
      about: [
        "Uzunluğu ve karakter türlerini seç, tek seferde bir, beş ya da on şifre al. Her şifrenin yanında kopyalama düğmesi var. PIN modu yalnızca rakamdan oluşan kodlar üretir.",
        "Şifrenin gücü havuzdaki karakter sayısı ve uzunluktan hesaplanan entropiyle gösterilir. Yanında tüm olasılıkları denemenin ne kadar süreceği yazar.",
      ],
      demo: "pair",
      demoBefore: "Ayarlar",
      demoFromText: "16 karakter\nharf, rakam, sembol",
      demoAfter: "Şifre",
      demoToText: "q7#Lm2v!Xe9@tPz4\n104 bit",
    },
  },
  {
    id: "kac-gun-kaldi",
    en: {
      path: "/tr/kac-gun-kaldi/",
      lang: "tr",
      name: "Days left countdown (Turkish)",
      blurb: "Counts the days left from today to any date, with Turkish public holidays, bayrams and school dates ready to pick. In Turkish.",
      about: [
        "Pick a date and see how many days, weeks and weekdays are left from today, with a live clock to midnight of that day.",
        "Turkish holidays, the next bayrams and the 2026-2027 school calendar are one click away. The page is in Turkish only.",
      ],
      demo: "yas",
      demoBefore: "From 8 December 2026",
      demoBirth: "8 February 2027",
      demoAfter: "Days left",
      demoAge: "62 days",
      badge: "Turkish",
    },
    tr: {
      path: "/tr/kac-gun-kaldi/",
      name: "Kaç gün kaldı",
      blurb: "Bugünden bir tarihe kaç gün kaldığını sayar, saat saat geri sayar. Tatil ve okul tarihlerini tek tıkla seçebilirsin.",
      about: [
        "Tarihi yaz ya da hazır günlerden birini seç. Kalan günün yanında hafta sayısı ve o günün başına kadar saniye saniye geri sayım çıkıyor.",
        "Önümüzdeki dört ayın her günü, kaç gün kaldığıyla birlikte takvimde duruyor. Bir güne dokununca sayım o tarihe geçiyor.",
      ],
      demo: "yas",
      demoBefore: "8 Aralık 2026'dan",
      demoBirth: "8 Şubat 2027",
      demoAfter: "Kalan",
      demoAge: "62 gün",
    },
  },
];

const tool = TOOLS[0];

const pairTool = { en: tool.en.path, tr: tool.tr.path };
const pair = (t) => ({ en: t.en.path, tr: t.tr.path });
const pairHome = { en: "/", tr: "/tr/" };

const person = { "@type": "Person", name: "Halit Sever", url: "https://www.halit.org/", sameAs: ["https://github.com/halitsever"] };

/** WebPage, not WebApplication: Google's app rich result needs ratings or reviews we don't have. */
function toolPage(lang, page, t = tool) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: page.h1,
    alternateName: t[lang].name,
    url: `https://tools.halit.org${page.path}`,
    description: page.description,
    inLanguage: lang,
    isAccessibleForFree: true,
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
enTool.jsonLd = [toolPage("en", enTool), faqLd(enTool.faq)];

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
trTool.jsonLd = [toolPage("tr", trTool), faqLd(trTool.faq)];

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
enCompare.jsonLd = [toolPage("en", enCompare, compare), faqLd(enCompare.faq)];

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
trCompare.jsonLd = [toolPage("tr", trCompare, compare), faqLd(trCompare.faq)];

const kdv = TOOLS[2];
const KDV_SRC = {
  karar7346: "https://www.resmigazete.gov.tr/eskiler/2023/07/20230707-11.pdf",
  karar2007: "https://www.resmigazete.gov.tr/eskiler/2007/12/20071230-4.htm",
  gibOranlar: "https://cdn.gib.gov.tr/api/gibportal-file/file/getFileResources?objectKey=arsiv%2Fyardim-kaynaklar%2Fyararli-bilgiler%2Fkdv-oranlari.pdf",
  kanun: "https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=3065&MevzuatTur=1&MevzuatTertip=5",
  teblig: "https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=19631&MevzuatTur=9&MevzuatTertip=5",
};
const VUK_602 = "https://www.resmigazete.gov.tr/eskiler/2026/12/20261231M5-22.pdf";
const VUK_588 = "https://www.resmigazete.gov.tr/eskiler/2025/12/20251231M5-31.pdf";
const GIB_KOD = "https://ebelge.gib.gov.tr/dosyalar/kilavuzlar/UBLTR_1.2.1_Kilavuzlar.zip";
/** Code, transaction, share in tenths and who withholds: "ab" VAT payers and designated buyers, "b" designated buyers only. */
const TEVKIFAT_KODLARI = [
  [601, "Yapım işleri ve bu işlerle birlikte verilen mühendislik, mimarlık, etüt-proje hizmetleri", 4, "Belirlenmiş alıcılar; KDV dahil bedel 5 milyon TL ve üzerindeyse KDV mükellefleri de"],
  [602, "Etüt, plan-proje, danışmanlık, denetim ve benzeri hizmetler", 9, "b"],
  [603, "Makine, teçhizat, demirbaş ve taşıtların tadil, bakım ve onarımı", 7, "b"],
  [604, "Yemek servisi", 5, "b"],
  [605, "Organizasyon hizmeti", 5, "b"],
  [606, "İşgücü temini (işçilik)", 9, "ab"],
  [607, "Özel güvenlik", 9, "ab"],
  [608, "Yapı denetimi", 9, "ab"],
  [609, "Fason tekstil, konfeksiyon, çanta ve ayakkabı dikimi ile aracılık hizmetleri", 7, "ab"],
  [610, "Turistik mağazalara müşteri bulma ve götürme", 9, "KDV mükellefleri"],
  [611, "Spor kulüplerinin yayın, reklam ve isim hakkı gelirleri", 9, "ab"],
  [612, "Temizlik", 9, "ab"],
  [613, "Çevre ve bahçe bakımı", 9, "ab"],
  [614, "Servis taşımacılığı", 5, "ab"],
  [615, "Baskı ve basım", 7, "b"],
  [616, "Tebliğde ayrıca sayılmayan diğer hizmetler", 5, "Kamu kurumları, KİT'ler, bankalar ve sigorta şirketleri gibi I/C-2.1.3.2.13'te sayılan alıcılar"],
  [617, "Hurda metalden elde edilen külçe teslimi", 7, "ab"],
  [618, "Diğer bakır, çinko, demir-çelik, alüminyum ve kurşun külçe teslimi", 7, "ab"],
  [619, "Bakır, çinko, alüminyum ve kurşun ürünleri", 7, "ab"],
  [620, "İstisnadan vazgeçenlerin hurda ve atık teslimi", 7, "ab"],
  [621, "Hurda ve atıktan elde edilen hammadde", 9, "ab"],
  [622, "Pamuk, tiftik, yün, yapağı, ham post ve deri", 9, "ab"],
  [623, "Ağaç ve orman ürünleri", 5, "ab"],
  [624, "Karayoluyla yük taşımacılığı (nakliye)", 2, "ab"],
  [625, "Ticari reklam", 3, "ab"],
  [626, "Diğer teslimler", 2, "Devlet Malzeme Ofisi"],
  [627, "Demir-çelik ürünleri", 5, "ab"],
];
const TEVKIFAT_ALICI = { ab: "KDV mükellefleri ve belirlenmiş alıcılar", b: "Yalnızca belirlenmiş alıcılar" };
const tebligLink = ["KDV Genel Uygulama Tebliği", KDV_SRC.teblig];

const trKdv = {
  kind: "tool",
  tool: "kdv",
  script: "kdv-hesaplama.js",
  lang: "tr",
  path: kdv.tr.path,
  og: "kdv-hesaplama",
  title: "Tevkifat sınırı 2027: 15.000 TL. KDV ve tevkifat hesaplama",
  ogTitle: "KDV hesaplama",
  description: "2027 tevkifat sınırı KDV dahil 15.000 TL. Tutarı yaz, tevkifat yapılıp yapılmayacağını, KDV'yi ve matrahı gör; oranlar ve 601-627 kodları aynı sayfada.",
  h1: "KDV dahil, KDV hariç ve tevkifat hesaplama",
  lede: "Tutarı yaz, KDV dahil mi hariç mi olduğunu ve oranı seç; matrah, KDV ve toplam hemen çıkar. Tevkifatlı faturada alıcının beyan edeceği KDV'yi de gösterir, tutar 2027 sınırı olan 15.000 TL'yi aşmıyorsa uyarır. Hesap bu sekmede yapılır, yazdığın tutar hiçbir yere gönderilmez.",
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
      floor: {
        under: "KDV dahil tutar 12.000 TL'yi aşmıyor, 2026'da da 2027'de de bu işlemde kısmi tevkifat yapılmaz. Aynı işin başka faturaları varsa toplamlarına bak.",
        lastYear: "KDV dahil tutar 2027 sınırı olan 15.000 TL'yi aşmıyor, 2027'de yapılan işte kısmi tevkifat yapılmaz. İş 2026'da yapıldıysa sınır 12.000 TL, yani tevkifat yapılır.",
      },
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
      id: "tevkifat-siniri",
      title: "2027 tevkifat sınırı ne kadar?",
      paragraphs: [
        `2027'de KDV tevkifat sınırı KDV dahil 15.000 TL. 2026'da 12.000 TL'ydi. Yeni tutar 31 Aralık 2026'da Resmî Gazete'nin 5. mükerrer sayısında, ${a(VUK_602, "602 sıra no.lu Vergi Usul Kanunu Genel Tebliği")}'nin ekindeki listede yayımlandı ve 1 Ocak 2027'de yürürlüğe girdi. Yıl bitmeden yazılan sayfalarda gördüğün 15.339 TL ise tahmindi, resmî tutar değil.`,
        "KDV dahil bedel 15.000 TL'yi aşmıyorsa kısmi tevkifat yapılmaz. Aşıyorsa tevkifat yalnızca aşan kısımdan değil, KDV'nin tamamı üzerinden hesaplanır. %20 KDV'li bir işte 12.500 TL matrah tam 15.000 TL eder, sınırı aşmadığı için tevkifat yapılmaz; matrah 12.501 TL olunca yapılır.",
        `Hangi yılın sınırına bakacağını faturanın değil, işin tarihi belirler: ${a(KDV_SRC.teblig, "Tebliğ")} "işlemin yapıldığı yıla ilişkin" sınırı esas alır. Aralık 2026'da bitirilen 14.000 TL'lik bir işin faturası ocakta kesilse de 12.000 TL sınırına bakılır ve tevkifat yapılır.`,
        "Sınırın altında kalmak için işi birden fazla faturaya bölmek işe yaramaz: Tebliğ aynı işleme ait bedellerin toplamına bakar.",
        "Nakliye, temizlik ya da fason iş için ayrı bir sınır yok, hepsinde 15.000 TL geçerli. Yapım işlerinde ise alıcı KDV mükellefi bir şirketse işin KDV dahil bedelinin 5 milyon TL ve üzerinde olması da aranır. Kamu kurumları ve bankalar gibi belirlenmiş alıcılarda 5 milyon TL şartı yoktur.",
      ],
      html: `<div class="found-wrap"><table class="found"><caption>Yıllara göre tevkifat sınırı, KDV dahil</caption><thead><tr><th scope="col">İşin yapıldığı yıl</th><th scope="col">%20 KDV'de matrah</th><th scope="col" class="n">Sınır</th></tr></thead><tbody>${[
        ["2027", "12.500 TL", "15.000 TL"],
        ["2026", "10.000 TL", "12.000 TL"],
        ["2025", "8.250 TL", "9.900 TL"],
        ["2024 (1 Mart'tan itibaren)", "5.750 TL", "6.900 TL"],
      ]
        .map(([yil, matrah, sinir]) => `<tr><td>${yil}</td><td>${matrah}</td><td class="n">${sinir}</td></tr>`)
        .join("")}</tbody></table></div>`,
      note: "Tutarlar 1 Ocak 2027'de Resmî Gazete'deki listelerden kontrol edildi. Sınır 1 Mart 2024'te fatura düzenleme sınırına bağlandı, tablo daha eski işlemler için geçerli değil.",
    },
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
      title: "Tevkifat nedir, nasıl hesaplanır?",
      paragraphs: [
        `Tevkifat, verginin bir kısmını satıcı yerine alıcının beyan edip ödemesidir. KDV tevkifatında faturadaki KDV ikiye bölünür: tevkif edilen kısmı alıcı 2 No.lu KDV beyannamesiyle vergi dairesine öder, kalanını satıcıya verir. Kısmi tevkifata giren işlemleri ${a(KDV_SRC.teblig, "KDV Genel Uygulama Tebliği")}'nin I/C-2.1.3 bölümü tek tek sayar; orada olmayan bir işlemde kısmi tevkifat yapılmaz.`,
        "Hesap iki adımdır: önce KDV'yi bul, sonra tevkifat oranıyla çarp.",
        "Temizlik örneği (9/10): bir şirket 20.000 TL + %20 KDV'ye temizlik hizmeti alıyor. KDV 4.000 TL, alıcının beyan edeceği kısım 4.000 × 9/10 = 3.600 TL. Satıcıya 20.000 TL ile kalan 400 TL KDV, toplam 20.400 TL ödenir.",
        "Nakliye örneği (2/10): 15.000 TL + %20 KDV'lik bir yük taşımasında KDV 3.000 TL. Alıcı 600 TL'yi beyan eder, taşımacıya 15.000 + 2.400 = 17.400 TL öder.",
      ],
    },
    {
      id: "tevkifat-oranlari",
      title: "Tevkifat oranları ve kodları tablosu",
      paragraphs: [
        `Tevkifatlı e-faturada işlemin kodu da seçilir. Aşağıdaki kodlar ve oranlar ${a(GIB_KOD, "GİB'in UBL-TR Kod Listeleri 1.44 sürümünden (zip)")}, tevkifatı kimin yapacağı ${a(KDV_SRC.teblig, "Tebliğden")} alındı.`,
        "Belirlenmiş alıcılar Tebliğin I/C-2.1.3.1/b ayrımında sayılır: kamu kurumları, bankalar, sigorta şirketleri, organize sanayi bölgeleri, payları Borsa İstanbul'da işlem gören şirketler ve benzerleri. Belirlenmiş alıcılar birbirlerine satış yaparken tevkifat uygulanmaz, profesyonel spor kulüplerinin satışları bunun dışındadır.",
      ],
      html: `<div class="found-wrap"><table class="found kod-table"><thead><tr><th scope="col">Kod</th><th scope="col">İşlem ve tevkifatı yapan alıcı</th><th scope="col" class="n">Oran</th></tr></thead><tbody>${TEVKIFAT_KODLARI.map(
        ([kod, is, pay, kim]) => `<tr><td class="mono">${kod}</td><td>${is}<small>${TEVKIFAT_ALICI[kim] ?? kim}</small></td><td class="n">${pay}/10</td></tr>`,
      ).join("")}</tbody></table></div>`,
      note: "Kodlar 25 Aralık 2026'da GİB'in 23 Aralık 2026'da yayımladığı listeden kontrol edildi. Aynı listede 801-825 arası kodlar, KDV'nin tamamının alıcı tarafından beyan edildiği 10/10 tevkifat içindir.",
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
      q: "Tevkifat sınırı KDV dahil mi hesaplanır?",
      a: "Evet. 2027'deki 15.000 TL sınırı için matraha değil, işlemin KDV dahil bedeline bakılır. %20 KDV'li işlemlerde bu 12.500 TL, %10 KDV'lilerde yaklaşık 13.636 TL matraha denk gelir.",
    },
    {
      q: "Fatura kesme sınırı 2027'de kaç TL?",
      a: `15.000 TL. Vergi Usul Kanunu'nun 232. maddesindeki tutar 2026'da 12.000 TL'ydi. Nihai tüketiciye yapılan satışta bedel bu tutarı geçince ya da müşteri isteyince fatura kesmek zorunlu. Tevkifat sınırı da aynı tutara bağlı olduğu için ikisi birlikte değişir (${a(VUK_602, "602 sıra no.lu Tebliğ")}).`,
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
trKdv.jsonLd = [toolPage("tr", trKdv, kdv), faqLd(trKdv.faq)];

const yas = TOOLS[3];
const LAW = {
  tmk: "https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=4721&MevzuatTur=1&MevzuatTertip=5",
  tbk: "https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=6098&MevzuatTur=1&MevzuatTertip=5",
};

/** Age reached this year per birth year; the page script redraws it when the calendar year has moved past the build. */
function ageTable() {
  const year = new Date().getFullYear();
  const decades = [];
  for (let d = 1940; d <= 2020; d += 10) decades.push(d);
  const head = Array.from({ length: 10 }, (_, i) => `<th scope="col" class="n">${i}</th>`).join("");
  const rows = decades
    .map((d) => {
      const cells = Array.from({ length: 10 }, (_, i) => {
        const age = year - (d + i);
        return `<td class="n" data-born="${d + i}">${age >= 1 ? age : ""}</td>`;
      }).join("");
      return `<tr><th scope="row">${d}'${[0, 20, 50, 70, 80].includes(d % 100) ? "ler" : "lar"}</th>${cells}</tr>`;
    })
    .join("");
  return `<div class="found-wrap hol-table yas-table"><table class="found" id="yas-tablo" data-year="${year}"><caption><span data-year-text>${year}</span> yılında doldurulan yaş. Satırdan doğum yılının onluğunu, sütundan son hanesini bul.</caption><thead><tr><th scope="col">Doğum yılı</th>${head}</tr></thead><tbody>${rows}</tbody></table></div>`;
}

const trYas = {
  kind: "tool",
  tool: "yas",
  script: "yas-hesaplama.js",
  lang: "tr",
  path: yas.tr.path,
  og: "yas-hesaplama",
  title: "Yaş hesaplama: kaç yaşındayım? Doğum yılı ve yaş tablosu",
  ogTitle: "Yaş hesaplama",
  description: "Doğum tarihini gir, yaşını yıl, ay ve gün olarak gör. Hangi yıl doğanın bu yıl kaç yaşına bastığını tablodan oku, doğum gününe kalan günü öğren.",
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
    {
      id: "tablo",
      title: "Doğum yılına göre yaş tablosu",
      paragraphs: [
        "Bir yıl doğanların bu yıl kaç yaşına bastığını tablodan okuyabilirsin. Satırda doğum yılının onluğunu, sütunda son hanesini bul: 1995 doğumlu biri için 1990'lar satırına, 5 sütununa bakarsın. Hücredeki sayı, doğum günü bu yıl geldiyse doldurduğu yaştır. Doğum günü daha gelmediyse bir eksiğini al.",
        "Tablo ters yönde de okunur. Yaşını bildiğin birinin kaç doğumlu olduğunu bulmak için o sayıyı tabloda ara, satırın onluğuna sütunun hanesini ekle. Doğum günü bu yıl henüz gelmediyse bulduğun yılın bir öncesinde doğmuştur. Tablo sayfayı açtığın yıla göre hesaplanıyor, ay ve günüyle tam yaş içinse yukarıdaki hesaplayıcıya doğum tarihini yaz.",
      ],
      html: ageTable(),
    },
  ],
  faqTitle: "Sık sorulanlar",
  faq: [
    {
      q: "Kaç yaşındayım, elle nasıl hesaplarım?",
      a: "İçinde bulunduğun yıldan doğum yılını çıkar. Bu yılki doğum günün henüz gelmediyse sonuçtan 1 düş. 1990 doğumlu biri 2026'da doğum gününden sonra 36, öncesinde 35 yaşındadır. Ay ve günü de bilmek istiyorsan son doğum gününden bu yana dolan tam ayları, sonra artan günleri say.",
    },
    {
      q: "Kaç yaşında olan biri kaç doğumludur?",
      a: "İçinde bulunduğun yıldan yaşı çıkar. Doğum günü bu yıl geçtiyse çıkan sayı doğum yılıdır, geçmediyse bir eksiği. 2026'da 29 yaşında olan biri doğum günü geçtiyse 1997, geçmediyse 1996 doğumludur.",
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
trYas.jsonLd = [toolPage("tr", trYas, yas), faqLd(trYas.faq)];

const days = TOOLS[4];

/** Built on the UTC date of the deploy; the page script recounts it from the visitor's own date. */
function offsetTable() {
  const [y, m, d] = new Date().toISOString().slice(0, 10).split("-").map(Number);
  const from = { y, m, d };
  const rows = offsetRows(from)
    .map((r) => `<tr data-n="${r.n}"><th scope="row" class="n">${r.n}</th><td data-k="after">${r.after}</td><td data-k="before">${r.before}</td></tr>`)
    .join("");
  return `<div class="found-wrap hol-table offset-table"><table class="found" id="offsets" data-from="${y}-${m}-${d}"><caption>Counted from <span data-from-text>${enLong(from)}</span>, which is day 0.</caption><thead><tr><th scope="col" class="n">Days</th><th scope="col">From today</th><th scope="col">Before today</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

const enDays = {
  kind: "tool",
  tool: "dates",
  script: "days-between-dates.js",
  lang: "en",
  path: days.en.path,
  alternates: pair(days),
  og: "days-between-dates",
  title: "Days Between Dates Calculator: Years, Months and Days",
  ogTitle: "Days between dates",
  description: "Count the days between two dates in years, months and days, or add and subtract days from a date. Weeks, weekdays and an age mode included.",
  h1: "How many days are between two dates?",
  lede: "Pick a start date and an end date to see the time between them in years, months and days, with the total days, weeks and weekdays. The second calculator adds or subtracts days, for the date 90 days from today or 30 days before a deadline. The dates stay in this tab and are never sent anywhere.",
  ui: {
    toolLabel: "Days between dates calculator",
    start: "Start date",
    end: "End date",
    base: "Date",
    between: {
      title: "Days between two dates",
      question: "Example: how many days from May 15, 1990 to July 30, 2026?",
    },
    shift: {
      title: "Add or subtract days",
      question: "Example: what date is 90 days from today?",
      result: "Resulting date",
    },
    opLabel: "Add or subtract days",
    ops: [
      ["add", "Add days"],
      ["sub", "Subtract days"],
    ],
    shiftDays: "Number of days",
    shiftPh: "For example 90",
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
      formulaAdd: "{base} + {n} = {out}",
      formulaSub: "{base} - {n} = {out}",
      badBase: "Enter the date as a month, a day and a four-digit year.",
      needBase: "Enter the date too.",
      badShift: "Enter the number of days as a whole number, like 90.",
      shiftOutOfRange: "The resulting date has to fall between the years 1 and 9999.",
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
      id: "add",
      title: "Add or subtract days from a date",
      paragraphs: [
        "The second calculator moves a date forward or back by a number of days and names the weekday it lands on. The date you start from is day 0, so 1 day from today is tomorrow, and 90 days from Tuesday, December 1, 2026 is Monday, March 1, 2027. Counting back 30 days from the same date gives Sunday, November 1, 2026.",
        `It counts the same way as the days between two dates above: from the starting date to the result is always exactly the number of days you entered. US federal courts count deadlines like this too. Rule 6(a) of the ${a("https://www.law.cornell.edu/rules/frcp/rule_6", "Federal Rules of Civil Procedure")} leaves out the day of the event, counts weekends and holidays, and moves a deadline that ends on a Saturday, Sunday or legal holiday to the next business day. Contracts and other laws can set their own rule, so read the wording when a date matters.`,
        "The table gives the date for the day counts people look up most, forward from today and back from today.",
      ],
      html: offsetTable(),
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
      q: "What date is 90 days from today?",
      a: "Use Add or subtract days: the date starts as today, so type 90 and the result shows the date and its weekday. The table under Add or subtract days from a date lists 7 to 365 days from today and the same number of days back.",
    },
    {
      q: "Is the start date counted when adding days?",
      a: "No. The start date is day 0, so adding 1 day gives the next day and adding 7 days gives the same weekday a week later. Counting the days between the start date and the result gives back the number you added.",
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
enDays.jsonLd = [toolPage("en", enDays, days), faqLd(enDays.faq)];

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
enLines.jsonLd = [toolPage("en", enLines, lines), faqLd(enLines.faq)];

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
enCase.jsonLd = [toolPage("en", enCase, cases), faqLd(enCase.faq)];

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
trCase.jsonLd = [toolPage("tr", trCase, cases), faqLd(trCase.faq)];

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
enHex.jsonLd = [toolPage("en", enHex, colors), faqLd(enHex.faq)];

const blanks = TOOLS[8];
const UCD = "https://www.unicode.org/Public/UCD/latest/ucd/";
const INV_SRC = {
  propList: `${UCD}PropList.txt`,
  derived: `${UCD}DerivedCoreProperties.txt`,
  namesList: `${UCD}NamesList.txt`,
  uax44: "https://www.unicode.org/reports/tr44/",
  display: "https://www.unicode.org/versions/latest/core-spec/chapter-5/#G40095",
  security: "https://www.unicode.org/versions/latest/core-spec/chapter-5/#G37318",
  hangul: "https://www.unicode.org/versions/latest/core-spec/chapter-18/#G31081",
  tags: "https://www.unicode.org/versions/latest/core-spec/chapter-23/#G30110",
  emojiTags: "https://www.unicode.org/reports/tr51/",
  sourceCode: "https://www.unicode.org/reports/tr55/",
  trim: "https://tc39.es/ecma262/#sec-trimstring",
  ecmaSpace: "https://tc39.es/ecma262/#sec-white-space",
};
const CATEGORIES = {
  en: { Lo: "letter", So: "symbol", Cf: "format", Zs: "space", Mn: "mark" },
  tr: { Lo: "harf", So: "sembol", Cf: "biçim", Zs: "boşluk", Mn: "işaret" },
};
const invKinds = {
  en: { space: "space", filler: "blank letter or symbol", format: "invisible format", bidi: "text direction", tag: "tag", selector: "variation selector", control: "control" },
  tr: { space: "boşluk", filler: "boş harf ya da sembol", format: "görünmez biçim", bidi: "yazı yönü", tag: "etiket", selector: "varyasyon seçici", control: "kontrol" },
};

const enInvisible = {
  kind: "tool",
  tool: "invisible",
  script: "invisible-character.js",
  lang: "en",
  path: blanks.en.path,
  alternates: pair(blanks),
  og: "invisible-character",
  title: "Invisible Character: Copy and Paste Invisible Text",
  ogTitle: "Invisible character",
  description: "Copy a real invisible character like U+3164 Hangul filler or a zero width space, see what Unicode says about each, and find hidden characters in any text.",
  h1: "Invisible characters to copy, and a detector for hidden ones",
  lede: "Every blank below is a real Unicode character with its code point, its name and the properties that decide whether an app keeps it or strips it. Paste text further down to see which hidden characters it carries. Nothing you paste leaves this tab.",
  blanks: {
    "U+3164": "A letter in Unicode, not a space, so space trimming leaves it alone. It is default ignorable, so some apps draw it as a wide blank and others as nothing.",
    "U+2800": `A braille cell with no dots. ${a(INV_SRC.namesList, "Unicode notes")} that many fonts draw it as a fixed-width blank, but it does not act as a space.`,
    "U+200B": "No width at all. It marks a spot where a line may break. Unicode does not count it as white space, so trim() keeps it.",
    "U+FFA0": "The half-width form of the Hangul filler: a letter, default ignorable, never treated as a space.",
    "U+115F": "A Hangul letter that holds the place of a missing first consonant in a syllable. Default ignorable.",
    "U+2060": "No width, and no line break on either side. Unicode recommends it over U+FEFF as a zero width no-break space.",
    "U+200C": "No width. In Arabic, Persian and Indic scripts it stops two letters from joining; in Latin text it shows nothing.",
    "U+FEFF": "The byte order mark at the start of a file. JavaScript's trim() removes it along with spaces.",
    "U+00A0": "Looks like a normal space and keeps the words on both sides on one line. Trimming removes it.",
    "U+2003": "A space as wide as the font size. Trimming removes it.",
    "U+3000": "The full-width space used in Chinese, Japanese and Korean text, as wide as one ideograph.",
    "U+2007": "As wide as a digit, for lining up columns of numbers. No line break happens at it.",
    "U+2009": "A narrow space, usually a fifth or a sixth of the font size.",
    "U+200A": "The thinnest space Unicode has, a tenth to a sixteenth of the font size.",
    "U+00AD": "Invisible unless a line breaks at it, where a hyphen appears. Marks a place a long word may be split.",
  },
  ui: {
    copyTitle: "Copy a blank character",
    copyIntro: "Click Copy, then paste with Ctrl+V (Command+V on a Mac). The shaded strip between the two lines shows how wide your browser draws the character.",
    times: "Characters per copy",
    copyCard: "Copy",
    copyOne: "Copy {hex} {name}",
    category: "Category",
    whiteSpace: "White space",
    ignorable: "Default ignorable",
    trim: "Removed by trim()",
    yes: "Yes",
    no: "No",
    categories: CATEGORIES.en,
    detectTitle: "Find hidden characters in text",
    detectIntro: "Paste text to mark every invisible or unusual space character in it. The second box has the same text with them removed.",
    toolLabel: "Hidden character detector",
    input: "Text to check",
    paste: "Paste from clipboard",
    clear: "Clear",
    placeholder: "Paste text that behaves oddly: a password that fails, a search that misses, code that will not compile.",
    output: "Without hidden characters",
    outPlaceholder: "The cleaned text shows up here.",
    copy: "Copy cleaned text",
    copied: "Copied",
    zero: "0 hidden characters · 0 characters",
    revealTitle: "What is in the text",
    revealEmpty: "Hidden characters show up here as labels with their code point.",
    colChar: "Code point",
    colName: "Unicode name",
    colKind: "Kind",
    colCount: "Count",
    options: "Options",
    reset: "Reset options",
    spaces: "Unusual spaces",
    spaceModes: [
      ["normal", "Make normal spaces"],
      ["keep", "Keep"],
      ["remove", "Remove"],
    ],
    keepEmoji: "Keep emoji joiners and selectors",
    keepEmojiHint: "Removing them splits family and flag emoji into parts.",
    noscript: "This page needs JavaScript to copy characters. Without it, select the shaded strip in a card and copy it by hand.",
    messages: {
      hidden: ["hidden character", "hidden characters"],
      characters: ["character", "characters"],
      kinds: invKinds.en,
      emoji: "part of an emoji",
      unnamed: "Unnamed or unassigned",
      revealEmpty: "Hidden characters show up here as labels with their code point.",
      revealCut: "Showing the first {n} characters. The table and the cleaned text cover all of it.",
      tagText: "Hidden text written in tag characters: \"{text}\"",
      copiedOne: "Copied {hex}. Paste it with Ctrl+V.",
      copiedMany: "Copied {n} × {hex}. Paste them with Ctrl+V.",
      pasted: "Pasted from the clipboard.",
      clipboardEmpty: "The clipboard has no text.",
      pasteDenied: "The browser did not allow clipboard access. Click the box and press Ctrl+V (Command+V on a Mac).",
      pasteUnsupported: "This browser cannot read the clipboard from a button. Click the box and press Ctrl+V (Command+V on a Mac).",
      cleared: "Cleared.",
      nothingToCopy: "Nothing to copy yet. Paste some text first.",
      copied: "Cleaned text copied.",
      copyFailed: "Copying failed. Select the text and press Ctrl+C (Command+C on a Mac).",
    },
  },
  sourceLabel: "Sources",
  sections: [
    {
      id: "what",
      title: "What makes a character invisible",
      paragraphs: [
        `Unicode has no single "invisible" flag. Two properties in the ${a(INV_SRC.uax44, "Unicode Character Database")} do the work. ${a(INV_SRC.propList, "White_Space")} covers the 25 characters that count as spaces or line breaks, such as the no-break space and the em space. They have width, and most code that trims or splits text treats them as spaces. ${a(INV_SRC.derived, "Default_Ignorable_Code_Point")} covers characters with no glyph of their own, such as the zero width space, the joiners, the Hangul fillers and the variation selectors. The standard says an app that does not support one of these ${a(INV_SRC.display, "should draw nothing")} rather than a missing-glyph box.`,
        "The two lists barely overlap, and that decides where a blank survives. A form that trims spaces removes U+00A0 but keeps U+200B. An app that strips default ignorable characters removes U+200B and U+3164 but keeps U+2800, which is a braille symbol with neither property. That is why each card lists both properties and what JavaScript's trim() does: many web forms check what you type with JavaScript.",
        `trim() in JavaScript follows the ${a(INV_SRC.ecmaSpace, "ECMAScript definition of white space")}: every space separator, the tab characters, the line breaks and U+FEFF. It does not touch U+200B, U+2060, U+3164 or U+2800.`,
      ],
    },
    {
      id: "which",
      title: "Which invisible character to use",
      paragraphs: [
        "For a blank name or an empty message, start with U+3164 Hangul filler. If the app removes it or shows nothing at all, try U+2800 braille pattern blank, which no Unicode property marks as a space or as ignorable. Each app decides for itself what it accepts, and some games and chat apps reject these characters on purpose, so there is no character that works everywhere.",
        "To put space between words that must stay on one line, use U+00A0 no-break space. For a thinner gap, such as between a number and its unit, use U+2009 thin space or U+202F narrow no-break space. For a spot where a long word or URL may wrap without a visible hyphen, use U+200B zero width space; with a hyphen, use U+00AD soft hyphen.",
        `Avoid U+FEFF inside text. Its job is the ${a(INV_SRC.namesList, "byte order mark")}, and some tools drop it or choke on it when it appears anywhere other than the start of a file.`,
      ],
    },
    {
      id: "hidden",
      title: "Hidden characters in pasted text",
      paragraphs: [
        "Text copied from web pages, PDFs, chat apps and word processors often carries characters you cannot see. A zero width space inside a word makes a search miss it and a password fail. A no-break space in code can stop it compiling. The detector marks each one with its code point so you can see where it sits.",
        `Direction marks and overrides such as U+202E change the order in which text is shown without changing the order in which it is stored. ${a(INV_SRC.sourceCode, "Unicode Technical Standard #55")} covers how this can make source code look different from what the compiler reads. The detector lists them as text direction.`,
        `${a(INV_SRC.tags, "Tag characters")} from U+E0020 to U+E007E correspond to the printable ASCII characters, and apart from the subdivision flags such as England's ${a(INV_SRC.emojiTags, "emoji tag sequences")} they render as nothing. The Unicode Standard's ${a(INV_SRC.security, "security section")} names them and variation selectors as a way to hide instructions in text meant for AI tools. When the pasted text has tag characters outside a flag, the detector decodes them and shows the hidden text.`,
      ],
    },
  ],
  faqTitle: "Questions",
  faq: [
    {
      q: "How do I copy and paste an invisible character?",
      a: "Click Copy on one of the cards, then click where the text should go and press Ctrl+V, or Command+V on a Mac. To paste several at once, set Characters per copy first. On a phone, tap Copy and then long-press the text field and choose Paste.",
    },
    {
      q: "What is the best invisible character for names?",
      a: "U+3164 Hangul filler is the usual first try, because Unicode counts it as a letter and trimming does not remove it. If a game or app rejects it or shows nothing, try U+2800 braille pattern blank. The app decides what is allowed, so neither is guaranteed to work.",
    },
    {
      q: "What is a zero width space?",
      a: "U+200B ZERO WIDTH SPACE is a character with no width that marks a place where a line may break. You cannot see it, but it is still in the text: it changes the length of a string, breaks exact searches and password checks, and survives JavaScript's trim(). The detector on this page finds it.",
    },
    {
      q: "How do I find hidden characters in text?",
      a: "Paste the text into the detector on this page. Each hidden character shows as a label with its code point, and the table lists every kind with its Unicode name and count. The second box has the same text without them, ready to copy.",
    },
    {
      q: "Does removing hidden characters break emoji?",
      a: "Not with the default options. Family, profession and flag emoji are built from several emoji glued with U+200D zero width joiner or tag characters, and many emoji end in U+FE0F. Keep emoji joiners and selectors leaves those in place and removes everything else.",
    },
    {
      q: "Is the text I paste uploaded or saved?",
      a: "No. The detector runs in JavaScript inside this tab and the page never sends or stores your text. It only remembers the two options, in this browser. Page views are counted with Cloudflare Web Analytics, which never sees what you paste.",
    },
  ],
};
enInvisible.jsonLd = [toolPage("en", enInvisible, blanks), faqLd(enInvisible.faq)];

const trInvisible = {
  kind: "tool",
  tool: "invisible",
  script: "invisible-character.js",
  lang: "tr",
  path: blanks.tr.path,
  alternates: pair(blanks),
  og: "gorunmez-harf",
  title: "Görünmez Harf Kopyala: Boş Karakter ve Görünmez Yazı",
  ogTitle: "Görünmez harf",
  description: "U+3164 Hangul dolgu harfi gibi gerçek görünmez harfleri tek tıkla kopyala, her birinin nerede silindiğini gör, metindeki gizli karakterleri bul.",
  h1: "Görünmez harf kopyala, metindeki gizli karakterleri bul",
  lede: "Aşağıdaki her boş karakter gerçek bir Unicode karakteri. Kartlarda kod noktası, Unicode adı ve bir uygulamanın onu silip silmeyeceğini belirleyen özellikleri var. Altta bir metni yapıştırırsan içindeki gizli karakterleri gösterir. Yapıştırdığın hiçbir şey bu sekmeden çıkmaz.",
  blanks: {
    "U+3164": "Unicode'a göre boşluk değil harf, bu yüzden boşluk kırpma onu silmez. Varsayılan olarak yok sayılabilir; kimi uygulama geniş bir boşluk çizer, kimi hiçbir şey.",
    "U+2800": `Hiç noktası olmayan bir Braille hücresi. ${a(INV_SRC.namesList, "Unicode'un notuna")} göre çoğu yazı tipi onu sabit genişlikte boşluk gibi çizer ama boşluk gibi davranmaz.`,
    "U+200B": "Hiç genişliği yok; satırın bölünebileceği yeri işaretler. Unicode onu boşluk saymaz, trim() de silmez.",
    "U+FFA0": "Hangul dolgu harfinin yarım genişlikli biçimi: harf, yok sayılabilir, boşluk sayılmaz.",
    "U+115F": "Hecenin eksik ilk ünsüzünün yerini tutan Hangul harfi. Yok sayılabilir.",
    "U+2060": "Genişliği yok, iki yanında satır bölünmez. Unicode bu iş için U+FEFF yerine bunu önerir.",
    "U+200C": "Genişliği yok. Arap, Fars ve Hint yazılarında iki harfin birleşmesini önler; Latin harfli metinde görünmez.",
    "U+FEFF": "Dosya başındaki bayt sırası işareti (BOM). JavaScript'in trim() fonksiyonu onu boşluklarla birlikte siler.",
    "U+00A0": "Normal boşluk gibi görünür, iki yanındaki kelimeleri aynı satırda tutar. Kırpma onu siler.",
    "U+2003": "Yazı boyutu kadar geniş bir boşluk. Kırpma onu siler.",
    "U+3000": "Çince, Japonca ve Korece metindeki tam genişlikli boşluk; bir ideogram kadar geniş.",
    "U+2007": "Bir rakam kadar geniş; sayı sütunlarını hizalamak için. Bu boşlukta satır bölünmez.",
    "U+2009": "Genellikle yazı boyutunun beşte ya da altıda biri kadar ince bir boşluk.",
    "U+200A": "Unicode'daki en ince boşluk, yazı boyutunun onda biri ile on altıda biri arası.",
    "U+00AD": "Satır tam orada bölünmedikçe görünmez; bölünürse yerine kısa çizgi çıkar. Uzun bir kelimenin bölünebileceği yeri işaretler.",
  },
  ui: {
    copyTitle: "Boş karakter kopyala",
    copyIntro: "Kopyala'ya tıkla, sonra Ctrl+V ile yapıştır (Mac'te Command+V). İki çizgi arasındaki gölgeli şerit, tarayıcının karakteri ne genişlikte çizdiğini gösterir.",
    times: "Kopya başına karakter",
    copyCard: "Kopyala",
    copyOne: "{hex} {name} kopyala",
    category: "Kategori",
    whiteSpace: "Boşluk sayılır",
    ignorable: "Yok sayılabilir",
    trim: "trim() siler",
    yes: "Evet",
    no: "Hayır",
    categories: CATEGORIES.tr,
    detectTitle: "Metindeki gizli karakterleri bul",
    detectIntro: "Bir metni yapıştır; içindeki her görünmez karakter ve alışılmadık boşluk işaretlensin. İkinci kutuda aynı metin bunlar olmadan durur.",
    toolLabel: "Gizli karakter bulucu",
    input: "Kontrol edilecek metin",
    paste: "Panodan yapıştır",
    clear: "Temizle",
    placeholder: "Tuhaf davranan bir metni yapıştır: tutmayan bir şifre, bulunamayan bir kelime, derlenmeyen bir kod.",
    output: "Gizli karakterler olmadan",
    outPlaceholder: "Temizlenmiş metin burada görünür.",
    copy: "Temiz metni kopyala",
    copied: "Kopyalandı",
    zero: "0 gizli karakter · 0 karakter",
    revealTitle: "Metnin içinde ne var",
    revealEmpty: "Gizli karakterler burada kod noktalarıyla etiketler olarak görünür.",
    colChar: "Kod noktası",
    colName: "Unicode adı",
    colKind: "Tür",
    colCount: "Adet",
    options: "Seçenekler",
    reset: "Varsayılanlara dön",
    spaces: "Alışılmadık boşluklar",
    spaceModes: [
      ["normal", "Normal boşluk yap"],
      ["keep", "Koru"],
      ["remove", "Sil"],
    ],
    keepEmoji: "Emoji birleştiricilerini ve seçicilerini koru",
    keepEmojiHint: "Silinirlerse aile ve bayrak emojileri parçalara ayrılır.",
    noscript: "Bu sayfa karakter kopyalamak için JavaScript ister. JavaScript yoksa karttaki gölgeli şeridi seçip elle kopyala.",
    messages: {
      hidden: ["gizli karakter", "gizli karakter"],
      characters: ["karakter", "karakter"],
      kinds: invKinds.tr,
      emoji: "emojinin parçası",
      unnamed: "Adsız ya da atanmamış",
      revealEmpty: "Gizli karakterler burada kod noktalarıyla etiketler olarak görünür.",
      revealCut: "İlk {n} karakter gösteriliyor. Tablo ve temiz metin tamamını kapsar.",
      tagText: "Etiket karakterleriyle yazılmış gizli metin: \"{text}\"",
      copiedOne: "{hex} kopyalandı. Ctrl+V ile yapıştır.",
      copiedMany: "{n} × {hex} kopyalandı. Ctrl+V ile yapıştır.",
      pasted: "Panodaki metin yapıştırıldı.",
      clipboardEmpty: "Panoda metin yok.",
      pasteDenied: "Tarayıcı panoya erişim izni vermedi. Kutuya tıklayıp Ctrl+V'ye bas (Mac'te Command+V).",
      pasteUnsupported: "Bu tarayıcı panoyu bir düğmeyle okuyamıyor. Kutuya tıklayıp Ctrl+V'ye bas (Mac'te Command+V).",
      cleared: "Temizlendi.",
      nothingToCopy: "Kopyalanacak metin yok. Önce bir şey yapıştır.",
      copied: "Temiz metin kopyalandı.",
      copyFailed: "Kopyalanamadı. Metni seçip Ctrl+C'ye bas (Mac'te Command+C).",
    },
  },
  sourceLabel: "Kaynaklar",
  sections: [
    {
      id: "what",
      title: "Bir karakteri görünmez yapan ne?",
      paragraphs: [
        `Unicode'da tek bir "görünmez" işareti yok. İşi ${a(INV_SRC.uax44, "Unicode Karakter Veritabanı'ndaki")} iki özellik görür. ${a(INV_SRC.propList, "White_Space")}, boşluk ya da satır sonu sayılan 25 karakteri kapsar: bölünmez boşluk, em boşluğu gibi. Bunların genişliği vardır ve metni kırpan ya da bölen kodların çoğu onları boşluk sayar. ${a(INV_SRC.derived, "Default_Ignorable_Code_Point")} ise kendi şekli olmayan karakterleri kapsar: sıfır genişlikli boşluk, birleştiriciler, Hangul dolgu harfleri, varyasyon seçiciler. Standart, bu karakterlerden birini desteklemeyen bir uygulamanın boş kutu yerine ${a(INV_SRC.display, "hiçbir şey çizmemesini")} söyler.`,
        "İki liste neredeyse hiç kesişmez ve bir boş karakterin nerede ayakta kalacağını bu belirler. Boşlukları kırpan bir form U+00A0'ı siler ama U+200B'yi bırakır. Yok sayılabilir karakterleri ayıklayan bir uygulama U+200B'yi ve U+3164'ü siler, ama iki özelliği de taşımayan bir Braille sembolü olan U+2800'ü bırakır. Kartlarda iki özelliğin ve JavaScript'in trim() fonksiyonunun ne yaptığının yazması bundan: birçok web formu yazdığını JavaScript ile kontrol eder.",
        `JavaScript'te trim(), ${a(INV_SRC.ecmaSpace, "ECMAScript'in boşluk tanımına")} uyar: bütün boşluk ayırıcılar, sekmeler, satır sonları ve U+FEFF. U+200B, U+2060, U+3164 ve U+2800'e dokunmaz.`,
      ],
    },
    {
      id: "which",
      title: "Hangi görünmez harfi kullanmalı?",
      paragraphs: [
        "Boş bir oyun ismi ya da boş mesaj için önce U+3164 Hangul dolgu harfini dene. Uygulama onu siliyor ya da hiç göstermiyorsa, hiçbir Unicode özelliğinin boşluk ya da yok sayılabilir saymadığı U+2800 Braille boşluğunu dene. PUBG, Discord ya da Instagram gibi her uygulama neyi kabul edeceğine kendisi karar verir, bazıları bu karakterleri bilerek engeller. Her yerde çalışan tek bir görünmez harf yok.",
        "Aynı satırda kalması gereken iki kelime arasına U+00A0 bölünmez boşluk koy. Sayı ile birim arası gibi daha ince bir boşluk için U+2009 ince boşluk ya da U+202F dar bölünmez boşluk var. Uzun bir kelimenin ya da adresin görünür bir çizgi olmadan bölünebileceği yer için U+200B sıfır genişlikli boşluk; çizgi isteniyorsa U+00AD yumuşak kısa çizgi kullanılır.",
        `Metnin içinde U+FEFF kullanma. Asıl işi dosya başındaki ${a(INV_SRC.namesList, "bayt sırası işareti")}; dosyanın başı dışında bir yerde görünce onu silen ya da hata veren araçlar var.`,
      ],
    },
    {
      id: "hidden",
      title: "Yapıştırılan metindeki gizli karakterler",
      paragraphs: [
        "Web sayfalarından, PDF'lerden, mesajlaşma uygulamalarından ve kelime işlemcilerden kopyalanan metin çoğu zaman göremediğin karakterler taşır. Bir kelimenin ortasındaki sıfır genişlikli boşluk aramada o kelimeyi bulunmaz yapar, şifreyi tutmaz hâle getirir. Koddaki bir bölünmez boşluk derlemeyi durdurabilir. Bulucu her birini kod noktasıyla işaretler, nerede durduğunu görürsün.",
        `U+202E gibi yön işaretleri metnin saklandığı sırayı değiştirmeden gösterildiği sırayı değiştirir. ${a(INV_SRC.sourceCode, "Unicode Teknik Standardı #55")}, bunun kaynak kodun derleyicinin okuduğundan farklı görünmesine nasıl yol açabileceğini anlatır. Bulucu bunları yazı yönü olarak listeler.`,
        `U+E0020 ile U+E007E arasındaki ${a(INV_SRC.tags, "etiket karakterleri")} yazdırılabilir ASCII karakterlerine karşılık gelir. İngiltere bayrağı gibi ${a(INV_SRC.emojiTags, "emoji etiket dizileri")} dışında ekranda hiçbir şey çizmezler. Unicode Standardı'nın ${a(INV_SRC.security, "güvenlik bölümü")}, bunları ve varyasyon seçicileri yapay zekâ araçlarına giden metne talimat gizlemenin bir yolu olarak anar. Yapıştırılan metinde bayrak dışında etiket karakteri varsa bulucu onları çözüp gizli metni gösterir.`,
      ],
    },
  ],
  faqTitle: "Sorular",
  faq: [
    {
      q: "Görünmez harf nasıl kopyalanır?",
      a: "Kartlardan birinde Kopyala'ya tıkla, sonra yazının gideceği yere tıklayıp Ctrl+V'ye bas (Mac'te Command+V). Birden çok karakter yapıştırmak için önce Kopya başına karakter sayısını ayarla. Telefonda Kopyala'ya dokun, sonra metin alanına basılı tutup Yapıştır'ı seç.",
    },
    {
      q: "PUBG için görünmez harf hangisi?",
      a: "İlk denenecek karakter U+3164 Hangul dolgu harfi: Unicode onu harf sayar ve boşluk kırpma onu silmez. Oyun kabul etmezse ya da isim boş görünmezse U+2800 Braille boşluğunu dene. Neyin kabul edileceğine oyun karar verir ve kuralları zamanla değişebilir, bu yüzden ikisi de garanti değil.",
    },
    {
      q: "Sıfır genişlikli boşluk nedir?",
      a: "U+200B ZERO WIDTH SPACE, genişliği olmayan ve satırın bölünebileceği yeri işaretleyen bir karakter. Görünmez ama metnin içindedir: metnin uzunluğunu değiştirir, birebir aramayı ve şifre kontrolünü bozar, JavaScript'in trim() fonksiyonundan da sağ çıkar. Bu sayfadaki bulucu onu yakalar.",
    },
    {
      q: "Metindeki gizli karakterleri nasıl bulurum?",
      a: "Metni bu sayfadaki bulucuya yapıştır. Her gizli karakter kod noktasıyla bir etiket olarak görünür, tablo da her türü Unicode adı ve adediyle listeler. İkinci kutuda aynı metin onlar olmadan, kopyalanmaya hazır durur.",
    },
    {
      q: "Gizli karakterleri silmek emojileri bozar mı?",
      a: "Varsayılan ayarlarla bozmaz. Aile, meslek ve bayrak emojileri birkaç emojinin U+200D sıfır genişlikli birleştirici ya da etiket karakterleriyle yapıştırılmasıyla oluşur; çoğu emoji de U+FE0F ile biter. Emoji birleştiricilerini ve seçicilerini koru seçeneği bunları yerinde bırakır, kalan her şeyi siler.",
    },
    {
      q: "Yapıştırdığım metin bir yere yükleniyor mu?",
      a: "Hayır. Bulucu bu sekmenin içinde JavaScript ile çalışır, sayfa metnini hiçbir yere göndermez ve saklamaz. Yalnızca iki seçeneği bu tarayıcıda hatırlar. Sayfa görüntülemeleri Cloudflare Web Analytics ile sayılır; yapıştırdığın metni görmez.",
    },
  ],
};
trInvisible.jsonLd = [toolPage("tr", trInvisible, blanks), faqLd(trInvisible.faq)];

const repeater = TOOLS[9];
const REP_SRC = {
  excel: "https://support.microsoft.com/en-us/office/rept-function-04c4d778-e712-43b4-9c15-d656582bb061",
  sheets: "https://support.google.com/docs/answer/3094134?hl=en",
  js: "https://tc39.es/ecma262/#sec-string.prototype.repeat",
  python: "https://docs.python.org/3/library/stdtypes.html#common-sequence-operations",
};

const enRepeat = {
  kind: "tool",
  tool: "repeater",
  script: "text-repeater.js",
  lang: "en",
  path: repeater.en.path,
  og: "text-repeater",
  title: "Text Repeater: Repeat Text or Emoji up to 10,000 Times",
  ogTitle: "Text repeater",
  description: "Repeat any text, word or emoji up to 10,000 times, on new lines, with spaces or your own separator, numbered if you like. It runs in your browser.",
  h1: "Repeat text as many times as you need",
  lede: "Type or paste the text, pick how many copies and what goes between them, and copy the result. Each line of a list can also be repeated in place. Nothing you type leaves this tab.",
  ui: {
    toolLabel: "Text repeater",
    times: "Repeat",
    timesHint: "From 1 to 10,000 times.",
    presets: [10, 100, 1000],
    separator: "Between copies",
    separators: [
      ["newline", "New line"],
      ["space", "Space"],
      ["none", "Nothing"],
      ["comma", "Comma"],
      ["custom", "Other"],
    ],
    custom: "Your separator",
    customPh: " | ",
    input: "Text to repeat",
    paste: "Paste from clipboard",
    clear: "Clear",
    placeholder: "Type a word, a sentence or an emoji.",
    output: "Repeated text",
    outPlaceholder: "The repeated text shows up here.",
    copy: "Copy text",
    copied: "Copied",
    zero: "0 copies · 0 characters · 0 words",
    options: "Options",
    reset: "Reset options",
    noscript: "This tool needs JavaScript. In Excel or Google Sheets, =REPT(\"text \", 10) repeats text 10 times.",
    messages: {
      copies: ["copy", "copies"],
      characters: ["character", "characters"],
      words: ["word", "words"],
      limited: "Made {count} copies instead of {asked}, because the result is capped at 5 million characters.",
      pasted: "Pasted from the clipboard.",
      clipboardEmpty: "The clipboard has no text.",
      pasteDenied: "The browser did not allow clipboard access. Click the box and press Ctrl+V (Command+V on a Mac).",
      pasteUnsupported: "This browser cannot read the clipboard from a button. Click the box and press Ctrl+V (Command+V on a Mac).",
      cleared: "Cleared.",
      nothingToCopy: "Nothing to copy yet. Type some text first.",
      copied: "Text copied.",
      copyFailed: "Copying failed. Select the text and press Ctrl+C (Command+C on a Mac).",
    },
  },
  options: [
    { key: "numbered", label: "Number each copy", hint: "1. Hello, 2. Hello and so on." },
    { key: "perLine", label: "Repeat each line separately", hint: "For a list: every line is repeated where it stands." },
  ],
  sourceLabel: "Source",
  sections: [
    {
      id: "how",
      title: "How the text is repeated",
      paragraphs: [
        "The text is copied exactly as you typed it, spaces and line breaks included, and the separator goes between the copies, never after the last one. New line puts each copy on its own line, which is what most chat apps and lists need. Nothing joins the copies directly, so \"ha\" ten times becomes one long \"hahaha...\".",
        "Repeat each line separately is for lists. With the lines \"a\" and \"b\" and 2 copies, the result is a, a, b, b rather than a, b, a, b. Number each copy puts 1., 2., 3. in front of every copy, and in list mode the numbering starts again for each line.",
        "Emoji, accented letters and any other Unicode text repeat as they are, since the tool copies the text and does not split it into characters. The counter under the result counts characters the way you see them, so a family emoji built from several code points counts as one.",
      ],
    },
    {
      id: "limits",
      title: "Limits",
      paragraphs: [
        "You can ask for up to 10,000 copies. The result is also capped at 5 million characters so the page stays responsive; if a long text times the count would go past that, the tool makes as many copies as fit and says so under the result.",
        "The app you paste into may have a lower limit on message or field length. The character count under the result shows how long the text is before you paste it.",
      ],
    },
    {
      id: "other",
      title: "Other ways to repeat text",
      paragraphs: ["Spreadsheets and most programming languages have a repeat function of their own."],
      rows: [
        {
          app: "Microsoft Excel",
          lines: ['<code>=REPT("ha", 3)</code> gives hahaha. Excel truncates a decimal count, and the result cannot be longer than 32,767 characters.'],
          sources: [["Microsoft Support", REP_SRC.excel]],
        },
        {
          app: "Google Sheets",
          lines: ['<code>=REPT("ha", 3)</code> works the same way. REPT adds no space between copies, so put the space inside the text: <code>=REPT("ha ", 3)</code>. The result is limited to 32,000 characters.'],
          sources: [["Google Docs Editors Help", REP_SRC.sheets]],
        },
        {
          app: "JavaScript",
          lines: ['<code>"ha".repeat(3)</code> returns "hahaha". A negative or infinite count throws a RangeError.'],
          sources: [["ECMAScript specification", REP_SRC.js]],
        },
        {
          app: "Python",
          lines: ['<code>"ha" * 3</code> returns "hahaha", and <code>"\\n".join(["ha"] * 3)</code> puts each copy on its own line.'],
          sources: [["Python documentation", REP_SRC.python]],
        },
      ],
      note: "Each example was checked against the vendor's documentation on 1 December 2026.",
    },
  ],
  faqTitle: "Questions",
  faq: [
    {
      q: "How do I repeat text many times?",
      a: "Type the text in the first box, enter how many times to repeat it, and choose what goes between the copies: a new line, a space, nothing, a comma or your own text. The result appears in the second box as you type. Copy text puts it on your clipboard.",
    },
    {
      q: "How many times can I repeat text?",
      a: "Up to 10,000 times, as long as the result stays under 5 million characters. A short word fits 10,000 times easily; a long paragraph may be cut to fewer copies, and the page tells you when that happens.",
    },
    {
      q: "Can I repeat an emoji?",
      a: "Yes. Paste or type the emoji and set the count. Emoji built from several characters, such as flags, skin tones and families, are copied whole, so they never break apart.",
    },
    {
      q: "How do I put each copy on a new line?",
      a: "Choose New line under Between copies. It is the default. Space puts the copies on one line separated by spaces, and Nothing joins them directly.",
    },
    {
      q: "Is the text I type uploaded or saved?",
      a: "No. The repeating runs in JavaScript inside this tab, and the page never sends or stores your text. It only remembers the count, the separator and the options, in this browser. Page views are counted with Cloudflare Web Analytics, which never sees what you type.",
    },
  ],
};
enRepeat.jsonLd = [toolPage("en", enRepeat, repeater), faqLd(enRepeat.faq)];

const reversal = TOOLS[10];
const REV_SRC = {
  uax29: "https://www.unicode.org/reports/tr29/",
  mirroring: "https://www.unicode.org/Public/UCD/latest/ucd/BidiMirroring.txt",
  word: "https://support.microsoft.com/en-us/word/reverse-or-mirror-text",
  python: "https://docs.python.org/3/library/stdtypes.html#common-sequence-operations",
  segmenter: "https://tc39.es/ecma402/#segmenter-objects",
};

const enReverse = {
  kind: "tool",
  tool: "reverse",
  script: "reverse-text.js",
  lang: "en",
  path: reversal.en.path,
  og: "reverse-text",
  title: "Reverse Text Generator: Write Text Backwards",
  ogTitle: "Reverse text",
  description: "Reverse text letter by letter, flip the word order, reverse each word or the order of lines. Emoji and accents stay intact. Runs in your browser.",
  h1: "Reverse text, words or lines",
  lede: "Type or paste text and get it backwards as you type. Reverse the whole thing letter by letter, flip the order of the words, reverse the letters inside each word, or turn a list upside down line by line. Nothing you paste leaves this tab.",
  ui: {
    toolLabel: "Text reverser",
    mode: "Reverse",
    modes: [
      ["characters", "Whole text"],
      ["words", "Word order"],
      ["letters", "Each word"],
      ["lines", "Line order"],
    ],
    input: "Text",
    paste: "Paste from clipboard",
    clear: "Clear",
    placeholder: "Type or paste the text to reverse.",
    output: "Reversed",
    outPlaceholder: "The reversed text shows up here.",
    copy: "Copy text",
    copied: "Copied",
    zero: "0 characters · 0 words · 0 lines",
    options: "Options",
    reset: "Reset options",
    noscript: "This tool needs JavaScript. In Python, text[::-1] reverses a string.",
    messages: {
      characters: ["character", "characters"],
      words: ["word", "words"],
      lines: ["line", "lines"],
      pasted: "Pasted from the clipboard.",
      clipboardEmpty: "The clipboard has no text.",
      pasteDenied: "The browser did not allow clipboard access. Click the box and press Ctrl+V (Command+V on a Mac).",
      pasteUnsupported: "This browser cannot read the clipboard from a button. Click the box and press Ctrl+V (Command+V on a Mac).",
      cleared: "Cleared.",
      nothingToCopy: "Nothing to copy yet. Type some text first.",
      copied: "Text copied.",
      copyFailed: "Copying failed. Select the text and press Ctrl+C (Command+C on a Mac).",
    },
  },
  options: [{ key: "mirror", label: "Keep brackets facing the right way", hint: "(hello) becomes (olleh), not )olleh(.", default: false }],
  sourceLabel: "Source",
  sections: [
    {
      id: "modes",
      title: "Four ways to reverse text",
      paragraphs: [
        "Whole text reads everything from the last character to the first, so \"Hello, world!\" becomes \"!dlrow ,olleH\". Line breaks are reversed too, which puts the last line first.",
        "Word order keeps every word as it is and reverses their order within each line: \"one two three\" becomes \"three two one\". The spaces between words stay where they were.",
        "Each word reverses the letters inside every word but keeps the words, the punctuation and the spaces in place: \"Hello, world!\" becomes \"olleH, dlrow!\". Line order reverses a list, so the last line comes first and each line reads as before.",
      ],
    },
    {
      id: "emoji",
      title: "Why emoji and accents survive",
      paragraphs: [
        `Reversing a string one code unit at a time, as a quick script would, breaks anything built from several code points: a family emoji falls apart into single people, a flag into two letters, and an accent jumps onto the wrong letter. This tool reverses ${a(REV_SRC.uax29, "grapheme clusters")}, the characters as you see them, found with the browser's ${a(REV_SRC.segmenter, "Intl.Segmenter")}. Each emoji, flag and accented letter moves as one piece.`,
        `Brackets need one more step. Reversed, "(hello)" reads ")olleh(", because the opening bracket is now on the right. Keep brackets facing the right way swaps each bracket for its mirror image from the Unicode ${a(REV_SRC.mirroring, "Bidi_Mirroring_Glyph")} list: round, square, curly and angle brackets, guillemets and the CJK brackets.`,
        `Reversed text keeps every letter the right way up. To turn the letters over as well, use <a href="/upside-down-text/">Upside down text</a>.`,
      ],
    },
    {
      id: "elsewhere",
      title: "Reverse text in other apps",
      paragraphs: ["The letters themselves can also be mirrored or reversed in a document or in code."],
      rows: [
        {
          app: "Microsoft Word, Excel, PowerPoint",
          lines: ["Put the text in a text box (Insert &gt; Text Box), right-click it and choose Format Shape. Under Effects &gt; 3-D Rotation, set X Rotation to 180. The text shows mirrored; it is still stored the right way round."],
          sources: [["Microsoft Support", REV_SRC.word]],
        },
        {
          app: "Python",
          lines: ['<code>"Hello"[::-1]</code> returns "olleH". It reverses code points, so emoji built from several of them break apart.'],
          sources: [["Python documentation", REV_SRC.python]],
        },
      ],
      note: "Each step was checked against the vendor's documentation on 1 December 2026.",
    },
  ],
  faqTitle: "Questions",
  faq: [
    {
      q: "How do I write text backwards?",
      a: "Type or paste it into the first box. The reversed text appears in the second box as you type, and Copy text puts it on your clipboard. Whole text is selected by default; the buttons above the boxes switch to reversing the word order, each word or the line order.",
    },
    {
      q: "How do I reverse the order of words in a sentence?",
      a: "Choose Word order. \"The cat sat\" becomes \"sat cat The\". Each line is handled on its own, so the lines stay in place.",
    },
    {
      q: "Can I reverse a list?",
      a: "Yes. Choose Line order and paste the list with one item per line. The last item comes first, and each item reads as before.",
    },
    {
      q: "Does it work with emoji and other languages?",
      a: "Yes. The tool reverses characters as you see them, so emoji with skin tones, families, flags, accented letters and Turkish İ and ş come through intact. Arabic and Hebrew text is reversed in the order the letters are stored, like any other text.",
    },
    {
      q: "Is the text I paste uploaded or saved?",
      a: "No. The reversing runs in JavaScript inside this tab, and the page never sends or stores your text. It only remembers the chosen mode and option, in this browser. Page views are counted with Cloudflare Web Analytics, which never sees what you paste.",
    },
  ],
};
enReverse.jsonLd = [toolPage("en", enReverse, reversal), faqLd(enReverse.faq)];

const flips = TOOLS[11];
const FLIP_SRC = {
  excel: "https://learn.microsoft.com/en-us/office/vba/api/excel.range.orientation",
  docs: "https://support.google.com/docs/answer/179740?hl=en",
  css: "https://developer.mozilla.org/en-US/docs/Web/CSS/rotate",
  namesList: "https://www.unicode.org/Public/UCD/latest/ucd/NamesList.txt",
  ipa: "https://www.unicode.org/charts/PDF/U0250.pdf",
  letterlike: "https://www.unicode.org/charts/PDF/U2100.pdf",
  lisu: "https://www.unicode.org/charts/PDF/UA4D0.pdf",
  marks: "https://www.unicode.org/charts/PDF/U0300.pdf",
  word: { en: "https://support.microsoft.com/en-us/office/graphics-visuals/rotate-or-flip-a-text-box-shape-wordart-or-picture", tr: "https://support.microsoft.com/tr-tr/office/graphics-visuals/rotate-or-flip-a-text-box-shape-wordart-or-picture" },
};

const escHtml = (c) => c.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** The full replacement table, built from the same data the converter uses. */
function flipTable(head, copyLabel) {
  const rows = FLIP_TABLE.map(([from, to, name]) => `<tr><td class="mono">${escHtml(from)}</td><td class="mono flip-to"><button type="button" class="flip-char" data-char="${escHtml(to)}" aria-label="${escHtml(copyLabel(from))}">${escHtml(to)}</button></td><td>U+${to.codePointAt(0).toString(16).toUpperCase().padStart(4, "0")} ${name}</td></tr>`).join("");
  return `<div class="found-wrap flip-table"><table class="found"><thead><tr><th scope="col">${head[0]}</th><th scope="col">${head[1]}</th><th scope="col">${head[2]}</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

const flipMessages = {
  en: {
    characters: ["character", "characters"],
    words: ["word", "words"],
    lines: ["line", "lines"],
    pasted: "Pasted from the clipboard.",
    clipboardEmpty: "The clipboard has no text.",
    pasteDenied: "The browser did not allow clipboard access. Click the box and press Ctrl+V (Command+V on a Mac).",
    pasteUnsupported: "This browser cannot read the clipboard from a button. Click the box and press Ctrl+V (Command+V on a Mac).",
    cleared: "Cleared.",
    nothingToCopy: "Nothing to copy yet. Type some text first.",
    copied: "Upside down text copied.",
    charCopied: "Copied:",
    saved: "Picture saved.",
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
    nothingToCopy: "Kopyalanacak metin yok. Önce bir şey yaz.",
    copied: "Ters yazı kopyalandı.",
    charCopied: "Kopyalandı:",
    saved: "Resim kaydedildi.",
    copyFailed: "Kopyalanamadı. Metni seçip Ctrl+C'ye bas (Mac'te Command+C).",
  },
};

const enFlip = {
  kind: "tool",
  tool: "flip",
  script: "upside-down-text.js",
  lang: "en",
  path: flips.en.path,
  alternates: pair(flips),
  og: "upside-down-text",
  title: "Upside Down Text Generator: Flip Letters and Copy Them",
  ogTitle: "Upside down text",
  description: "Turn text and letters upside down with rotated Unicode characters, then copy and paste them into any app. Accents and capitals flip too. Runs in your browser.",
  h1: "Turn text upside down",
  lede: "Type or paste text and it comes out upside down as you type, ready to copy into a message, a bio or a game name. Every letter is a real Unicode character, so it pastes as text, not as a picture. Nothing you type leaves this tab.",
  ui: {
    toolLabel: "Upside down text generator",
    input: "Text",
    paste: "Paste from clipboard",
    clear: "Clear",
    placeholder: "Type or paste the text to turn upside down.",
    output: "Upside down",
    outPlaceholder: flipText("upside down text"),
    copy: "Copy text",
    copied: "Copied",
    zero: "0 characters · 0 words · 0 lines",
    options: "Options",
    reset: "Reset options",
    noscript: "This tool needs JavaScript. The table further down lists every replacement letter, so you can build the text by hand.",
    picture: "Save as picture",
    messages: flipMessages.en,
  },
  options: [{ key: "reverse", label: "Reverse the order", hint: "On: reads right when the screen is turned around. Off: each letter flips in place.", default: true }],
  sourceLabel: "Sources",
  sections: [
    {
      id: "how",
      title: "How upside down text works",
      paragraphs: [
        `There is no upside down font. The tool swaps each letter for a different Unicode character that looks like it turned 180 degrees, then reverses the order, so the text reads correctly when you turn the screen around. Many of the replacements are real phonetic letters whose ${a(FLIP_SRC.namesList, "Unicode names")} say exactly that: ɐ is LATIN SMALL LETTER TURNED A, ʇ is LATIN SMALL LETTER TURNED T and Ɐ is LATIN CAPITAL LETTER TURNED A, from the ${a(FLIP_SRC.ipa, "IPA Extensions")} and Latin extension blocks.`,
        `Letters without a turned form borrow a lookalike. b and q swap places, as do d and p, n and u, 6 and 9. Capital B, D, J and R come from the ${a(FLIP_SRC.lisu, "Lisu")} script, whose letters happen to look like rotated Latin capitals, and F, G, Y and the ampersand come from the ${a(FLIP_SRC.letterlike, "Letterlike Symbols")} block. Symmetric letters such as o, s, x and z stay as they are.`,
        `Accents move to the other side of the letter: ü becomes n with two dots below, é becomes ǝ with an acute below. The tool uses the matching ${a(FLIP_SRC.marks, "combining marks")} below for acute, grave, circumflex, caron, tilde, diaeresis, dot, ring, breve and macron, and a turned comma above for the cedilla. Emoji and characters with no turned form stay as they are and only change place.`,
      ],
    },
    {
      id: "fonts",
      title: "Where it shows up correctly",
      paragraphs: [
        "Because the result is ordinary text, it pastes anywhere text goes: chat apps, social media bios and posts, comments, game names and documents. Whether each character shows depends on the fonts of the device reading it. Most phones and computers have fonts for the IPA letters used for most lowercase letters. The rarer characters, such as the turned digits ↊ and ↋ or the Lisu capitals, may show as an empty box on older systems.",
        "Some sites limit names to plain Latin letters, so a username field may reject the result even where a message accepts it.",
        "If a letter shows as an empty box, or an app refuses the text, click Save as picture. It saves what you typed as a PNG with dark letters on a transparent background, turned a full 180 degrees.",
      ],
    },
    {
      id: "documents",
      title: "Turn text upside down in Word, Google Docs and Excel",
      paragraphs: [
        "In a document you can turn the text box instead of the letters. The text keeps its font and you can still edit it.",
        `Word and PowerPoint: put the text in a text box and select it. Drag its rotation handle, or open ${a(FLIP_SRC.word.en, "More Rotation Options")} and enter 180 in the Rotation box.`,
        `Google Docs: click Insert, Drawing, New and add a text box or Word Art. Drag ${a(FLIP_SRC.docs, "the blue dot outside the shape")} until it is upside down. Hold Shift to turn it in steps of 15 degrees.`,
        `Excel: a cell cannot do it, because ${a(FLIP_SRC.excel, "cell text only turns from -90 to 90 degrees")}. Rotate a text box, or paste the text from this page into the cell.`,
        `On a web page: use the CSS line <code>rotate: 180deg</code> (${a(FLIP_SRC.css, "MDN")}). An inline element such as a span also needs <code>display: inline-block</code>.`,
      ],
    },
    {
      id: "backwards",
      title: "Upside down, backwards or mirrored?",
      paragraphs: [
        `Upside down text reads normally when you turn the screen around. That needs turned letters and a reversed order, so leave Reverse the order on. With it off, "hello" comes out as ${flipText("hello", { reverse: false })}: every letter is turned but stays in its place.`,
        `Backwards text keeps the letters upright and only changes their order. <a href="/reverse-text/">Reverse text</a> does that. Mirrored text is what you see in a mirror, and this page does not make it.`,
      ],
    },
    {
      id: "table",
      title: "Rotated letters: every letter upside down",
      paragraphs: ["Need a single rotated letter, such as an upside down A or e? Click it to copy it. The last column names the Unicode character."],
      html: flipTable(["Letter", "Upside down", "Unicode character"], (c) => `Copy the upside down ${c}`),
    },
  ],
  faqTitle: "Questions",
  faq: [
    {
      q: "How do I write upside down text?",
      a: "Type or paste your text into the first box. The upside down version appears in the second box as you type. Click Copy text and paste it wherever you want with Ctrl+V, or Command+V on a Mac. On a phone, tap Copy text, then long-press the text field and choose Paste.",
    },
    {
      q: "Is there an upside down font?",
      a: "No. The text is made of normal Unicode characters that look like upside down letters, such as ɐ for a and ʇ for t. That is why it keeps its look when you paste it somewhere else, unlike a font, which only changes how your own screen draws the text.",
    },
    {
      q: "Why are some letters shown as boxes?",
      a: "The device showing the text has no font with that character. The lowercase letters use widely supported phonetic characters; a few capitals and digits come from less common blocks and may appear as boxes on older systems.",
    },
    {
      q: "Can I turn upside down text back?",
      a: "Yes. Paste upside down text into the first box and it turns back, because each replacement maps back to its original letter. Letters that look the same both ways, such as l, o and x, stay as they are.",
    },
    {
      q: "Is the text I type uploaded or saved?",
      a: "No. The conversion runs in JavaScript inside this tab, and the page never sends or stores your text. It only remembers the Reverse the order option, in this browser. Page views are counted with Cloudflare Web Analytics, which never sees what you type.",
    },
  ],
};
enFlip.jsonLd = [toolPage("en", enFlip, flips), faqLd(enFlip.faq)];

const trFlip = {
  kind: "tool",
  tool: "flip",
  script: "upside-down-text.js",
  lang: "tr",
  path: flips.tr.path,
  alternates: pair(flips),
  og: "ters-yazi",
  title: "Ters Yazı Yazma: Metni Baş Aşağı Çevir ve Kopyala",
  ogTitle: "Ters yazı",
  description: "Yazını baş aşağı çevir, kopyala ve WhatsApp'tan Instagram'a istediğin yere yapıştır. Türkçe harfler ve büyük harfler de dönüyor. Tarayıcında çalışır.",
  h1: "Yazını ters çevir, kopyala, yapıştır",
  lede: "Yazdıkça metnin baş aşağı hâli çıkar; mesaja, profile ya da oyun ismine kopyalamaya hazır. Her harf gerçek bir Unicode karakteri, bu yüzden resim olarak değil yazı olarak yapışır. Yazdığın hiçbir şey bu sekmeden çıkmaz.",
  ui: {
    toolLabel: "Ters yazı aracı",
    input: "Metin",
    paste: "Panodan yapıştır",
    clear: "Temizle",
    placeholder: "Ters çevrilecek metni yaz ya da yapıştır.",
    output: "Ters yazı",
    outPlaceholder: flipText("ters yazı"),
    copy: "Metni kopyala",
    copied: "Kopyalandı",
    zero: "0 karakter · 0 kelime · 0 satır",
    options: "Seçenekler",
    reset: "Varsayılanlara dön",
    noscript: "Bu araç JavaScript ister. Aşağıdaki tabloda her harfin ters karşılığı var; metni elle de oluşturabilirsin.",
    picture: "Resim olarak kaydet",
    messages: flipMessages.tr,
  },
  options: [{ key: "reverse", label: "Sırayı da ters çevir", hint: "Açıkken ekran döndürülünce doğru okunur. Kapalıyken her harf yerinde döner.", default: true }],
  sourceLabel: "Kaynaklar",
  sections: [
    {
      id: "how",
      title: "Ters yazı nasıl oluyor?",
      paragraphs: [
        `Baş aşağı bir yazı tipi yok. Araç her harfi, 180 derece dönmüş gibi görünen başka bir Unicode karakteriyle değiştirir, sonra sırayı ters çevirir; ekranı döndürünce yazı doğru okunur. Kullanılan harflerin çoğu, ${a(FLIP_SRC.namesList, "Unicode adı")} da bunu söyleyen gerçek fonetik harfler: ɐ LATIN SMALL LETTER TURNED A, ʇ LATIN SMALL LETTER TURNED T, Ɐ da LATIN CAPITAL LETTER TURNED A. Bunlar ${a(FLIP_SRC.ipa, "IPA Uzantıları")} ve Latin ek bloklarından geliyor.`,
        `Dönük hâli olmayan harfler benzerini ödünç alır. b ile q, d ile p, n ile u, 6 ile 9 yer değiştirir. Büyük B, D, J ve R, harfleri dönmüş Latin büyük harflerine benzeyen ${a(FLIP_SRC.lisu, "Lisu")} alfabesinden; F, G, Y ve & işareti ${a(FLIP_SRC.letterlike, "Harf Benzeri Semboller")} bloğundan gelir. o, s, x ve z gibi simetrik harfler aynen kalır.`,
        `Türkçe harflerdeki işaretler de harfin öbür yanına geçer: ü iki noktası altta bir n olur, ö iki noktası altta bir o, ğ altında ters bir yay işareti olan ƃ olur. İ, altı noktalı I'ya; ı yine ı'ya döner, ç ve ş'deki çengel de üste ters bir virgül olarak çıkar. Bunun için Unicode'daki ${a(FLIP_SRC.marks, "birleşen işaretler")} kullanılır. Emojiler ve dönük karşılığı olmayan karakterler aynen kalır, yalnızca yerleri değişir.`,
      ],
    },
    {
      id: "fonts",
      title: "Nerede düzgün görünür?",
      paragraphs: [
        "Sonuç sıradan bir metin olduğu için yazı yapıştırılabilen her yere yapışır: WhatsApp, Instagram biyografisi, yorumlar, oyun isimleri, belgeler. Her karakterin görünüp görünmemesi, metni okuyan cihazın yazı tiplerine bağlı. Çoğu telefon ve bilgisayarda, küçük harflerin çoğunda kullanılan IPA harfleri için yazı tipi bulunur. Dönük rakamlar ↊ ve ↋ ya da Lisu büyük harfleri gibi daha nadir karakterler eski sistemlerde boş kutu olarak görünebilir.",
        "Bazı siteler kullanıcı adlarında yalnızca düz Latin harflerine izin verir; mesaj kutusunun kabul ettiği ters yazıyı kullanıcı adı alanı reddedebilir. Öyle bir durumda Resim olarak kaydet düğmesi, yazdığını 180 derece dönmüş bir PNG olarak indirir.",
        `Bir belgedeki yazıyı görsel olarak döndürmek istiyorsan yazıyı bir metin kutusuna koyup kutuyu döndür: ${a(FLIP_SRC.word.tr, "Word, PowerPoint ve Excel")}'de döndürme tutamacını sürükleyebilir ya da Diğer Döndürme Seçenekleri'nde açıyı 180 yapabilirsin.`,
      ],
    },
    {
      id: "table",
      title: "Her harf ve ters hâli",
      paragraphs: ["Tek bir ters harf lazımsa üstüne tıkla, kopyalansın. Üçüncü sütunda Unicode karakterinin adı yazar."],
      html: flipTable(["Harf", "Ters hâli", "Unicode karakteri"], (c) => `Ters ${c} karakterini kopyala`),
    },
  ],
  faqTitle: "Sorular",
  faq: [
    {
      q: "Ters yazı nasıl yazılır?",
      a: "Metni ilk kutuya yaz ya da yapıştır. Ters hâli sen yazdıkça ikinci kutuda çıkar. Metni kopyala'ya tıkla, sonra istediğin yere Ctrl+V ile yapıştır (Mac'te Command+V). Telefonda Metni kopyala'ya dokun, sonra metin alanına basılı tutup Yapıştır'ı seç.",
    },
    {
      q: "WhatsApp'ta ters yazı nasıl yapılır?",
      a: "Mesajını bu sayfada ters çevir, Metni kopyala'ya dokun ve WhatsApp'ta mesaj kutusuna yapıştır. Ters yazı sıradan Unicode karakterlerinden oluştuğu için karşı taraf da aynı şekilde görür; çok eski bir telefonda birkaç nadir karakter kutu olarak çıkabilir.",
    },
    {
      q: "Ters yazı fontu var mı?",
      a: "Hayır. Metin, ters harflere benzeyen sıradan Unicode karakterlerinden oluşur: a için ɐ, t için ʇ gibi. Bu yüzden başka bir yere yapıştırınca da görünüşünü korur. Yazı tipi ise yalnızca kendi ekranının metni nasıl çizdiğini değiştirirdi.",
    },
    {
      q: "Türkçe karakterler de ters dönüyor mu?",
      a: "Evet. ç, ğ, ı, İ, ö, ş ve ü da dönüyor; noktalar ve çengeller harfin öbür yanına geçiyor. ü, iki noktası altta bir n olarak, ğ de altında işaret olan ƃ olarak çıkar.",
    },
    {
      q: "Yazdığım metin bir yere yükleniyor mu?",
      a: "Hayır. Dönüştürme bu sekmenin içinde JavaScript ile çalışır, sayfa metnini hiçbir yere göndermez ve saklamaz. Yalnızca Sırayı da ters çevir seçeneğini bu tarayıcıda hatırlar. Sayfa görüntülemeleri Cloudflare Web Analytics ile sayılır; yazdığın metni görmez.",
    },
  ],
};
trFlip.jsonLd = [toolPage("tr", trFlip, flips), faqLd(trFlip.faq)];

const chmods = TOOLS[12];
const GNU = "https://www.gnu.org/software/coreutils/manual/html_node/";
const CHMOD_SRC = {
  structure: `${GNU}Mode-Structure.html`,
  numeric: `${GNU}Numeric-Modes.html`,
  symbolic: `${GNU}Symbolic-Modes.html`,
  dirs: `${GNU}Directory-Setuid-and-Setgid.html`,
  umask: `${GNU}Umask-and-Protection.html`,
  posix: "https://pubs.opengroup.org/onlinepubs/9799919799/utilities/chmod.html",
  ssh: "https://man.openbsd.org/ssh#FILES",
};

/** Common modes with their ls -l letters, built from the same code the calculator runs. */
const COMMON_MODES = [
  ["755", "Owner can do everything; group and others can read and execute.", "Directories, scripts and programs. The usual mode for a web root folder."],
  ["644", "Owner can read and write; group and others can only read.", "Ordinary files: web pages, images, configuration that is not secret."],
  ["600", "Owner can read and write; nobody else can do anything.", "Private files such as SSH private keys and files with passwords."],
  ["700", "Owner can do everything; nobody else can do anything.", "Private directories such as ~/.ssh, and scripts only you run."],
  ["775", "Owner and group can do everything; others can read and execute.", "Directories a team shares through a common group."],
  ["664", "Owner and group can read and write; others can only read.", "Files a team edits through a common group."],
  ["400", "Owner can only read; nobody else can do anything.", "Keys and certificates that should never change."],
  ["777", "Everyone can read, write and execute.", "Rarely right: any user on the system can change or replace the file."],
  ["1777", "Everyone can do everything, but users cannot delete or rename each other's files.", "Shared scratch directories such as /tmp."],
  ["2775", "Like 775, and new files inherit the directory's group.", "Shared project directories."],
];

function modeTable() {
  const rows = COMMON_MODES.map(([m, who, use]) => `<tr><td class="mono">${m}</td><td class="mono">${toSymbolic(parseInt(m, 8))}</td><td>${who}</td><td>${use}</td></tr>`).join("");
  return `<div class="found-wrap mode-table"><table class="found"><thead><tr><th scope="col">Mode</th><th scope="col">ls -l</th><th scope="col">Who can do what</th><th scope="col">Typical use</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

const enChmod = {
  kind: "tool",
  tool: "chmod",
  script: "chmod-calculator.js",
  lang: "en",
  path: chmods.en.path,
  og: "chmod-calculator",
  title: "Chmod Calculator: Octal and Symbolic Linux Permissions",
  ogTitle: "Chmod calculator",
  description: "Work out Linux file permissions with checkboxes, octal like 755 or symbolic like rwxr-xr-x, with setuid, setgid and sticky bits and the chmod command.",
  h1: "Chmod calculator for Linux file permissions",
  lede: "Tick who may read, write and execute, or type a mode like 755 or rwxr-xr-x, and the calculator fills in the rest: the octal number, the letters ls -l shows and the chmod command to copy. Setuid, setgid and the sticky bit are covered too.",
  ui: {
    toolLabel: "Chmod calculator",
    presets: "Common modes",
    presetModes: ["755", "644", "600", "700", "775", "664", "777", "400"],
    grid: "Permissions",
    owner: "Owner",
    group: "Group",
    others: "Others",
    read: "Read",
    write: "Write",
    execute: "Execute",
    special: "Special bits",
    specials: [
      [0o4000, "Setuid (4000)", "A program runs as the file's owner."],
      [0o2000, "Setgid (2000)", "A program runs with the file's group; in a directory, new files take its group."],
      [0o1000, "Sticky (1000)", "In a directory, only a file's owner, the directory's owner or root can delete or rename it."],
    ],
    octal: "Octal",
    octalHint: "3 or 4 digits, like 2775.",
    symbolic: "Symbolic",
    symbolicHint: "rwxr-xr-x, or paste a line from ls -l.",
    change: "Apply a symbolic change",
    changeHint: "u+x, g-w, o=r or a+X, applied to the mode above. Separate several with commas.",
    apply: "Apply",
    file: "File or folder name",
    filePh: "file",
    modeLabel: "Mode",
    outCmd: "Command",
    outSym: "Symbolic command",
    copy: "Copy",
    formula: "How the number adds up",
    noscript: "This calculator needs JavaScript. By hand: read is 4, write is 2 and execute is 1. Add them for the owner, the group and others, so rwx r-x r-x is 7 5 5, or 755.",
    messages: {
      classes: { u: "Owner", g: "Group", o: "Others", special: "Special" },
      file: { r: "read", w: "write", x: "execute" },
      dir: { r: "list files", w: "create and delete files", x: "open" },
      none: "nothing",
      specialWords: {
        file: { setuid: "setuid: runs as the owner", setgid: "setgid: runs with the group", sticky: "sticky: no effect on files in Linux" },
        dir: { setuid: "setuid: ignored on Linux", setgid: "setgid: new files take the group", sticky: "sticky: users keep their own files" },
      },
      noSpecial: "none",
      dirNote: "On an existing directory, GNU chmod {mode} keeps a setuid or setgid bit it already has. chmod 0{four} clears them.",
      badOctal: "Octal modes are 1 to 4 digits from 0 to 7, like 755 or 4755.",
      badSymbolic: "Use 9 letters like rwxr-xr-x: r or - , w or - , then x, s, S or - (t or T for others).",
      badChange: "Write a change like u+x, g-w, o=r or a+X: who (u, g, o, a), then +, - or =, then r, w, x, X, s or t.",
      applied: "Applied {change}.",
      nothingToCopy: "Nothing to copy yet.",
      copied: "Copied {value}.",
      copyFailed: "Copying failed. Select the command and press Ctrl+C (Command+C on a Mac).",
    },
  },
  options: [
    { key: "dir", label: "It is a directory", hint: "Shows d in ls -l and the directory meaning of each permission.", default: false },
    { key: "recursive", label: "Include everything inside (-R)", hint: "Changes the folder and every file and folder in it.", default: false },
  ],
  sourceLabel: "Sources",
  sections: [
    {
      id: "common",
      title: "What 755, 644, 600 and 777 mean",
      paragraphs: [
        "Each digit is one group of people: the first is the file's owner, the second its group, the third everyone else. 755 lets the owner read, write and execute, and lets everyone else read and execute. 644 lets the owner read and write, and everyone else only read. 600 keeps the file to its owner. 777 opens it to every user on the system.",
        `For SSH, the ${a(CHMOD_SRC.ssh, "ssh manual")} says private keys should be readable by you and not accessible by others, so 600 (or 400), and recommends that ~/.ssh itself is not accessible by others, so 700. ssh ignores a private key that other users can read.`,
      ],
      html: modeTable(),
    },
    {
      id: "how",
      title: "How the octal number adds up",
      paragraphs: [
        `Read is worth 4, write 2 and execute 1. Add the ones a class has and you get its digit: rwx is 4 + 2 + 1 = 7, r-x is 4 + 1 = 5, rw- is 4 + 2 = 6 and r-- is 4. Three digits, owner, group and others, make the mode, so rwxr-xr-x is 755. This is the table in the ${a(CHMOD_SRC.numeric, "GNU coreutils manual")}, and ${a(CHMOD_SRC.posix, "POSIX")} defines the same values.`,
        "An optional fourth digit goes in front for the special bits: 4 for setuid, 2 for setgid and 1 for the sticky bit. 4755 is 755 with setuid, 2775 is 775 with setgid and 1777 is 777 with the sticky bit. A mode with fewer digits gets leading zeros, so 0755 and 755 are the same, and so are 55 and 0055.",
        `ls -l shows the special bits in the execute slots. s in the owner slot means setuid and execute, S means setuid without execute. The group slot uses s and S for setgid the same way, and the others slot shows t or T for the sticky bit. In a directory, ${a(CHMOD_SRC.structure, "read lets you list the names, write lets you create and delete files, and execute lets you open it")} and reach the files inside.`,
      ],
    },
    {
      id: "symbolic-modes",
      title: "Symbolic modes: u+x, g-w, o=r",
      paragraphs: [
        `A ${a(CHMOD_SRC.symbolic, "symbolic mode")} names who to change (u for the owner, g for the group, o for others, a for all three), an operator and the permissions. + adds them, - removes them and = sets exactly those, so chmod g-w file takes write away from the group and leaves everything else alone. Several changes go in one argument with commas: chmod u=rwx,g=rx,o= file is 750.`,
        "Capital X adds execute only to directories and to files that someone can already execute, so chmod -R a+X folder makes every folder inside openable without making plain files executable. s sets setuid with u and setgid with g, and t sets the sticky bit.",
        `Leave out the who letter, as in chmod +x script.sh, and chmod acts on all three classes but ${a(CHMOD_SRC.umask, "skips any bit your umask removes")}. With the common umask of 022, +x and a+x give the same result. The calculator applies a change without a who letter to all three classes.`,
        `One more rule from GNU chmod: on a directory, a numeric mode like 755 ${a(CHMOD_SRC.dirs, "does not clear a setuid or setgid bit the directory already has")}. Use chmod 00755, or a symbolic mode such as g-s, to remove them.`,
      ],
    },
  ],
  faqTitle: "Questions",
  faq: [
    {
      q: "What does chmod 755 mean?",
      a: "The owner can read, write and execute (7 = 4 + 2 + 1), and the group and everyone else can read and execute (5 = 4 + 1). ls -l shows it as rwxr-xr-x. It is the usual mode for directories, scripts and programs that others need to run or open but not change.",
    },
    {
      q: "What is the difference between chmod 644 and 755?",
      a: "Execute. 644 (rw-r--r--) lets everyone read but nobody execute, which suits ordinary files. 755 (rwxr-xr-x) adds execute for all, which a script needs to run and a directory needs before anyone can open it.",
    },
    {
      q: "Is chmod 777 safe?",
      a: "Usually not. 777 lets every user and every process on the machine change, replace or delete the file's contents, so a bug or a compromised service can rewrite it. If several people need to write, give them a shared group and use 775 or 664. A shared scratch directory should be 1777, which adds the sticky bit so people cannot delete each other's files.",
    },
    {
      q: "What permissions should an SSH key have?",
      a: "600 or 400 for the private key, so only you can read it, and 700 for the ~/.ssh directory. ssh ignores a private key that other users can read. The public key (.pub) can be 644.",
    },
    {
      q: "How do I make a script executable?",
      a: "Run chmod +x script.sh, or chmod 755 script.sh to set the whole mode at once. +x adds execute without touching read and write, for everyone your umask allows (with the usual 022, the owner, the group and others). chmod u+x script.sh adds it for you alone.",
    },
    {
      q: "What do s, S, t and T mean in ls -l?",
      a: "They sit in an execute slot and show a special bit. Lowercase s in the owner or group slot is setuid or setgid with execute; uppercase S is the bit without execute. t in the others slot is the sticky bit with execute for others, T without. rwsr-xr-x is 4755 and rwxrwxrwt is 1777.",
    },
    {
      q: "Is anything I enter sent or saved?",
      a: "No. The calculator runs in JavaScript inside this tab. It only remembers the directory and -R options, in this browser. Page views are counted with Cloudflare Web Analytics, which does not see what you type.",
    },
  ],
};
enChmod.jsonLd = [toolPage("en", enChmod, chmods), faqLd(enChmod.faq)];

const slugs = TOOLS[13];
const SLUG_SRC = {
  google: "https://developers.google.com/search/docs/crawling-indexing/url-structure",
  rfc: "https://www.rfc-editor.org/rfc/rfc3986#section-2.3",
  wordpress: "https://wordpress.org/documentation/article/settings-permalinks-screen/",
  nfkd: "https://www.unicode.org/reports/tr15/",
};

const enSlug = {
  kind: "tool",
  tool: "slug",
  script: "slug-generator.js",
  lang: "en",
  path: slugs.en.path,
  og: "slug-generator",
  title: "Slug Generator: Turn Titles into Clean URL Slugs",
  ogTitle: "Slug generator",
  description: "Turn a title into a clean URL slug: lowercase, hyphens, accents and Turkish letters converted, optional stop word removal and a length limit.",
  h1: "Turn a title into a URL slug",
  lede: "Type or paste a title and get a clean slug as you type, ready for a blog post, a product page or a file name. Accented and Turkish letters become plain ones, so Çiçek Şöleni turns into cicek-soleni. Paste a list to get one slug per line.",
  ui: {
    toolLabel: "Slug generator",
    separator: "Separator",
    separators: [
      ["hyphen", "Hyphen -"],
      ["underscore", "Underscore _"],
      ["dot", "Dot ."],
    ],
    max: "Maximum length",
    maxPh: "No limit",
    maxHint: "In characters. Whole words are kept.",
    input: "Title",
    paste: "Paste from clipboard",
    clear: "Clear",
    placeholder: "Type or paste a title, or one title per line.",
    output: "Slug",
    outPlaceholder: "how-to-write-a-good-url-slug",
    copy: "Copy slug",
    copied: "Copied",
    zero: "0 slugs · 0 characters",
    options: "Options",
    reset: "Reset options",
    noscript: "This tool needs JavaScript. By hand: lowercase the title, replace accented letters with plain ones, drop punctuation and join the words with hyphens.",
    messages: {
      slugs: ["slug", "slugs"],
      characters: ["character", "characters"],
      longest: "longest {n}",
      nonAscii: "Has letters outside a to z. Browsers show them, and a link to the page carries them percent-encoded.",
      pasted: "Pasted from the clipboard.",
      clipboardEmpty: "The clipboard has no text.",
      pasteDenied: "The browser did not allow clipboard access. Click the box and press Ctrl+V (Command+V on a Mac).",
      pasteUnsupported: "This browser cannot read the clipboard from a button. Click the box and press Ctrl+V (Command+V on a Mac).",
      cleared: "Cleared.",
      nothingToCopy: "Nothing to copy yet. Type a title first.",
      copied: "Slug copied.",
      copiedMany: "{n} slugs copied.",
      copyFailed: "Copying failed. Select the slug and press Ctrl+C (Command+C on a Mac).",
    },
  },
  options: [
    { key: "lowercase", label: "Lowercase", hint: "Off keeps the capitals: How-To-Cook.", default: true },
    { key: "stopwords", label: "Remove stop words", hint: "Drops a, an, the, and, of, to and similar short words.", default: false },
    { key: "german", label: "German umlauts as ae, oe, ue", hint: "Über becomes ueber instead of uber.", default: false },
    { key: "accents", label: "Keep accented letters", hint: "gemüse instead of gemuse. Turkish letters stay too.", default: false },
    { key: "ascii", label: "Only a to z and 0 to 9", hint: "Drops letters from other scripts, such as Cyrillic or Greek.", default: false },
  ],
  sourceLabel: "Sources",
  sections: [
    {
      id: "what",
      title: "What a URL slug is",
      paragraphs: [
        "The slug is the readable part of a URL that names one page: in tools.halit.org/slug-generator/, it is slug-generator. Content systems usually build it from the page title, which is what this tool does, and a good slug stays short and says what the page is about.",
        `${a(SLUG_SRC.google, "Google's URL guidelines")} recommend simple, descriptive words and hyphens between them rather than underscores, because underscores join words, as in a function name like format_date, while hyphens mark where one word ends. Hyphen is the default here for that reason.`,
      ],
    },
    {
      id: "how",
      title: "How the title becomes a slug",
      paragraphs: [
        `First each letter loses its accent: é becomes e, ñ becomes n and ş becomes s. Letters that Unicode does not build from a base letter plus an accent get a fixed replacement: ı and İ become i, ß becomes ss, æ becomes ae, ø becomes o and ł becomes l. The accents are removed with ${a(SLUG_SRC.nfkd, "Unicode normalization")}, which also turns ligatures like ﬁ into fi.`,
        "Then the text is lowercased, apostrophes are removed so don't becomes dont, and everything that is not a letter or a digit becomes a word break. The words are joined with the separator, so repeated spaces, dashes and punctuation never leave a double hyphen or a hyphen at either end.",
        "With a maximum length the slug keeps as many whole words as fit, so it never ends in half a word. Only a first word longer than the limit is cut.",
      ],
    },
    {
      id: "choices",
      title: "Stop words, accents and other scripts",
      paragraphs: [
        "Removing stop words makes long slugs shorter: The Art of the Deal becomes art-deal. It is off by default because it can change the meaning, and a title made only of stop words keeps them all. The list is English.",
        `The characters a URL carries without encoding or special meaning are ${a(SLUG_SRC.rfc, "the unreserved ones")}: letters A to Z, digits, hyphen, dot, underscore and tilde. Google's guidelines still suggest words in the reader's language, like gemüse, percent-encoded in links as gem%C3%BCse; browsers show them as letters. Turn on Keep accented letters for that. Letters from scripts without a Latin equivalent here, such as Cyrillic, Greek, Arabic or Chinese, are kept as they are unless Only a to z and 0 to 9 is on.`,
        `In WordPress the slug is the post's URL name, used when the ${a(SLUG_SRC.wordpress, "permalink structure")} includes %postname%. Paste a slug from here into the URL field of the post settings; if it is left empty, WordPress makes one from the title.`,
      ],
    },
  ],
  faqTitle: "Questions",
  faq: [
    {
      q: "How do I make a URL slug from a title?",
      a: "Type or paste the title into the first box. The slug appears in the second box as you type; Copy slug puts it on your clipboard. For several pages, paste one title per line and you get one slug per line.",
    },
    {
      q: "Should a slug use hyphens or underscores?",
      a: "Hyphens. Google recommends hyphens between words in URLs and advises against underscores, which read as part of one word. Use underscores or dots only where a system needs them, for example in some file or variable names.",
    },
    {
      q: "How long should a URL slug be?",
      a: "There is no fixed limit, but shorter slugs are easier to read and share. Three to five words that name the topic usually do it. Set a maximum length here and the slug keeps the whole words that fit.",
    },
    {
      q: "How are Turkish letters handled?",
      a: "ç, ğ, ı, ö, ş and ü become c, g, i, o, s and u, and İ becomes i, so İstanbul'da Işık becomes istanbulda-isik. Turn on Keep accented letters to keep them in the slug instead. To convert Turkish or accented letters in ordinary text without making a slug, use <a href=\"/remove-special-characters/\">Remove special characters</a>.",
    },
    {
      q: "Should I remove stop words from slugs?",
      a: "Only when the slug is long and the meaning survives. how-to-write-a-good-slug becomes how-write-good-slug and still reads fine, but taking the words out of a title like To Be or Not to Be leaves only not. The option is off by default.",
    },
    {
      q: "Is the text I paste uploaded or saved?",
      a: "No. The slugs are made in JavaScript inside this tab, and the page never sends or stores your text. It only remembers the separator, the length and the options, in this browser. Page views are counted with Cloudflare Web Analytics, which never sees what you type.",
    },
  ],
};
enSlug.jsonLd = [toolPage("en", enSlug, slugs), faqLd(enSlug.faq)];

const specials = TOOLS[14];
const SPECIAL_SRC = {
  nfkd: "https://www.unicode.org/reports/tr15/",
  uax44: "https://www.unicode.org/reports/tr44/",
  regex: "https://support.microsoft.com/en-us/excel/functions/regexreplace-function",
  substitute: { en: "https://support.microsoft.com/en-us/excel/functions/substitute-function", tr: "https://support.microsoft.com/tr-tr/excel/functions/substitute-function" },
  csv: "https://support.microsoft.com/tr-tr/excel/get-started/import-or-export-text-txt-or-csv-files",
  mdn: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/normalize",
  python: "https://docs.python.org/3/library/unicodedata.html",
  gsm: "https://www.3gpp.org/DynaReport/23038.htm",
};

/** The Turkish letters, the plain letter that replaces each and a word that shows it. */
const TR_LETTERS = [
  ["ç", "c", "çiçek", "cicek"],
  ["Ç", "C", "Çorum", "Corum"],
  ["ğ", "g", "dağ", "dag"],
  ["Ğ", "G", "DOĞU", "DOGU"],
  ["ı", "i", "ışık", "isik"],
  ["İ", "I", "İzmir", "Izmir"],
  ["ö", "o", "göz", "goz"],
  ["Ö", "O", "Ödemiş", "Odemis"],
  ["ş", "s", "şiş", "sis"],
  ["Ş", "S", "Şile", "Sile"],
  ["ü", "u", "üzüm", "uzum"],
  ["Ü", "U", "Ünye", "Unye"],
  ["â, î, û", "a, i, u", "hâlâ", "hala"],
];
const trLetterTable = `<div class="found-wrap flip-table"><table class="found"><thead><tr><th scope="col">Harf</th><th scope="col">Yerine</th><th scope="col">Örnek</th><th scope="col">Sonuç</th></tr></thead><tbody>${TR_LETTERS.map(([from, to, word, plain]) => `<tr><td class="mono">${from}</td><td class="mono">${to}</td><td>${word}</td><td>${plain}</td></tr>`).join("")}</tbody></table></div>`;

const specialMessages = {
  en: {
    fixed: ["character repaired", "characters repaired"],
    converted: ["letter converted", "letters converted"],
    removed: ["character removed", "characters removed"],
    characters: ["character", "characters"],
    pasted: "Pasted from the clipboard.",
    clipboardEmpty: "The clipboard has no text.",
    pasteDenied: "The browser did not allow clipboard access. Click the box and press Ctrl+V (Command+V on a Mac).",
    pasteUnsupported: "This browser cannot read the clipboard from a button. Click the box and press Ctrl+V (Command+V on a Mac).",
    cleared: "Cleared.",
    nothingToCopy: "Nothing to copy yet. Paste some text first.",
    copied: "Text copied.",
    copyFailed: "Copying failed. Select the text and press Ctrl+C (Command+C on a Mac).",
  },
  tr: {
    fixed: ["harf düzeltildi", "harf düzeltildi"],
    converted: ["harf çevrildi", "harf çevrildi"],
    removed: ["karakter silindi", "karakter silindi"],
    characters: ["karakter", "karakter"],
    pasted: "Panodan yapıştırıldı.",
    clipboardEmpty: "Panoda metin yok.",
    pasteDenied: "Tarayıcı panoya erişim izni vermedi. Kutuya tıklayıp Ctrl+V'ye bas (Mac'te Command+V).",
    pasteUnsupported: "Bu tarayıcı panoyu bir düğmeyle okuyamıyor. Kutuya tıklayıp Ctrl+V'ye bas (Mac'te Command+V).",
    cleared: "Temizlendi.",
    nothingToCopy: "Kopyalanacak bir şey yok. Önce metni yapıştır.",
    copied: "Metin kopyalandı.",
    copyFailed: "Kopyalanamadı. Metni seçip Ctrl+C'ye bas (Mac'te Command+C).",
    garbled: "Metinde Ã¼ gibi bozuk görünen harfler var. Önce Bozuk görünen harfleri düzelt seçeneğini aç.",
  },
};

const enSpecial = {
  kind: "tool",
  tool: "special",
  script: "remove-special-characters.js",
  lang: "en",
  path: specials.en.path,
  alternates: pair(specials),
  og: "remove-special-characters",
  title: "Remove Special Characters, Punctuation and Accents",
  ogTitle: "Remove special characters",
  description: "Remove special characters, punctuation, symbols and emoji from text, and strip accents and diacritics so é becomes e. Keep the characters you choose.",
  h1: "Remove special characters and accents from text",
  lede: "Paste text and get it back with only letters, digits and spaces. Accented letters turn into plain ones, so Crème brûlée becomes Creme brulee, and the keep list saves characters such as @ or the hyphen. Nothing you paste leaves this tab.",
  ui: {
    toolLabel: "Special character remover",
    input: "Text",
    paste: "Paste from clipboard",
    clear: "Clear",
    placeholder: "Type or paste text with special characters or accents.",
    output: "Cleaned text",
    outPlaceholder: "Creme brulee 100",
    copy: "Copy text",
    copied: "Copied",
    zero: "0 letters converted · 0 characters removed · 0 characters",
    options: "Options",
    reset: "Reset options",
    keep: "Characters to keep",
    keepPh: "@ . - _",
    keepHint: "Special characters that should stay, such as @ and . for email addresses. Spaces between them are ignored.",
    noscript: "This tool needs JavaScript. In Excel for Microsoft 365, =REGEXREPLACE(A2,\"[^A-Za-z0-9 ]\",\"\") keeps only English letters, digits and spaces.",
    messages: specialMessages.en,
  },
  options: [
    { key: "accents", label: "Remove accents", hint: "é to e, ñ to n, ş to s, ß to ss, and Turkish ı and İ to i and I.", default: true },
    { key: "symbols", label: "Remove special characters", hint: "Punctuation, symbols, emoji and invisible characters. Letters, digits and spaces stay.", default: true },
    { key: "space", label: "Put a space in their place", hint: "one/two becomes one two instead of onetwo. Apostrophes still join: don't becomes dont.", default: false },
    { key: "spaces", label: "Collapse spaces", hint: "One space between words, none at the start or end of a line. Line breaks stay.", default: true },
    { key: "lowercase", label: "Lowercase", hint: "Crème Brûlée becomes creme brulee.", default: false },
    { key: "ascii", label: "Only a to z and 0 to 9", hint: "Also drops letters from other scripts, such as Cyrillic, Greek or Chinese.", default: false },
    { key: "german", label: "German umlauts as ae, oe, ue", hint: "Über becomes Ueber instead of Uber.", default: false },
  ],
  sourceLabel: "Sources",
  sections: [
    {
      id: "what",
      title: "What counts as a special character",
      paragraphs: [
        "Here a special character is anything that is not a letter, a digit or white space: punctuation such as . , ! ? ; : and quotes, symbols such as @ # $ % &amp; * + = &lt; &gt; | ~ ^, brackets, dashes, emoji, and invisible characters such as the zero width space. Letters from every script count as letters, so Cyrillic, Greek or Arabic words stay unless Only a to z and 0 to 9 is on.",
        `The test uses the character categories from the ${a(SPECIAL_SRC.uax44, "Unicode Character Database")} rather than a fixed list of symbols, so it works the same for any language. Characters in the keep list are never removed: add @ and . to keep email addresses whole, or the hyphen to keep dates like 2026-12-01.`,
        "Removed characters leave nothing behind by default, so e-mail becomes email. Turn on Put a space in their place when the symbols separate words, as in one/two/three. Collapse spaces then tidies the double spaces that removing a dash or an emoji leaves between words.",
      ],
    },
    {
      id: "accents",
      title: "How accents and diacritics are removed",
      paragraphs: [
        `Each letter is split into its base letter and its accent marks with ${a(SPECIAL_SRC.nfkd, "Unicode compatibility decomposition (NFKD)")}, and the marks are dropped: é becomes e, ñ becomes n, ç becomes c and ş becomes s. The same step turns ligatures and full-width letters into plain ones, so ﬁ becomes fi, Ａ becomes A and a superscript ² becomes 2.`,
        "Some letters have no accent to take off, because Unicode does not build them from a base letter: the Turkish dotless ı, ß, æ, ø, ł, đ and þ. They get a fixed replacement: i, ss, ae, o, l, d and th. German ä, ö and ü become a, o and u, or ae, oe and ue with the German option.",
        `For URLs, the <a href="/slug-generator/">slug generator</a> uses the same letter conversion and joins the words with hyphens. For Turkish text, the <a href="/tr/turkce-karakter-temizleme/" hreflang="tr">Turkish version of this page</a> also repairs garbled letters such as Ã¼ and Ä±.`,
      ],
    },
    {
      id: "code",
      title: "Removing special characters in Excel, JavaScript and Python",
      paragraphs: ["The same cleanup as a formula or one line of code, for text that is already in a spreadsheet or a program."],
      rows: [
        {
          app: "Excel",
          lines: [
            `In Excel for Microsoft 365 and Excel for the web, ${c('=REGEXREPLACE(A2,"[^A-Za-z0-9 ]","")')} keeps only English letters, digits and spaces. Accented letters are removed rather than converted, so é disappears instead of becoming e.`,
            `In older versions, ${c('=SUBSTITUTE(A2,"#","")')} removes one character at a time; nest one SUBSTITUTE inside another for several.`,
          ],
          sources: [
            ["REGEXREPLACE function", SPECIAL_SRC.regex],
            ["SUBSTITUTE function", SPECIAL_SRC.substitute.en],
          ],
        },
        {
          app: "JavaScript",
          lines: [
            `${c('text.replace(/ı/g, "i").normalize("NFD").replace(/\\p{M}/gu, "").replace(/[^\\p{L}\\p{N}\\s]/gu, "")')} removes accents, then everything except letters, digits and white space.`,
            "The first replace is needed because ı has no accent to strip: without it, Işık becomes Isık.",
          ],
          sources: [["MDN: String.prototype.normalize()", SPECIAL_SRC.mdn]],
        },
        {
          app: "Python",
          lines: [
            `${c('re.sub(r"[^\\w\\s]", "", "".join(ch for ch in unicodedata.normalize("NFD", text.replace("ı", "i")) if not unicodedata.combining(ch)))')} does the same with the re and unicodedata modules.`,
            `Python's ${c("\\w")} also matches the underscore, so underscores stay.`,
          ],
          sources: [["Python docs: unicodedata", SPECIAL_SRC.python]],
        },
      ],
      note: "Each line was run and checked against the vendor's documentation on 1 December 2026.",
    },
  ],
  faqTitle: "Questions",
  faq: [
    {
      q: "How do I remove special characters from text?",
      a: "Paste the text into the first box. Punctuation, symbols and emoji are removed as you type, and Copy text puts the result on your clipboard. Letters, digits and spaces stay, plus any characters you add to Characters to keep.",
    },
    {
      q: "How do I remove accents but keep the punctuation?",
      a: "Leave Remove accents on and turn off Remove special characters. Crème brûlée, s'il vous plaît! then becomes Creme brulee, s'il vous plait! with its commas and apostrophes in place.",
    },
    {
      q: "How do I remove punctuation but keep accented letters?",
      a: "Turn off Remove accents and leave Remove special characters on. Commas, full stops, quotes and brackets go, together with symbols and emoji, while é and ü stay. To keep some punctuation, such as the full stop or the hyphen, type it into Characters to keep.",
    },
    {
      q: "Does it work with Turkish letters?",
      a: 'Yes. ç, ğ, ö, ş and ü become c, g, o, s and u, İ becomes I and ı becomes i. Many accent removers only strip marks and leave ı as it is, because it has no mark to strip. The <a href="/tr/turkce-karakter-temizleme/" hreflang="tr">Turkish page</a> uses the same engine and can also repair garbled Turkish text.',
    },
    {
      q: "How do I remove special characters in Excel?",
      a: "In Excel for Microsoft 365, =REGEXREPLACE(A2,\"[^A-Za-z0-9 ]\",\"\") removes everything except English letters, digits and spaces. It deletes accented letters instead of converting them, so for text with accents, clean it here and paste it back.",
    },
    {
      q: "Is the text I paste uploaded or saved?",
      a: "No. The cleaning runs in JavaScript inside this tab, and the page never sends or stores your text. It only remembers the options and the keep list, in this browser. Page views are counted with Cloudflare Web Analytics, which never sees what you type.",
    },
  ],
};
enSpecial.jsonLd = [toolPage("en", enSpecial, specials), faqLd(enSpecial.faq)];

const trSpecial = {
  kind: "tool",
  tool: "special",
  script: "remove-special-characters.js",
  lang: "tr",
  path: specials.tr.path,
  alternates: pair(specials),
  og: "turkce-karakter-temizleme",
  title: "Türkçe Karakter Temizleme: İngilizce Karaktere Çevir",
  ogTitle: "Türkçe karakter temizleme",
  description: "Türkçe karakterleri İngilizce karakterlere çevir: ç, ğ, ı, ö, ş ve ü harfleri c, g, i, o, s ve u olur. Özel karakterleri sil, Ã¼ gibi bozuk harfleri düzelt.",
  h1: "Türkçe karakterleri İngilizce karakterlere çevir",
  lede: "Metni yapıştır; ç, ğ, ı, ö, ş ve ü harfleri hemen c, g, i, o, s ve u olur, İ de I olur. İstersen noktalama işaretlerini ve sembolleri silebilir, Ã¼ ya da Ä± gibi bozuk görünen harfleri düzeltebilirsin. Yapıştırdığın metin bu sekmeden çıkmaz.",
  ui: {
    toolLabel: "Türkçe karakter temizleyici",
    input: "Metin",
    paste: "Panodan yapıştır",
    clear: "Temizle",
    placeholder: "Türkçe karakterli metni yaz ya da yapıştır.",
    output: "Temizlenmiş metin",
    outPlaceholder: "Cigdem Isik'in siiri",
    copy: "Metni kopyala",
    copied: "Kopyalandı",
    zero: "0 harf çevrildi · 0 karakter",
    options: "Seçenekler",
    reset: "Varsayılanlara dön",
    keep: "Silinmeyecek karakterler",
    keepPh: "@ . - _",
    keepHint: "Özel karakterleri silerken kalmasını istediklerin; e-posta adresleri için @ ve nokta gibi. Aradaki boşluklar sayılmaz.",
    noscript: "Bu araç JavaScript ister. Elle yapmak için Word'de Ctrl+H ile Bul ve Değiştir'i aç; ç yerine c, ğ yerine g, ı yerine i, ö yerine o, ş yerine s, ü yerine u yazdır, büyük harfler için de tekrarla.",
    messages: specialMessages.tr,
  },
  options: [
    { key: "accents", label: "Türkçe harfleri çevir", hint: "ç, ğ, ı, ö, ş, ü yerine c, g, i, o, s, u; İ yerine I. â, î, û ve é gibi şapkalı ya da aksanlı harfler de sadeleşir.", default: true },
    { key: "repair", label: "Bozuk görünen harfleri düzelt", hint: "Ã¼, Ä±, ÅŸ, Ý ya da &#305; gibi yanlış kodlamayla bozulmuş harfleri önce doğru Türkçe harfe döndürür.", default: false },
    { key: "symbols", label: "Özel karakterleri sil", hint: "Noktalama işaretleri, semboller, emojiler ve görünmez karakterler gider; harf, rakam ve boşluk kalır.", default: false },
    { key: "space", label: "Silinenlerin yerine boşluk koy", hint: "bir/iki, biriki yerine bir iki olur. Kesme işareti yine boşluksuz gider: İstanbul'da, Istanbulda olur.", default: false },
    { key: "spaces", label: "Fazla boşlukları sil", hint: "Kelimeler arasında tek boşluk kalır, satır başındaki ve sonundaki boşluklar gider. Satırlar korunur.", default: false },
    { key: "lowercase", label: "Küçük harfe çevir", hint: "Türkçe kurala göre küçültür: IŞIK önce ışık, sonra isik olur.", default: false },
  ],
  sourceLabel: "Kaynak",
  sections: [
    {
      id: "harfler",
      title: "Hangi harf neye dönüşür?",
      paragraphs: [
        "Türk alfabesindeki ç, ğ, ı, ö, ş ve ü harflerinin İngiliz alfabesinde karşılığı yok. Araç her birini en yakın Latin harfine çevirir, büyük harf büyük kalır. Noktalı İ, I olur; noktasız ı ise i olur.",
        "Küçük harfe çevir açıksa harfler önce Türkçe kurala göre küçülür, yani I harfi ı, İ harfi i olur, sonra çevrilir. Böylece IŞIK isik, İZMİR izmir olur. Şapkalı harfler de sadeleşir: hâlâ hala, kâr kar olur.",
      ],
      html: trLetterTable,
    },
    {
      id: "bozuk",
      title: "Bozuk görünen Türkçe karakterleri düzeltme",
      paragraphs: [
        "Ã¼, Ä±, ÅŸ ya da Ä° gibi karakterler, UTF-8 ile kaydedilmiş bir metnin Windows-1254 ya da Windows-1252 olarak açıldığını gösterir. UTF-8'de ü harfi iki bayttır; eski kodlama bu iki baytı iki ayrı karakter sanır ve ü yerine Ã¼ görünür. Tersi de olur: Windows-1254 ile kaydedilmiş bir dosya Latin-1 olarak açılınca İ yerine Ý, ş yerine þ, ı yerine ý çıkar.",
        "Bozuk görünen harfleri düzelt seçeneği bu iki hatayı geri alır. İki kez bozulmuş metni (ÃƒÂ¼ gibi) ve &amp;#305; gibi HTML karakter kodlarını da harfe çevirir. Türkçe harfleri çevir kapalıysa sonuç doğru yazılmış Türkçe metindir: BaÅŸÄ±mÄ±n aÄŸrÄ±sÄ± artÄ±yor, Başımın ağrısı artıyor olur. Ý, Þ, ý, þ, Ð ve ð harflerini de Türkçe karşılıklarına çevirdiği için İzlandaca gibi bu harfleri gerçekten kullanan bir metinde bu seçeneği kapalı tut.",
        `Harflerin yerinde � ya da ? görünüyorsa asıl harf kaydedilirken kaybolmuştur, hiçbir araç geri getiremez. Excel'de bozuk açılan bir CSV dosyasında metni sonradan düzeltmek yerine dosyayı doğru kodlamayla aç: Veri sekmesinde ${a(SPECIAL_SRC.csv, "Metinden/CSV'den")} seçeneğine tıkla, dosyayı seç ve önizlemede dosya kaynağı olarak 65001: Unicode (UTF-8) seç.`,
      ],
    },
    {
      id: "excel",
      title: "Excel'de Türkçe karakterleri İngilizce karakterlere çevirme",
      paragraphs: [
        `Excel'de bu işi tek başına yapan bir fonksiyon yok, ama ${a(SPECIAL_SRC.substitute.tr, "YERİNEKOY")} iç içe yazılınca her harfi sırayla değiştirir. A2 hücresindeki metin için:`,
        c('=YERİNEKOY(YERİNEKOY(YERİNEKOY(YERİNEKOY(YERİNEKOY(YERİNEKOY(YERİNEKOY(YERİNEKOY(YERİNEKOY(YERİNEKOY(YERİNEKOY(YERİNEKOY(A2;"ç";"c");"Ç";"C");"ğ";"g");"Ğ";"G");"ı";"i");"İ";"I");"ö";"o");"Ö";"O");"ş";"s");"Ş";"S");"ü";"u");"Ü";"U")'),
        `YERİNEKOY büyük ve küçük harfi ayrı tuttuğu için her harf iki kez geçer. Formülü aşağı sürükleyince bütün sütun çevrilir. Sonucu formülsüz saklamak için kopyala, ${k("Ctrl", "Alt", "V")} ile Özel Yapıştır'ı aç ve yalnızca değerleri yapıştır. Sütun uzunsa ya da özel karakterler de gidecekse metni buraya yapıştırıp geri kopyalamak daha hızlıdır.`,
      ],
    },
    {
      id: "nerede",
      title: "Türkçe karakterler nerede sorun çıkarır?",
      paragraphs: [
        "Dosya ve klasör adlarında, başka sistemlere aktarılan CSV dosyalarında ve web adreslerinde Türkçe harfler hâlâ sorun çıkarabilir: dosyayı farklı bir kodlamayla okuyan program adları ve metni bozuk gösterir. Bu yüzden kullanıcı adları, dosya adları ve kodlar çoğu zaman Türkçe karaktersiz yazılır.",
        `SMS'te de fark eder. ş, ğ, ı ve İ, GSM'in temel 7 bitlik alfabesinde yok (${a(SPECIAL_SRC.gsm, "3GPP TS 23.038")}). Bu harflerden biri geçen mesaj ya Türkçe dil tablosuyla ya da UCS-2 ile kodlanır; UCS-2'de tek bir SMS 160 yerine 70 karakter taşır.`,
        `Bir başlığı web adresine çevireceksen <a href="/slug-generator/" hreflang="en">slug oluşturucu</a> harfleri aynı şekilde sadeleştirir, kelimeleri de tireyle birleştirir; sayfa İngilizce.`,
      ],
    },
  ],
  faqTitle: "Sık sorulanlar",
  faq: [
    {
      q: "Türkçe karakterleri İngilizce karakterlere nasıl çeviririm?",
      a: "Metni yukarıdaki kutuya yapıştır; ç, ğ, ı, ö, ş ve ü harfleri hemen c, g, i, o, s ve u olur. Metni kopyala'ya basıp istediğin yere yapıştır. Word'de aynı işi Ctrl+H ile açılan Bul ve Değiştir'le her harf için ayrı ayrı yapabilirsin.",
    },
    {
      q: "Türkçe karakterler silinince İ ve ı ne olur?",
      a: "İ harfi I, ı harfi i olur. Noktalı i ve noktasız I İngiliz alfabesinde de olduğu için değişmez. Küçük harfe çevir açıksa Türkçe kural kullanılır, IŞIK isik olur.",
    },
    {
      q: "Türkçe karaktersiz metni Türkçe karakterli yapabilir miyim?",
      a: "Bu sayfada hayır, araç tek yönde çalışır. Türkçe karaktersiz bir kelimenin birden fazla doğru karşılığı olabilir: aci hem acı hem açı, yasa hem yasa hem yaşa olabilir. Doğrusunu seçmek için sözlük ve cümlenin bağlamı gerekir, bu yüzden otomatik araçlar her zaman doğru harfi bulamaz.",
    },
    {
      q: "Ã¼, Ä± gibi bozuk karakterleri nasıl düzeltirim?",
      a: "Bozuk görünen harfleri düzelt seçeneğini aç, Türkçe harfleri çevir seçeneğini kapat; Ã¼ yeniden ü, Ä± yeniden ı olur. Bu karakterler UTF-8 metnin yanlış kodlamayla açıldığını gösterir. Harflerin yerinde � ya da ? varsa harf kaybolmuştur, düzeltilemez.",
    },
    {
      q: "Özel karakterleri nasıl silerim?",
      a: "Özel karakterleri sil seçeneğini aç: noktalama işaretleri, semboller, emojiler ve görünmez karakterler silinir; harfler, rakamlar ve boşluklar kalır. Kalmasını istediğin karakterleri, örneğin @ ve noktayı, Silinmeyecek karakterler kutusuna yaz.",
    },
    {
      q: "Yapıştırdığım metin bir yere gönderiliyor mu?",
      a: "Hayır. Temizleme bu sekmedeki JavaScript ile yapılır; sayfa metni hiçbir yere göndermez, saklamaz. Yalnızca seçenekleri ve silinmeyecek karakterleri bu tarayıcıda hatırlar. Sayfa görüntülemeleri Cloudflare Web Analytics ile sayılır, metnini görmez.",
    },
  ],
};
trSpecial.jsonLd = [toolPage("tr", trSpecial, specials), faqLd(trSpecial.faq)];

const counters = TOOLS[15];
const COUNT_SRC = {
  uax29: "https://www.unicode.org/reports/tr29/",
  segmenter: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter",
  brysbaert: "https://doi.org/10.1016/j.jml.2019.104047",
  docs: "https://support.google.com/docs/answer/39003?hl=tr",
  docsKeys: "https://support.google.com/docs/answer/179738?hl=tr",
  word: "https://support.microsoft.com/tr-tr/office/s%C3%B6zc%C3%BCk-say%C4%B1s%C4%B1n%C4%B1-g%C3%B6sterme-3c9e6a11-a04d-43b4-977c-563a0e0d5da3",
};

const trCounter = {
  kind: "tool",
  tool: "counter",
  script: "karakter-sayaci.js",
  lang: "tr",
  path: counters.tr.path,
  og: "karakter-sayaci",
  title: "Karakter Sayacı ve Kelime Sayacı: Metni Anında Say",
  ogTitle: "Kelime ve karakter sayacı",
  description: "Metindeki kelime, karakter, boşluksuz karakter, harf, cümle ve paragraf sayısını yazarken gösterir, okuma süresini hesaplar. Metin cihazından çıkmaz.",
  h1: "Kelime ve karakter sayacı",
  lede: "Metni yaz ya da yapıştır; kelime, boşluklu ve boşluksuz karakter, harf, cümle ve paragraf sayısı yazdıkça güncellenir. Okuma süresi ve karakter sınırına kalan da yanında. İstanbul'da gibi kesme işaretli kelimeler tek kelime sayılır. Metnin bu sekmeden çıkmaz.",
  ui: {
    toolLabel: "Kelime ve karakter sayacı",
    input: "Metin",
    paste: "Panodan yapıştır",
    clear: "Temizle",
    placeholder: "Saymak istediğin metni yaz ya da yapıştır.",
    words: "Kelime",
    characters: "Karakter (boşluklu)",
    noSpaces: "Karakter (boşluksuz)",
    letters: "Harf",
    sentences: "Cümle",
    paragraphs: "Paragraf",
    reading: "Okuma süresi",
    wpm: "Okuma hızı (dakikada kelime)",
    wpmHint: "Boş bırakırsan dakikada 200 kelime.",
    limit: "Karakter sınırı",
    limitPh: "Yok",
    limitHint: "Bir sınır yazarsan kaç karakter kaldığını gösterir.",
    noscript: "Bu araç JavaScript ister. Word'de kelime sayısı alttaki durum çubuğunda görünür; Google Dokümanlar'da Araçlar menüsünden Kelime sayısı'nı seç.",
    messages: {
      seconds: "{s} sn",
      minutes: "{m} dk",
      minutesSeconds: "{m} dk {s} sn",
      left: "{n} karakter kaldı.",
      over: "Sınır {n} karakter aşıldı.",
      limitHint: "Bir sınır yazarsan kaç karakter kaldığını gösterir.",
      wpmHint: "Boş bırakırsan dakikada 200 kelime.",
      wpmRange: "{min} ile {max} arasında bir hız yaz; o zamana kadar 200 kullanılıyor.",
      selection: "Seçili kısım: {w} kelime, {c} karakter",
      pasted: "Panodan yapıştırıldı.",
      clipboardEmpty: "Panoda metin yok.",
      pasteDenied: "Tarayıcı panoya erişim izni vermedi. Kutuya tıklayıp Ctrl+V'ye bas (Mac'te Command+V).",
      pasteUnsupported: "Bu tarayıcı panoyu bir düğmeyle okuyamıyor. Kutuya tıklayıp Ctrl+V'ye bas (Mac'te Command+V).",
      cleared: "Temizlendi.",
    },
  },
  sourceLabel: "Kaynak",
  sections: [
    {
      id: "kelime",
      title: "Kelimeler nasıl sayılıyor?",
      paragraphs: [
        `Kelimeler, Unicode'un kelime sınırı kurallarıyla (${a(COUNT_SRC.uax29, "UAX #29")}) ayrılır. Bu işi tarayıcının kendi ${a(COUNT_SRC.segmenter, "Intl.Segmenter")} aracı yapar; araç yalnızca sonucu sayar. Boşluk, satır sonu ve noktalama kelimeleri birbirinden ayırır.`,
        "Kesme işareti kelimeyi bölmez: İstanbul'da, Ayşe'nin ve Işık’ın tek kelimedir; düz ' ile kıvrık ’ aynı sayılır. Arada boşluk olmadan tireyle bağlanan parçalar da tek kelimedir, yani e-posta ve 2026-12-01 birer kelime. İki boşluk arasında tek başına duran tire, emoji ve noktalama işaretleri kelime sayılmaz.",
        "Sayılar kelime sayılır, ondalık virgülü ya da binlik noktası sayıyı bölmez: 3,14 ve 1.000 birer kelime. #etiket ve @kişi yazımlarında işaret sayılmaz, arkasındaki kelime sayılır. Japonca ve Çince gibi kelimeler arasında boşluk bırakmayan dillerde kelimeleri tarayıcının sözlüğü belirler.",
      ],
    },
    {
      id: "karakter",
      title: "Karakter, boşluksuz karakter ve harf",
      paragraphs: [
        "Karakter, ekranda tek bir işaret olarak gördüğün şeydir. Unicode buna grafem kümesi der. Anne, baba ve çocuktan oluşan aile emojisi beş kod noktasıdır, bayrak emojileri iki; ayrı bir şapka işaretiyle yazılmış â da iki. Ekranda tek işaret oldukları için her biri bir karakter sayılır.",
        "Boşluklu sayıma boşluklar, sekmeler ve satır sonları dahildir. Windows'un iki kod noktalı satır sonu da tek karakterdir. Boşluksuz sayımda bunların hiçbiri yoktur. Harf sayısına yalnızca harfler girer: ç, ğ, ı, İ, ö, ş ve ü birer harftir; rakamlar, noktalama ve emojiler harf değildir.",
        "Başka araçlar karakteri farklı birimle sayabilir. JavaScript'teki length özelliği UTF-16 birimlerini sayar ve aile emojisini 8 karakter bulur. Bir sitenin sınırına takılıyorsan farkın sebebi çoğu zaman emojiler ve özel karakterlerdir.",
      ],
    },
    {
      id: "cumle",
      title: "Cümle ve paragraf sayısı",
      paragraphs: [
        "Cümleler de UAX #29'un cümle sınırı kurallarıyla bulunur: nokta, soru işareti ya da ünlemden sonra boşluk ve yeni bir cümle başlıyorsa sayı artar. 3.15 gibi sayılardaki nokta ve küçük harfle devam eden üç nokta cümleyi bölmez. Kural kısaltmaları tanımaz, bu yüzden Dr. Ahmet geldi iki cümle sayılır.",
        "Paragraf, içinde yazı olan her satırdır. Word'den kopyalanan metinde her paragraf ayrı bir satırdır. Boş satırlar paragraf sayılmaz.",
      ],
    },
    {
      id: "okuma",
      title: "Okuma süresi neye göre hesaplanıyor?",
      paragraphs: [
        "Okuma süresi, kelime sayısının okuma hızına bölünmesiyle bulunur. Varsayılan hız dakikada 200 kelimedir. Bu bir ölçüm değil, yuvarlak bir varsayım; kendi hızını ya da kitlenin hızını biliyorsan alana yazabilirsin, sayfa bu tarayıcıda hatırlar.",
        `${a(COUNT_SRC.brysbaert, "Brysbaert'in 2019'daki meta-analizine")} göre yetişkinler İngilizce kurgu dışı metni sessiz okurken dakikada ortalama 238, romanı 260 kelime okuyor; sesli okumada ortalama 183. Analiz Türkçe için ayrı bir ortalama vermiyor, ama Türkçe gibi edat yerine ek kullanan dillerin aynı içeriği daha az kelimeyle anlattığını ve bu dillerde dakikadaki kelime sayısının daha düşük çıkabileceğini belirtiyor. 200, bu yüzden İngilizce ortalamanın biraz altında seçildi.`,
      ],
    },
    {
      id: "word",
      title: "Word ve Google Dokümanlar'da kelime sayısı",
      paragraphs: [
        "Programlar kelimeyi kendi kuralıyla sayar, bu yüzden aynı metin için sayılar birkaç kelime farklı çıkabilir. Tireli kelimeler, sayılar ve tek başına duran işaretler bu farkı yaratabilir.",
      ],
      rows: [
        {
          app: "Word",
          lines: [
            "Kelime sayısı alttaki durum çubuğunda görünür. Metnin bir kısmını seçersen hem seçimin hem belgenin tamamının sayısı gösterilir.",
            "Mac'te durum çubuğundaki sayıya tıklayınca karakter, satır ve paragraf sayısıyla Sözcük Sayımı kutusu açılır. Web için Word'de sayı pencerenin altındadır.",
          ],
          sources: [["Sözcük sayısını gösterme", COUNT_SRC.word]],
        },
        {
          app: "Google Dokümanlar",
          lines: [
            `Araçlar menüsünden Kelime sayısı'nı seç ya da ${k("Ctrl", "Shift", "C")} tuşlarına bas (Mac'te ${k("Command", "Shift", "C")}). Kutuda sayfa, kelime, karakter ve boşluksuz karakter sayısı yazar.`,
            "Bir bölüm seçmediysen üstbilgi, altbilgi ve dipnotlar sayıma girmez.",
          ],
          sources: [
            ["Kelime sayısını görme", COUNT_SRC.docs],
            ["Klavye kısayolları", COUNT_SRC.docsKeys],
          ],
        },
      ],
      note: "Menü yolları ve kısayollar 1 Aralık 2026'da yardım sayfalarından kontrol edildi.",
    },
  ],
  faqTitle: "Sık sorulanlar",
  faq: [
    {
      q: "Metnin kelime sayısını nasıl bulurum?",
      a: "Metni yukarıdaki kutuya yaz ya da yapıştır. Kelime sayısı en üstte, karakter, harf, cümle ve paragraf sayısı onun altında yazdıkça güncellenir. Bir kısmını seçersen seçili kısmın kelime ve karakter sayısı da gösterilir.",
    },
    {
      q: "Karakter sayısına boşluklar dahil mi?",
      a: "İki sayı da var. Karakter (boşluklu) boşlukları, sekmeleri ve satır sonlarını da sayar; Karakter (boşluksuz) bunları dışarıda bırakır.",
    },
    {
      q: "İstanbul'da gibi kesme işaretli kelimeler kaç kelime sayılır?",
      a: "Bir kelime. Kesme işareti, düz ' de olsa kıvrık ’ de olsa kelimeyi bölmez. e-posta gibi boşluksuz tireli yazımlar da tek kelimedir.",
    },
    {
      q: "Emoji kaç karakter sayılır?",
      a: "Ekranda tek görünen her emoji bir karakterdir; birkaç kod noktasından oluşan aile emojisi ve bayraklar da. Emojiler kelime ya da harf sayılmaz. Bazı siteler emojiyi iki ya da daha çok karakter sayabilir.",
    },
    {
      q: "Word'deki kelime sayısı neden farklı çıkıyor?",
      a: "Her program kelimeyi kendi kuralıyla ayırır. Tireli kelimeler, sayılar ve tek başına duran işaretler sonucu birkaç kelime değiştirebilir. Bu sayacın kuralları yukarıda tek tek yazıyor.",
    },
    {
      q: "Yazdığım metin bir yere gönderiliyor mu?",
      a: "Hayır. Sayım bu sekmedeki JavaScript ile yapılır; sayfa metni hiçbir yere göndermez, saklamaz. Yalnızca okuma hızını ve karakter sınırını bu tarayıcıda hatırlar. Sayfa görüntülemeleri Cloudflare Web Analytics ile sayılır, metnini görmez.",
    },
  ],
};
trCounter.jsonLd = [toolPage("tr", trCounter, counters), faqLd(trCounter.faq)];

const frequencies = TOOLS[16];
const FREQ_SRC = {
  uax29: "https://www.unicode.org/reports/tr29/",
  segmenter: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter",
  spam: "https://developers.google.com/search/docs/essentials/spam-policies#keyword-stuffing",
  excel: "https://learn.microsoft.com/en-us/office/troubleshoot/excel/formulas-to-count-occurrences-in-excel",
  counter: "https://docs.python.org/3/library/collections.html#collections.Counter",
};
const stopwordList = `<p class="stopwords mono">${[...STOPWORDS].join(", ")}</p>`;

const enFrequency = {
  kind: "tool",
  tool: "frequency",
  script: "word-frequency-counter.js",
  lang: "en",
  path: frequencies.en.path,
  og: "word-frequency-counter",
  title: "Word Frequency Counter: Count Repeated Words and Phrases",
  ogTitle: "Word frequency counter",
  description: "Paste text and see each word ranked by how often it appears, with counts and percentages. Count two- and three-word phrases, skip stop words, export CSV.",
  h1: "Count how often each word appears in a text",
  lede: "Paste text and every word is ranked by how often it appears, with its count and its share of all words. Switch to two- or three-word phrases, leave out common words like the and of, then copy the table or download it as CSV. Nothing you paste leaves this tab.",
  ui: {
    toolLabel: "Word frequency counter",
    size: "Count",
    sizes: [
      ["1", "Words"],
      ["2", "2-word phrases"],
      ["3", "3-word phrases"],
    ],
    min: "Minimum length",
    minPh: "1",
    minHint: "In characters. Shorter words are left out.",
    input: "Text",
    paste: "Paste from clipboard",
    clear: "Clear",
    placeholder: "Type or paste the text to analyse.",
    output: "Frequency",
    copy: "Copy table",
    copied: "Copied",
    csv: "Download CSV",
    rank: "Rank",
    word: "Word",
    phrase: "Phrase",
    count: "Count",
    share: "Percent",
    empty: "The ranked words appear here.",
    zero: "0 words · 0 unique",
    options: "Options",
    reset: "Reset options",
    noscript: "This tool needs JavaScript. In Python, collections.Counter(re.findall(r\"[\\w']+\", text.lower())).most_common(20) lists the 20 most common words.",
    messages: {
      words: ["word", "words"],
      unique: "{n} unique",
      uniquePhrases: ["phrase", "phrases"],
      shown: "showing the top {n}",
      word: "Word",
      phrase: "Phrase",
      pasted: "Pasted from the clipboard.",
      clipboardEmpty: "The clipboard has no text.",
      pasteDenied: "The browser did not allow clipboard access. Click the box and press Ctrl+V (Command+V on a Mac).",
      pasteUnsupported: "This browser cannot read the clipboard from a button. Click the box and press Ctrl+V (Command+V on a Mac).",
      cleared: "Cleared.",
      nothingToCopy: "Nothing to copy yet. Paste some text first.",
      copied: "{n} rows copied. Paste them into a spreadsheet.",
      copyFailed: "Copying failed. Try Download CSV instead.",
      downloaded: "CSV downloaded.",
      csvHeader: ["Rank", "Word", "Count", "Percent"],
      csvHeaderPhrase: ["Rank", "Phrase", "Count", "Percent"],
    },
  },
  options: [
    { key: "ignoreCase", label: "Ignore case", hint: "The, THE and the count as one word.", default: true },
    { key: "stopwords", label: "Leave out stop words", hint: "Skips common English words such as the, and, of and it's.", default: false },
    { key: "numbers", label: "Count numbers", hint: "Off leaves out words with no letters, such as 2026 or 3.14.", default: true },
    { key: "turkish", label: "Turkish casing", hint: "Lowercases I to ı and İ to i, so IŞIK and ışık match.", default: false },
  ],
  sourceLabel: "Sources",
  sections: [
    {
      id: "how",
      title: "How words are counted",
      paragraphs: [
        `Words are split at the ${a(FREQ_SRC.uax29, "Unicode word boundaries (UAX #29)")} that the browser's ${a(FREQ_SRC.segmenter, "Intl.Segmenter")} finds, so the tool works for any language that puts spaces between words. Punctuation, emoji and symbols are not words; #tag counts as tag.`,
        "An apostrophe inside a word keeps it whole, so don't and it's are one word each, and a curly ’ counts the same as a straight '. Parts joined by a hyphen with no space count as one word, as in well-known or 2026-12-01. Numbers count as words unless Count numbers is off.",
        "With Ignore case on, the list shows each word in lowercase. English rules lowercase I to i; Turkish text needs Turkish casing, where I becomes ı and İ becomes i, or IŞIK and ışık end up as two different words.",
      ],
    },
    {
      id: "phrases",
      title: "Phrases, stop words and percentages",
      paragraphs: [
        "2-word and 3-word phrases are runs of consecutive words inside one sentence. A phrase never crosses a full stop, so the end of one sentence and the start of the next do not form a phrase.",
        `Percent is the count divided by all words in the text, or by all phrases of that length, before any filter. This is what SEO tools call keyword density. There is no target value to aim for: ${a(FREQ_SRC.spam, "Google's spam policies")} name keyword stuffing, repeating words unnaturally to rank, as spam.`,
        `Leave out stop words skips the ${STOPWORDS.size} common English words below. For phrases it drops those that start or end with one, like of the or the cat, and keeps those with one in the middle, like end of road.`,
      ],
      html: stopwordList,
    },
    {
      id: "code",
      title: "Word frequency in Excel and Python",
      paragraphs: ["For text that is already in a spreadsheet or a program."],
      rows: [
        {
          app: "Excel",
          lines: [
            `${c('=(LEN(A2)-LEN(SUBSTITUTE(LOWER(A2),"cat","")))/LEN("cat")')} counts how often cat appears in cell A2, in any case.`,
            "It counts the letters inside longer words too, so category adds one. Excel has no function that ranks every word in a text.",
          ],
          sources: [["Formulas to count occurrences in Excel", FREQ_SRC.excel]],
        },
        {
          app: "Python",
          lines: [
            `${c("collections.Counter(re.findall(r\"[\\w']+\", text.lower())).most_common(20)")} lists the 20 most common words with their counts.`,
            `${c("[\\w']+")} keeps apostrophes inside words but splits at hyphens, so well-known becomes two words.`,
          ],
          sources: [["Python docs: collections.Counter", FREQ_SRC.counter]],
        },
      ],
      note: "Each line was run and checked against the vendor's documentation on 1 December 2026.",
    },
  ],
  faqTitle: "Questions",
  faq: [
    {
      q: "How do I count how many times each word appears in a text?",
      a: "Paste the text into the box. The table lists every word with the number of times it appears, the most frequent first, and updates as you type. Copy table puts the whole list on your clipboard.",
    },
    {
      q: "What is keyword density?",
      a: "The share of all words that one word or phrase takes up: its count divided by the total number of words, times 100. A word that appears 5 times in a 250-word text has a density of 2%. The Percent column shows this for every word.",
    },
    {
      q: "Are The and the counted as the same word?",
      a: "Yes, while Ignore case is on, which is the default. Turn it off to count The, THE and the separately.",
    },
    {
      q: "Can I count phrases instead of single words?",
      a: "Yes. Choose 2-word phrases or 3-word phrases above the text box. Phrases stay inside one sentence, and with Leave out stop words on, phrases that start or end with words like the or of are skipped.",
    },
    {
      q: "How do I get the list into Excel or Google Sheets?",
      a: "Copy table copies every row, not only the ones shown, with tabs between the columns; paste it into a sheet and each column lands in its own cell. Download CSV saves the same table as a file.",
    },
    {
      q: "Is the text I paste uploaded or saved?",
      a: "No. The counting runs in JavaScript inside this tab, and the page never sends or stores your text. It only remembers the options, in this browser. Page views are counted with Cloudflare Web Analytics, which never sees what you type.",
    },
  ],
};
enFrequency.jsonLd = [toolPage("en", enFrequency, frequencies), faqLd(enFrequency.faq)];

const yuzde = TOOLS.find((t) => t.id === "yuzde-hesaplama");
const PCT_SRC = {
  excel: "https://support.microsoft.com/tr-tr/excel/calculate-percentages",
};

/** Every cell is exact (whole or ,5), so the table needs no rounding note. */
function percentTable() {
  const nums = [100, 250, 1000, 5000];
  const fmt = (n) => n.toLocaleString("tr-TR", { maximumFractionDigits: 2 });
  const head = nums.map((n) => `<th scope="col" class="n">${fmt(n)}</th>`).join("");
  const rows = [1, 5, 10, 15, 20, 25, 30, 50, 75]
    .map((p) => `<tr><th scope="row" class="n">%${p}</th>${nums.map((n) => `<td class="n">${fmt((n * p) / 100)}</td>`).join("")}</tr>`)
    .join("");
  return `<div class="found-wrap hol-table"><table class="found"><caption>Bir sayının yüzdesi: satırdaki yüzde, sütundaki sayıya uygulanmış.</caption><thead><tr><th scope="col" class="n">Yüzde</th>${head}</tr></thead><tbody>${rows}</tbody></table></div>`;
}

const trYuzde = {
  kind: "tool",
  tool: "yuzde",
  script: "yuzde-hesaplama.js",
  lang: "tr",
  path: yuzde.tr.path,
  og: "yuzde-hesaplama",
  title: "Yüzde hesaplama: formül, örnekler, artış ve indirim",
  ogTitle: "Yüzde hesaplama",
  description: "Bir sayının yüzdesini, yüzde kaç ettiğini, artış ve azalışı, indirimli fiyatı hesapla. Maaş zammı, peşinat ve %10, %20 için çözülmüş örnekler var.",
  h1: "Yüzde hesaplama nasıl yapılır?",
  lede: "Bir sayının yüzdesini bulmak için sayıyı yüzdeyle çarpıp 100'e bölersin: 200'ün %15'i 200 × 15 ÷ 100 = 30 eder. Bir sayının ötekinin yüzde kaçı olduğunu bulmak için bölüp 100 ile çarparsın: 30 ÷ 200 × 100 = %15. Aşağıdaki hesaplayıcılar artışı, azalışı ve indirimi de hesaplar, her sonucun altına formülü yazar. Yazdığın sayılar hiçbir yere gönderilmez.",
  ui: {
    toolLabel: "Yüzde hesaplama",
    barHint: "Sorduğun soruya uyan kutuyu doldur, sonuç yazdıkça çıkar.",
    digits: "Ondalık basamak",
    dirLabel: "İndirim mi zam mı?",
    dirs: [
      ["indirim", "İndirim"],
      ["zam", "Zam"],
    ],
    formula: "Hesap",
    rowLabels: { diff: "Fark", amount: "İndirim tutarı" },
    cards: [
      {
        id: "oran",
        title: "Bir sayının yüzdesi",
        question: "Örnek: 200'ün %15'i kaçtır?",
        a: { label: "Sayı", ph: "Örneğin 200", signed: true },
        b: { label: "Yüzde (%)", ph: "Örneğin 15", signed: true },
        result: "Sonuç",
      },
      {
        id: "kaci",
        title: "Bir sayı ötekinin yüzde kaçı?",
        question: "Örnek: 30, 200'ün yüzde kaçıdır?",
        a: { label: "Sayı", ph: "Örneğin 30", signed: true },
        b: { label: "Bütün", ph: "Örneğin 200", signed: true },
        result: "Yüzde",
      },
      {
        id: "degisim",
        title: "Yüzde artış ve azalış",
        question: "Örnek: 80 TL'den 100 TL'ye çıkan fiyat yüzde kaç arttı?",
        a: { label: "Eski değer", ph: "Örneğin 80", signed: true },
        b: { label: "Yeni değer", ph: "Örneğin 100", signed: true },
        result: "Değişim",
        rows: ["diff"],
      },
      {
        id: "fiyat",
        title: "İndirimli ya da zamlı fiyat",
        question: "Örnek: 1.200 TL'lik ürüne %15 indirim yapılınca kaç TL olur?",
        dir: true,
        a: { label: "Fiyat", ph: "Örneğin 1.200" },
        b: { label: "İndirim (%)", ph: "Örneğin 15" },
        result: "İndirimli fiyat",
        rows: ["amount"],
      },
      {
        id: "once",
        title: "İndirimden ya da zamdan önceki fiyat",
        question: "Örnek: %20 zamla 1.200 TL olan ürün zamdan önce kaç TL'ydi?",
        dir: true,
        a: { label: "İndirimli fiyat", ph: "Örneğin 1.020" },
        b: { label: "İndirim (%)", ph: "Örneğin 15" },
        result: "İndirimden önceki fiyat",
        rows: ["amount"],
      },
    ],
    noscript: "Bu hesaplayıcı JavaScript ister. Elle hesaplamak için: bir sayının yüzdesi Sayı × Yüzde ÷ 100 (200 × 15 ÷ 100 = 30), bir sayının ötekinin yüzde kaçı olduğu Sayı ÷ Bütün × 100 (30 ÷ 200 × 100 = 15).",
    messages: {
      labels: {
        fiyat: {
          indirim: { a: "Fiyat", b: "İndirim (%)", result: "İndirimli fiyat", amount: "İndirim tutarı" },
          zam: { a: "Fiyat", b: "Zam (%)", result: "Zamlı fiyat", amount: "Zam tutarı" },
        },
        once: {
          indirim: { a: "İndirimli fiyat", b: "İndirim (%)", result: "İndirimden önceki fiyat", amount: "Yapılan indirim" },
          zam: { a: "Zamlı fiyat", b: "Zam (%)", result: "Zamdan önceki fiyat", amount: "Yapılan zam" },
        },
      },
      rules: {
        oran: "Sonuç = Sayı × Yüzde ÷ 100",
        kaci: "Yüzde = Sayı ÷ Bütün × 100",
        degisim: "Değişim = (Yeni - Eski) ÷ Eski × 100",
        fiyat: {
          indirim: "İndirimli fiyat = Fiyat - Fiyat × İndirim ÷ 100",
          zam: "Zamlı fiyat = Fiyat + Fiyat × Zam ÷ 100",
        },
        once: {
          indirim: "Eski fiyat = İndirimli fiyat ÷ (1 - İndirim ÷ 100)",
          zam: "Eski fiyat = Zamlı fiyat ÷ (1 + Zam ÷ 100)",
        },
      },
      steps: {
        oran: "{a} × {b} ÷ 100 {eq} {r}",
        kaci: "{a} ÷ {b} × 100 {eq} {r}",
        degisim: "({b} - {a}) ÷ {a} × 100 {eq} {r}",
        degisimNeg: "({b} - {a}) ÷ {abs} × 100 {eq} {r}",
        fiyat: {
          indirim: "{a} × {b} ÷ 100 {eqA} {amount} indirim, {a} - {amount} {eq} {r}",
          zam: "{a} × {b} ÷ 100 {eqA} {amount} zam, {a} + {amount} {eq} {r}",
        },
        once: "{a} ÷ {factor} {eq} {r}",
      },
      up: "Artış",
      down: "Azalış",
      same: "Değişim yok",
      negativeNote: "Eski değer eksi olduğu için mutlak değerine bölündü; böylece artış artı, azalış eksi çıkar.",
      rounded: "Sonuç virgülden sonra {n} basamağa yuvarlandı.",
      roundedInt: "Sonuç tam sayıya yuvarlandı.",
      errors: {
        bad: "Sayıyı 1.250,75 ya da -12,5 gibi yaz: ondalık için virgül, binlik için nokta.",
        zeroWhole: "Bütün 0 olunca yüzde hesaplanamaz, çünkü sıfıra bölme tanımsızdır.",
        zeroFrom: "Eski değer 0 olunca yüzde değişim hesaplanamaz, çünkü sıfıra bölme tanımsızdır.",
        negativePrice: "Fiyat eksi olamaz.",
        negativeRate: "Oranı eksi yazma; indirim mi zam mı olduğunu üstteki düğmeden seç.",
        over100: "İndirim %100'den büyük olamaz.",
        full: "%100 indirimle fiyat 0 olur, 0 TL'den eski fiyat bulunamaz.",
        mode: "",
      },
    },
  },
  sections: [
    {
      id: "formuller",
      title: "Yüzde hesaplama formülleri",
      paragraphs: [
        "Yüzde, bir sayının 100 parça üzerinden kaç parçaya denk geldiğini söyler: %15, 15 ÷ 100 yani 0,15 demektir. Bütün yüzde hesapları bu fikirden çıkar. Hangi formülü kullanacağın neyi aradığına bağlı.",
        "<strong>Bir sayının yüzdesi:</strong> Sayı × Yüzde ÷ 100. 1.250 TL'nin %8'i 1.250 × 8 ÷ 100 = 100 TL eder.",
        "<strong>Bir sayı ötekinin yüzde kaçı:</strong> Sayı ÷ Bütün × 100. 40 soruluk sınavda 34 doğru yapan biri soruların 34 ÷ 40 × 100 = %85'ini bilmiştir.",
        "<strong>Yüzde değişim:</strong> (Yeni - Eski) ÷ Eski × 100. Sonuç artıysa artış, eksiyse azalıştır. Kirası 15.000 TL'den 18.000 TL'ye çıkan bir evde artış (18.000 - 15.000) ÷ 15.000 × 100 = %20'dir.",
        "<strong>İndirimli ya da zamlı fiyat:</strong> Fiyat × (100 - İndirim) ÷ 100. %25 indirimli 840 TL'lik ayakkabı 840 × 75 ÷ 100 = 630 TL olur. Zamda eksi yerine artı gelir: 630 TL'ye %10 zam, 630 × 110 ÷ 100 = 693 TL. 20+10 gibi üst üste iskontolar için <a href=\"/tr/indirim-hesaplama/\">indirim hesaplama</a> sayfası var.",
        "<strong>İndirimden ya da zamdan önceki fiyat:</strong> Yeni fiyat ÷ (1 - İndirim ÷ 100) ya da Yeni fiyat ÷ (1 + Zam ÷ 100). %20 zamla 1.200 TL olan ürün zamdan önce 1.200 ÷ 1,20 = 1.000 TL'ydi. Zamlı fiyattan %20'yi düşmek (1.200 - 240 = 960) yanlış sonuç verir, çünkü zam 1.200 TL'nin değil 1.000 TL'nin %20'siydi.",
      ],
    },
    {
      id: "ornekler",
      title: "Yüzde hesaplama örnekleri",
      paragraphs: [
        "Gündelik yüzde sorularının çoğu aynı üç formülle çözülür, zor olan hangisini seçeceğini bilmek. Aşağıda her sorunun yanında formülü ve sonucu var.",
        "<strong>Maaş zammı yüzde kaç?</strong> Net maaşın 42.000 TL'den 50.400 TL'ye çıktıysa (50.400 - 42.000) ÷ 42.000 × 100 = %20 zam almışsın. Zam oranı belliyse yeni maaşı bulmak için eski maaşı 1,20 ile çarparsın: 42.000 × 1,20 = 50.400 TL.",
        "<strong>Peşinat yüzdesi nasıl hesaplanır?</strong> Peşinatı fiyata böl, 100 ile çarp. 1.250.000 TL'lik araca 312.500 TL peşinat veriyorsan fiyatın 312.500 ÷ 1.250.000 × 100 = %25'ini peşin ödüyorsun. Kalan %75, yani 937.500 TL krediyle ya da taksitle ödenecek kısım.",
        "<strong>Kâr yüzdesi ile kâr marjı aynı şey değil.</strong> 400 TL'ye alıp 520 TL'ye sattığın üründe kâr 120 TL. Maliyete göre kâr oranı 120 ÷ 400 × 100 = %30, satış fiyatına göre kâr marjı ise 120 ÷ 520 × 100 ≈ %23,08. Pazarlıkta hangisinden söz ettiğini baştan söyle, yoksa karşındaki öbürünü anlayabilir.",
        'KDV de bir yüzde hesabıdır. Hariç fiyata KDV eklemek ya da dahil fiyattan KDV\'yi ayırmak için <a href="/tr/kdv-hesaplama/">KDV hesaplama</a> sayfasına bak.',
      ],
    },
    {
      id: "hazir",
      title: "Sık aranan yüzdelerin hazır sonuçları",
      paragraphs: [
        "Tabloda satırlar yüzdeyi, sütunlar sayıyı gösteriyor. 1.000'in %15'ini arıyorsan %15 satırıyla 1.000 sütununun kesiştiği hücreye bak: 150. Tabloda olmayan bir sayı için en üstteki ilk hesaplayıcıyı kullan.",
      ],
      html: percentTable(),
    },
    {
      id: "kafadan",
      title: "Kafadan basit yüzde hesaplama",
      paragraphs: [
        "%10'u bulmak için virgülü bir basamak sola kaydır: 350'nin %10'u 35. %1 için iki basamak kaydırırsın: 350'nin %1'i 3,5. %5, %10'un yarısıdır (17,5), %20 ise iki katı (70). %15 gerekiyorsa %10 ile %5'i toplarsın: 35 + 17,5 = 52,5.",
        "%50 yarı, %25 çeyrek, %75 dörtte üç demektir. 480'in %25'i 480 ÷ 4 = 120 eder.",
        "Bir de şu kolaylık var: X'in %Y'si ile Y'nin %X'i aynı sayıdır, çünkü ikisi de X × Y ÷ 100 eder. 50'nin %8'ini bulmak zor geliyorsa 8'in %50'sini al: 4.",
      ],
    },
    {
      id: "hatalar",
      title: "Sık yapılan yüzde hataları",
      paragraphs: [
        "Art arda gelen yüzdeler toplanmaz. %20 zamdan sonra yapılan %20 indirim fiyatı eski yerine getirmez: 100 TL önce 120 TL, sonra 120 × 0,80 = 96 TL olur. Üst üste iki %10 zam da %20 değil, 100 × 1,10 × 1,10 = 121 ile %21 eder.",
        "Yüzde ile yüzde puan aynı şey değildir. Faiz %40'tan %50'ye çıktıysa artış 10 puandır, ama yüzde olarak (50 - 40) ÷ 40 × 100 = %25'tir.",
        "Değişim her zaman eski değere göre ölçülür. 100'den 80'e düşen fiyat %20 azalmıştır; 80'den 100'e çıkmak ise %25 artıştır. Bu yüzden %20 düşen bir fiyatın eski yerine dönmesi için %25 artması gerekir.",
        "Hesaplayıcı ara adımları yuvarlamaz, sayıları tam kesir olarak tutar ve yalnızca ekrandaki sonucu seçtiğin ondalık basamağa yuvarlar. Atılan kısım yarım ya da daha büyükse son basamak bir artar; eksi sayılarda yuvarlama sıfırdan uzağa doğru yapılır. Sonuç yuvarlandıysa formülde = yerine ≈ yazar.",
      ],
    },
  ],
  faqTitle: "Sık sorulanlar",
  faq: [
    {
      q: "Yüzde hesaplama formülü nedir?",
      a: "Bir sayının yüzdesi için Sayı × Yüzde ÷ 100, bir sayının ötekinin yüzde kaçı olduğunu bulmak için Sayı ÷ Bütün × 100, yüzde değişim için (Yeni - Eski) ÷ Eski × 100. 200'ün %15'i 30'dur; tersinden bakınca 30 da 200'ün %15'idir.",
    },
    {
      q: "Bir sayının %10'u nasıl hesaplanır?",
      a: "Sayıyı 10'a böl, ya da virgülü bir basamak sola kaydır: 350'nin %10'u 35, 1.250'nin %10'u 125. %10'u bulduktan sonra %5 onun yarısı, %20 iki katıdır.",
    },
    {
      q: "Bir sayının %20'si nasıl hesaplanır?",
      a: "Sayıyı 20 ile çarpıp 100'e böl ya da kısaca 5'e böl, çünkü %20 beşte birdir. 750'nin %20'si 150, 2.400 TL'nin %20'si 480 TL eder.",
    },
    {
      q: "Yüzde artış nasıl hesaplanır?",
      a: "Yeni değerden eskisini çıkar, farkı eski değere böl ve 100 ile çarp. 80 TL'den 100 TL'ye çıkan bir fiyatta (100 - 80) ÷ 80 × 100 = %25 artış var. Sonuç eksi çıkarsa değer azalmıştır.",
    },
    {
      q: "İndirimli fiyat nasıl hesaplanır?",
      a: "Fiyatı 100 eksi indirim oranıyla çarpıp 100'e böl. 1.200 TL'ye %15 indirim: 1.200 × 85 ÷ 100 = 1.020 TL. İndirim tutarı 1.200 - 1.020 = 180 TL'dir.",
    },
    {
      q: "Hesap makinesiyle yüzde nasıl hesaplanır?",
      a: "Yüzde tuşunun davranışı hesap makinesinden hesap makinesine değişir. En güvenli yol tuşu kullanmadan çarpmaktır: 200'ün %15'i için 200 × 15 ÷ 100 ya da 200 × 0,15 yaz. Bir sayının ötekinin yüzde kaçı olduğunu bulmak için de 30 ÷ 200 × 100 yazarsın.",
    },
    {
      q: "Excel'de yüzde nasıl hesaplanır?",
      a: `Bir hücreye =42/50 yazınca 0,84 çıkar; Giriş sekmesinden hücreyi yüzde biçimine alınca %84 görünür. Yüzde değişim için =(2500-2342)/2342, bir sayıyı %25 artırmak için =113*(1+0,25), azaltmak için =113*(1-0,25) yazılır. Bu örnekler ${a(PCT_SRC.excel, "Microsoft'un Excel yardım sayfasından")} alındı.`,
    },
    {
      q: "Ondalıklı ya da eksi sayı yazabilir miyim?",
      a: "Evet. Ondalık için virgül, binlik için nokta kullan: 1.250,75 ya da -12,5. Tek bir noktadan sonra üç rakam geliyorsa nokta binlik sayılır, yani 1.500 bin beş yüzdür; 3.75 gibi başka yazımlarda nokta ondalık sayılır. Yüzde kutularına %15 ya da 15% yazmak da olur.",
    },
    {
      q: "Yazdığım sayılar bir yere kaydediliyor mu?",
      a: "Hayır. Hesap bu sekmedeki JavaScript ile yapılır, sayılar hiçbir yere gönderilmez ve saklanmaz. Sayfa yalnızca ondalık basamak ve indirim ya da zam seçimini bu tarayıcıda hatırlar. Sayfa görüntülemeleri Cloudflare Web Analytics ile sayılır, yazdığın sayıları görmez.",
    },
  ],
};
trYuzde.jsonLd = [toolPage("tr", trYuzde, yuzde), faqLd(trYuzde.faq)];

const ortalama = TOOLS.find((t) => t.id === "ortalama-hesaplama");

const trOrtalama = {
  kind: "tool",
  tool: "ortalama",
  script: "ortalama-hesaplama.js",
  lang: "tr",
  path: ortalama.tr.path,
  og: "ortalama-hesaplama",
  title: "Ortalama hesaplama: aritmetik ve ağırlıklı ortalama",
  ogTitle: "Ortalama hesaplama",
  description: "Sayıları yapıştır, aritmetik ortalamayı, medyanı ve açıklığı gör. Değer ve ağırlık girerek ağırlıklı ortalama hesapla; her sonucun formülü yazar.",
  h1: "Ortalama nasıl hesaplanır?",
  lede: "Aritmetik ortalama için sayıları toplayıp kaç tane olduklarına bölersin: 70, 80 ve 90'ın ortalaması (70 + 80 + 90) ÷ 3 = 80. Ağırlıklı ortalamada her değeri ağırlığıyla çarpar, çarpımların toplamını ağırlıkların toplamına bölersin. Aşağıdaki hesaplayıcı ikisini de yapar ve formülü senin sayılarınla yazar. Girdiğin sayılar hiçbir yere gönderilmez.",
  ui: {
    toolLabel: "Ortalama hesaplama",
    barHint: "Sayıları yazdıkça sonuç çıkar. Ondalık için virgül, binlik için nokta kullan.",
    digits: "Ondalık basamak",
    formula: "Hesap",
    valueHead: "Değer",
    weightHead: "Ağırlık",
    valuePh: ["Örneğin 50", "Örneğin 80"],
    weightPh: ["Örneğin 40", "Örneğin 60"],
    addRow: "Satır ekle",
    rowLabels: {
      count: "Sayı adedi",
      sum: "Toplam",
      median: "Medyan (ortanca)",
      mode: "Tepe değer (mod)",
      min: "En küçük",
      max: "En büyük",
      range: "Açıklık",
      weights: "Ağırlıkların toplamı",
      products: "Değer × ağırlık toplamı",
      plain: "Ağırlıksız ortalama",
    },
    mean: {
      title: "Aritmetik ortalama",
      question: "Örnek: 70, 80 ve 90'ın ortalaması kaçtır?",
      label: "Sayılar",
      ph: "70\n80\n90",
      hint: "Boşluk, yeni satır ya da noktalı virgülle ayır. Excel'den kopyaladığın bir sütunu olduğu gibi yapıştırabilirsin.",
      result: "Ortalama",
    },
    weighted: {
      title: "Ağırlıklı ortalama",
      question: "Örnek: vizesi %40, finali %60 sayılan bir derste vizeden 50, finalden 80 alanın ortalaması",
      result: "Ağırlıklı ortalama",
    },
    noscript: "Bu hesaplayıcı JavaScript ister. Elle hesaplamak için sayıları toplayıp adedine böl: (70 + 80 + 90) ÷ 3 = 80. Ağırlıklı ortalamada her değeri ağırlığıyla çarp, toplamı ağırlıkların toplamına böl: (50 × 40 + 80 × 60) ÷ 100 = 68.",
    messages: {
      rules: {
        mean: "Ortalama = Sayıların toplamı ÷ Sayı adedi",
        weighted: "Ağırlıklı ortalama = Değer × ağırlık çarpımlarının toplamı ÷ Ağırlıkların toplamı",
      },
      meanSub: "{n} sayının ortalaması",
      weightedSub: "{n} satırın ağırlıklı ortalaması",
      times: "{n} kez",
      noMode: "Yok",
      valueRow: "{n}. satırın değeri",
      weightRow: "{n}. satırın ağırlığı",
      removeRow: "{n}. satırı sil",
      rounded: "Sonuç virgülden sonra {n} basamağa yuvarlandı.",
      roundedInt: "Sonuç tam sayıya yuvarlandı.",
      errors: {
        badList: "\"{value}\" sayı olarak okunamadı. Sayıları boşluk, yeni satır ya da noktalı virgülle ayır; ondalık için virgül kullan.",
        halfRow: "{n}. satırda değer ya da ağırlık eksik.",
        badRow: "{n}. satırdaki sayı okunamadı. 1.250,75 ya da -12,5 gibi yaz.",
        empty: "",
        negativeWeight: "Ağırlık eksi olamaz.",
        zeroWeights: "Ağırlıkların toplamı 0 olunca ortalama hesaplanamaz, çünkü sıfıra bölme tanımsızdır.",
      },
    },
  },
  sections: [
    {
      id: "aritmetik",
      title: "Aritmetik ortalama nasıl hesaplanır?",
      paragraphs: [
        "Bütün sayıları topla, toplamı sayıların adedine böl. Bir haftada 12, 15, 9, 14 ve 10 km koşan biri günde ortalama (12 + 15 + 9 + 14 + 10) ÷ 5 = 12 km koşmuştur. Gündelik dilde ortalama denince kastedilen budur.",
        "Eksi sayılar da aynı şekilde toplanır: -4, 2 ve 8 derecenin ortalaması (-4 + 2 + 8) ÷ 3 = 2 derecedir. Sıfır da bir değerdir ve adede katılır; boş bırakılan bir değeri sıfır yazmak ortalamayı düşürür.",
        "Ortalama uç değerlerden çok etkilenir. 10, 12, 11 ve 87 sayılarının ortalaması 30'dur, oysa dört sayıdan üçü 12 ya da daha küçüktür. Böyle listelerde ortadaki değeri veren medyana da bakmak gerekir: burada 11,5.",
      ],
    },
    {
      id: "medyan",
      title: "Medyan, tepe değer ve açıklık",
      paragraphs: [
        "<strong>Medyan (ortanca):</strong> Sayıları küçükten büyüğe dizince ortada kalan değerdir. Sayı adedi tekse tam ortadaki sayı, çiftse ortadaki iki sayının ortalamasıdır. 3, 7, 9 dizisinin medyanı 7; 3, 7, 9, 15 dizisininki (7 + 9) ÷ 2 = 8.",
        "<strong>Tepe değer (mod):</strong> Listede en sık geçen değerdir. 2, 4, 4, 5, 4 dizisinin tepe değeri 4'tür. Birden fazla tepe değer olabilir; her sayı bir kez geçiyorsa tepe değer yoktur.",
        "<strong>Açıklık:</strong> En büyük değerden en küçüğün çıkarılmasıyla bulunur. 12, 15, 9, 14, 10 için açıklık 15 - 9 = 6'dır. Açıklık ne kadar küçükse değerler birbirine o kadar yakındır.",
      ],
    },
    {
      id: "agirlikli",
      title: "Ağırlıklı ortalama nasıl hesaplanır?",
      paragraphs: [
        "Değerlerin hepsi aynı ölçüde sayılmıyorsa ağırlıklı ortalama kullanılır. Her değeri ağırlığıyla çarp, çarpımları topla ve bu toplamı ağırlıkların toplamına böl.",
        "Vizenin %40, finalin %60 sayıldığı bir derste vizeden 50, finalden 80 alan öğrencinin ortalaması (50 × 40 + 80 × 60) ÷ (40 + 60) = 68'dir. Aynı notların düz ortalaması 65 olurdu; final daha ağır bastığı için sonuç ona yaklaşır. Geçmek için finalden kaç alman gerektiğini <a href=\"/tr/vize-final-hesaplama/\">vize final hesaplama</a> sayfası bulur.",
        "Ağırlıkların toplamının 100 ya da 1 olması gerekmez, hesap her zaman ağırlık toplamına bölünür. 40 ve 60 yerine 2 ve 3 yazsan da sonuç 68 çıkar. Ağırlık olarak yüzde, kredi, adet ya da saat gibi aynı birimdeki herhangi bir sayıyı kullanabilirsin; yalnızca eksi olamaz.",
        "Ortalama maliyet de ağırlıklı ortalamadır. 100 adet hisseyi 20 TL'den, 50 adedini 26 TL'den alan birinin ortalama maliyeti (20 × 100 + 26 × 50) ÷ 150 = 22 TL'dir. İki fiyatın düz ortalaması olan 23 TL yanlış olur, çünkü ucuz alımdan iki kat fazla hisse alınmış.",
        "Okul ve üniversite not ortalamaları da ağırlıklı ortalamadır, ama hangi notun ne kadar sayılacağını, harf notlarının karşılığını ve yuvarlamayı her okulun bağlı olduğu yönetmelik belirler. Bu sayfa o kuralları uygulamaz. Ağırlıkları kendi yönetmeliğinden ya da ders bilgi paketinden bakıp girersen hesap doğru çıkar.",
      ],
    },
    {
      id: "yuvarlama",
      title: "Yuvarlama ve sayıların yazımı",
      paragraphs: [
        "Hesaplayıcı sayıları tam kesir olarak tutar, ara adımları yuvarlamaz. Yalnızca ekrandaki sonuçlar seçtiğin ondalık basamağa yuvarlanır: atılan kısım yarım ya da daha büyükse son basamak bir artar, eksi sayılarda yuvarlama sıfırdan uzağa yapılır. Sonuç yuvarlandıysa formülde = yerine ≈ yazar.",
        "Ondalık için virgül, binlik için nokta kullan: 1.250,75. Tek bir noktadan sonra üç rakam geliyorsa nokta binlik sayılır (1.500 bin beş yüzdür), 3.75 gibi başka yazımlarda ondalık sayılır. Liste kutusunda sayıları virgülle ayırmak istersen virgülden sonra boşluk bırak: 3, 4, 5 üç ayrı sayıdır, 3,4,5 ise okunamaz.",
      ],
    },
  ],
  faqTitle: "Sık sorulanlar",
  faq: [
    {
      q: "Ortalama nasıl hesaplanır?",
      a: "Sayıları topla, toplamı sayıların adedine böl. 70, 80 ve 90'ın ortalaması 240 ÷ 3 = 80'dir. Değerler eşit ölçüde sayılmıyorsa ağırlıklı ortalama kullanılır.",
    },
    {
      q: "Aritmetik ortalama ile ağırlıklı ortalama arasındaki fark nedir?",
      a: "Aritmetik ortalamada her değer bir kez sayılır. Ağırlıklı ortalamada her değer ağırlığı kadar sayılır. Bütün ağırlıklar eşitse iki ortalama aynı çıkar.",
    },
    {
      q: "Not ortalaması nasıl hesaplanır?",
      a: "Her notu kendi ağırlığıyla, örneğin dersin kredisiyle ya da sınavın yüzdesiyle çarp, çarpımları topla ve ağırlıkların toplamına böl. Ağırlıklı ortalama kutusuna notları değer, kredileri ya da yüzdeleri ağırlık olarak yazman yeter. Okulunun hangi ağırlığı kullandığını ve sonucu nasıl yuvarladığını kendi yönetmeliğinden kontrol et.",
    },
    {
      q: "Medyan nasıl bulunur?",
      a: "Sayıları küçükten büyüğe sırala. Adet tekse ortadaki sayı, çiftse ortadaki iki sayının ortalaması medyandır. 4, 1, 9, 6 için sıralı dizi 1, 4, 6, 9 olur ve medyan (4 + 6) ÷ 2 = 5'tir.",
    },
    {
      q: "Ağırlıkların toplamı 100 olmak zorunda mı?",
      a: "Hayır. Hesap ağırlıkların toplamına bölündüğü için 40 ve 60 ile 2 ve 3 aynı sonucu verir. Yalnızca ağırlıkların hepsi sıfır ya da biri eksi olamaz.",
    },
    {
      q: "Girdiğim sayılar bir yere kaydediliyor mu?",
      a: "Hayır. Hesap bu sekmedeki JavaScript ile yapılır, sayılar hiçbir yere gönderilmez ve saklanmaz. Sayfa yalnızca seçtiğin ondalık basamağı bu tarayıcıda hatırlar. Sayfa görüntülemeleri Cloudflare Web Analytics ile sayılır, girdiğin sayıları görmez.",
    },
  ],
};
trOrtalama.jsonLd = [toolPage("tr", trOrtalama, ortalama), faqLd(trOrtalama.faq)];

const indirim = TOOLS.find((t) => t.id === "indirim-hesaplama");

const trIndirim = {
  kind: "tool",
  tool: "indirim",
  script: "indirim-hesaplama.js",
  lang: "tr",
  path: indirim.tr.path,
  og: "indirim-hesaplama",
  title: "İndirim hesaplama: yüzde indirim ve iskonto hesapla",
  ogTitle: "İndirim hesaplama",
  description: "Fiyatı ve indirim yüzdesini yaz, indirimli fiyatı gör. 20+10 gibi art arda iskontoyu, indirim oranını ve indirimden önceki fiyatı da hesaplar.",
  h1: "İndirim nasıl hesaplanır?",
  lede: "Fiyatı indirim yüzdesiyle çarpıp 100'e bölersen indirim tutarını bulursun, bunu fiyattan çıkarınca indirimli fiyat kalır. 800 TL'lik üründe %25 indirim 200 TL eder, ürünü 600 TL'ye alırsın. Aşağıdaki hesaplayıcı art arda gelen iskontoları, iki fiyat arasındaki indirim oranını ve etiketin eski fiyatını da bulur. Yazdığın fiyatlar hiçbir yere gönderilmez.",
  ui: {
    toolLabel: "İndirim hesaplama",
    barHint: "Sayıları yazdıkça sonuç çıkar. Üst üste indirim varsa 20+10 gibi yaz.",
    digits: "Ondalık basamak",
    formula: "Hesap",
    rowLabels: { amount: "İndirim tutarı", net: "Toplam indirim oranı" },
    cards: [
      {
        id: "fiyat",
        title: "İndirimli fiyat",
        question: "Örnek: 1.000 TL'lik üründe %20 indirim, sepette %10 daha",
        a: { label: "Fiyat", ph: "Örneğin 1.000" },
        b: { label: "İndirim (%)", ph: "Örneğin 20 ya da 20+10", signed: true },
        result: "İndirimli fiyat",
        rows: ["amount", "net"],
      },
      {
        id: "oran",
        title: "İndirim oranı",
        question: "Örnek: 800 TL'den 600 TL'ye düşen üründe indirim yüzde kaç?",
        a: { label: "Eski fiyat", ph: "Örneğin 800" },
        b: { label: "Yeni fiyat", ph: "Örneğin 600" },
        result: "İndirim oranı",
        rows: ["amount"],
      },
      {
        id: "once",
        title: "İndirimden önceki fiyat",
        question: "Örnek: %25 indirimle 630 TL olan ürün eskiden kaç TL'ydi?",
        a: { label: "İndirimli fiyat", ph: "Örneğin 630" },
        b: { label: "İndirim (%)", ph: "Örneğin 25", signed: true },
        result: "Eski fiyat",
        rows: ["amount", "net"],
      },
    ],
    noscript: "Bu hesaplayıcı JavaScript ister. Elle hesaplamak için: indirimli fiyat Fiyat × (100 - İndirim) ÷ 100 (800 × 75 ÷ 100 = 600), indirim oranı (Eski - Yeni) ÷ Eski × 100 (200 ÷ 800 × 100 = 25).",
    messages: {
      rules: {
        fiyat: "İndirimli fiyat = Fiyat × (1 - İndirim ÷ 100)",
        oran: "İndirim oranı = (Eski fiyat - Yeni fiyat) ÷ Eski fiyat × 100",
        once: "Eski fiyat = İndirimli fiyat ÷ (1 - İndirim ÷ 100)",
      },
      steps: {
        fiyat: "{a} × {f} {eq} {r}",
        oran: "({a} - {b}) ÷ {a} × 100 {eq} {r}",
        once: "{a} ÷ {f} {eq} {r}",
      },
      chain: "{n} indirim sırayla uygulandı",
      rounded: "Sonuç virgülden sonra {n} basamağa yuvarlandı.",
      roundedInt: "Sonuç tam sayıya yuvarlandı.",
      errors: {
        bad: "Fiyatı 1.250,75 gibi yaz: ondalık için virgül, binlik için nokta.",
        badRate: "İndirimi 20 ya da art arda geliyorsa 20+10 gibi yaz.",
        negativePrice: "Fiyat eksi olamaz.",
        negativeRate: "İndirimi eksi işareti koymadan yaz.",
        over100: "İndirim %100'den büyük olamaz.",
        zeroPrice: "Eski fiyat 0 olunca oran hesaplanamaz.",
        raised: "Yeni fiyat eskisinden yüksek, yani indirim değil zam var. Zam oranı için yüzde hesaplama sayfasındaki artış kutusunu kullan.",
        full: "%100 indirimle fiyat 0 olur, 0 TL'den eski fiyat bulunamaz.",
      },
    },
  },
  sections: [
    {
      id: "formul",
      title: "Yüzde indirim formülü",
      paragraphs: [
        "İki yol var, ikisi de aynı yere çıkar. İlkinde önce indirim tutarını bulursun: 1.450 TL'lik ayakkabıda %30 indirim 1.450 × 30 ÷ 100 = 435 TL'dir, geriye 1.015 TL kalır.",
        "İkincisi tek adımda biter: 100'den indirimi çıkar, kalan yüzdeyi al. %30 indirimde fiyatın %70'ini ödersin, 1.450 × 0,70 = 1.015 TL. Hesap makinesinde tek çarpma yettiği için mağazada bu yol daha kolay.",
        "Etikette iki fiyat yazıp oran yazmıyorsa farkı eski fiyata böl. 899 TL'den 629 TL'ye inen üründe 270 ÷ 899 × 100 ≈ %30 indirim var. Farkı yeni fiyata bölmek sık yapılan bir hatadır, oranı olduğundan yüksek gösterir.",
      ],
    },
    {
      id: "art-arda",
      title: "Art arda iskonto: 20+10 neden %30 etmez?",
      paragraphs: [
        "Toptancının \"20+10 iskonto\" demesiyle mağazanın \"%20 indirim, sepette %10 daha\" demesi aynı hesaptır. İkinci indirim ilk fiyattan değil, ilk indirimden sonra kalan fiyattan düşülür. 1.000 TL önce 800 TL olur, sonra 800 TL'nin %10'u olan 80 TL düşer ve 720 TL kalır. Toplam indirim %28'dir.",
        "Sıranın önemi yok: 10+20 de 720 TL verir, çünkü 0,80 × 0,90 ile 0,90 × 0,80 aynı sayıdır. 50+50 bedava demek değildir, fiyatın dörtte birini ödersin.",
        "Hesaplayıcının indirim kutusuna 20+10+5 gibi istediğin kadar oran yazabilirsin. Toplam indirim oranı satırı, bütün zincirin tek bir indirim olarak kaça denk geldiğini gösterir. İki tedarikçinin teklifini karşılaştırırken bakılacak sayı budur: 15+15 (%27,75), düz %28'den az farkla da olsa daha küçük bir indirimdir.",
      ],
    },
    {
      id: "kampanyalar",
      title: "3 al 2 öde ve ikinci ürüne %50 kaç indirim eder?",
      paragraphs: [
        "Kampanyanın gerçek oranını bulmak için ödediğin tutarı, indirim olmasa ödeyeceğin tutara oranla. Aynı fiyatlı ürünlerde \"3 al 2 öde\" 1 ÷ 3 ≈ %33,33 indirimdir. \"İkinci ürüne %50\" ise iki üründe toplam %25 eder: 400 TL'lik iki tişörte 800 yerine 600 TL ödersin.",
        "Ürünlerin fiyatı farklıysa indirim genelde ucuz olana uygulanır ve oran düşer. 600 TL'lik pantolonla 200 TL'lik tişörtte ikinci ürüne %50, yalnızca 100 TL indirim demektir. 800 TL'lik alışverişte bu %12,5'tir.",
      ],
    },
    {
      id: "iskonto",
      title: "İskonto nedir, KDV'den önce mi sonra mı düşülür?",
      paragraphs: [
        "İskonto, indirimin ticaretteki adıdır; hesabı aynıdır. Toptan satışta, faturada ve cari hesapta daha çok bu sözcük kullanılır.",
        `Faturada gösterilen iskonto KDV'den önce düşülür. ${a(KDV_SRC.kanun, "KDV Kanunu'nun 25. maddesi")}, faturada gösterilen ve ticari teamüllere uygun olan iskontoları matrahın dışında bırakır. KDV hariç 10.000 TL'lik malda %15 iskonto varsa matrah 8.500 TL, %20 KDV 1.700 TL, toplam 10.200 TL olur.`,
        "Raf fiyatı gibi KDV'nin zaten içinde olduğu tutarlarda sırayı düşünmene gerek yok, indirimi doğrudan etiketten düşebilirsin. KDV'yi eklemek ya da ayırmak için <a href=\"/tr/kdv-hesaplama/\">KDV hesaplama</a>, zam ve öteki yüzde soruları için <a href=\"/tr/yuzde-hesaplama/\">yüzde hesaplama</a> sayfasını kullan.",
        "Bankanın çek ya da senet kırarken uyguladığı iskonto başka bir şeydir. Orada vadeye kalan güne göre faiz hesaplanır, bu sayfa onu yapmaz.",
      ],
    },
  ],
  faqTitle: "Sık sorulanlar",
  faq: [
    {
      q: "Yüzde 20 indirim nasıl hesaplanır?",
      a: "Fiyatı 0,80 ile çarp. 750 TL'lik ürün 750 × 0,80 = 600 TL olur. İndirim tutarını merak ediyorsan fiyatı 5'e böl, çünkü %20 beşte birdir: 150 TL.",
    },
    {
      q: "İndirim oranı nasıl bulunur?",
      a: "Eski fiyattan yenisini çıkar, farkı eski fiyata böl, 100 ile çarp. 1.200 TL'den 900 TL'ye inen üründe 300 ÷ 1.200 × 100 = %25 indirim var.",
    },
    {
      q: "20+10 iskonto yüzde kaç eder?",
      a: "%28. İkinci iskonto kalan tutardan düşüldüğü için oranlar toplanmaz: 100 TL önce 80 TL, sonra 72 TL olur.",
    },
    {
      q: "İndirimli fiyattan eski fiyat nasıl bulunur?",
      a: "İndirimli fiyatı 1 eksi indirim oranına böl. %25 indirimle 630 TL olan ürün 630 ÷ 0,75 = 840 TL'ydi. 630 TL'ye %25 eklemek 787,50 TL verir ve yanlıştır.",
    },
    {
      q: "Excel'de iskonto nasıl düşülür?",
      a: "Fiyat A2'de, yüzde biçimindeki iskonto B2'deyse =A2*(1-B2) yaz. İkinci bir iskonto C2'deyse =A2*(1-B2)*(1-C2) olur.",
    },
    {
      q: "Yazdığım fiyatlar bir yere kaydediliyor mu?",
      a: "Hayır. Hesap bu sekmedeki JavaScript ile yapılır, fiyatlar gönderilmez ve saklanmaz. Sayfa yalnızca ondalık basamak seçimini bu tarayıcıda hatırlar. Sayfa görüntülemeleri Cloudflare Web Analytics ile sayılır, yazdığın sayıları görmez.",
    },
  ],
};
trIndirim.jsonLd = [toolPage("tr", trIndirim, indirim), faqLd(trIndirim.faq)];

const vize = TOOLS.find((t) => t.id === "vize-final-hesaplama");

const trVize = {
  kind: "tool",
  tool: "vize",
  script: "vize-final-hesaplama.js",
  lang: "tr",
  path: vize.tr.path,
  og: "vize-final-hesaplama",
  title: "Vize final hesaplama: ortalama ve gereken final notu",
  ogTitle: "Vize final hesaplama",
  description: "Vize ve final notundan ders ortalamanı hesapla, geçmek için finalden en az kaç alman gerektiğini gör. Vize yüzdesini ve final barajını sen yazarsın.",
  h1: "Vize final ortalaması nasıl hesaplanır?",
  lede: "Vizeyi kendi yüzdesiyle, finali kalan yüzdeyle çarpar, ikisini toplarsın. Vizenin %40 sayıldığı derste 50 vize ve 80 final 50 × 0,40 + 80 × 0,60 = 68 eder. İkinci hesaplayıcı tersinden gider: vizeni ve geçme notunu yaz, finalden en az kaç alman gerektiğini söylesin. Notların hiçbir yere gönderilmez.",
  ui: {
    toolLabel: "Vize final hesaplama",
    barHint: "Vize yüzdesini okuluna göre değiştir, final yüzdesi kendiliğinden kalanı alır.",
    digits: "Ondalık basamak",
    formula: "Hesap",
    rowLabels: { vize: "Vizeden gelen puan", final: "Finalden gelen puan", share: "Final yüzdesi" },
    cards: [
      {
        id: "ortalama",
        title: "Ders ortalaması",
        question: "Örnek: vize 50 (%40), final 80",
        fields: ["a", "b", "c"],
        a: { label: "Vize notu", ph: "Örneğin 50" },
        b: { label: "Vize yüzdesi (%)", ph: "Örneğin 40", value: "40" },
        c: { label: "Final ya da büt notu", ph: "Örneğin 80" },
        result: "Ortalama",
        rows: ["vize", "final"],
      },
      {
        id: "gereken",
        title: "Finalden kaç almam lazım?",
        question: "Örnek: vize 45 (%40), geçme notu 50",
        fields: ["a", "b", "c", "d"],
        a: { label: "Vize notu", ph: "Örneğin 45" },
        b: { label: "Vize yüzdesi (%)", ph: "Örneğin 40", value: "40" },
        c: { label: "Geçme notu", ph: "Örneğin 50" },
        d: { label: "Final barajı (varsa)", ph: "Örneğin 50" },
        result: "Gereken final notu",
        rows: ["vize", "share"],
      },
    ],
    noscript: "Bu hesaplayıcı JavaScript ister. Elle hesaplamak için: ortalama Vize × Vize yüzdesi + Final × Final yüzdesi (50 × 0,40 + 80 × 0,60 = 68), gereken final (Geçme notu - Vize × Vize yüzdesi) ÷ Final yüzdesi ((50 - 45 × 0,40) ÷ 0,60 ≈ 53,33).",
    messages: {
      rules: {
        ortalama: "Ortalama = (Vize × Vize yüzdesi + Final × Final yüzdesi) ÷ 100",
        gereken: "Gereken final = (Geçme notu - Vizeden gelen puan) × 100 ÷ Final yüzdesi",
      },
      steps: {
        ortalama: "({a} × {b} + {c} × {d}) ÷ 100 {eq} {r}",
        gereken: "({c} - {m}) × 100 ÷ {d} {eq} {r}",
      },
      whole: "Notlar tam sayıysa en az {n} alman gerekir.",
      byFloor: "Ortalamaya daha azı yeter ama final barajının altına inemezsin.",
      already: "Vize puanın geçme notuna tek başına yetiyor.",
      rounded: "Sonuç virgülden sonra {n} basamağa yuvarlandı.",
      roundedInt: "Sonuç tam sayıya yuvarlandı.",
      errors: {
        bad: "Notu 65 ya da 72,5 gibi yaz.",
        mark: "Notlar 0 ile 100 arasında olmalı.",
        share: "Vize yüzdesi 0 ile 100 arasında olmalı.",
        noFinal: "Vize %100 sayılıyorsa finalin payı kalmaz, gereken not hesaplanamaz.",
        outOfReach: "Finalden 100 alsan ortalaman {best} oluyor, {pass} geçme notuna yetişmiyor.",
      },
    },
  },
  sections: [
    {
      id: "gereken-final",
      title: "Finalden kaç almam lazım, elle nasıl bulunur?",
      paragraphs: [
        "Önce vizenin sana kaç puan kazandırdığını bul. Vizen 45, vize %40 ise 45 × 0,40 = 18 puanın var. Geçme notu 50 ise finalden 32 puan daha gerekiyor. Final %60 sayıldığı için 32 ÷ 0,60 ≈ 53,33 çıkar, yani tam sayıyla verilen notlarda en az 54.",
        "Finalin payı büyüdükçe vizedeki kötü not daha kolay kapanır. Aynı 45 vize, vizenin %30 sayıldığı derste finalden 52,14, %50 sayıldığı derste 55 ister.",
        "Final barajı ayrı bir şarttır. Bazı okullar ortalaman yetse bile finalden belli bir notun altını kabul etmez. Vizen 80, geçme notu 50 olan bir derste ortalama için finalden 30 yeter, ama baraj 50 ise 50 alman gerekir. Barajı kutuya yazarsan sonuç buna göre çıkar.",
      ],
    },
    {
      id: "yuzdeler",
      title: "Vize ve final yüzde kaç sayılır?",
      paragraphs: [
        "Bütün üniversitelerde geçerli tek bir oran yok. Vize ve finalin payını, geçme notunu ve final barajını üniversitenin eğitim-öğretim ve sınav yönetmeliği, bazen de dersin hocası belirler. Kutuda hazır gelen 40 bir başlangıç değeridir, kendi dersinin oranını yaz.",
        "Oranı bulmak için dersin bilgi paketine ya da dönem başında dağıtılan izlenceye bak. Orada genelde ara sınav, ödev, proje ve yarıyıl sonu sınavının katkısı ayrı ayrı yazar.",
        "Derste iki vize, quiz ya da ödev varsa bu sayfa yetmez. Onların hepsini <a href=\"/tr/ortalama-hesaplama/\">ağırlıklı ortalama</a> hesaplayıcısına not ve yüzde olarak satır satır girebilirsin.",
      ],
    },
    {
      id: "butunleme",
      title: "Büte kalınca hesap nasıl değişir?",
      paragraphs: [
        "Bütünlemede final kutusuna büt notunu yaz. Büt notu çoğu okulda finalin yerine geçer ve vize aynen kalır, ama seninkinde farklı bir kural olup olmadığına yönetmelikten bak.",
        "Vizen 40 (%40), finalin 50 ise ortalaman 46'dır. Geçme notu 50 ise bütten (50 - 16) ÷ 0,60 ≈ 56,67 gerekir, tam sayıyla 57.",
      ],
    },
    {
      id: "harf",
      title: "Harf notu bu sayfada neden yok?",
      paragraphs: [
        "68'in BB mi CB mi olduğunu okulun not tablosu belirler, çan eğrisi (bağıl değerlendirme) kullanılan derslerde sınıfın ortalaması da işin içine girer. Bu yüzden sayfa yalnızca 100 üzerinden ortalamayı verir. Harf karşılığını kendi üniversitenin tablosundan bul.",
      ],
    },
  ],
  faqTitle: "Sık sorulanlar",
  faq: [
    {
      q: "Vizenin %40'ı, finalin %60'ı nasıl hesaplanır?",
      a: "Vizeyi 0,40 ile, finali 0,60 ile çarp ve topla. Vize 60, final 70 ise 24 + 42 = 66 eder.",
    },
    {
      q: "Vize 35, geçmek için final kaç olmalı?",
      a: "Vize %40 ve geçme notu 50 ise (50 - 14) ÷ 0,60 = 60 alman gerekir. Vize %30 sayılıyorsa (50 - 10,5) ÷ 0,70 ≈ 56,43 yeter.",
    },
    {
      q: "Vizeye girmedim, finalle geçebilir miyim?",
      a: "Yalnızca hesaba bakarsan vize 0 ve payı %40 iken finalden (50 - 0) ÷ 0,60 ≈ 83,33 gerekir. Girmediğin vizenin 0 mı sayılacağını ve finale girme hakkını ise okulunun yönetmeliği söyler.",
    },
    {
      q: "AÖF'te vize final ortalaması bu sayfayla bulunur mu?",
      a: "Ara sınavın ve dönem sonu sınavının yüzdesini kendi açıköğretim fakültenin yönetmeliğinden alıp kutuya yazarsan evet. Anadolu, Atatürk ve İstanbul Üniversitesinin kuralları birbirinden farklı olabilir.",
    },
    {
      q: "Notlarım kaydediliyor mu?",
      a: "Hayır. Notların bu sekmeden çıkmaz ve sayfayı kapatınca gider. Sayfa yalnızca vize yüzdesini ve ondalık basamak seçimini bu tarayıcıda hatırlar. Sayfa görüntülemeleri Cloudflare Web Analytics ile sayılır, yazdığın notları görmez.",
    },
  ],
};
trVize.jsonLd = [toolPage("tr", trVize, vize), faqLd(trVize.faq)];

const GUN_SRC = {
  tatil: "https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=2429&MevzuatTur=1&MevzuatTertip=5",
  excel: "https://support.microsoft.com/tr-tr/excel/get-started/calculate-the-difference-between-two-dates",
  meb: "https://tymm.meb.gov.tr/ilkokul-matematik-dersi/unite/254",
};

const trGun = {
  kind: "tool",
  tool: "gun",
  script: "gun-hesaplama.js",
  lang: "tr",
  path: days.tr.path,
  alternates: pair(days),
  og: "gun-hesaplama",
  title: "Kaç gün kaldı? Gün hesaplama, iki tarih arası gün sayısı",
  ogTitle: "Gün hesaplama",
  description: "Bir tarihe kaç gün kaldığını bugünden say, iki tarih arasındaki gün ve hafta farkını bul, tarihe gün ekle ya da çıkar. Artık yıllar doğru sayılır.",
  h1: "İki tarih arasında kaç gün var?",
  lede: "Bir güne kaç gün kaldığını ya da iki tarih arasında kaç gün olduğunu bul. Başlangıç bugün olarak gelir, kalan günü görmek için bitiş tarihini yazman yeter. Aradaki süreyi yıl ve ay cinsinden de görürsün, hafta içi günler ayrıca sayılıyor. İkinci hesaplayıcı bir tarihe gün ekleyip çıkarıyor, üçüncüsü hafta, ay ve yılı güne çeviriyor. Girdiğin tarihler hiçbir yere gönderilmez.",
  ui: {
    toolLabel: "Gün hesaplama",
    start: "Başlangıç tarihi",
    end: "Bitiş tarihi",
    base: "Tarih",
    day: "Gün",
    month: "Ay",
    year: "Yıl",
    dayPh: "GG",
    monthPh: "Ay seç",
    yearPh: "YYYY",
    months: ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"],
    today: "Bugün",
    includeEnd: "Bitiş gününü de say",
    includeEndHint: "İznin ya da kiralamanın son günü gibi, son günün de süreye girdiği durumlar için bir gün ekler.",
    between: {
      title: "İki tarih arası gün sayısı",
      question: "Örnek: 15 Mayıs 1990 ile 30 Temmuz 2026 arasında kaç gün var?",
    },
    shift: {
      title: "Tarihe gün ekle ya da çıkar",
      question: "Örnek: bugünden 90 gün sonra hangi gün?",
      result: "Sonuç tarihi",
    },
    convert: {
      title: "Hafta, ay ve yılı güne çevir",
      question: "Örnek: 4 ay 29 gün kaç gün eder?",
      legend: "Süre",
      units: [
        ["y", "Yıl"],
        ["m", "Ay"],
        ["w", "Hafta"],
        ["d", "Gün"],
      ],
      hint: "Okuldaki gibi ay 30, yıl 365 gün sayılır. Bir tarihten başlayan gerçek süre için iki tarihi ilk hesaplayıcıya yaz.",
      result: "Toplam gün",
      asWeeks: "Hafta olarak",
      asMonths: "Ay olarak (30 gün)",
    },
    opLabel: "Gün eklensin mi çıkarılsın mı?",
    ops: [
      ["add", "Gün ekle"],
      ["sub", "Gün çıkar"],
    ],
    shiftDays: "Gün sayısı",
    shiftPh: "Örneğin 90",
    resultLabel: "Aradaki gün sayısı",
    ymd: "Yıl, ay, gün",
    totalWeeks: "Hafta",
    totalMonths: "Ay",
    weekdays: "Hafta içi (pazartesi-cuma)",
    weekend: "Hafta sonu",
    formula: "Hesap",
    noscript: "Bu hesaplayıcı JavaScript ister. Elle saymak için başlangıç ayında kalan günleri al, aradaki tam ayların gün sayılarını ekle, bitiş tarihinin ayın kaçı olduğunu da üstüne koy.",
    messages: {
      days: "{n} gün",
      ymd: "{y} yıl {m} ay {d} gün",
      weeks: "{w} hafta",
      weeksDays: "{w} hafta {d} gün",
      months: "{m} ay",
      monthsDays: "{m} ay {d} gün",
      range: "{from} ile {to} arası, bitiş günü sayılmadan.",
      rangeIncl: "{from} ile {to} arası, bitiş günü dahil.",
      formulaMonths: "{from} + {y} yıl {m} ay = {anchor}",
      formulaDays: "{anchor} + {d} gün = {until}",
      dayAfter: "{date} (bitiş gününün ertesi)",
      formulaWeeks: "{days} gün = {w} hafta {d} gün",
      formulaAdd: "{base} + {n} gün = {out}",
      formulaSub: "{base} - {n} gün = {out}",
      termY: "{n} yıl × 365",
      termM: "{n} ay × 30",
      termW: "{n} hafta × 7",
      termD: "{n} gün",
      formulaDur: "{terms} = {total}",
      badDur: "Kutulara 12 gibi tam sayılar yaz, boş kutu sıfır sayılır.",
      badStart: "Başlangıç tarihini gün, ay ve dört haneli yıl olarak gir, örneğin 15 Mayıs 1990.",
      badEnd: "Bitiş tarihini gün, ay ve dört haneli yıl olarak gir.",
      badBase: "Tarihi gün, ay ve dört haneli yıl olarak gir.",
      needStart: "Başlangıç tarihini de gir.",
      needEnd: "Bitiş tarihini de gir.",
      needBase: "Tarihi de gir.",
      badShift: "Gün sayısını 90 gibi bir tam sayı olarak yaz.",
      noSuchDay: "{month} {year} {days} gün çekiyor, bu ayda o gün yok.",
      outOfRange: "Tarihler 1 ile 9999 yılları arasında kalmalı.",
      swapped: "Bitiş tarihi başlangıçtan önceydi, hesaplayıcı ikisinin yerini değiştirdi.",
    },
  },
  sections: [
    {
      id: "kalan",
      title: "Bugünden bir tarihe kaç gün kaldı?",
      paragraphs: [
        "Başlangıcı bugün bırak, bitiş kutusuna beklediğin günü yaz. Çıkan sayı bugünden o tarihe kalan gündür, kaç hafta ve kaç ay kaldığı da yanında yazıyor. 8 Aralık 2026'dan 21 Şubat 2027'ye 75 gün, yani 10 hafta 5 gün kalıyor.",
        "Sayıma bugün girmez, yarına 1 gün kalmıştır. Hedef günü de saymak istersen Bitiş gününü de say kutusunu işaretle. Yılbaşına kalan süre için bitişe 1 Ocak 2027 yaz. 8 Aralık'tan yılbaşına 24 gün var.",
        'Tek bir tarihe geri sayım için <a href="/tr/kac-gun-kaldi/">Kaç gün kaldı</a> sayfası daha kısa yol. Tatil ve okul tarihleri orada hazır, önümüzdeki dört ayın her günü de kalan gün sayısıyla takvimde duruyor.',
        `Bayramlar ay takvimine bağlı olduğundan her yıl başka bir güne denk geliyor. ${a("https://vakithesaplama.diyanet.gov.tr/icerik.php?icerik=159", "Diyanet'in 2027 takvimine")} göre Ramazan Bayramı 9 Mart'ta, Kurban Bayramı 16 Mayıs'ta başlıyor; iki bayramın ilk günleri arasında 68 gün var.`,
      ],
      note: "Bayram tarihleri 8 Aralık 2026'da Diyanet'in 2027 resmî tatil günleri sayfasından kontrol edildi.",
    },
    {
      id: "nasil",
      title: "İki tarih arasındaki gün nasıl hesaplanır?",
      paragraphs: [
        "Gün sayısı, başlangıç tarihinden bitiş tarihine takvimde kaç gün ilerlediğindir. Aynı haftanın pazartesisinden cumasına 4 gün, 1 Ocak'tan 31 Aralık 2026'ya 364 gün vardır. Yaş da böyle sayılır: bebek doğduğu gün 0, ertesi gün 1 günlüktür.",
        "Süreye iki uç gün de giriyorsa, örneğin bir iznin ilk ve son günü, Bitiş gününü de say kutusunu işaretle. 1 Ocak ile 31 Aralık 2026 arası o zaman 365 gün olur.",
        "Yıl, ay ve gün takvimden gelir; toplam gün 365'e ya da 30'a bölünmez. Hesaplayıcı başlangıç tarihine önce tam yılları ve ayları ekler, sonra kalan günleri sayar. 15 Mayıs 1990'dan 30 Temmuz 2026'ya 36 yıl 2 ay 15 gün vardır; bu toplam 13.225 gün, yani 1.889 hafta 2 gün eder.",
      ],
    },
    {
      id: "isgunu",
      title: "Hafta içi günler ve resmî tatiller",
      paragraphs: [
        "Hafta içi satırı aradaki pazartesi-cuma günlerini, hafta sonu satırı cumartesi ve pazarları sayar. Bitiş gününü de say işaretliyse bitiş günü de bu sayıma girer.",
        `Resmî tatiller düşülmez. ${a(GUN_SRC.tatil, "2429 sayılı Kanun'a")} göre 1 Ocak, 23 Nisan, 1 Mayıs, 19 Mayıs, 15 Temmuz, 30 Ağustos ve 29 Ekim genel tatildir; 29 Ekim tatili 28 Ekim saat 13.00'te başlar. Ramazan Bayramı arefe günü öğleden sonrasıyla 3,5 gün, Kurban Bayramı 4,5 gün sürer. Bu iki bayram ay takvimine göre belirlendiği için her yıl yaklaşık 11 gün öne kayar. Tatilleri ve arefe yarım günlerini de düşen sayım için <a href="/tr/is-gunu-hesaplama/">İş günü hesaplama</a> sayfasını kullan.`,
      ],
      note: "2429 sayılı Kanun 2 Aralık 2026'da mevzuat.gov.tr'deki güncel metinden kontrol edildi.",
    },
    {
      id: "ekle",
      title: "Kaç gün sonra hangi gün? Tarihe gün ekleme ve çıkarma",
      paragraphs: [
        "Bir tarihten belirli gün sonrasını bulmak için Gün ekle'yi seçip gün sayısını yaz, sonucun altında haftanın hangi günü olduğu da çıkar. 2 Aralık 2026'dan 90 gün sonrası 2 Mart 2027'dir. Gün çıkar ile geriye gidersin: aynı tarihten 30 gün öncesi 2 Kasım 2026'dır.",
        "Ekleme başlangıç gününü saymaz, bugüne 1 gün eklemek yarını verir. Süre gün olarak değil de ay ya da yıl olarak verilmişse onu güne çevirme: aylar 28 ile 31 gün arasında değiştiği için 3 ay her zaman 90 gün etmez.",
      ],
    },
    {
      id: "cevir",
      title: "Hafta ve ayı güne çevirme",
      paragraphs: [
        "Bir hafta 7 gün. Haftayı güne çevirmek için hafta sayısını 7 ile çarp, kalan günleri üstüne ekle: 2 hafta 3 gün 17, 5 hafta 2 gün 37 gün eder. Ters yönde günü 7'ye bölersin. 28 gün tam 4 hafta, 19 gün de 2 hafta 5 gündür.",
        `Ay için tek bir sayı yok. Takvimde aylar 28 ile 31 gün arasında çekiyor, okuldaki zaman ölçme sorularında ise ay 30 gün sayılıyor. ${a(GUN_SRC.meb, "MEB'in 3. sınıf matematik programı")} 1 ayı ortalama 4 haftalık ya da 30 günlük süre, 1 yılı da 365 gün olarak anlatıyor. Bu hesapla 4 ay 29 gün 149 gün, 3 ay 28 gün 118 gün, 19 ay da 570 gün tutar. Yukarıdaki üçüncü hesaplayıcı da böyle sayar.`,
        "\"1 ay, 15 günden kaç gün fazladır?\" gibi sorularda iki süreyi de güne çevirip küçüğü büyükten çıkar. 1 ay 30 gün olduğuna göre cevap 30 - 15 = 15 gün. 3 ay, 35 günden 90 - 35 = 55 gün fazladır; 17 gün de 2 haftadan, yani 14 günden 3 gün fazla.",
        "Belli bir tarihten başlayan süre sorulduysa çevirme, iki tarihi ilk hesaplayıcıya yaz. 1 Temmuz 2027'den 4 ay 29 gün sonrası 30 Kasım 2027 ve arada 149 değil 152 gün var, çünkü temmuz, ağustos ve ekim 31 çekiyor.",
      ],
      note: "MEB'in tanımı 8 Aralık 2026'da tymm.meb.gov.tr'deki 3. sınıf matematik ünite sayfasından (MAT.3.1.13) kontrol edildi.",
    },
    {
      id: "takvim",
      title: "Artık yıllar ve ay sonları",
      paragraphs: [
        "4'e bölünen yıllar artık yıldır ve şubat 29 gün çeker. 100'e bölünen yıllar artık yıl sayılmaz, 400'e bölünenler ise yine sayılır: 2000 artık yıldı, 1900 değildi. Bu yüzden 31 Ocak'tan 1 Mart'a 2024'te 30, 2023'te 29 gün vardır.",
        `Bir ay, sonraki ayın aynı gününde dolar. O ay daha kısaysa, örneğin ayın 31'inde ya da 29 Şubat'ta başladıysan, ay o ayın son gününde dolar: 31 Ocak ile 28 Şubat 2023 arası 1 aydır. ${a(LAW.tbk, "Türk Borçlar Kanunu'nun 92. maddesi")} de ay olarak belirlenen sürelerde aynı kuralı koyar. Bazı hesaplayıcılar bu durumda 1 Mart'ı bekler, bu yüzden ay sonlarında yıl-ay-gün sonucu bir gün farklı çıkabilir; toplam gün sayısı değişmez.`,
        "Bütün tarihler 1 ile 9999 yılları arasında miladi takvime göre sayılır.",
      ],
      note: "Türk Borçlar Kanunu'nun 92. maddesi 30 Kasım 2026'da mevzuat.gov.tr'deki güncel metinden kontrol edildi.",
    },
  ],
  faqTitle: "Sık sorulanlar",
  faq: [
    {
      q: "İki tarih arası kaç gün, elle nasıl hesaplanır?",
      a: "Başlangıç ayında kalan günleri al, aradaki tam ayların gün sayılarını ekle, bitiş tarihinin ayın kaçı olduğunu da üstüne koy. 10 Mart'tan 5 Mayıs'a martta 21, nisanda 30, mayısta 5 gün, toplam 56 gün vardır.",
    },
    {
      q: "Bitiş günü sayıya dahil mi?",
      a: "Varsayılan olarak hayır. Toplam, başlangıçtan bitişe kaç gün ilerlendiğidir; bugünden yarına 1 gün vardır. Bir tatilin ilk ve son günü gibi iki ucun da sayıldığı durumlarda Bitiş gününü de say kutusunu işaretle.",
    },
    {
      q: "Bir tarihe kaç gün kaldı?",
      a: 'Başlangıç tarihi sayfa açılınca bugüne ayarlanır. Bitiş kutusuna hedef tarihi yazınca kalan gün sayısı, kaç hafta ve kaç hafta içi gün kaldığı çıkar. Yalnızca geri sayım istiyorsan <a href="/tr/kac-gun-kaldi/">Kaç gün kaldı</a> sayfası tatil ve okul tarihlerini hazır getiriyor.',
    },
    {
      q: "Hafta ve ay olarak verilen süre kaç gün eder?",
      a: "Haftayı 7 ile çarpıp kalan günleri ekle: 5 hafta 2 gün 37 gündür, 2 hafta 5 gün de 19. Okul sorularında ay 30 gün sayılır, bu hesapla 4 ay 29 gün 149 gün eder. Takvimde ise ayların uzunluğu değiştiği için 2 ay, başladığı aya göre 59 ile 62 gün arasında tutuyor. Kesin sayı için başlangıç tarihini ve iki ay sonrasını yazıp aradaki günü say.",
    },
    {
      q: "Bir süre başka bir süreden kaç gün fazladır?",
      a: "İkisini de güne çevir, farkı al. Ay 30 gün sayıldığı için 2 ay, 25 günden 60 - 25 = 35 gün fazladır. 3 hafta da 15 günden 21 - 15 = 6 gün fazla.",
    },
    {
      q: "İki tarih arasında kaç hafta var?",
      a: "Hafta satırı toplam günü 7'ye böler ve kalanı gösterir. 30 Kasım 2026 ile 1 Ocak 2027 arası 32 gün, yani 4 hafta 4 gündür.",
    },
    {
      q: "İş günü hesaplanabilir mi?",
      a: 'Hafta içi satırı pazartesi-cuma günlerini sayar, resmî tatilleri düşmez. Hafta sonu ve resmî tatiller hariç iş günü sayısı için <a href="/tr/is-gunu-hesaplama/">İş günü hesaplama</a> sayfasını kullan; o sayfa bayram tarihlerini Diyanet\'in listesinden alır ve arefeyi yarım gün sayar.',
    },
    {
      q: "İki saat arasındaki süre nasıl hesaplanır?",
      a: 'Bu sayfa günlerle çalışır. Aynı gün içindeki ya da gece yarısını geçen iki saat arasındaki süre için <a href="/tr/saat-hesaplama/">Saat hesaplama</a> sayfasını kullan; mola dakikasını da düşer.',
    },
    {
      q: "Excel'de iki tarih arasındaki gün nasıl bulunur?",
      a: `Bitiş tarihinin hücresinden başlangıç tarihinin hücresini çıkarınca (=B1-A1) aradaki gün sayısı çıkar. ${a(GUN_SRC.excel, "Microsoft'un yardım sayfası")} tam yıl ve ay farkı için TARİHFARKI, hafta sonlarını ve tatilleri düşen iş günü sayısı için TAMİŞGÜNÜ.ULUSL işlevini anlatır.`,
    },
    {
      q: "Girdiğim tarihler bir yere kaydediliyor mu?",
      a: "Hayır. Hesap bu sekmedeki JavaScript ile yapılır, tarihler hiçbir sunucuya gönderilmez ve tarayıcıda saklanmaz. Sayfa yalnızca Bitiş gününü de say ve Gün ekle ya da çıkar seçimlerini hatırlar. Sayfa görüntülemeleri Cloudflare Web Analytics ile sayılır, girdiğin tarihleri görmez.",
    },
  ],
};
trGun.jsonLd = [toolPage("tr", trGun, days), faqLd(trGun.faq)];

const kalan = TOOLS.find((t) => t.id === "kac-gun-kaldi");
const KALAN_SRC = {
  meb: "https://www.meb.gov.tr/2026-2027-egitim-ogretim-yili-takvimi-aciklandi/haber/41057/tr",
  diyanet: "https://vakithesaplama.diyanet.gov.tr/icerik.php?icerik=159",
  gunler: "https://vakithesaplama.diyanet.gov.tr/dini_gunler.php",
};

/** The deploy's day in Turkey; the page script recounts everything on the visitor's own day. */
const buildDay = (() => {
  const [y, m, d] = new Date().toLocaleDateString("en-CA", { timeZone: "Europe/Istanbul" }).split("-").map(Number);
  return { y, m, d };
})();
const buildToday = `Bugün: ${tarih(buildDay)} ${GUNLER[weekday(buildDay)]}`;

const trKalan = {
  kind: "tool",
  tool: "kalan",
  script: "kac-gun-kaldi.js",
  lang: "tr",
  path: kalan.tr.path,
  og: "kac-gun-kaldi",
  title: "Kaç gün kaldı? Ramazan, bayram, tatil ve her tarih",
  ogTitle: "Kaç gün kaldı",
  description: "Ramazan'a, bayrama, karneye ya da seçtiğin güne kaç gün kaldı? Sayı her gün güncelleniyor, saat de geri sayıyor. Tarihler Diyanet ve MEB takviminden.",
  h1: "Bir tarihe kaç gün kaldı?",
  lede: "Tarihi yaz ya da hazır günlerden birini seç, bugünden o güne kaç gün kaldığını gör. Kalan süre hafta ve ay olarak da yazıyor, saat satırı o günün başına kadar saniye saniye geri sayıyor. Tatillere ve okul tarihlerine kalan günler aşağıdaki tabloda, önümüzdeki dört ayın her günü de takvimde. Seçtiğin tarih hiçbir yere gönderilmez.",
  ui: {
    toolLabel: "Kaç gün kaldı hesaplama",
    title: "Hedef tarih",
    todayText: buildToday,
    target: "Tarih",
    day: "Gün",
    month: "Ay",
    year: "Yıl",
    dayPh: "GG",
    monthPh: "Ay seç",
    yearPh: "YYYY",
    months: AYLAR,
    picks: "Hazır tarihler",
    picksHtml: picksHtml(buildDay, 8),
    weeks: "Hafta",
    ymd: "Ay ve gün",
    weekdays: "Hafta içi gün (pazartesi-cuma)",
    clock: "Saatiyle kalan süre",
    clockHint: "Hedef günün 00.00'ına kadar",
    noscript: "Bu hesaplayıcı JavaScript ister. Elle saymak için bu ayda kalan günleri al, aradaki tam ayların gün sayılarını ekle, hedef tarihin ayın kaçı olduğunu da üstüne koy.",
    messages: {
      days: "{n} gün",
      leftLabel: "Kalan gün",
      passedLabel: "Geçen gün",
      today: "Bugün",
      on: "{date} {day} gününe kalan süre.",
      passedOn: "{date} {day} geride kaldı.",
      weeks: "{w} hafta",
      weeksDays: "{w} hafta {d} gün",
      yearPart: "{n} yıl",
      monthPart: "{n} ay",
      clock: "{d} gün {h} saat {m} dakika {s} saniye",
      todayIs: "Bugün: {date} {day}",
      badDate: "Tarihi gün, ay ve dört haneli yıl olarak gir, örneğin 8 Şubat 2027.",
      noSuchDay: "{month} {year} {days} gün çekiyor, bu ayda o gün yok.",
      outOfRange: "Tarih 1 ile 9999 yılları arasında kalmalı.",
    },
  },
  sections: [
    {
      id: "ramazan",
      title: "Ramazan'a kaç gün kaldı?",
      paragraphs: [
        `<strong id="ramazan-left">${ramazanText(buildDay)}</strong> ${a(KALAN_SRC.gunler, "Diyanet'in dini günler listesine")} göre 2027'de Ramazan 8 Şubat Pazartesi günü başlıyor. İlk oruç o gün tutuluyor, ilk sahura 7 Şubat'ı 8 Şubat'a bağlayan gece kalkılıyor.`,
        "Son oruç arefe günü, 8 Mart Pazartesi. Yani bu yıl 29 gün oruç var. Kadir Gecesi 5 Mart Cuma, bayramın ilk günü 9 Mart Salı.",
        "Ramazan'ın ilk günü okulların ikinci döneminin açıldığı güne denk geliyor. Saat saat geri sayım için yukarıdaki hazır tarihlerden Ramazan'ı seç.",
      ],
      note: "Ramazan'ın başlangıcı ve Kadir Gecesi 28 Aralık 2026'da Diyanet'in listesinden kontrol edildi.",
    },
    {
      id: "yaklasan",
      title: "Yaklaşan tatillere ve okul tarihlerine kaç gün kaldı?",
      paragraphs: [
        "Tablo resmî tatilleri, Ramazan'ın ilk gününü, sıradaki iki bayramı ve bu eğitim yılının okul tarihlerini en yakından başlayarak sıralıyor. Sayılar her gün kendiliğinden güncelleniyor, geçen tarih listeden düşüyor ve yerine bir sonraki yılınki geliyor.",
      ],
      html: `<div class="found-wrap hol-table kalan-list"><table class="found"><caption>Kalan gün sayısı, bugün sayılmadan.</caption><thead><tr><th scope="col">Gün</th><th scope="col" class="kalan-when">Tarih</th><th scope="col" class="n">Kalan</th></tr></thead><tbody id="upcoming-body">${upcomingHtml(buildDay)}</tbody></table></div>`,
      note: "Bayram tarihleri Diyanet'in resmî tatil listelerinden, okul tarihleri MEB'in 2026-2027 çalışma takviminden 10 Aralık 2026'da kontrol edildi.",
    },
    {
      id: "takvim",
      title: "Önümüzdeki aylarda her güne kaç gün kaldı",
      paragraphs: ["Her günün altında bugünden o güne kalan gün yazıyor. Bir güne dokunursan hesaplayıcı o tarihe geçiyor, kalan süreyi hafta ve saat olarak da görüyorsun. Geçmiş günler soluk duruyor."],
      html: `<div class="kalan-months" id="months">${monthsHtml(buildDay, 4)}</div>`,
    },
    {
      id: "nasil",
      title: "Kalan gün nasıl sayılır?",
      paragraphs: [
        "Kalan gün, bugünden hedef tarihe takvimde kaç gün ilerleneceğidir. Bugün sayılmaz: yarına 1 gün, haftaya bugüne 7 gün kalmıştır. 10 Aralık 2026'dan 1 Ocak 2027'ye 22 gün var, bu da 3 hafta 1 gün eder.",
        "Hedef günü de saymak istersen sonuca 1 ekle. Yılbaşı gecesi sorulduğunda çoğu kişi 31 Aralık'ı kasteder, o güne 1 Ocak'tan bir gün az kalır.",
        `Ay satırı takvime bakar: 10 Aralık'tan 8 Şubat 2027'ye 1 ay 29 gün var, toplam 60 gün. Hafta içi satırı aradaki pazartesi-cuma günlerini sayar, resmî tatilleri düşmez. Tatilleri de düşen sayım için <a href="/tr/is-gunu-hesaplama/">İş günü hesaplama</a> sayfasına bak.`,
        "Saat satırı hedef günün gece yarısına, yani 00.00'ına kadar kalan süreyi saniye saniye sayıyor. Sayım bu cihazın saatini kullanıyor.",
      ],
    },
    {
      id: "okul",
      title: "Karneye, yarıyıl tatiline ve okulların açılmasına kaç gün kaldı?",
      paragraphs: [
        `${a(KALAN_SRC.meb, "MEB'in 2026-2027 çalışma takvimine")} göre birinci dönem 22 Ocak 2027 Cuma günü bitiyor. Yarıyıl tatili 25 Ocak Pazartesi başlayıp 5 Şubat Cuma günü sona eriyor, ikinci dönem 8 Şubat 2027 Pazartesi açılıyor.`,
        "İkinci dönem ara tatili 8-12 Mart 2027 arasında. Ramazan Bayramı da 9 Mart'ta başladığı için bu yıl ara tatil bayramla aynı haftaya denk geliyor. Okullar 25 Haziran 2027 Cuma günü kapanıyor.",
      ],
      note: "Okul tarihleri 10 Aralık 2026'da meb.gov.tr'deki duyurudan kontrol edildi.",
    },
    {
      id: "bayram",
      title: "Bayramlara kaç gün kaldı?",
      paragraphs: [
        `Ramazan ve Kurban bayramları ay takvimine göre belirlendiği için her yıl yaklaşık 11 gün öne kayıyor. ${a(KALAN_SRC.diyanet, "Diyanet'in 2027 listesine")} göre Ramazan Bayramı 9-11 Mart, Kurban Bayramı 16-19 Mayıs 2027'de. Arefe günleri 8 Mart ve 15 Mayıs, ikisinde de öğleden sonra tatil.`,
        `Tabloda bayramın ilk günü yer alıyor. Sabit tarihli tatiller ${a(GUN_SRC.tatil, "2429 sayılı Kanun'dan")} geliyor: 1 Ocak, 23 Nisan, 1 Mayıs, 19 Mayıs, 15 Temmuz, 30 Ağustos ve 29 Ekim.`,
      ],
      note: "Bayram tarihleri 10 Aralık 2026'da Diyanet'in 2027 resmî tatil günleri sayfasından kontrol edildi.",
    },
  ],
  faqTitle: "Sık sorulanlar",
  faq: [
    {
      q: "2027'de Ramazan ne zaman başlıyor?",
      a: "8 Şubat 2027 Pazartesi. 28 Aralık 2026'dan o güne 42 gün var. Ramazan 29 gün sürüyor, bayram 9 Mart Salı günü başlıyor.",
    },
    {
      q: "Ramazan her yıl neden farklı tarihte?",
      a: "Ay takvimi güneş takviminden yaklaşık 11 gün kısa. Bu yüzden Ramazan her yıl 10-11 gün öne geliyor.",
    },
    {
      q: "Yılbaşına kaç gün kaldı?",
      a: "Hazır tarihlerden Yılbaşı'nı seç, sayım 1 Ocak'a geçer. 10 Aralık 2026'dan 1 Ocak 2027'ye 22 gün var. Yılbaşı gecesi, yani 31 Aralık için bu sayıdan 1 çıkar.",
    },
    {
      q: "Karneye ve yarıyıl tatiline kaç gün kaldı?",
      a: "MEB takvimine göre birinci dönem 22 Ocak 2027 Cuma günü bitiyor, yarıyıl tatili 25 Ocak'ta başlıyor. İkinci dönem 8 Şubat 2027'de açılıyor. Bu tarihleri hazır düğmelerden seçebilir, tabloda da görebilirsin.",
    },
    {
      q: "Ramazan Bayramı'na kaç gün kaldı?",
      a: "Diyanet'in 2027 listesine göre Ramazan Bayramı 9 Mart 2027 Salı günü başlıyor, arefe 8 Mart. 10 Aralık 2026'dan bayramın ilk gününe 89 gün var.",
    },
    {
      q: "Bugün de sayılıyor mu?",
      a: "Hayır. Sayım yarından başlıyor, yarına 1 gün kalmıştır. Hedef günü de saymak istersen sonuca 1 ekle.",
    },
    {
      q: "İki tarih arasında kaç gün olduğunu nasıl bulurum?",
      a: 'Başlangıç bugün değilse <a href="/tr/gun-hesaplama/">Gün hesaplama</a> sayfasını kullan. İki tarihi yazınca aradaki gün sayısı yıl ve ay olarak da çıkıyor, tarihe gün ekleyip çıkarmak da orada.',
    },
    {
      q: "Kaç iş günü kaldı?",
      a: 'Hafta içi satırı pazartesi-cuma günlerini sayar ama resmî tatilleri düşmez. Hafta sonu ve tatiller hariç sayım için <a href="/tr/is-gunu-hesaplama/">İş günü hesaplama</a> sayfasını kullan, arefeyi yarım gün sayar.',
    },
    {
      q: "Seçtiğim tarih bir yere kaydediliyor mu?",
      a: "Hayır. Hesap bu sekmede yapılır, tarih hiçbir sunucuya gönderilmez ve saklanmaz. Seçtiğin tarih adres çubuğunda # işaretinden sonra yazar, bağlantıyı paylaşırsan aynı tarih açılır; bu kısım da sunucuya gitmez. Sayfa görüntülemeleri Cloudflare Web Analytics ile sayılır, seçtiğin tarihi görmez.",
    },
  ],
};
trKalan.jsonLd = [toolPage("tr", trKalan, kalan), faqLd(trKalan.faq)];

const isGunu = TOOLS.find((t) => t.id === "is-gunu-hesaplama");
const ISG_SRC = {
  tatil: GUN_SRC.tatil,
  netdays: "https://support.microsoft.com/tr-tr/excel/functions/networkdays-intl-function",
  workday: "https://support.microsoft.com/tr-tr/excel/functions/workday-intl-function",
};

/** Diyanet's yearly "Resmi Tatil Günleri" pages; 2022 has its own address, later years are content pages. */
const DIYANET_YEAR = Object.fromEntries(
  [2022, 2023, 2024, 2025, 2026, 2027, 2028, 2029, 2030, 2031, 2032, 2033, 2034, 2035].map((y, i) => [
    y,
    y === 2022 ? "https://vakithesaplama.diyanet.gov.tr/resmitatiller.php?yil=2022" : `https://vakithesaplama.diyanet.gov.tr/icerik.php?icerik=${[155, 156, 157, 158, 159, 193, 194, 195, 196, 197, 198, 199, 200][i - 1]}`,
  ]),
);

/** "19-22 Mart" or "28 Şubat - 4 Mart": the arefe through the last bayram day. */
function bayramSpan(b) {
  const end = addDays(b.arefe, b.kind === "ramazan" ? 3 : 4);
  return end.m === b.arefe.m ? `${b.arefe.d}-${end.d} ${AYLAR[end.m - 1]}` : `${b.arefe.d} ${AYLAR[b.arefe.m - 1]} - ${end.d} ${AYLAR[end.m - 1]}`;
}

function bayramTable() {
  const rows = [];
  for (let y = SOURCE_YEARS.first; y <= SOURCE_YEARS.last; y++) {
    const cell = (kind) =>
      BAYRAMS.filter((b) => b.kind === kind && b.arefe.y === y)
        .map(bayramSpan)
        .join(", ") || "-";
    rows.push(`<tr><th scope="row"><a href="${DIYANET_YEAR[y]}" rel="noopener">${y}</a></th><td>${cell("ramazan")}</td><td>${cell("kurban")}</td><td class="n">${formatValue(yearTotal(y))}</td></tr>`);
  }
  return `<div class="found-wrap hol-table"><table class="found"><caption>Arefe günüyle birlikte bayram tarihleri ve yılın iş günü sayısı (cumartesi tatil, arefe ve 28 Ekim yarım gün). Yıl bağlantısı Diyanet'in o yılki listesini açar.</caption><thead><tr><th scope="col">Yıl</th><th scope="col">${BAYRAM_NAMES.ramazan}</th><th scope="col">${BAYRAM_NAMES.kurban}</th><th scope="col" class="n">İş günü</th></tr></thead><tbody>${rows.join("")}</tbody></table></div>`;
}

const ramazan27 = BAYRAMS.find((b) => b.kind === "ramazan" && b.arefe.y === 2027);
const kurban27 = BAYRAMS.find((b) => b.kind === "kurban" && b.arefe.y === 2027);
const bayramDays = (b) => {
  const first = addDays(b.arefe, 1);
  const last = addDays(b.arefe, b.kind === "ramazan" ? 3 : 4);
  return `${first.d}-${last.d} ${AYLAR[last.m - 1]}`;
};
const y2026 = countBusinessDays({ y: 2026, m: 1, d: 1 }, { y: 2026, m: 12, d: 31 });
const jan2026 = countBusinessDays({ y: 2026, m: 1, d: 1 }, { y: 2026, m: 1, d: 31 });

const MONTH_YEARS = [2026, 2027];
const monthCount = (y, m) => countBusinessDays({ y, m, d: 1 }, { y, m, d: new Date(Date.UTC(y, m, 0)).getUTCDate() });
const may2026 = monthCount(2026, 5);
const dec2026 = monthCount(2026, 12);

function monthTable() {
  const rows = AYLAR.map((name, i) => `<tr><th scope="row">${name}</th>${MONTH_YEARS.map((y) => `<td class="n">${formatValue(monthCount(y, i + 1).value)}</td>`).join("")}</tr>`).join("");
  const head = MONTH_YEARS.map((y) => `<th scope="col" class="n">${y}</th>`).join("");
  const total = MONTH_YEARS.map((y) => `<td class="n">${formatValue(yearTotal(y))}</td>`).join("");
  return `<div class="found-wrap hol-table isg-ay"><table class="found"><caption>Ayın iş günü sayısı: cumartesi ve pazar tatil, arefe ve 28 Ekim yarım gün.</caption><thead><tr><th scope="col">Ay</th>${head}</tr></thead><tbody>${rows}</tbody><tfoot><tr><th scope="row">Yıl</th>${total}</tr></tfoot></table></div>`;
}

const trIsGunu = {
  kind: "tool",
  tool: "isgunu",
  script: "is-gunu-hesaplama.js",
  lang: "tr",
  path: isGunu.tr.path,
  og: "is-gunu-hesaplama",
  title: "İş günü hesaplama: resmî tatiller ve hafta sonu hariç",
  ogTitle: "İş günü hesaplama",
  description: "İki tarih arasındaki iş gününü hafta sonu ve resmî tatiller hariç hesapla, tarihe iş günü ekle. 2026 ve 2027 için ay ay iş günü sayısı, arefe yarım gün.",
  h1: "İki tarih arası iş günü hesaplama",
  lede: `Başlangıç ve bitiş tarihini seç; hafta sonları ve resmî tatiller düşülmüş iş günü sayısı çıksın, aralığa denk gelen tatiller de tek tek listelensin. Alttaki hesaplayıcı bir tarihe iş günü ekler ya da çıkarır. ${SOURCE_YEARS.first}-${SOURCE_YEARS.last} arasındaki Ramazan ve Kurban bayramı tarihleri Diyanet İşleri Başkanlığı'nın resmî tatil listelerinden alındı. Girdiğin tarihler hiçbir yere gönderilmez.`,
  ui: {
    toolLabel: "İş günü hesaplama",
    optionsLabel: "Sayım ayarları",
    holidays: "Resmî tatilleri düş",
    holidaysHint: "2429 sayılı Kanun'daki genel tatiller ve bayramlar.",
    saturday: "Cumartesi iş günü",
    saturdayHint: "Haftada altı gün çalışılan işyerleri için.",
    arefe: "Arefe ve 28 Ekim",
    arefes: [
      ["half", "Yarım gün"],
      ["work", "Tam iş günü"],
      ["off", "Tatil"],
    ],
    start: "Başlangıç tarihi",
    end: "Bitiş tarihi",
    base: "Tarih",
    day: "Gün",
    month: "Ay",
    year: "Yıl",
    dayPh: "GG",
    monthPh: "Ay seç",
    yearPh: "YYYY",
    months: [...AYLAR],
    today: "Bugün",
    includeStart: "Başlangıç gününü de say",
    includeStartHint: "Bitiş günü her zaman sayılır. Süre başlangıcın ertesi gününden işliyorsa işareti kaldır.",
    between: {
      title: "İki tarih arası iş günü",
      question: "Örnek: 1-31 Ocak 2026 arasında kaç iş günü var?",
    },
    shift: {
      title: "Tarihe iş günü ekle ya da çıkar",
      question: "Örnek: 2 Aralık 2026'dan 20 iş günü sonra hangi tarih?",
      result: "Sonuç tarihi",
    },
    opLabel: "İş günü eklensin mi çıkarılsın mı?",
    ops: [
      ["add", "İş günü ekle"],
      ["sub", "İş günü çıkar"],
    ],
    shiftDays: "İş günü sayısı",
    shiftPh: "Örneğin 20",
    resultLabel: "İş günü sayısı",
    calendar: "Takvim günü",
    weekend: "Hafta sonu",
    holidayRow: "Hafta içine denk gelen tatil",
    halfRow: "Yarım gün (arefe, 28 Ekim)",
    shiftCalendar: "Takvim günü farkı",
    holTitle: "Aralıktaki tatiller",
    shiftHolTitle: "Atlanan tatiller",
    holDate: "Tarih",
    holName: "Tatil",
    holEffect: "Sayıma etkisi",
    formula: "Hesap",
    noscript: "Bu hesaplayıcı JavaScript ister. Elle saymak için aradaki takvim günlerinden cumartesi ve pazarları, sonra hafta içine denk gelen resmî tatilleri çıkar; arefe ve 28 Ekim yarım gün sayılır.",
    messages: {
      workDays: "{n} iş günü",
      range: "{from} ile {to} arası, iki gün de dahil.",
      rangeNoStart: "{from} hariç, {to} dahil.",
      days: "{n} gün",
      formulaCal: "{n} takvim günü",
      formulaWeekend: "{n} hafta sonu",
      formulaHoliday: "{n} tatil",
      formulaHalf: "{n} yarım gün x 0,5",
      formulaResult: "{n} iş günü",
      effectOff: "Düşüldü",
      effectHalf: "Yarım gün sayıldı",
      effectWork: "İş günü sayıldı",
      effectWeekend: "Hafta sonuna denk geldi",
      more: "Listede ilk {shown} tatil var, aralıkta toplam {n} tatil günü bulunuyor.",
      fixedOnly: "{years} için bayram tarihleri elimizde yok: bu yıllarda yalnızca sabit tarihli tatiller düşüldü, Ramazan ve Kurban bayramları düşülmedi.",
      none: "{years} için tatil düşülmedi, yalnızca hafta sonları çıkarıldı: bugünkü tatil listesi 2017'den beri geçerli.",
      formulaAdd: "{base} + {n} iş günü = {out}",
      formulaSub: "{base} - {n} iş günü = {out}",
      after: "{weekday}, {n} takvim günü sonra",
      before: "{weekday}, {n} takvim günü önce",
      halfOver: "Arada yarım gün olduğu için bu tarihe kadar {n} iş günü geçmiş olur; {goal} iş günü bu günde dolar.",
      badStart: "Başlangıç tarihini gün, ay ve dört haneli yıl olarak gir, örneğin 1 Ocak 2026.",
      badEnd: "Bitiş tarihini gün, ay ve dört haneli yıl olarak gir.",
      badBase: "Tarihi gün, ay ve dört haneli yıl olarak gir.",
      needStart: "Başlangıç tarihini de gir.",
      needEnd: "Bitiş tarihini de gir.",
      needBase: "Tarihi de gir.",
      badShift: "İş günü sayısını 20 gibi bir tam sayı olarak yaz.",
      noSuchDay: "{month} {year} {days} gün çekiyor, bu ayda o gün yok.",
      outOfRange: "Tarihler 1 ile 9999 yılları arasında kalmalı.",
      swapped: "Bitiş tarihi başlangıçtan önceydi, hesaplayıcı ikisinin yerini değiştirdi.",
    },
  },
  sections: [
    {
      id: "nasil",
      title: "İş günü nasıl hesaplanır?",
      paragraphs: [
        `İş günü, hafta sonu ya da resmî tatil olmayan gündür. İki tarih arasındaki iş gününü bulmak için aradaki takvim günlerinden önce cumartesi ve pazarlar, sonra hafta içine denk gelen resmî tatiller çıkarılır. Ocak 2026'nın ${jan2026.calendarDays} gününden ${jan2026.weekendDays}'u hafta sonu, 1 Ocak da tatil olduğu için ayda ${formatValue(jan2026.value)} iş günü vardır.`,
        "Hesaplayıcı başlangıç ve bitiş gününü de sayar; ikisi aynı iş günüyse sonuç 1 iş günüdür. İlk günün sayılmadığı, sürenin ertesi günden işlediği durumlarda Başlangıç gününü de say işaretini kaldır.",
        `İş günü eklerken başlangıç tarihi sayılmaz, sayım ertesi günden başlar. 2 Aralık 2026'ya 20 iş günü eklenince 30 Aralık 2026 çıkar: araya giren dört hafta sonu atlanır. Araya bir bayram girerse sonuç o kadar ileri kayar.`,
        "Arefe yarım gün sayıldığında eklenen iş günü her zaman tam bir güne denk gelmez. Böyle bir durumda sonuç, istenen iş gününün dolduğu ilk gündür. 18 Mart 2026'ya 1 iş günü eklenince 23 Mart çıkar, çünkü 19 Mart Ramazan Bayramı arefesi, 20 Mart da bayramın ilk günüdür.",
      ],
    },
    {
      id: "tatiller",
      title: "Resmî tatiller ve arefe günleri",
      paragraphs: [
        `${a(ISG_SRC.tatil, "2429 sayılı Ulusal Bayram ve Genel Tatiller Hakkında Kanun'a")} göre her yıl aynı tarihte gelen genel tatiller 1 Ocak, 23 Nisan, 1 Mayıs, 19 Mayıs, 15 Temmuz, 30 Ağustos ve 29 Ekim'dir. Cumhuriyet Bayramı 28 Ekim saat 13.00'te başlar.`,
        `Kanuna göre Ramazan Bayramı arefe günü saat 13.00'ten itibaren 3,5 gün, Kurban Bayramı 4,5 gün sürer. Bu bayramlar hicri takvime göre belirlendiği için her yıl yaklaşık 11 gün öne kayar. Hesaplayıcı ${SOURCE_YEARS.first}-${SOURCE_YEARS.last} bayram tarihlerini Diyanet İşleri Başkanlığı'nın yıllık resmî tatil listelerinden alır. Bu aralığın dışındaki yıllarda yalnızca sabit tarihli tatiller düşülür ve sonucun altında bunu söyleyen bir uyarı çıkar. 15 Temmuz tatili 2016'da 6752 sayılı Kanun'la eklendiği için 2017'den önceki yıllarda hiç tatil düşülmez.`,
        "Arefe günleri ve 28 Ekim, sabah çalışılan ve saat 13.00'ten sonra tatil olan yarım günlerdir. Hesaplayıcı bunları varsayılan olarak yarım iş günü sayar, bu yüzden sonuç 249,5 gibi buçuklu çıkabilir. Bu günleri tam gün çalışılmış ya da tamamen tatil saymak istersen Arefe ve 28 Ekim seçeneğini değiştir.",
        "Bayram hafta içine uzandığında kamu personeline Cumhurbaşkanlığı genelgesiyle idari izin verilebilir. İdari izin resmî tatil değildir; hesaplayıcı bu günleri iş günü sayar.",
      ],
      html: bayramTable(),
      note: `2429 sayılı Kanun 2 Aralık 2026'da mevzuat.gov.tr'deki güncel metinden, bayram tarihleri aynı gün Diyanet İşleri Başkanlığı'nın ${SOURCE_YEARS.first}-${SOURCE_YEARS.last} resmî tatil listelerinden kontrol edildi.`,
    },
    {
      id: "aylar",
      title: "2026 ve 2027'de ay ay iş günü sayısı",
      paragraphs: [
        `Bir ayın iş günü sayısı, içindeki hafta sonu günlerine ve hafta içine gelen tatillere göre değişir. Mayıs 2026'da 1 Mayıs, 19 Mayıs ve Kurban Bayramı'nın üç günü hafta içine denk geliyor, arefe de yarım gün; ayda yalnızca ${formatValue(may2026.value)} iş günü kalıyor. Aralık 2026'da hiç tatil yok, hafta sonu da ${dec2026.weekendDays} gün. ${formatValue(dec2026.value)} iş günüyle yılın en uzun ayı bu.`,
        `Aylık mesaiyi bulmak için ayın iş günü sayısını günlük çalışma saatiyle çarp: Haziran 2026'nın ${formatValue(monthCount(2026, 6).value)} iş günü, günde 8 saatle ${monthCount(2026, 6).value * 8} saat eder. Cumartesi çalışılan ya da arefesi tam gün sayılan bir işyeri için ayı yukarıdaki hesaplayıcıda say.`,
      ],
      html: monthTable(),
    },
    {
      id: "sure",
      title: "İş günüyle verilen süre takvimde kaç gün eder?",
      paragraphs: [
        "Kargo ve iade süreleri çoğu zaman iş günüyle verilir. 7 iş günü, hafta sonları ve resmî tatiller sayılmadan geçen yedi gün demek. Araya tatil girmezse hafta içi bir günde başlayan 5 iş günlük süre tam bir hafta sonra, 7. takvim gününde dolar.",
        "Aynı hesapla 10 iş günü 14, 20 iş günü 28, 30 iş günü 42 takvim günü sürer. 7 iş günü ise başladığı güne bağlı: pazartesiden çarşambaya kadar verilen süre 9, perşembe ya da cuma verilen süre 11 takvim günü sonra dolar, çünkü araya iki hafta sonu girer. Bayram araya girerse süre uzar, kesin tarihi Tarihe iş günü ekle hesaplayıcısında bul.",
      ],
    },
    {
      id: "cumartesi",
      title: "Cumartesi iş günü sayılır mı?",
      paragraphs: [
        "Hesaplayıcı cumartesi ve pazarı varsayılan olarak hafta sonu sayar. Cumartesi de çalışılan bir işyeri için Cumartesi iş günü seçeneğini aç: yalnızca pazarlar düşülür, cumartesiye denk gelen bayram günleri ise tatil olarak çıkarılır.",
        "2429 sayılı Kanun'un 2. maddesi, cuma akşamı sona eren bir bayram ya da genel tatilden sonraki cumartesinin de tamamen tatil yapılacağını söyler. Hesaplayıcı bu cumartesileri ayrıca düşmez; cumartesiyi iş günü sayıyorsan ve aralıkta böyle bir hafta varsa sonucu buna göre kontrol et.",
      ],
    },
  ],
  faqTitle: "Sık sorulanlar",
  faq: [
    {
      q: "İş günü nasıl hesaplanır?",
      a: `İki tarih arasındaki takvim günlerinden hafta sonları ve hafta içine denk gelen resmî tatiller çıkarılır. Arefe ve 28 Ekim yarım gün sayılırsa her biri yarım gün düşer. 1-31 Ocak 2026 arasında ${jan2026.calendarDays} takvim gününden ${jan2026.weekendDays} hafta sonu günü ve 1 Ocak çıkınca ${formatValue(jan2026.value)} iş günü kalır.`,
    },
    {
      q: "İki tarih arasında iş günü nasıl hesaplanır?",
      a: "Başlangıç ve bitiş tarihini gir; iki gün de sayıma girer. İlk gün sayılmayacaksa Başlangıç gününü de say işaretini kaldır. Sonucun altında takvim günü, hafta sonu ve tatil sayısı ile aralıktaki her tatilin sayıma etkisi görünür.",
    },
    {
      q: "1 haftada kaç iş günü var?",
      a: "Cumartesi ve pazarın tatil olduğu düzende haftada 5, cumartesi de çalışılan düzende 6 iş günü vardır. Haftaya bir tatil denk gelirse sayı düşer: 25-29 Mayıs 2026 haftasında yalnızca pazartesi tam iş günüdür, salı Kurban Bayramı arefesi olduğu için yarım gündür ve toplam 1,5 iş günü eder.",
    },
    {
      q: "7 iş günü ne demek?",
      a: "Hafta sonları ve resmî tatiller sayılmadan geçen yedi gün demek. Araya tatil girmezse pazartesiden çarşambaya kadar başlayan süre 9, perşembe ya da cuma başlayan süre 11 takvim günü sonra dolar.",
    },
    {
      q: "İş günü cumartesi dahil mi?",
      a: "Cumartesinin iş günü sayılıp sayılmadığı işyerinin çalışma düzenine bağlıdır. Hesaplayıcı cumartesiyi varsayılan olarak tatil sayar; altı gün çalışılan bir işyeri için Cumartesi iş günü seçeneğini aç.",
    },
    {
      q: "Resmî tatil iş günü sayılır mı?",
      a: "Hayır. Hafta içine denk gelen resmî tatil iş günü sayılmaz ve hesaplayıcı onu düşer. Hafta sonuna denk gelen tatil zaten iş günü olmadığı için sonucu değiştirmez; listede Hafta sonuna denk geldi olarak görünür.",
    },
    {
      q: "Arefe günü iş günü mü?",
      a: "Ramazan ve Kurban bayramı arefesi ile 28 Ekim, saat 13.00'e kadar çalışılan yarım günlerdir. Hesaplayıcı bunları yarım iş günü sayar; istersen tam iş günü ya da tatil olarak da seçebilirsin.",
    },
    {
      q: "Resmî tatil günleri nasıl belirlenir?",
      a: `Sabit tarihli tatiller 2429 sayılı Kanun'da yazılıdır ve her yıl aynı tarihe gelir. Ramazan ve Kurban bayramı hicri takvime göre belirlenir, tarihlerini Diyanet İşleri Başkanlığı yayımlar. 2027'de Ramazan Bayramı ${bayramDays(ramazan27)}, Kurban Bayramı ${bayramDays(kurban27)} tarihlerindedir; arefeleri ${tarih(ramazan27.arefe)} ${GUNLER[weekday(ramazan27.arefe)]} ve ${tarih(kurban27.arefe)} ${GUNLER[weekday(kurban27.arefe)]} günüdür.`,
    },
    {
      q: "2026 yılında kaç iş günü var?",
      a: `Cumartesi tatil, arefe ve 28 Ekim yarım gün sayıldığında 2026'da ${formatValue(yearTotal(2026))}, 2027'de ${formatValue(yearTotal(2027))} iş günü vardır. 2026'da hafta içine ${y2026.holidayDays} tam gün tatil ve ${y2026.halfDays} yarım gün denk gelir. Öteki yıllar yukarıdaki tabloda.`,
    },
    {
      q: "Excel'de iş günü nasıl hesaplanır?",
      a: `${a(ISG_SRC.netdays, "TAMİŞGÜNÜ.ULUSL")} işlevi iki tarih arasındaki iş gününü, ${a(ISG_SRC.workday, "İŞGÜNÜ.ULUSL")} bir tarihe iş günü eklenmiş tarihi verir. İşlevler resmî tatilleri kendiliğinden bilmez; tarihlerini bir hücre aralığına yazıp tatiller bağımsız değişkenine vermen gerekir. Hafta sonu bağımsız değişkenine 11 yazarsan yalnızca pazar tatil sayılır. Bu işlevler tam günlerle çalışır; arefe gibi yarım günleri ya iş günü ya da tatil olarak girebilirsin.`,
    },
    {
      q: "İki tarih arasında kaç gün var?",
      a: 'Takvim günü satırı, hafta sonları ve tatiller dahil aradaki gün sayısını verir. Yıl, ay ve hafta olarak süre için <a href="/tr/gun-hesaplama/">Gün hesaplama</a> sayfasını kullan.',
    },
    {
      q: "İş günü sayısından mesai saati nasıl bulunur?",
      a: 'İş günü sayısını günlük çalışma süresiyle çarp: günde 8 saat çalışılan ve 21 iş günü olan bir ayda bu 168 saat eder. Günlük süreyi giriş ve çıkış saatinden, molayı düşerek bulmak için <a href="/tr/saat-hesaplama/">Saat hesaplama</a> sayfasını kullan.',
    },
    {
      q: "Girdiğim tarihler bir yere kaydediliyor mu?",
      a: "Hayır. Hesap bu sekmedeki JavaScript ile yapılır, tarihler hiçbir sunucuya gönderilmez. Sayfa yalnızca seçtiğin ayarları bu tarayıcıda hatırlar. Sayfa görüntülemeleri Cloudflare Web Analytics ile sayılır, girdiğin tarihleri görmez.",
    },
  ],
};
trIsGunu.jsonLd = [toolPage("tr", trIsGunu, isGunu), faqLd(trIsGunu.faq)];

const saat = TOOLS.find((t) => t.id === "saat-hesaplama");
const SAAT_SRC = { is: "https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=4857&MevzuatTur=1&MevzuatTertip=5" };

/** Common minutes as decimal hours, worked out by the same function the calculator uses. */
/** Hours searched as "kaç gün", split into whole days and the hours left over. */
function hourDayTable() {
  const rows = [24, 36, 48, 72, 96, 100, 120, 168, 200, 240, 336, 500, 720, 1000]
    .map((h) => {
      const d = Math.floor(h / 24);
      const r = h % 24;
      return `<tr><th scope="row" class="n">${h.toLocaleString("tr-TR")}</th><td class="n">${d} gün${r ? ` ${r} saat` : ""}</td></tr>`;
    })
    .join("");
  return `<div class="found-wrap hol-table saat-table saat-gun"><table class="found"><caption>Saatin gün karşılığı: tam günler ve artan saat.</caption><thead><tr><th scope="col" class="n">Saat</th><th scope="col" class="n">Gün</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

function minuteTable() {
  const rows = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 90]
    .map((m) => `<tr><th scope="row" class="n">${m}</th><td class="n">${isExactHours(m) ? "" : "≈ "}${decimalHours(m)}</td></tr>`)
    .join("");
  return `<div class="found-wrap hol-table saat-table"><table class="found"><caption>Dakikanın ondalık saat karşılığı, virgülden sonra iki basamağa yuvarlanmış.</caption><thead><tr><th scope="col" class="n">Dakika</th><th scope="col" class="n">Ondalık saat</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

const trSaat = {
  kind: "tool",
  tool: "saat",
  script: "saat-hesaplama.js",
  lang: "tr",
  path: saat.tr.path,
  og: "saat-hesaplama",
  title: "Saat hesaplama: iki saat arası, kaç gün kaç saat oldu",
  ogTitle: "Saat hesaplama",
  description: "İki saat arasındaki süreyi mola dahil hesapla. Bir tarihten bugüne kaç gün kaç saat oldu ya da kaç saat kaldı gör, saate süre ekle, süreleri topla.",
  h1: "İki saat arası süre hesaplama",
  lede: "Başlangıç ve bitiş saatini yaz; aradaki süre saat ve dakika, toplam dakika ve ondalık saat olarak çıksın. Bitiş saati başlangıçtan önceyse süre gece yarısını geçip ertesi güne uzanır. Mola verdiysen dakikasını yazman yeterli. Bir tarihten beri kaç gün kaç saat geçtiğini ya da bir güne kaç saat kaldığını ikinci hesaplayıcı söyler. Alttaki ikisi saate süre ekler ve süreleri toplar. Girdiklerin hiçbir yere gönderilmez.",
  ui: {
    toolLabel: "Saat hesaplama",
    barHint: "Saatleri 08:30, 8.30 ya da 0830 diye yazabilirsin. Saat 24 saatlik düzende okunur, gece yarısı 00:00'dır.",
    formula: "Hesap",
    start: { label: "Başlangıç saati", ph: "08:30" },
    end: { label: "Bitiş saati", ph: "17:00" },
    brk: { label: "Mola (dakika)", ph: "Örneğin 60", hint: "İsteğe bağlı. Yazdığın dakika süreden düşülür." },
    base: { label: "Saat", ph: "22:00" },
    hours: { label: "Saat", ph: "Örneğin 3" },
    minutes: { label: "Dakika", ph: "Örneğin 30" },
    span: {
      title: "İki saat arası süre",
      question: "Örnek: 08:30'da başlayıp 17:00'de biten, 1 saat molalı mesai kaç saat sürer?",
      result: "Süre",
    },
    day: "Gün",
    month: "Ay",
    year: "Yıl",
    dayPh: "GG",
    monthPh: "Ay seç",
    yearPh: "YYYY",
    months: AYLAR,
    today: "Bugün",
    el: {
      title: "Kaç gün kaç saat oldu ya da kaldı?",
      question: "Örnek: 14 Şubat 2024 saat 20:00'den bu yana kaç gün, kaç saat geçti?",
      from: "Tarih",
      fromTime: { label: "Saati (isteğe bağlı)", ph: "20:00", hint: "Boş bırakırsan günün başı, 00:00 sayılır." },
      to: "Bitiş tarihi (isteğe bağlı)",
      toTime: { label: "Bitiş saati (isteğe bağlı)", ph: "09:00", hint: "Bitiş tarihini boş bırakırsan şu ana kadar sayılır ve sonuç kendiliğinden ilerler." },
      result: "Geçen ya da kalan süre",
    },
    shift: {
      title: "Saate süre ekle ya da çıkar",
      question: "Örnek: 22:00'ye 3 saat 30 dakika eklenince saat kaç olur?",
      result: "Sonuç saati",
    },
    sum: {
      title: "Süre toplama",
      question: "Örnek: pazartesi 7 saat 45 dakika, salı 8 saat 30 dakika çalışan biri toplam kaç saat çalışmış olur?",
      result: "Toplam süre",
    },
    opLabel: "Süre eklensin mi çıkarılsın mı?",
    ops: [
      ["add", "Süre ekle"],
      ["sub", "Süre çıkar"],
    ],
    rows: {
      gross: "Molasız süre",
      brk: "Mola",
      minutes: "Dakika olarak",
      decimal: "Ondalık saat",
      duration: "Süre",
      hm: "Saat:dakika",
      ymd: "Yıl, ay, gün",
      hours: "Toplam saat",
    },
    hourHead: "Saat",
    minuteHead: "Dakika",
    hPh: ["Örneğin 7", "Örneğin 8"],
    mPh: ["Örneğin 45", "Örneğin 30"],
    addRow: "Satır ekle",
    noscript: "Bu hesaplayıcı JavaScript ister. Elle hesaplamak için iki saati de dakikaya çevir (saat × 60 + dakika) ve bitişten başlangıcı çıkar. Sonuç eksi çıkarsa 1.440 ekle, sonra 60'a bölerek saate çevir.",
    messages: {
      minutes: "{n} dakika",
      hours: "{n} saat",
      none: "Yok",
      sameDay: "{start} ile aynı gün {end} arası",
      nextDay: "{start} ile ertesi gün {end} arası",
      nightNote: "Bitiş saati başlangıçtan önce olduğu için ertesi güne geçildi: gece yarısına kadar {before}, sonrasında {after}.",
      sameTime: "Başlangıç ve bitiş aynı saat, aradaki süre 0. Tam 24 saati hesaplamak için 00:00 ile 24:00 yaz.",
      formulaDay: "{end} - {start} = {gross}",
      formulaNight: "(24:00 - {start}) + {end} = {gross}",
      formulaBreak: "{gross} - {brk} dakika mola = {net}",
      formulaDec: "{min} dakika ÷ 60 {eq} {dec} saat",
      breakTooLong: "Mola ({brk} dakika) iki saat arasındaki süreden ({gross}) uzun olamaz.",
      badStart: "Başlangıç saatini 08:30 gibi saat ve dakika olarak yaz.",
      badEnd: "Bitiş saatini 17:00 gibi saat ve dakika olarak yaz.",
      badBreak: "Molayı 45 gibi tam dakika olarak yaz.",
      needStart: "Başlangıç saatini de yaz.",
      needEnd: "Bitiş saatini de yaz.",
      badBase: "Saati 22:00 gibi saat ve dakika olarak yaz.",
      needBase: "Saati de yaz.",
      badHours: "Saati 3 gibi tam sayı olarak yaz.",
      badMinutes: "Dakikayı 30 gibi tam sayı olarak yaz.",
      elPast: "{from} tarihinden şu ana kadar geçti",
      elLeft: "{from} tarihine kaldı",
      elBetween: "{from} ile {to} arası",
      elYmd: "{y} yıl {m} ay {d} gün",
      elSwapped: "İkinci tarih birinciden önce. Aradaki süre aynı olduğu için yer değiştirilip hesaplandı.",
      formulaEl: "{d} gün × 24 saat + {rest} = {h}",
      badFrom: "Böyle bir tarih yok. Günü ve ayı kontrol et.",
      badTo: "Böyle bir bitiş tarihi yok. Günü ve ayı kontrol et.",
      badClock: "Saati 20:00 gibi saat ve dakika olarak yaz.",
      needTo: "Bitiş saati için bitiş tarihini de yaz.",
      day0: "Aynı gün",
      day1: "Ertesi gün",
      dayMinus1: "Önceki gün",
      dayLater: "{n} gün sonra",
      dayEarlier: "{n} gün önce",
      formulaAdd: "{base} + {dur} = {out}",
      formulaSub: "{base} - {dur} = {out}",
      formulaDayNote: "{out} ({day})",
      sumSub: "{n} sürenin toplamı",
      formulaSum: "{terms} = {hm}",
      carry: "60 ve üstündeki dakikalar saate çevrildi.",
      hRow: "{n}. satırın saati",
      mRow: "{n}. satırın dakikası",
      removeRow: "{n}. satırı sil",
      badRow: "{n}. satırdaki süre okunamadı. Saati ve dakikayı tam sayı olarak yaz.",
    },
  },
  sections: [
    {
      id: "nasil",
      title: "İki saat arası süre nasıl hesaplanır?",
      paragraphs: [
        "İki saati de gece yarısından beri geçen dakikaya çevir: saat × 60 + dakika. Sonra bitişten başlangıcı çıkar. 08:30 ile 17:15 arası için 8 × 60 + 30 = 510 ve 17 × 60 + 15 = 1.035 dakika bulunur, fark 525 dakikadır. 525'i 60'a bölünce 8 tam saat çıkar ve 45 dakika artar: süre 8 saat 45 dakikadır.",
        "Kâğıt üstünde saatleri ve dakikaları ayrı ayrı da çıkarabilirsin. 17:15'ten 08:30'u çıkarırken 15 dakikadan 30 dakika çıkmayacağı için bitişin saatinden 1 saat alıp dakikaya 60 eklersin. 75 - 30 = 45 dakika, 16 - 8 = 8 saat.",
        "Bitiş saati başlangıçtan küçükse süre gece yarısını geçmiştir ve farka 24 saat, yani 1.440 dakika eklenir. 22:00'de başlayıp 06:00'da biten vardiyada 360 - 1.320 = -960 dakika bulunur, 1.440 eklenince 480 dakika, yani 8 saat kalır. Gece yarısına kadarki 2 saatle sonrasındaki 6 saati toplamak da aynı sonucu verir. Hesaplayıcı bunu kendisi yapar ve sonucun altında ertesi güne geçildiğini yazar.",
        "Başlangıç ve bitiş aynı saatse sonuç 0'dır. 24 saatlik bir nöbetin süresini görmek için başlangıca 00:00, bitişe 24:00 yazabilirsin.",
      ],
    },
    {
      id: "gecen",
      title: "Kaç gün kaç saat oldu, nasıl hesaplanır?",
      paragraphs: [
        "Önce iki tarih arasındaki gün sayısını bul, sonra saatlerin farkını ekle. Bitiş saati başlangıç saatinden küçükse son gün tamamlanmamıştır: günden bir düş, saat farkına 24 ekle. 14 Şubat 2024 20:00 ile 25 Aralık 2026 09:00 arasında takvimde 1.045 gün var. 09:00, 20:00'den erken olduğu için 1.044 tam gün ve 13 saat eder.",
        "Toplam saati bulmak için günü 24'le çarpıp kalan saati eklersin: 1.044 × 24 + 13 = 25.069 saat. Hesaplayıcı aynı süreyi yıl, ay ve gün olarak da yazar. Sevgilinle kaç gün kaç saat olduğunu merak ediyorsan buluştuğunuz günü ve saati yazman yeterli, bitişi boş bırakınca sayaç şu ana göre ilerler.",
        'İleri bir tarih yazarsan aynı bölüm o ana kaç gün ve kaç saat kaldığını gösterir. Bayram, tatil ve okul tarihleri hazır seçenek olarak <a href="/tr/kac-gun-kaldi/">Kaç gün kaldı</a> sayfasında. Saat önemli değilse iki tarih arasındaki günleri <a href="/tr/gun-hesaplama/">Gün hesaplama</a> verir.',
        "Süre, duvar saatine göre hesaplanır. Türkiye 2016'dan beri saatini değiştirmediği için sonraki tarihlerde fark olmaz. Daha eski tarihlerde ve yaz saati uygulayan ülkelerde gerçek süre 1 saat oynayabilir.",
      ],
    },
    {
      id: "mesai",
      title: "Mesai ve mola hesabı",
      paragraphs: [
        `Günlük çalışma süresi, işe giriş ile çıkış arasındaki süreden mola çıkarılarak bulunur. 08:30'da girip 18:00'de çıkan ve 1 saat öğle molası veren biri işyerinde 9 saat 30 dakika kalır, çalışma süresi 8 saat 30 dakikadır. ${a(SAAT_SRC.is, "4857 sayılı İş Kanunu'nun")} 68. maddesi de ara dinlenmelerinin çalışma süresinden sayılmadığını söyler.`,
        "Aynı madde en kısa ara dinlenmeyi günlük çalışmanın uzunluğuna bağlar: 4 saat ya da daha kısa işlerde 15 dakika, 4 saatten uzun ve 7,5 saate kadar (7,5 saat dahil) işlerde yarım saat, 7,5 saatten uzun işlerde 1 saat. Bunlar en az sürelerdir, işyeri daha uzun mola verebilir.",
        "Haftalık toplamı bulmak için her günün mola düşülmüş süresini Süre toplama bölümüne ayrı bir satır olarak yaz. Kanunun 63. maddesine göre çalışma süresi genel olarak haftada en çok 45 saattir. Haftalık 45 saati aşan çalışma da 41. maddeye göre fazla çalışmadır. Denkleştirme uygulanan işyerlerinde haftalık ortalama aşılmadıkça bazı haftalarda 45 saati geçen çalışma fazla çalışma sayılmaz.",
        "Gece çalışmasının da sınırı var. 69. maddeye göre çalışma hayatında gece, en geç 20.00'de başlayıp en erken 06.00'ya kadar süren ve en fazla 11 saat olan dönemdir ve işçilerin gece çalışması 7,5 saati geçemez. Turizm, özel güvenlik ve sağlık hizmeti gibi kanunda sayılan işlerde işçinin yazılı onayıyla bu süre aşılabilir.",
        'Aylık mesaiyi bulmak için günlük süreyi o aydaki iş günü sayısıyla çarpabilirsin. Hafta sonlarını ve resmî tatilleri düşen iş günü sayısını <a href="/tr/is-gunu-hesaplama/">İş günü hesaplama</a> verir. Saat yerine iki tarih arasındaki gün farkını arıyorsan <a href="/tr/gun-hesaplama/">Gün hesaplama</a> sayfasına bak.',
      ],
      note: "4857 sayılı İş Kanunu 4 Aralık 2026'da mevzuat.gov.tr'deki güncel metinden kontrol edildi.",
    },
    {
      id: "ondalik",
      title: "Dakikayı saate ve ondalık saate çevirme",
      paragraphs: [
        "Dakikayı saate çevirmek için 60'a böl: bölüm saati, kalan dakikayı verir. 90 dakika 1 saat 30 dakika, 135 dakika 2 saat 15 dakikadır.",
        "Puantaj ve maaş tablolarında süre çoğu zaman ondalık saatle yazılır. Bunun için dakikayı 60'a bölüp saate eklersin: 7 saat 30 dakika 7,5 saat, 7 saat 45 dakika 7,75 saattir. Ters yönde virgülden sonraki kısmı 60'la çarparsın: 8,25 saat 8 saat 15 dakikadır. 7,30 saat ise 7 saat 30 dakika değil, 7 saat 18 dakikadır. Tabloya süre girerken bu ikisi kolayca karışır.",
        "Bazı dakikalar ondalık saate tam dönmez: 20 dakika 0,333... saattir. Hesaplayıcı ondalık saati virgülden sonra iki basamağa yuvarlar ve yuvarladığında formülde = yerine ≈ yazar. Sık kullanılan dakikaların karşılığı aşağıdaki tabloda.",
      ],
      html: minuteTable(),
    },
    {
      id: "gun",
      title: "Saati güne çevirme",
      paragraphs: [
        "Saati güne çevirmek için 24'e böl. Bölüm tam gün sayısını, kalan da artan saati verir: 510 saat 21 gün 6 saattir, çünkü 21 × 24 = 504 eder ve geriye 6 saat kalır. Günü saate çevirirken 24'le çarparsın: 3 gün 72 saat, 1 hafta 168 saattir.",
        "Bir saatten 16 ya da 30 saat sonrasını ararken de aynı hesap işine yarar. Saate süre ekle ya da çıkar bölümü bunu kendisi yapar, gece yarısı geçilince sonucun yanına kaç gün sonrası olduğunu yazar. 20:00'ye 16 saat eklersen ertesi gün 12:00'yi, 30 saat eklersen iki gün sonra 02:00'yi bulursun.",
      ],
      html: hourDayTable(),
    },
  ],
  faqTitle: "Sık sorulanlar",
  faq: [
    {
      q: "Gece vardiyasında iki saat arası nasıl hesaplanır?",
      a: "Bitiş saati başlangıçtan önce olduğunda farka 24 saat eklenir. 23:00'te başlayıp 07:00'de biten vardiya (07:00 - 23:00) + 24 saat = 8 saattir. Hesaplayıcıya iki saati yazman yeterli, ertesi güne geçildiğini sonucun altında gösterir.",
    },
    {
      q: "Mola süresi çalışma saatinden düşülür mü?",
      a: "Evet. 4857 sayılı İş Kanunu'nun 68. maddesine göre ara dinlenmeleri çalışma süresinden sayılmaz. 08:00 ile 17:00 arasında çalışıp 1 saat mola veren biri 8 saat çalışmış olur. Molanın dakikasını hesaplayıcıdaki Mola alanına yaz.",
    },
    {
      q: "Saat ve dakika ondalık saate nasıl çevrilir?",
      a: "Dakikayı 60'a bölüp saate ekle: 7 saat 45 dakika = 7 + 45 ÷ 60 = 7,75 saat. Ondalık saatten geri dönmek için virgülden sonraki kısmı 60'la çarp: 0,75 × 60 = 45 dakika.",
    },
    {
      q: "Dakika saate nasıl çevrilir?",
      a: "Dakikayı 60'a böl. 90 dakika 1,5 saat, yani 1 saat 30 dakikadır. 150 dakika 2,5 saat, yani 2 saat 30 dakikadır. Bölme tam çıkmazsa kalan dakikalar saatin yanına yazılır: 100 dakika 1 saat 40 dakikadır.",
    },
    {
      q: "Saat güne nasıl çevrilir?",
      a: "Saati 24'e böl. 72 saat 3 gün, 100 saat 4 gün 4 saattir. Bölme tam çıkmazsa kalan saat günün yanına yazılır: 510 saat 21 gün 6 saat eder.",
    },
    {
      q: "Sevgilimle kaç gün kaç saat oldu, nasıl bulurum?",
      a: "Kaç gün kaç saat oldu ya da kaldı bölümüne ilişkinin başladığı tarihi, biliyorsan saatini de yaz ve bitişi boş bırak. Gün ve saat olarak geçen süre, toplam saat, dakika ve yıl, ay, gün karşılığı çıkar. Yazdığın tarih saklanmaz.",
    },
    {
      q: "Kaç saat sonra saat kaç olur?",
      a: "Saate süre ekle ya da çıkar bölümüne başlangıç saatini ve süreyi yaz. Örneğin 15:00'ten 10 saat sonrası ertesi gün 01:00'dir. Süre 24 saati aşınca hesaplayıcı sonucun kaç gün sonrasına düştüğünü de gösterir.",
    },
    {
      q: "Haftalık çalışma saati nasıl hesaplanır?",
      a: "Her günün mola düşülmüş süresini Süre toplama bölümüne ayrı bir satır olarak yaz; toplam saat:dakika ve ondalık saat olarak çıkar. İş Kanunu'na göre çalışma süresi genel olarak haftada en çok 45 saattir, bunu aşan çalışma fazla çalışma sayılır.",
    },
    {
      q: "Girdiğim saatler bir yere kaydediliyor mu?",
      a: "Hayır. Hesap bu sekmedeki JavaScript ile yapılır, saatler hiçbir sunucuya gönderilmez. Sayfa yalnızca ekle ya da çıkar seçimini bu tarayıcıda hatırlar. Sayfa görüntülemeleri Cloudflare Web Analytics ile sayılır, girdiğin saatleri görmez.",
    },
  ],
};
trSaat.jsonLd = [toolPage("tr", trSaat, saat), faqLd(trSaat.faq)];

const kura = TOOLS.find((t) => t.id === "kura-cekme");

const trKura = {
  kind: "tool",
  tool: "kura",
  script: "kura-cekme.js",
  lang: "tr",
  path: kura.tr.path,
  og: "kura-cekme",
  title: "Kura çekme: isim listesinden asil ve yedek çek",
  ogTitle: "Kura çekme",
  description: "İsim listesinden asil ve yedekleri sırasıyla çek, listeyi eşit takımlara böl ya da iki sayı arasından sayı çek. Liste hiçbir yere gönderilmez.",
  h1: "Kura çekme ve isim çekilişi",
  lede: "İsimleri her satıra bir tane gelecek şekilde yaz, kaç asil ve kaç yedek istediğini seç, Kura çek'e bas. Sonucu çekiliş sırasıyla görürsün, altında tarih ve saat de yazıyor. Aynı listeyi takımlara bölebilir, isim yerine iki sayı arasından sayı da çekebilirsin. Kura bu sekmede çekiliyor, yazdığın liste hiçbir yere gönderilmiyor.",
  ui: {
    toolLabel: "Kura çekme",
    modeLabel: "Ne çekilsin?",
    modes: [
      ["names", "İsim çek"],
      ["groups", "Takımlara böl"],
      ["numbers", "Sayı çek"],
    ],
    list: "İsimler, her satıra bir tane",
    listPh: "Ayşe\nMehmet\nZeynep\nCan\nElif",
    dedupe: "Tekrar eden isimleri bir kez say",
    dedupeHint: "Büyük küçük harf ve fazladan boşluk fark etmez. Kapatırsan iki kez yazılan isim iki kez şans alır.",
    winners: { label: "Asil sayısı" },
    reserves: { label: "Yedek sayısı", hint: "Yedek istemiyorsan 0 bırak." },
    groups: { label: "Takım sayısı" },
    min: { label: "En küçük sayı" },
    max: { label: "En büyük sayı" },
    count: { label: "Kaç sayı çekilsin?" },
    repeat: "Aynı sayı birden çok kez çıkabilir",
    repeatHint: "Kapalıyken her sayı en fazla bir kez çıkar.",
    draw: "Kura çek",
    result: "Sonuç",
    empty: "Listeyi yazıp Kura çek'e bastığında sonuç burada görünecek.",
    copy: "Sonucu kopyala",
    copied: "Kopyalandı",
    noscript: "Kura çekmek için JavaScript gerekiyor. JavaScript kapalıysa isimleri kağıtlara yazıp bir torbadan çekebilirsin.",
    messages: {
      draw: "Kura çek",
      redraw: "Yeniden çek",
      countEmpty: "Her satıra bir isim yaz.",
      count: "{n} isim.",
      dupes: "{n} tekrar eden isim",
      blank: "{n} boş satır",
      and: " ve ",
      dropped: "{list} sayılmadı.",
      needList: "Önce listeye en az bir isim yaz.",
      badWinners: "Asil sayısını 1 ya da daha büyük bir tam sayı olarak yaz.",
      badReserves: "Yedek sayısını tam sayı olarak yaz. Yedek istemiyorsan 0 bırak.",
      badGroups: "Takım sayısını 2 ya da daha büyük bir tam sayı olarak yaz.",
      tooManyGroups: "{g} takım kurmak için listede en az {g} isim olmalı. Şu an {n} isim var.",
      badMin: "En küçük sayıyı 1 ya da -5 gibi bir tam sayı olarak yaz.",
      badMax: "En büyük sayıyı 100 gibi bir tam sayı olarak yaz.",
      outOfRange: "Sayılar -1.000.000.000 ile 1.000.000.000 arasında olmalı.",
      backwards: "En küçük sayı en büyük sayıdan büyük olamaz.",
      badCount: "Kaç sayı çekileceğini 1 ile 1.000 arasında bir tam sayı olarak yaz.",
      tooManyUnique: "{min} ile {max} arasında {span} sayı var. Aynı sayı iki kez çıkmayacaksa en fazla {span} sayı çekebilirsin.",
      short: "Listede {n} isim var, istenen {want} yerin {missing} tanesi boş kaldı.",
      fromList: "{n} isim arasından",
      headBoth: "{w} asil, {r} yedek",
      headWinners: "{w} asil",
      drawnBoth: "{w} asil ve {r} yedek çekildi.",
      drawnWinners: "{w} asil çekildi.",
      winnersTitle: "Asiller",
      reservesTitle: "Yedekler",
      people: "{n} kişi",
      headGroups: "{g} takım",
      groupTitle: "{i}. takım ({n} kişi)",
      drawnGroups: "{n} kişi {g} takıma bölündü.",
      fromRange: "{min} ile {max} arasından",
      headNumbers: "{k} sayı",
      numbersTitle: "Çekiliş sırası",
      sorted: "Küçükten büyüğe: {list}",
      drawnNumbers: "{k} sayı çekildi.",
      noRepeat: "tekrarsız",
      withRepeat: "tekrar edebilir",
      copyNames: "Kura sonucu",
      copyFrom: "{n} isim arasından çekildi.",
      copyGroups: "Takımlar",
      copyNumbers: "Sayı çekilişi",
      copyRange: "{min} ile {max} arasından {k} sayı, {rule}.",
      stamp: "Çekiliş zamanı: {stamp}",
      stale: "Liste ya da ayarlar bu çekilişten sonra değişti. Yeni sonuç için Yeniden çek'e bas.",
      nothingToCopy: "Kopyalanacak sonuç yok. Önce kura çek.",
      copied: "Sonuç panoya kopyalandı.",
      copyFailed: "Tarayıcı panoya yazmaya izin vermedi. Sonucu seçip kendin kopyala.",
    },
  },
  sections: [
    {
      id: "nasil",
      title: "Kura nasıl çekiliyor?",
      paragraphs: [
        "Kura çek'e bastığında liste bir kez karıştırılır. Bunun için Fisher-Yates yöntemi kullanılıyor: sondaki isimden başlayarak her isim, listenin başıyla kendi yeri arasından rastgele seçilen bir isimle yer değiştirir. 5 isimlik bir listenin 120 farklı dizilişi var, bu yöntemle hepsinin çıkma olasılığı aynı. Asiller karışık listenin başından alınır, yedekler hemen arkadan gelir.",
        "Rastgele sayıları tarayıcının <code>crypto.getRandomValues</code> işlevi üretiyor. Tarayıcılar şifreleme anahtarlarını da bu kaynakla üretir; <code>Math.random</code>'ın tersine önceki sayılara bakıp sonrakini tahmin edemezsin. Kaynak her seferinde 0 ile 4.294.967.295 arasında bir sayı veriyor. 7 kişiden birini seçmek için bu sayının 7'ye bölümünden kalanı almak yetmez, çünkü aralık 7'ye tam bölünmüyor ve bazı kişiler çok az da olsa daha sık çıkardı. Hesaplayıcı tam bölünmeyen artık kısma düşen sayıları atıp yeniden çekiyor. Böylece her ismin şansı tam olarak eşit kalıyor.",
        "Çekiliş bu sekmede yapılıyor. Liste de sonuç da hiçbir sunucuya gönderilmez, bir yerde saklanmaz. Sayfayı kapatınca sonuç da gidiyor. Saklamak istersen ekran görüntüsü al ya da Sonucu kopyala düğmesiyle bir yere yapıştır. Sayfa bu tarayıcıda yalnızca seçtiğin modu ve iki seçeneği hatırlıyor.",
      ],
    },
    {
      id: "adil",
      title: "Herkesin önünde adil kura nasıl çekilir?",
      paragraphs: [
        'Sonucun tartışılmasını istemiyorsan kuralları çekilişten önce açıkla: listede kimler var, kaç asil ve kaç yedek çekilecek, bir kişinin birden fazla hakkı var mı. Listeyi katılımcılarla paylaş, adlarını kontrol etsinler. Katılım listesi son anda değiştiyse eski ve yeni listeyi <a href="/tr/metin-karsilastirma/">Metin karşılaştırma</a> ile yan yana koyup kimin eklendiğini, kimin çıkarıldığını görebilirsin.',
        "Kurayı herkesin göreceği bir yerde çek. Ekranı toplantıda paylaşabilir ya da canlı yayında gösterebilirsin. Kura çek'e bir kez bas. Sonucun altına çekilişin tarihi ve saniyesine kadar saati yazılıyor, ekran görüntüsünü bununla paylaşabilirsin.",
        "Bu sayfa çekilişleri hiçbir yere kaydetmez, dolayısıyla bir sonucun ilk çekiliş olduğunu sonradan kanıtlayamaz. Biri Yeniden çek'e birkaç kez basıp beğendiği sonucu paylaşırsa bunu ekran görüntüsünden anlayamazsın. Kurayı herkesin önünde çekmek bu yüzden önemli. Yeniden çekmek gerekirse, örneğin listede bir isim unutulduysa, nedenini söyle ve herkesin önünde tekrar çek.",
      ],
    },
    {
      id: "asil-yedek",
      title: "Asil ve yedek nasıl belirlenir?",
      paragraphs: [
        "Asil, kurada doğrudan hak kazanan kişi. Yedek, asillerden biri hakkını kullanmazsa sırası gelince onun yerine geçiyor. Bu yüzden yedeklerin sırası önemli: bir asil vazgeçerse 1. yedek, ikinci bir yer boşalırsa 2. yedek çağrılır.",
        "Hesaplayıcı listeyi bir kez karıştırıp sırayla dağıtıyor. 20 kişilik bir listeden 3 asil ve 2 yedek istersen karışık listenin ilk üç ismi asil, sonraki ikisi yedek çıkar. Aynı kişi hem asil hem yedek çıkamaz. Listede istenen yer kadar isim yoksa herkes bir yere yerleşiyor, kaç yerin boş kaldığını da sonucun altında görürsün.",
        "Tekrar eden isimleri bir kez say seçeneği açıkken iki kez yazılmış bir isim tek kişi sayılır. Karşılaştırma Türkçe harf kurallarıyla yapılıyor: IŞIK ile Işık, İPEK ile ipek aynı isim sayılır, fazladan boşluklar da fark etmez. Birine bilerek iki hak vermek istiyorsan, örneğin iki bilet aldıysa, seçeneği kapat ve adını iki satıra yaz.",
      ],
    },
    {
      id: "takim",
      title: "Takımlara bölme ve sayı çekme",
      paragraphs: [
        "Takımlara böl modunda liste karıştırılıyor, sonra isimler iskambil dağıtır gibi sırayla takımlara veriliyor. Takımlar arasında bu yüzden en fazla bir kişi fark çıkar: 14 kişi 3 takıma bölününce takımlar 5, 5 ve 4 kişi olur. Artan kişiler ilk takımlara düşer, kimin hangi takıma gireceğini ise kura belirler. Takım sayısı listedeki isim sayısından fazla olamaz.",
        "Sayı çek modu iki sayı arasından rastgele sayı çekiyor. Numaralı biletlerden kazanan seçmek ya da sunum sırasını belirlemek için kullanabilirsin. Varsayılan ayarda aynı sayı iki kez çıkmaz. Zar atar gibi her çekilişin öncekilerden bağımsız olmasını istiyorsan Aynı sayı birden çok kez çıkabilir seçeneğini aç. Bir seferde en fazla 1.000 sayı çekebilirsin, sınırlar da -1.000.000.000 ile 1.000.000.000 arasında.",
      ],
    },
  ],
  faqTitle: "Sık sorulanlar",
  faq: [
    {
      q: "Kura çekme sonucu gerçekten rastgele mi?",
      a: "Evet. Sayıları tarayıcının şifreleme için kullandığı <code>crypto.getRandomValues</code> işlevi üretiyor, liste de Fisher-Yates yöntemiyle karıştırılıyor. Aralığa tam bölünmeyen sayılar atılıp yeniden çekildiği için listedeki her ismin çıkma olasılığı eşit.",
    },
    {
      q: "Aynı isim iki kez yazılırsa ne olur?",
      a: "Tekrar eden isimleri bir kez say seçeneği açıksa ikinci yazılış sayılmaz, kaç tekrarın çıkarıldığı listenin altında görünür. Büyük küçük harf ve fazladan boşluk fark etmez. Seçeneği kapatırsan iki kez yazılan isim iki kez şans alır.",
    },
    {
      q: "Asil ve yedek arasındaki fark ne?",
      a: "Asiller kurada doğrudan kazananlar. Yedekler ise bir asil hakkını kullanmazsa çekiliş sırasıyla onun yerine geçer: önce 1. yedek, sonra 2. yedek. Hesaplayıcı aynı kişiyi hem asil hem yedek çıkarmaz.",
    },
    {
      q: "Instagram çekilişi için kullanabilir miyim?",
      a: "Katılımcıların adlarını kendin listeye yapıştırırsan kullanabilirsin. Sayfa Instagram'a ya da başka bir siteye bağlanmıyor, yorumları ve beğenileri kendisi okuyamaz. Kullanıcı adlarını her satıra bir tane gelecek şekilde yapıştır. Aynı kişi birden çok yorum yaptıysa tekrar eden isimler seçeneği onu tek kişi sayar.",
    },
    {
      q: "Takımlara bölerken kişi sayısı eşit çıkmazsa ne olur?",
      a: "Kişiler takımlara sırayla dağıtıldığı için takımlar arasında en fazla bir kişi fark çıkar. 10 kişi 3 takıma bölünürse takımlar 4, 3 ve 3 kişi olur. Artan kişi ilk takımlara düşer, kimin hangi takıma gireceğini kura belirler.",
    },
    {
      q: "Girdiğim isimler bir yere kaydediliyor mu?",
      a: "Hayır. Kura bu sekmedeki JavaScript ile çekiliyor, liste de sonuç da hiçbir sunucuya gönderilmiyor. Sayfa bu tarayıcıda yalnızca seçtiğin modu ve iki seçeneği hatırlar. Sayfa görüntülemelerini Cloudflare Web Analytics sayıyor, yazdığın isimleri görmüyor.",
    },
  ],
};
trKura.jsonLd = [toolPage("tr", trKura, kura), faqLd(trKura.faq)];

const qrTool = TOOLS.find((t) => t.id === "qr-kod-olusturma");
const sayi = (n) => new Intl.NumberFormat("tr-TR").format(n);
/** The worked example in the copy comes from the encoder, so the numbers stay true if it ever changes. */
const QR_SELF = "https://tools.halit.org/tr/qr-kod-olusturma/";
const [qrLow, qrHigh] = ["L", "H"].map((level) => encodeText(QR_SELF, { level }));

const trQr = {
  kind: "tool",
  tool: "qr",
  script: "qr-kod-olusturma.js",
  lang: "tr",
  path: qrTool.tr.path,
  og: "qr-kod-olusturma",
  title: "QR kod oluşturma: süresi dolmayan, takipsiz QR kod",
  ogTitle: "QR kod oluşturma",
  description: "Bağlantı, metin, Wi-Fi, e-posta, telefon, SMS ya da kişi kartı için QR kod oluştur, PNG veya SVG indir. Kod tarayıcıda üretilir, süresi hiç dolmaz.",
  h1: "QR kod oluşturucu",
  lede: "Bağlantıyı ya da metni yaz, QR kod sen yazarken oluşsun. Wi-Fi ağı, e-posta, telefon, SMS ve kişi kartı için ayrı alanlar var, bitince kodu PNG ya da SVG indirirsin. Kod bu sekmede üretiliyor. Süresi dolmaz, arada bir yönlendirme servisi yok ve yazdığın hiçbir şey bir sunucuya gitmez.",
  ui: {
    toolLabel: "QR kod oluşturucu",
    typeLabel: "İçerik türü",
    types: [
      ["text", "Bağlantı / metin"],
      ["wifi", "Wi-Fi"],
      ["email", "E-posta"],
      ["tel", "Telefon"],
      ["sms", "SMS"],
      ["vcard", "Kişi kartı"],
    ],
    text: { label: "Bağlantı ya da metin", ph: "https://ornek.com" },
    ssid: { label: "Ağ adı (SSID)", ph: "Ev interneti" },
    pass: { label: "Şifre", hint: "Şifre kodun içinde şifrelenmeden durur." },
    auth: {
      label: "Güvenlik",
      options: [
        ["WPA", "WPA / WPA2"],
        ["WEP", "WEP (eski)"],
        ["nopass", "Şifresiz"],
      ],
    },
    hidden: "Gizli ağ",
    hiddenHint: "Modem ağ adını yayınlamıyorsa işaretle.",
    mailTo: { label: "Alıcının e-posta adresi", ph: "ad@ornek.com" },
    subject: { label: "Konu" },
    body: { label: "Mesaj" },
    phone: { label: "Telefon numarası", ph: "+90 532 123 45 67", hint: "Yurt dışındaki telefonlar da arayabilsin istiyorsan +90 ile başlat." },
    smsBody: { label: "Mesaj" },
    first: { label: "Ad" },
    last: { label: "Soyad" },
    vPhone: { label: "Telefon", ph: "+90 532 123 45 67" },
    vMail: { label: "E-posta", ph: "ad@ornek.com" },
    org: { label: "Kurum" },
    settings: "Görünüm",
    level: "Hata düzeltme düzeyi",
    levels: [
      ["L", "L %7"],
      ["M", "M %15"],
      ["Q", "Q %25"],
      ["H", "H %30"],
    ],
    levelHint: "Kodun yaklaşık ne kadarı bozulsa da okunabileceğini gösterir. Düzey yükseldikçe kod sıklaşır.",
    border: {
      label: "Kenar boşluğu",
      options: [
        ["0", "Yok"],
        ["2", "2 kare"],
        ["4", "4 kare"],
        ["6", "6 kare"],
        ["8", "8 kare"],
      ],
    },
    px: {
      label: "PNG boyutu",
      options: [
        ["256", "256 piksel"],
        ["512", "512 piksel"],
        ["1024", "1024 piksel"],
        ["2048", "2048 piksel"],
      ],
    },
    fg: { label: "Kare rengi", picker: "Kare rengini seç" },
    bg: { label: "Zemin rengi", picker: "Zemin rengini seç" },
    empty: "Yazmaya başlayınca QR kod burada görünecek.",
    version: "Sürüm",
    fill: "Doluluk",
    eclRow: "Hata düzeltme",
    raw: "Kodun içindeki metin",
    png: "PNG indir",
    svg: "SVG indir",
    copy: "Görseli kopyala",
    copied: "Kopyalandı",
    noscript: "QR kod bu sayfada JavaScript ile üretiliyor. JavaScript kapalıyken kod oluşturulamıyor.",
    messages: {
      needText: "Yazmaya başlayınca QR kod burada görünecek.",
      needSsid: "Ağ adını yaz.",
      needPassword: "Şifreyi yaz ya da güvenlik türünü Şifresiz yap.",
      badWpa: "WPA şifresi 8 ile 63 karakter arasında olur. Yazdığın şifre {n} karakter.",
      needEmail: "Alıcının e-posta adresini yaz.",
      badEmail: "E-posta adresini ad@ornek.com biçiminde yaz.",
      needPhone: "Telefon numarasını yaz.",
      badPhone: "Telefon numarasında rakam, boşluk, tire ve baştaki + dışında bir şey olmasın.",
      needName: "Ad, soyad ya da kurumdan en az birini yaz.",
      needContact: "Telefon ya da e-postadan en az birini yaz.",
      tooLong: "İçerik {n} bayt. {level} düzeyinde bir QR koda en fazla {max} bayt sığar.",
      tryLower: "{level} düzeyini seçersen {max} bayta kadar sığar.",
      shorten: "Metni kısaltman gerekiyor.",
      versionVal: "{v} ({n} × {n} kare)",
      fillVal: "{used} / {cap} bayt",
      ecl: { L: "L, yaklaşık %7", M: "M, yaklaşık %15", Q: "Q, yaklaşık %25", H: "H, yaklaşık %30" },
      contrastOk: "İki rengin parlaklık farkı %{gap}.",
      contrastLow: "İki rengin parlaklık farkı %{gap}. Renkler birbirine çok yakın, telefon kodu zor seçer. Farkı en az %40 yap.",
      inverted: "Kareler zeminden açık. Bazı okuyucular ters renkli kodu okuyamaz, koyu kare ve açık zemin kullan.",
      badColor: "Rengi #1a2b3c biçiminde yaz.",
      quiet: "Kenar boşluğu 4 karenin altında. Kodun çevresi boş ve açık renkli değilse okuyucu kodu bulmakta zorlanır.",
      label: "QR kod",
      downloaded: "{file} indirildi.",
      copiedMsg: "Görsel panoya kopyalandı.",
      copyFailed: "Tarayıcı görseli panoya yazmaya izin vermedi. PNG indir düğmesini kullan.",
    },
  },
  sections: [
    {
      id: "nasil",
      title: "QR kod veriyi nasıl saklar?",
      paragraphs: [
        "QR kod, koyu ve açık karelerden oluşan bir ızgaradır, her kare bir bit taşır. Ölçüyü sürüm belirler: sürüm 1 21 × 21 karedir, her yeni sürümde kenar dört kare uzar ve sürüm 40'ta 177 × 177 kareye varır. Üç köşedeki büyük kareler konum belirleme deseni. Okuyucu kodu bunlarla bulur, kodun ne kadar eğik ve döndürülmüş durduğunu da bunlardan anlar. Konum desenlerinin yanındaki iki şerit hata düzeltme düzeyini ve maskeyi saklar.",
        "Yazdığın metin bayt olarak saklanıyor. Bu sayfa metni UTF-8 ile kodluyor: İngilizce harfler, rakamlar ve noktalama işaretleri birer bayt, ç, ğ, ı, İ, ö, ş ve ü ikişer bayt tutuyor. Doluluk satırında içeriğin kaç bayt olduğunu ve seçilen sürüme kaç bayt sığdığını görürsün. Sayfa her zaman içeriğin sığdığı en küçük sürümü seçiyor, çünkü kareler büyüdükçe kod daha kolay okunuyor.",
        `Veri yerleştirilince kodun üstüne sekiz maske deseninden biri uygulanıyor. Maske, okuyucunun kafasını karıştırabilecek büyük düz alanları ve konum desenine benzeyen dizilimleri dağıtıyor. Sayfa sekiz deseni de deneyip standardın dört ceza kuralına göre en düşük puanı alanı kullanıyor. Kodlayıcı ISO/IEC 18004 standardına göre yazıldı. Çıktısı ${a(`${REPO}/blob/main/test/qr.test.mjs`, "testlerde")} iki bağımsız kodlayıcının ürettiği kodlarla kare kare karşılaştırılıyor.`,
      ],
    },
    {
      id: "hata-duzeltme",
      title: "Hata düzeltme düzeyi ne işe yarar?",
      paragraphs: [
        "QR kod, verinin yanına Reed-Solomon yöntemiyle hesaplanan düzeltme baytları ekliyor. Kodun bir kısmı kirlenir ya da yırtılırsa okuyucu eksik baytları bunlardan yeniden hesaplar. Dört düzey var. L düzeyinde kodun yaklaşık %7'si bozulsa da veri geri geliyor, M'de %15'i, Q'da %25'i, H'de %30'u.",
        `Düzeltme baytları da yer tutuyor, düzey yükseldikçe aynı içerik daha çok kareye yayılıyor. Bu sayfanın ${sayi(qrLow.bytes)} baytlık adresi L düzeyinde ${qrLow.size} × ${qrLow.size} karelik sürüm ${qrLow.version}'e sığıyor, H düzeyinde ${qrHigh.size} × ${qrHigh.size} karelik sürüm ${qrHigh.version}'e çıkıyor. Aynı boyutta basıldığında H düzeyindeki kodun kareleri daha küçük oluyor.`,
        "Ekranda gösterilecek ya da kartvizite basılacak kodlar için M yeterli, sayfa da M ile açılıyor. Dışarıda duracak ya da yıpranabilecek kodlarda Q veya H daha güvenli. L'yi içerik çok uzunsa ve kod temiz, düz bir yüzeye basılacaksa seç.",
        "Ortasında logo olan QR kodlar da bu düzeltme payını harcıyor: logonun kapattığı kareler okuyucuya bozuk veri gibi görünüyor. Bu sayfa logo eklemiyor. Kendin logo ekleyeceksen H düzeyini seç, logoyu küçük tut ve kodu basmadan önce birkaç farklı telefonla dene.",
      ],
    },
    {
      id: "baski",
      title: "Basılınca iyi okunan QR kod için",
      paragraphs: [
        "Telefonun kodu okuyabilmesi için her karenin kamerada yeterince büyük görünmesi gerekiyor. Kod ne kadar uzaktan okutulacaksa o kadar büyük basılmalı. Yaygın bir pratik kurala göre okutma mesafesi kodun kenar uzunluğunun on katını geçmemeli. Masadaki bir menü için 2-3 santimetre yetiyor, 2 metreden okutulacak bir afişte kod en az 20 santimetre olmalı.",
        'İçerik uzadıkça sürüm büyüyor ve aynı baskı boyutunda kareler küçülüyor. Uzun bir kampanya bağlantısı yerine kısa bir adres kullanırsan kod seyrekleşir. Türkçe harfler iki bayt tuttuğu için bağlantıda şart değillerse ğ, ş, ı gibi harfleri <a href="/tr/turkce-karakter-temizleme/">Türkçe karakter temizleme</a> ile g, s, i\'ye çevirebilirsin.',
        "Standart, kodun her yanında en az 4 kare genişliğinde boş ve açık renkli bir kenar istiyor. Okuyucu kodun nerede bittiğini bu boşluktan anlıyor. Kodu bir fotoğrafın ya da desenli bir zeminin üstüne koyacaksan kenar boşluğunu kesme.",
        "Okuyucular açık zemin üstünde koyu kare arıyor. En güvenli seçim beyaz zemin üstüne siyah ya da koyu lacivert kare. Sarı ya da açık gri kareler beyaz zeminden yeterince ayrışmıyor. Sayfa iki rengin parlaklık farkını ölçüyor ve fark %40'ın altına inince uyarıyor. Kareleri zeminden açık yaptığında da uyarı çıkıyor, çünkü bazı okuyucular ters renkli kodu okuyamıyor.",
        "Baskı için SVG indir. Vektör olduğu için büyütünce bulanıklaşmıyor, matbaa ve tasarım programları doğrudan açıyor. Web sayfasında ya da sunumda PNG yeter. Yalnız kullanacağın boyuttan küçük indirip sonradan büyütme, kareler bulanıklaşır. Basmadan önce bir deneme çıktısı al ve kodu birkaç telefonla, okutulacağı mesafeden dene.",
      ],
    },
    {
      id: "wifi",
      title: "Wi-Fi QR kodu nasıl çalışır?",
      paragraphs: [
        "Wi-Fi türünde ağ adı, şifre ve güvenlik türü kodun içine tek satırda yazılıyor: <code>WIFI:T:WPA;S:Ev interneti;P:sifre1234;;</code>. T güvenlik türü, S ağ adı, P şifre. Ağ adını yayınlamayan gizli ağlarda sona <code>H:true;</code> ekleniyor. Bu biçimde noktalı virgül, virgül, iki nokta, çift tırnak ve ters eğik çizgi özel anlam taşıyor. Ağ adında ya da şifrede bunlardan biri geçiyorsa sayfa önüne ters eğik çizgi koyuyor. Sonucu Kodun içindeki metin alanında görebilirsin.",
        "WPA / WPA2 seçeneği bugünkü ev ve ofis ağlarının neredeyse hepsine uyuyor. WPA3 kullanan modemlerin çoğu WPA2 ile birlikte karma modda çalışıyor, bu ağlarda da aynı seçenek işe yarıyor. WEP eski ve kolay kırılan bir yöntem. Modemin hala WEP kullanıyorsa ayarlarından WPA2'ye geç.",
        "iPhone'un kamera uygulaması ve Android telefonların çoğu bu kodu okuyunca ağa katılmayı öneriyor. Şifre kodun içinde şifrelenmeden duruyor, yani kodun fotoğrafını çeken herkes şifreyi okuyabilir. Kodu kafe ya da ofis girişi gibi herkese açık bir yere asacaksan bir misafir ağı kur ve kodu o ağ için oluştur.",
      ],
    },
    {
      id: "statik-dinamik",
      title: "Statik ve dinamik QR kod arasındaki fark",
      paragraphs: [
        "Bu sayfanın ürettiği kodlar statik. Bağlantı, metin ya da Wi-Fi bilgisi doğrudan görüntünün içinde. Telefon içeriği kodun kendisinden okuyor, araya hiçbir sunucu girmiyor. Bu yüzden kodun süresi dolmaz, bu site kapansa bile basılı kod çalışır. Okutmaları sayan bir sayaç da yok.",
        "Dinamik QR kod satan hizmetler ise koda kendi kısa bağlantılarını yazıyor. Telefon önce o hizmetin sunucusuna gidiyor, sunucu da asıl adrese yönlendiriyor. Hedefi sonradan değiştirmek ve okutma istatistiği görmek bu sayede mümkün. Ama kod o hizmete bağlı kalıyor, abonelik biter ya da hizmet kapanırsa basılı kod da işe yaramaz.",
        "Statik bir kodun içeriği basıldıktan sonra değişmiyor. Bağlantıyı ileride değiştirmen gerekebilecekse koda kendi alan adındaki bir adresi yaz, örneğin ornek.com/menu. Sonra o adresin nereye yönlendireceğini kendi sitende değiştirirsin. Basılı kod aynı kalır, arada başka bir hizmete de bağlı kalmazsın.",
      ],
      note: "QR Code, DENSO WAVE INCORPORATED'ın tescilli markasıdır.",
    },
  ],
  faqTitle: "Sık sorulanlar",
  faq: [
    {
      q: "Bu sayfada oluşturduğum QR kodun süresi dolar mı?",
      a: "Hayır. Kod statik: içerik görüntünün içinde duruyor, okutulunca hiçbir sunucuya sorulmuyor. Bu sayfa kapansa da indirdiğin PNG ya da SVG çalışmaya devam eder. Kodun boşa çıkması için içindeki bağlantının açtığı sitenin kapanması gerekir.",
    },
    {
      q: "QR kodun içeriğini sonradan değiştirebilir miyim?",
      a: "Basılmış bir kodu değiştiremezsin, çünkü içerik görüntünün kendisi. Yeni içerik için yeni bir kod oluşturman gerekir. İleride değişebilecek bir bağlantı için koda kendi alan adındaki bir adresi yaz, o adresin yönlendirmesini de kendi sitende güncelle.",
    },
    {
      q: "Hangi hata düzeltme düzeyini seçmeliyim?",
      a: "Çoğu iş için M yeterli, kodun yaklaşık %15'i bozulsa da okunur. Dışarıda duracak, kirlenebilecek ya da üstüne logo konacak kodlarda Q (%25) ya da H (%30) seç. Düzey yükseldikçe aynı içerik daha çok kare tutar, bu yüzden küçük basılacak kodlarda L ya da M daha rahat okunur.",
    },
    {
      q: "Bir QR koda en fazla ne kadar yazı sığar?",
      a: `Bu sayfanın kullandığı bayt kipinde en büyük kod olan sürüm 40'a L düzeyinde ${sayi(MAX_BYTES.L)}, M'de ${sayi(MAX_BYTES.M)}, Q'da ${sayi(MAX_BYTES.Q)}, H'de ${sayi(MAX_BYTES.H)} bayt sığar. İngilizce harfler bir, Türkçe harfler iki bayt tutar. Sınıra yaklaşan kodlar çok sıklaşır ve telefonla zor okunur, bu yüzden içeriği kısa tutmak her zaman daha iyi.`,
    },
    {
      q: "Wi-Fi şifremi QR koda koymak güvenli mi?",
      a: "Şifre kodun içinde şifrelenmeden durur. Kodu okutan ya da fotoğrafını çeken herkes şifreyi görebilir. Kodu yalnızca şifreyi zaten vereceğin kişilerin göreceği bir yere koy, herkese açık yerler için misafir ağı kullan. Bu sayfa şifreyi hiçbir sunucuya göndermez, tarayıcıda da saklamaz. Yalnızca seçtiğin görünüm ayarlarını hatırlar.",
    },
    {
      q: "QR kodu ticari işlerde ücretsiz kullanabilir miyim?",
      a: `Evet. QR kodu geliştiren DENSO WAVE'in ${a("https://www.qrcode.com/en/faq.html", "sık sorulan sorular sayfasına")} göre ticari kullanım için ücret ödemek ya da lisans sözleşmesi yapmak gerekmiyor. Tescilli marka yalnızca "QR Code" sözcüğünü kapsıyor, kodun görüntüsünü kapsamıyor. Kartvizitte ya da menüde yalnızca kodu kullanıyorsan marka notu eklemen gerekmez. Burada oluşturduğun kodlarda filigran ya da süre sınırı da yok.`,
    },
  ],
};
trQr.jsonLd = [toolPage("tr", trQr, qrTool), faqLd(trQr.faq)];

const sifreTool = TOOLS.find((t) => t.id === "sifre-olusturucu");
const ondalik = (n) => new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 1 }).format(n);
/** Every figure in the copy comes from the generator's own maths, so the page and the tool always agree. */
const ALL = [26, 26, 10, 32];
const bits16 = entropyBits(ALL, 16);
const loss16 = bits16 - entropyBits(ALL, 16, { eachSet: true });
const perChar = Math.log2(94);
const symbolGain = Math.log2(94 / 62);
const bits12 = Math.floor(entropyBits(ALL, 12));
const bits20lower = Math.floor(entropyBits([26], 20));
const noSymbolLength = Math.ceil(bits16 / Math.log2(62));
const NIST = "https://pages.nist.gov/800-63-4/sp800-63b.html#passwordver";

const trSifre = {
  kind: "tool",
  tool: "sifre",
  script: "sifre-olusturucu.js",
  lang: "tr",
  path: sifreTool.tr.path,
  og: "sifre-olusturucu",
  title: "Şifre oluşturucu: güçlü ve rastgele şifre oluştur",
  ogTitle: "Şifre oluşturucu",
  description: "Tarayıcında güçlü, rastgele şifre ve PIN oluştur. Uzunluğu ve karakter türlerini seç, gücü bit olarak gör. Şifreler hiçbir yere gönderilmez, saklanmaz.",
  h1: "Güçlü şifre oluşturucu",
  lede: "Uzunluğu ve karakter türlerini seç, şifreler hemen oluşsun. Her şifrenin yanında bir kopyalama düğmesi var, beğenmediysen Yeniden oluştur'a bas. Altta şifrenin kaç bit entropi taşıdığını ve tüm olasılıkları denemenin ne kadar süreceğini görürsün. Şifreler bu sekmede üretiliyor. Hiçbir sunucuya gitmiyor, hiçbir yerde saklanmıyor.",
  ui: {
    toolLabel: "Şifre oluşturucu",
    modeLabel: "Ne oluşturulsun?",
    modes: [
      ["password", "Şifre"],
      ["pin", "PIN"],
    ],
    length: "Uzunluk",
    lengthHint: "4 ile 128 karakter arası.",
    setsLabel: "Karakter türleri",
    sets: [
      ["lower", "Küçük harf", "a-z"],
      ["upper", "Büyük harf", "A-Z"],
      ["digits", "Rakam", "0-9"],
      ["symbols", "Sembol", "!#$%&*+-/?@", "gibi 32 işaret"],
    ],
    eachSet: "Seçilen her türden en az bir karakter olsun",
    eachSetHint: "Birçok site bunu şart koşuyor. Olası şifre sayısı biraz azalır, gösterilen bit değeri bunu hesaba katar.",
    noLookalike: "Birbirine benzeyen karakterleri kullanma",
    noLookalikeHint: [[...LOOKALIKE].join(" "), "çıkarılır. Şifreyi elle yazacak ya da birine okuyacaksan işe yarar."],
    countLabel: "Kaç şifre?",
    counts: [
      ["1", "1"],
      ["5", "5"],
      ["10", "10"],
    ],
    regen: "Yeniden oluştur",
    copyAll: "Tümünü kopyala",
    copied: "Kopyalandı",
    listLabel: "Oluşturulan şifreler",
    strength: "Güç",
    pool: "Karakter havuzu",
    time: "Tüm olasılıkları denemek",
    timeNote: "Saniyede 10 milyar tahminle",
    noscript: "Şifreler bu sayfada JavaScript ile üretiliyor. JavaScript kapalıyken şifre oluşturulamıyor.",
    messages: {
      lengthHint: "{min} ile {max} karakter arası.",
      lengthHintPin: "{min} ile {max} rakam arası.",
      badLength: "Uzunluğu {min} ile {max} arasında bir tam sayı olarak yaz.",
      noSets: "En az bir karakter türü seç.",
      bits: "{n} bit",
      labels: { weak: "Zayıf", fair: "Orta", strong: "Güçlü", veryStrong: "Çok güçlü" },
      poolChars: "{n} karakter",
      poolPin: "{n} rakam",
      pinNote: "PIN'i koruyan şey uzunluğu değil, deneme sınırı. Telefonlar ve banka kartları birkaç yanlış denemeden sonra kilitleniyor. Bu yüzden PIN'i bir hesabın tek şifresi olarak kullanma.",
      shortNote: "NIST, tek başına kullanılan şifreler için en az 15 karakter istiyor.",
      made: "{n} şifre oluşturuldu.",
      madePin: "{n} PIN oluşturuldu.",
      copyOne: "{n}. şifreyi kopyala",
      copyPin: "{n}. PIN'i kopyala",
      copyAll: "Tümünü kopyala",
      copyOnly: "Kopyala",
      copiedOnly: "Panoya kopyalandı.",
      copiedAll: "{n} şifre panoya kopyalandı, her satırda bir tane.",
      copyFailed: "Tarayıcı panoya yazmaya izin vermedi. Şifreyi seçip kendin kopyala.",
    },
  },
  sections: [
    {
      id: "guclu-sifre",
      title: "Şifreyi güçlü yapan ne?",
      paragraphs: [
        `Bir şifrenin gücü, onu bulmak için kaç tahmin gerektiğiyle ölçülür. Rastgele üretilmiş bir şifrede bu sayıyı hesaplamak kolay: havuzdaki karakter sayısının uzunluk kadar kuvveti. Dört türün hepsi seçiliyse havuzda 94 karakter var, 16 karakterlik bir şifre için 94<sup>16</sup> olasılık çıkıyor. Bu sayının 2 tabanında logaritmasına entropi deniyor. 16 karakterde entropi yaklaşık ${Math.floor(bits16)} bit, her ek bit de denenecek şifre sayısını ikiye katlar.`,
        `Uzunluk, yeni karakter türü eklemekten daha çok işe yarıyor. Harf ve rakamdan oluşan 62 karakterlik havuza sembolleri katmak karakter başına yaklaşık ${ondalik(symbolGain)} bit kazandırıyor. Şifreye tek bir karakter daha eklemek ise ${ondalik(perChar)} bit. Dört türün hepsini içeren 12 karakterlik bir şifre ${bits12} bit tutarken yalnızca küçük harften oluşan 20 karakterlik bir şifre ${bits20lower} bit tutuyor.`,
        'Bu hesap yalnızca rastgele üretilmiş şifreler için geçerli. İnsanların seçtiği şifreler tahmin edilebilir kalıplara uyuyor: bir kelime, sonunda bir yıl, başta büyük harf, "a" yerine "@". Saldırganlar sözlükleri ve sızmış şifre listelerini bu kalıplarla birlikte deniyor. "Ankara2024!" uzun ve karışık görünse de bu yüzden çabuk bulunur. Burada şifreyi sen seçmediğin için bit değeri doğrudan hesaplanıyor, kalıp arayan güç ölçerlere gerek kalmıyor.',
      ],
    },
    {
      id: "tahmin-suresi",
      title: "Tahmin süresi nasıl hesaplanıyor?",
      paragraphs: [
        "Sayfa, tüm olasılıkları saniyede 10 milyar tahminle denemenin ne kadar süreceğini gösteriyor. Bu bir çevrim dışı saldırı varsayımı: bir sitenin veritabanı sızmış, şifrelerin özetleri (hash) saldırganın elinde ve saldırgan kendi bilgisayarında istediği kadar deneme yapabiliyor. Şifre ortalamada bu sürenin yarısında bulunur.",
        "Gerçek hız, sitenin şifreleri nasıl sakladığına bağlı. MD5 gibi hızlı özet işlevlerinde ekran kartları bu hızın çok üstüne çıkabiliyor. bcrypt ya da Argon2 gibi bilerek yavaş tasarlanmış işlevlerde ise hız binlerce kat düşüyor. Giriş sayfasına tahmin göndermek çok daha yavaş, çünkü siteler hatalı denemeleri sınırlıyor. Bu yüzden süreye kesin bir tahmin gözüyle bakma, şifreleri birbiriyle karşılaştırmak için kullan.",
        `Etiketler de aynı varsayıma dayanıyor. 50 bitin altı Zayıf: bu hızla tüm olasılıklar ${searchTime(50)}den kısa sürede deneniyor. 50 ile 63 bit arası Orta, 64 ile 79 bit arası Güçlü, 80 bit ve üstü Çok güçlü. 64 bitlik bir şifre için süre ${searchTime(64)}, 80 bitlik bir şifre için ${searchTime(80)}.`,
      ],
    },
    {
      id: "uretim",
      title: "Şifreler nasıl üretiliyor?",
      paragraphs: [
        "Rastgele sayıları tarayıcının <code>crypto.getRandomValues</code> işlevi üretiyor. Tarayıcılar şifreleme anahtarlarını da bu kaynaktan alıyor ve <code>Math.random</code>'ın tersine, çıkan sayılara bakıp sonrakini tahmin edemezsin. Kaynak her seferinde 0 ile 4.294.967.295 arasında bir sayı veriyor. 94 karakterden birini seçmek için bu sayının 94'e bölümünden kalanı almak yetmez: aralık 94'e tam bölünmediği için bazı karakterler çok az da olsa daha sık çıkardı. Sayfa, tam bölünmeyen artık kısma düşen sayıları atıp yeniden çekiyor. Aynı yöntemi <a href=\"/tr/kura-cekme/\">Kura çekme</a> sayfası da kullanıyor.",
        `Seçilen her türden en az bir karakter olsun seçeneği açıksa sayfa şifreyi önce tamamen rastgele oluşturuyor, seçilen türlerden biri eksik kaldıysa şifreyi atıp baştan çekiyor. Böylece kurala uyan şifrelerin her birinin çıkma olasılığı eşit kalıyor. Şart olası şifre sayısını biraz azaltıyor, 16 karakterde dört tür açıkken kayıp yaklaşık ${ondalik(loss16)} bit. Gösterilen bit değeri bu kaybı hesaba katıyor.`,
        "Şifreler yalnızca ASCII karakterlerden oluşuyor: İngiliz alfabesinin 26 harfi, 10 rakam ve klavyedeki 32 işaret. ç, ğ, ı, ö, ş ve ü yok, çünkü yabancı bir klavyede yazılamıyorlar ve bazı siteler kabul etmiyor. Bir site bazı işaretleri reddederse Yeniden oluştur'a bas ya da sembolleri kapatıp uzunluğu birkaç karakter artır.",
      ],
    },
    {
      id: "her-site",
      title: "Her siteye ayrı şifre, şifre yöneticisi ve iki adımlı doğrulama",
      paragraphs: [
        "Sitelerin veritabanları zaman zaman sızıyor. Aynı şifreyi birden çok yerde kullanıyorsan tek bir sızıntı hepsini açar, çünkü saldırganlar sızan e-posta ve şifre çiftlerini programlarla başka sitelerde deniyor. Her hesabın kendi şifresi olursa bir sızıntı yalnızca o hesabı etkiler.",
        "Onlarca rastgele şifreyi ezberlemek mümkün değil, şifre yöneticileri bu iş için var. Şifre yöneticisi şifrelerini senin belirlediğin bir ana şifreyle şifrelenmiş bir kasada tutuyor ve giriş sayfalarında dolduruyor. Tarayıcıların kendi şifre yöneticileri olduğu gibi ayrı uygulamalar da var. Yönetici şifreyi yalnızca kayıtlı adreste önerir. Sahte bir giriş sayfasında öneri çıkmayınca adresin yanlış olduğunu anlarsın. Ana şifre ezberleyeceğin tek şifre olacağından uzun olsun ve onu başka hiçbir yerde kullanma.",
        "İki adımlı doğrulama (2FA) şifrenin yanına ikinci bir kanıt ekliyor: telefondaki bir uygulamanın ürettiği kod ya da bir güvenlik anahtarı. Şifren sızsa bile saldırgan ikinci adımı geçemiyor. Önemli hesaplarda, özellikle e-posta hesabında aç, çünkü öteki hesapların şifre sıfırlama bağlantıları oraya geliyor. SMS ile gelen kod hiç yoktan iyidir, ama numaran başka bir SIM karta taşınarak ele geçirilebilir. Seçeneğin varsa uygulama ya da güvenlik anahtarı kullan.",
      ],
    },
    {
      id: "nist",
      title: "NIST ne öneriyor?",
      paragraphs: [
        `ABD Ulusal Standartlar ve Teknoloji Enstitüsü'nün (NIST) dijital kimlik yönergesi ${a(NIST, "SP 800-63B-4")} Temmuz 2025'te yayımlandı ve şifre kabul eden sistemlere şu kuralları koyuyor. Tek başına kullanılan şifreler en az 15 karakter olmalı, iki adımlı doğrulamanın parçası olanlar en az 8. Sistemler en az 64 karakterlik şifreleri kabul etmeli. Farklı karakter türlerini karıştırma şartı gibi bileşim kuralları dayatılmamalı. Kullanıcıdan şifresini belirli aralıklarla değiştirmesi istenmemeli, ama şifrenin ele geçirildiğine dair bir işaret varsa değişiklik zorunlu tutulmalı. Şifre yöneticilerine ve otomatik doldurmaya izin verilmeli.`,
        "Bu sayfa varsayılan olarak 16 karakter üretiyor, yani yönergedeki 15 karakterlik alt sınırın üstünde. Şifreni takvime bakarak değiştirme. Kullandığın sitenin sızıntı yaşadığını öğrendiğinde ya da tanımadığın bir giriş bildirimi aldığında değiştir.",
      ],
    },
    {
      id: "gizlilik",
      title: "Bu sayfa neyi yapıyor, neyi yapmıyor?",
      paragraphs: [
        "Şifreler bu sekmede, tarayıcındaki JavaScript ile üretiliyor. Hiçbir sunucuya gönderilmiyor ve tarayıcıda da saklanmıyor, sayfayı yenileyince ya da kapatınca gidiyor. Bu tarayıcıda hatırlanan tek şey seçtiğin ayarlar. Sayfa görüntülemelerini Cloudflare Web Analytics sayıyor, şifreleri görmüyor. Sayfayı bir kez açtıktan sonra internet bağlantısı olmadan da kullanabilirsin.",
        "Sayfada şifre kontrol kutusu yok. Kullandığın bir şifreyi tanımadığın bir siteye yazmak o şifreyi riske atar, bu sayfa da senden bunu istemiyor. Kopyaladığın şifre panoda kalıyor. Şifre yöneticisine kaydettikten sonra panoya başka bir şey kopyalarsan şifre panodan silinir.",
        'Rastgele bir Wi-Fi şifresi oluşturduysan misafirlerin şifreyi yazmak yerine okutabilmesi için <a href="/tr/qr-kod-olusturma/">QR kod oluşturma</a> sayfasında bir Wi-Fi kodu hazırlayabilirsin. WPA şifreleri en fazla 63 karakter olabiliyor.',
      ],
    },
  ],
  faqTitle: "Sık sorulanlar",
  faq: [
    {
      q: "Bu şifre oluşturucu güvenli mi?",
      a: `Şifreler tarayıcının şifreleme için kullandığı rastgele sayı üreticisiyle bu sekmede üretiliyor. Hiçbir sunucuya gönderilmiyor, hiçbir yere kaydedilmiyor. Sayfanın kodu ${a(`${REPO}/blob/main/src/sifre.js`, "GitHub'da açık")}, şifrelerin nasıl üretildiğini kendin okuyabilirsin.`,
    },
    {
      q: "Şifre kaç karakter olmalı?",
      a: `Tek başına kullanılan bir şifre için en az 15 karakter. NIST'in yönergesi de bu sınırı koyuyor. Sayfanın varsayılanı olan 16 karakter dört türle yaklaşık ${Math.floor(bits16)} bit ediyor. Şifreyi bir şifre yöneticisinde saklayacaksan ve site izin veriyorsa 20 karakter ya da daha uzununu seçmenin bir zararı yok.`,
    },
    {
      q: "Şifremi ne sıklıkla değiştirmeliyim?",
      a: "Belirli aralıklarla değiştirmen gerekmiyor. NIST de sistemlerin düzenli şifre değişikliği istememesini söylüyor. Şifreyi, ele geçirildiğine dair bir işaret olduğunda değiştir: kullandığın sitenin sızıntı duyurusu, tanımadığın bir giriş bildirimi ya da şifreyi birine söylemiş olman gibi.",
    },
    {
      q: "Sembol kabul etmeyen sitelerde ne yapmalıyım?",
      a: `Sembol seçeneğini kapatıp uzunluğu artır. Havuz 94 karakterden 62'ye iner ve karakter başına düşen bit azalır, ama bunu uzunlukla telafi edebilirsin. Sembolsüz ${noSymbolLength} karakterlik bir şifre, sembollü 16 karakterlik bir şifre kadar güçlü.`,
    },
    {
      q: "PIN oluştururken nelere dikkat etmeliyim?",
      a: "1234, 0000 ya da doğum yılı gibi PIN'ler ilk denenenler. Rastgele bir PIN bunlardan kaçınmanın en kolay yolu. 4 haneli bir PIN'in 10.000, 6 haneli bir PIN'in 1.000.000 olasılığı var. Bu sayılar şifreye göre çok küçük, PIN'i koruyan şey birkaç yanlış denemeden sonra devreye giren kilit. Telefonunda 6 haneli PIN seçebiliyorsan onu kullan.",
    },
    {
      q: "Oluşturulan şifreler bir yere kaydediliyor mu?",
      a: "Hayır. Şifreler bu sekmedeki JavaScript ile üretiliyor ve sayfayı kapattığında kayboluyor. Sayfa bu tarayıcıda yalnızca seçtiğin ayarları hatırlıyor, şifreleri değil. Beğendiğin şifreyi kaybetmemek için hemen şifre yöneticine kaydet.",
    },
  ],
};
trSifre.jsonLd = [toolPage("tr", trSifre, sifreTool), faqLd(trSifre.faq)];

export const pages = {
  list: [enHome, trHome, enTool, trTool, enCompare, trCompare, trKdv, trYas, enDays, enLines, enCase, trCase, enHex, enInvisible, trInvisible, enRepeat, enReverse, enFlip, trFlip, enChmod, enSlug, enSpecial, trSpecial, trCounter, enFrequency, trYuzde, trIndirim, trOrtalama, trVize, trGun, trKalan, trIsGunu, trSaat, trKura, trQr, trSifre],
  notFound: {
    title: "Page not found: Halit Sever's tools",
    description: "This page does not exist on tools.halit.org. The list of small browser tools by Halit Sever is one click away, in English and in Turkish.",
    h1: "Page not found",
    lede: "This address has no page. Try the list of tools instead.",
    trH1: "Sayfa bulunamadı",
    trLede: "Bu adreste bir sayfa yok. Araç listesine göz at.",
  },
};
