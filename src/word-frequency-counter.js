/** Wires the word frequency counter. Text stays in this tab; only the options are stored. */
import { frequency, toCsv, DEFAULTS } from "./frequency.js";

const $ = (id) => document.getElementById(id);
const src = $("src");
const rowsEl = $("rows");
const table = $("table");
const empty = $("empty");
const copyBtn = $("copy");
const status = $("status");
const counts = $("counts");
const min = $("min");
const t = JSON.parse($("strings").textContent);
const KEY = "tools.word-frequency-counter.options";
/** Rendering thousands of rows makes typing lag; copy and CSV still carry every row. */
const SHOWN = 500;

const boxes = [...document.querySelectorAll("input[data-option]")];
const radios = [...document.querySelectorAll('input[name="size"]')];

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
let result = frequency("");

function paint() {
  for (const box of boxes) box.checked = options[box.dataset.option];
  for (const r of radios) r.checked = Number(r.value) === options.size;
  min.value = options.minLength > 1 ? String(options.minLength) : "";
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(options));
  } catch {}
}

function readOptions() {
  const n = Math.floor(Number(min.value));
  options = {
    ...Object.fromEntries(boxes.map((b) => [b.dataset.option, b.checked])),
    size: Number(document.querySelector('input[name="size"]:checked')?.value ?? 1),
    minLength: Number.isFinite(n) && n > 1 ? Math.min(n, 100) : 1,
  };
  save();
}

const num = (n) => n.toLocaleString("en");
const plural = (n, [one, many]) => `${num(n)} ${n === 1 ? one : many}`;
const pct = (share) => share.toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

let statusTimer;
function say(message) {
  clearTimeout(statusTimer);
  status.textContent = message;
  statusTimer = setTimeout(() => (status.textContent = ""), 6000);
}

function cell(text, cls) {
  const td = document.createElement("td");
  if (cls) td.className = cls;
  td.textContent = text;
  return td;
}

function update() {
  result = frequency(src.value, options);
  const frag = document.createDocumentFragment();
  result.rows.slice(0, SHOWN).forEach((r, i) => {
    const tr = document.createElement("tr");
    tr.append(cell(num(i + 1), "n rank"), cell(r.text, "word"), cell(num(r.count), "n"), cell(pct(r.share), "n"));
    frag.append(tr);
  });
  rowsEl.replaceChildren(frag);
  $("col-word").textContent = options.size === 1 ? t.word : t.phrase;
  table.hidden = result.rows.length === 0;
  empty.hidden = result.rows.length > 0;
  const parts = [plural(result.words, t.words), t.unique.replace("{n}", num(result.unique))];
  if (result.rows.length > SHOWN) parts.push(t.shown.replace("{n}", num(SHOWN)));
  counts.textContent = parts.join(" · ");
}

/** Segmenting a long text takes a moment, so big pastes wait until typing pauses. */
let pending;
function schedule() {
  clearTimeout(pending);
  if (src.value.length < 50000) update();
  else pending = setTimeout(update, 250);
}

const header = () => (options.size === 1 ? t.csvHeader : t.csvHeaderPhrase);

/** Tabs between columns, so a paste into Excel or Sheets fills one cell per value. */
function tsv() {
  const clean = (s) => String(s).replace(/[\t\r\n]+/g, " ");
  return [header(), ...result.rows.map((r, i) => [i + 1, r.text, r.count, r.share.toFixed(2)])].map((line) => line.map(clean).join("\t")).join("\n");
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

src.addEventListener("input", schedule);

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
  if (!result.rows.length) {
    say(t.nothingToCopy);
    src.focus();
    return;
  }
  try {
    await navigator.clipboard.writeText(tsv());
  } catch {
    return say(t.copyFailed);
  }
  copyBtn.dataset.state = "copied";
  say(t.copied.replace("{n}", num(result.rows.length)));
  clearTimeout(copiedTimer);
  copiedTimer = setTimeout(() => delete copyBtn.dataset.state, 2000);
});

$("csv").addEventListener("click", () => {
  if (!result.rows.length) {
    say(t.nothingToCopy);
    src.focus();
    return;
  }
  // The byte order mark makes Excel read the file as UTF-8, so accented words survive.
  const blob = new Blob(["\uFEFF" + toCsv(result.rows, header())], { type: "text/csv;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = options.size === 1 ? "word-frequency.csv" : `phrase-frequency-${options.size}.csv`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  say(t.downloaded);
});

for (const el of [...boxes, ...radios]) {
  el.addEventListener("change", () => {
    readOptions();
    update();
  });
}
min.addEventListener("input", () => {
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
