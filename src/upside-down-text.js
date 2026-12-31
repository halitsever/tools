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

/** Draws the typed text turned 180 degrees, for places that refuse the Unicode letters. */
$("picture").addEventListener("click", async () => {
  if (!src.value.trim()) {
    say(t.nothingToCopy);
    src.focus();
    return;
  }
  const lines = src.value.replace(/\r\n?/g, "\n").trimEnd().split("\n");
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  const font = (size) => `600 ${size}px ${getComputedStyle(document.body).fontFamily}`;
  ctx.font = font(96);
  const widest = Math.max(1, ...lines.map((line) => ctx.measureText(line).width));
  // Browsers limit the canvas size, so long text is drawn smaller.
  const size = Math.min(96, (96 * 7800) / widest, 7800 / (lines.length * 1.3));
  const pad = Math.ceil(size / 2);
  canvas.width = Math.ceil((widest * size) / 96) + pad * 2;
  canvas.height = Math.ceil(lines.length * size * 1.3) + pad * 2;
  ctx.font = font(size);
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#18181b";
  ctx.translate(canvas.width, canvas.height);
  ctx.rotate(Math.PI);
  lines.forEach((line, i) => ctx.fillText(line, pad, pad + (i + 0.5) * size * 1.3));
  const blob = await new Promise((resolve) => canvas.toBlob(resolve));
  if (!blob) return;
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "upside-down-text.png";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
  say(t.saved);
});

document.querySelector(".flip-table").addEventListener("click", async (event) => {
  const button = event.target.closest(".flip-char");
  if (!button) return;
  try {
    await navigator.clipboard.writeText(button.dataset.char);
    say(`${t.charCopied} ${button.dataset.char}`);
    button.dataset.state = "copied";
    setTimeout(() => delete button.dataset.state, 1500);
  } catch {
    say(t.copyFailed);
  }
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
