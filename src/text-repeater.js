/** Wires the text repeater page. Text stays in this tab: no network call, no storage of the text. */
import { repeatText, clampCount, DEFAULTS } from "./repeat.js";
import { countText } from "./clean.js";

const $ = (id) => document.getElementById(id);
const src = $("src");
const out = $("out");
const copyBtn = $("copy");
const status = $("status");
const counts = $("counts");
const times = $("times");
const custom = $("custom");
const customField = $("custom-field");
const t = JSON.parse($("strings").textContent);
const KEY = "tools.text-repeater.options";

/** Options are a per-viewer convenience, so a blocked or empty storage just means defaults. */
function loadOptions() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "{}");
    return { ...DEFAULTS, ...Object.fromEntries(Object.entries(saved).filter(([k, v]) => k in DEFAULTS && typeof v === typeof DEFAULTS[k])) };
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
const radios = [...document.querySelectorAll('input[name="separator"]')];
let options = loadOptions();

function paint() {
  times.value = String(options.count);
  for (const box of boxes) box.checked = options[box.dataset.option];
  for (const r of radios) r.checked = r.value === options.separator;
  custom.value = options.custom;
  customField.hidden = options.separator !== "custom";
}

function readOptions() {
  options = {
    count: clampCount(times.value),
    separator: document.querySelector('input[name="separator"]:checked')?.value ?? "newline",
    custom: custom.value,
    ...Object.fromEntries(boxes.map((b) => [b.dataset.option, b.checked])),
  };
  customField.hidden = options.separator !== "custom";
  saveOptions(options);
}

const num = (n) => n.toLocaleString(document.documentElement.lang);
const plural = (n, [one, many]) => `${num(n)} ${n === 1 ? one : many}`;

/** Word and grapheme segmentation of millions of characters freezes the tab for seconds, so big results get a plain code point count. */
const SEGMENT_LIMIT = 200000;
function measure(text) {
  if (text.length <= SEGMENT_LIMIT) {
    const c = countText(text);
    return [plural(c.characters, t.characters), plural(c.words, t.words)];
  }
  let n = 0;
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (code < 0xdc00 || code > 0xdfff) n++;
  }
  return [plural(n, t.characters)];
}

let statusTimer;
function say(message, sticky = false) {
  clearTimeout(statusTimer);
  status.textContent = message;
  if (!sticky) statusTimer = setTimeout(() => (status.textContent = ""), 6000);
}

function update() {
  const r = repeatText(src.value, options);
  out.value = r.text;
  counts.textContent = [plural(r.count, t.copies), ...measure(r.text)].join(" \u00B7 ");
  if (r.limited) say(t.limited.replace("{count}", num(r.count)).replace("{asked}", num(r.asked)), true);
  else if (status.dataset.limited) say("");
  status.dataset.limited = r.limited ? "1" : "";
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
for (const input of [custom, times]) {
  input.addEventListener("input", () => {
    readOptions();
    update();
  });
}
times.addEventListener("change", () => (times.value = String(options.count)));

for (const btn of document.querySelectorAll("[data-times]")) {
  btn.addEventListener("click", () => {
    times.value = btn.dataset.times;
    readOptions();
    update();
  });
}

$("reset").addEventListener("click", () => {
  options = { ...DEFAULTS };
  saveOptions(options);
  paint();
  update();
});

paint();
update();
