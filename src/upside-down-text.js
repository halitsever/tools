/** Wires the upside down text pages. Text stays in this tab: no network call, no storage of the text. */
import { flipText } from "./flip.js";
import { countText } from "./clean.js";

const $ = (id) => document.getElementById(id);
const src = $("src");
const out = $("out");
const copyBtn = $("copy");
const status = $("status");
const counts = $("counts");
const t = JSON.parse($("strings").textContent);
const KEY = `tools.upside-down-text.${document.documentElement.lang}.options`;
const boxes = [...document.querySelectorAll("input[data-option]")];
const radios = [];
const FALLBACK = { ...Object.fromEntries(boxes.map((b) => [b.dataset.option, b.dataset.default === "true"])) };

/** Options are a per-viewer convenience, so a blocked or empty storage just means defaults. */
function loadOptions() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "{}");
    const o = { ...FALLBACK, ...Object.fromEntries(Object.entries(saved).filter(([k, v]) => k in FALLBACK && typeof v === typeof FALLBACK[k])) };
    return o;
  } catch {
    return { ...FALLBACK };
  }
}

function saveOptions(o) {
  try {
    localStorage.setItem(KEY, JSON.stringify(o));
  } catch {}
}

let options = loadOptions();

function paint() {
  for (const b of boxes) b.checked = options[b.dataset.option];
}

function readOptions() {
  options = { ...Object.fromEntries(boxes.map((b) => [b.dataset.option, b.checked])) };
  saveOptions(options);
}

const plural = (n, [one, many]) => `${n.toLocaleString(document.documentElement.lang)} ${n === 1 ? one : many}`;

function update() {
  out.value = flipText(src.value, { reverse: options.reverse });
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
    if (!text) {
      say(t.clipboardEmpty);
      return;
    }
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
  });
}

$("reset").addEventListener("click", () => {
  options = { ...FALLBACK };
  saveOptions(options);
  paint();
  update();
});

paint();
update();
