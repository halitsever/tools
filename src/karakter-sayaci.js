/** Wires the word and character counter. Text stays in this tab; only the reading speed and the limit are stored. */
import { count, DEFAULT_WPM, MIN_WPM, MAX_WPM } from "./count.js";

const $ = (id) => document.getElementById(id);
const src = $("src");
const wpm = $("wpm");
const limit = $("limit");
const limitHint = $("limit-hint");
const status = $("status");
const t = JSON.parse($("strings").textContent);
const lang = document.documentElement.lang;
const KEY = `tools.counter.${lang}`;
const FIELDS = ["words", "characters", "noSpaces", "letters", "sentences", "paragraphs"];

/** Settings are a per-viewer convenience, so a blocked or empty storage just means defaults. */
function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "{}");
    return { wpm: Number.isInteger(saved.wpm) ? saved.wpm : 0, limit: Number.isInteger(saved.limit) ? saved.limit : 0 };
  } catch {
    return { wpm: 0, limit: 0 };
  }
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {}
}

let settings = load();
wpm.value = settings.wpm ? String(settings.wpm) : "";
limit.value = settings.limit ? String(settings.limit) : "";

const whole = (el) => {
  const n = Math.floor(Number(el.value));
  return el.value.trim() !== "" && Number.isFinite(n) && n > 0 ? n : 0;
};
const num = (n) => n.toLocaleString(lang);
const speed = () => (settings.wpm >= MIN_WPM && settings.wpm <= MAX_WPM ? settings.wpm : DEFAULT_WPM);

function duration(seconds) {
  if (seconds < 60) return t.seconds.replace("{s}", num(seconds));
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return (s ? t.minutesSeconds : t.minutes).replace("{m}", num(m)).replace("{s}", num(s));
}

let statusTimer;
function say(message) {
  clearTimeout(statusTimer);
  status.textContent = message;
  if (message) statusTimer = setTimeout(() => (status.textContent = ""), 6000);
}

function paintLimit(characters) {
  if (!settings.limit) {
    limitHint.textContent = t.limitHint;
    limit.removeAttribute("aria-invalid");
    return;
  }
  const left = settings.limit - characters;
  limitHint.textContent = left >= 0 ? t.left.replace("{n}", num(left)) : t.over.replace("{n}", num(-left));
  if (left < 0) limit.setAttribute("aria-invalid", "true");
  else limit.removeAttribute("aria-invalid");
}

function update() {
  const r = count(src.value, { locale: lang, wpm: speed() });
  for (const f of FIELDS) $(f).textContent = num(r[f]);
  $("reading").textContent = duration(r.seconds);
  paintLimit(r.characters);
}

/** Segmenting a long text takes a moment, so big pastes wait until typing pauses. */
let pending;
function schedule() {
  clearTimeout(pending);
  if (src.value.length < 50000) update();
  else pending = setTimeout(update, 250);
}

/** Like Word's status bar: a selection gets its own count while it lasts. */
function selection() {
  const { selectionStart: a, selectionEnd: b } = src;
  if (document.activeElement !== src || a === b) {
    if (status.dataset.selection) {
      status.textContent = "";
      delete status.dataset.selection;
    }
    return;
  }
  const r = count(src.value.slice(a, b), { locale: lang });
  clearTimeout(statusTimer);
  status.dataset.selection = "1";
  status.textContent = t.selection.replace("{w}", num(r.words)).replace("{c}", num(r.characters));
}

src.addEventListener("input", schedule);
document.addEventListener("selectionchange", selection);
src.addEventListener("blur", selection);

/** execCommand keeps the browser's undo history; setRangeText is the fallback where it is gone. */
function insert(text) {
  src.focus();
  src.select();
  let done = false;
  try {
    done = document.execCommand("insertText", false, text);
  } catch {}
  if (!done) src.setRangeText(text, src.selectionStart, src.selectionEnd, "end");
  schedule();
}

$("paste").addEventListener("click", async () => {
  if (!navigator.clipboard?.readText) {
    say(t.pasteUnsupported);
    src.focus();
    return;
  }
  try {
    const text = await navigator.clipboard.readText();
    if (!text) return say(t.clipboardEmpty);
    insert(text);
    say(t.pasted);
  } catch {
    say(t.pasteDenied);
    src.focus();
  }
});

$("clear").addEventListener("click", () => {
  src.value = "";
  update();
  src.focus();
  say(t.cleared);
});

wpm.addEventListener("input", () => {
  settings.wpm = whole(wpm);
  const bad = settings.wpm !== 0 && speed() !== settings.wpm;
  $("wpm-hint").textContent = bad ? t.wpmRange.replace("{min}", num(MIN_WPM)).replace("{max}", num(MAX_WPM)) : t.wpmHint;
  if (bad) wpm.setAttribute("aria-invalid", "true");
  else wpm.removeAttribute("aria-invalid");
  save();
  update();
});

limit.addEventListener("input", () => {
  settings.limit = whole(limit);
  save();
  update();
});

update();
