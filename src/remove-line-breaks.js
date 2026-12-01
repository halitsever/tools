/** Wires the remove-line-breaks page. Text stays in this tab: no network call, no storage of the text. */
import { removeLineBreaks, countBreaks, DEFAULTS } from "./line-breaks.js";
import { countText } from "./clean.js";

const $ = (id) => document.getElementById(id);
const src = $("src");
const out = $("out");
const copyBtn = $("copy");
const status = $("status");
const counts = $("counts");
const custom = $("custom");
const customField = $("custom-field");
const t = JSON.parse($("strings").textContent);
const KEY = "tools.remove-line-breaks.options";
const FALLBACK = { ...DEFAULTS, custom: " | " };

/** Options are a per-viewer convenience, so a blocked or empty storage just means defaults. */
function loadOptions() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "{}");
    return { ...FALLBACK, ...Object.fromEntries(Object.entries(saved).filter(([k, v]) => k in FALLBACK && typeof v === typeof FALLBACK[k])) };
  } catch {
    return { ...FALLBACK };
  }
}

function saveOptions(o) {
  try {
    localStorage.setItem(KEY, JSON.stringify(o));
  } catch {}
}

const boxes = [...document.querySelectorAll("input[data-option]")];
const radios = [...document.querySelectorAll('input[name="mode"], input[name="joiner"]')];
let options = loadOptions();

function paint() {
  for (const box of boxes) box.checked = options[box.dataset.option];
  for (const r of radios) r.checked = r.name === "mode" ? r.value === (options.keepParagraphs ? "paragraphs" : "all") : r.value === options.joiner;
  custom.value = options.custom;
  customField.hidden = options.joiner !== "custom";
}

function readOptions() {
  options = {
    ...Object.fromEntries(boxes.map((b) => [b.dataset.option, b.checked])),
    keepParagraphs: document.querySelector('input[name="mode"]:checked')?.value !== "all",
    joiner: document.querySelector('input[name="joiner"]:checked')?.value ?? "space",
    custom: custom.value,
  };
  customField.hidden = options.joiner !== "custom";
  saveOptions(options);
}

const num = (n) => n.toLocaleString(document.documentElement.lang);
const plural = (n, [one, many]) => `${num(n)} ${n === 1 ? one : many}`;

function update() {
  out.value = removeLineBreaks(src.value, options);
  const removed = Math.max(0, countBreaks(src.value) - countBreaks(out.value));
  const c = countText(out.value);
  counts.textContent = [plural(removed, t.removed), plural(c.characters, t.characters), plural(c.words, t.words)].join(" \u00B7 ");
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

for (const input of [...boxes, ...radios]) {
  input.addEventListener("change", () => {
    readOptions();
    update();
    if (input.value === "custom" && input.checked) custom.focus();
  });
}
custom.addEventListener("input", () => {
  readOptions();
  update();
});

$("reset").addEventListener("click", () => {
  options = { ...FALLBACK };
  saveOptions(options);
  paint();
  update();
});

paint();
update();
