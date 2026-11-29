/** Wires the paste-without-formatting page. Text stays in this tab: no network call, no storage of the text. */
import { cleanText, htmlToText, stripStyles, countText, DEFAULTS } from "./clean.js";

const $ = (id) => document.getElementById(id);
const src = $("src");
const out = $("out");
const copyBtn = $("copy");
const status = $("status");
const counts = $("counts");
const t = JSON.parse($("strings").textContent);
const KEY = "tools.paste-without-formatting.options";

/** Options are a per-viewer convenience, so a blocked or empty storage just means defaults. */
function loadOptions() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "{}");
    return { ...DEFAULTS, ...Object.fromEntries(Object.entries(saved).filter(([k, v]) => k in DEFAULTS && typeof v === "boolean")) };
  } catch {
    return { ...DEFAULTS };
  }
}

function saveOptions(o) {
  try {
    localStorage.setItem(KEY, JSON.stringify(o));
  } catch {}
}

const boxes = [...document.querySelectorAll("input[data-option]")];
let options = loadOptions();
for (const box of boxes) box.checked = options[box.dataset.option];

function readOptions() {
  options = Object.fromEntries(boxes.map((b) => [b.dataset.option, b.checked]));
  saveOptions(options);
}

function syncDisabled() {
  const empty = boxes.find((b) => b.dataset.option === "removeEmptyLines");
  if (empty) empty.disabled = !options.keepLineBreaks;
}

const plural = (n, [one, many]) => `${n.toLocaleString(document.documentElement.lang)} ${n === 1 ? one : many}`;

function update() {
  out.value = cleanText(src.value, options);
  const c = countText(out.value);
  counts.textContent = [plural(c.characters, t.characters), plural(c.words, t.words), plural(c.lines, t.lines)].join(" \u00B7 ");
}

let statusTimer;
function say(message) {
  clearTimeout(statusTimer);
  status.textContent = message;
  statusTimer = setTimeout(() => (status.textContent = ""), 6000);
}

/** execCommand keeps the browser's undo history; setRangeText is the fallback where it is gone. */
function insert(text, replaceAll) {
  src.focus();
  if (replaceAll) src.select();
  let done = false;
  try {
    done = document.execCommand("insertText", false, text);
  } catch {}
  if (!done) src.setRangeText(text, src.selectionStart, src.selectionEnd, "end");
  update();
}

src.addEventListener("paste", (e) => {
  const data = e.clipboardData;
  if (!data) return;
  let text = data.getData("text/plain");
  if (!text) {
    const html = data.getData("text/html");
    if (html) text = htmlToText(new DOMParser().parseFromString(stripStyles(html), "text/html"));
  }
  if (!text) return;
  e.preventDefault();
  insert(text, false);
});

src.addEventListener("input", update);

$("paste").addEventListener("click", async () => {
  if (!navigator.clipboard?.readText) {
    say(t.pasteUnsupported);
    src.focus();
    return;
  }
  try {
    const text = await navigator.clipboard.readText();
    if (!text) {
      say(t.clipboardEmpty);
      return;
    }
    insert(text, true);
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
  if (!text) {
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
  if (!ok) {
    say(t.copyFailed);
    return;
  }
  copyBtn.dataset.state = "copied";
  say(t.copied);
  clearTimeout(copiedTimer);
  copiedTimer = setTimeout(() => delete copyBtn.dataset.state, 2000);
});

for (const box of boxes) {
  box.addEventListener("change", () => {
    readOptions();
    syncDisabled();
    update();
  });
}

$("reset").addEventListener("click", () => {
  for (const box of boxes) box.checked = DEFAULTS[box.dataset.option];
  readOptions();
  syncDisabled();
  update();
});

syncDisabled();
update();
