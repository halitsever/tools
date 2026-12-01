/** Wires the special character remover and its Turkish twin. Text stays in this tab; only the options are stored. */
import { clean, repair } from "./special.js";

const $ = (id) => document.getElementById(id);
const src = $("src");
const out = $("out");
const copyBtn = $("copy");
const status = $("status");
const counts = $("counts");
const keep = $("keep");
const t = JSON.parse($("strings").textContent);
const lang = document.documentElement.lang;
const KEY = `tools.remove-special-characters.${lang}`;

const boxes = [...document.querySelectorAll("input[data-option]")];
/** Each page sets its own defaults on the checkboxes, so the Turkish page can start with symbols kept. */
const DEFAULTS = { ...Object.fromEntries(boxes.map((b) => [b.dataset.option, b.dataset.default === "true"])), keep: "" };

/** Options are a per-viewer convenience, so a blocked or empty storage just means defaults. */
function loadOptions() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "{}");
    return { ...DEFAULTS, ...Object.fromEntries(Object.entries(saved).filter(([k, v]) => k in DEFAULTS && typeof v === typeof DEFAULTS[k])) };
  } catch {
    return { ...DEFAULTS };
  }
}

let options = loadOptions();

function paint() {
  for (const box of boxes) box.checked = options[box.dataset.option];
  keep.value = options.keep;
  keep.disabled = !options.symbols && !options.ascii;
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(options));
  } catch {}
}

function readOptions() {
  options = { ...Object.fromEntries(boxes.map((b) => [b.dataset.option, b.checked])), keep: keep.value };
  keep.disabled = !options.symbols && !options.ascii;
  save();
}

const num = (n) => n.toLocaleString(lang);
const plural = (n, [one, many]) => `${num(n)} ${n === 1 ? one : many}`;

let statusTimer;
function say(message, sticky = false) {
  clearTimeout(statusTimer);
  status.textContent = message;
  if (!sticky) statusTimer = setTimeout(() => (status.textContent = ""), 6000);
}

function update() {
  const r = clean(src.value, { ...options, locale: lang });
  out.value = r.text;
  const parts = [];
  if (options.repair) parts.push(plural(r.fixed, t.fixed));
  if (options.accents) parts.push(plural(r.converted, t.converted));
  if (options.symbols || options.ascii) parts.push(plural(r.removed, t.removed));
  parts.push(plural([...r.text].length, t.characters));
  counts.textContent = parts.join(" · ");
  // Only the Turkish page has this hint: garbled letters would otherwise be converted into more garbage.
  const garbled = Boolean(t.garbled) && !options.repair && repair(src.value).fixed > 0;
  if (garbled) say(t.garbled, true);
  else if (status.dataset.garbled) say("");
  status.dataset.garbled = garbled ? "1" : "";
}

/** execCommand keeps the browser's undo history; setRangeText is the fallback where it is gone. */
function insert(text) {
  src.focus();
  src.select();
  let done = false;
  try {
    done = document.execCommand("insertText", false, text);
  } catch {}
  if (!done) src.setRangeText(text, src.selectionStart, src.selectionEnd, "end");
  update();
}

src.addEventListener("input", update);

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

let copiedTimer;
copyBtn.addEventListener("click", async () => {
  const text = out.value;
  if (!text.trim()) {
    say(t.nothingToCopy);
    src.focus();
    return;
  }
  let ok = false;
  try {
    await navigator.clipboard.writeText(text);
    ok = true;
  } catch {}
  if (!ok) {
    out.focus();
    out.select();
    try {
      ok = document.execCommand("copy");
    } catch {}
  }
  if (!ok) return say(t.copyFailed);
  copyBtn.dataset.state = "copied";
  say(t.copied);
  clearTimeout(copiedTimer);
  copiedTimer = setTimeout(() => delete copyBtn.dataset.state, 2000);
});

for (const box of boxes) {
  box.addEventListener("change", () => {
    readOptions();
    update();
  });
}
keep.addEventListener("input", () => {
  readOptions();
  update();
});

$("reset").addEventListener("click", () => {
  options = { ...DEFAULTS };
  save();
  paint();
  update();
});

paint();
update();
