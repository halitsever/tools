/** Wires the invisible character page. Text stays in this tab: no network call, no storage of the text. */
import { repeatChar, MAX_COPIES, scan, summarize, hiddenTagText, clean, CLEAN_DEFAULTS, hex } from "./invisible.js";
import { countText } from "./clean.js";

const $ = (id) => document.getElementById(id);
const src = $("src");
const out = $("out");
const copyBtn = $("copy");
const status = $("status");
const counts = $("counts");
const reveal = $("reveal");
const tagText = $("tag-text");
const foundWrap = $("found-wrap");
const foundBody = $("found");
const times = $("times");
const copyStatus = $("copy-status");
const t = JSON.parse($("strings").textContent);
const KEY = "tools.invisible-character.options";
/** The reveal view stops here so a pasted book does not freeze the tab; the table and the cleaned text still cover everything. */
const REVEAL_LIMIT = 50000;

/** Options are a per-viewer convenience, so a blocked or empty storage just means defaults. */
function loadOptions() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "{}");
    return { ...CLEAN_DEFAULTS, ...Object.fromEntries(Object.entries(saved).filter(([k, v]) => k in CLEAN_DEFAULTS && typeof v === typeof CLEAN_DEFAULTS[k])) };
  } catch {
    return { ...CLEAN_DEFAULTS };
  }
}

function saveOptions(o) {
  try {
    localStorage.setItem(KEY, JSON.stringify(o));
  } catch {}
}

const keepEmoji = document.querySelector('input[data-option="keepEmoji"]');
const radios = [...document.querySelectorAll('input[name="spaces"]')];
let options = loadOptions();

function paint() {
  keepEmoji.checked = options.keepEmoji;
  for (const r of radios) r.checked = r.value === options.spaces;
}

function readOptions() {
  options = { keepEmoji: keepEmoji.checked, spaces: document.querySelector('input[name="spaces"]:checked')?.value ?? "normal" };
  saveOptions(options);
}

const num = (n) => n.toLocaleString(document.documentElement.lang);
const plural = (n, [one, many]) => `${num(n)} ${n === 1 ? one : many}`;

function renderReveal(text, found) {
  reveal.replaceChildren();
  if (!text) {
    reveal.textContent = t.revealEmpty;
    reveal.classList.remove("has-text");
    return;
  }
  reveal.classList.add("has-text");
  const end = Math.min(text.length, REVEAL_LIMIT);
  const frag = document.createDocumentFragment();
  let at = 0;
  for (const f of found) {
    if (f.index >= end) break;
    if (f.index > at) frag.append(text.slice(at, f.index));
    const mark = document.createElement("mark");
    mark.className = "hid";
    mark.dataset.kind = f.emoji ? "emoji" : f.kind;
    mark.textContent = f.cp.toString(16).toUpperCase().padStart(4, "0");
    mark.title = `${hex(f.cp)}${f.emoji ? ", " + t.emoji : ""}`;
    frag.append(mark);
    if (f.cp === 0x2028 || f.cp === 0x2029 || f.cp === 0x85) frag.append("\n");
    at = f.index + f.length;
  }
  if (at < end) frag.append(text.slice(at, end));
  reveal.append(frag);
  if (end < text.length) {
    const more = document.createElement("span");
    more.className = "reveal-more";
    more.textContent = t.revealCut.replace("{n}", num(REVEAL_LIMIT));
    reveal.append(more);
  }
}

function renderTable(found) {
  const rows = summarize(found);
  foundWrap.hidden = rows.length === 0;
  foundBody.replaceChildren(
    ...rows.map((row) => {
      const tr = document.createElement("tr");
      const cell = (text, cls) => {
        const td = document.createElement("td");
        td.textContent = text;
        if (cls) td.className = cls;
        return td;
      };
      const kind = t.kinds[row.kind] ?? row.kind;
      tr.append(
        cell(row.hex, "mono"),
        cell(row.name ?? t.unnamed),
        cell(row.emoji === row.count ? `${kind}, ${t.emoji}` : row.emoji ? `${kind}, ${num(row.emoji)} ${t.emoji}` : kind),
        cell(num(row.count), "n"),
      );
      return tr;
    }),
  );
}

function update() {
  const text = src.value;
  const found = scan(text);
  out.value = clean(text, options);
  renderReveal(text, found);
  renderTable(found);
  const hidden = hiddenTagText(text, found);
  tagText.hidden = hidden.length === 0;
  tagText.textContent = hidden.length ? t.tagText.replace("{text}", hidden.join(" / ")) : "";
  const c = countText(text);
  counts.textContent = [plural(found.length, t.hidden), plural(c.characters, t.characters)].join(" \u00B7 ");
}

let statusTimer;
function say(message, el = status) {
  clearTimeout(statusTimer);
  el.textContent = message;
  statusTimer = setTimeout(() => (el.textContent = ""), 6000);
}

/** Clipboard API first; a selected textarea and execCommand where it is missing or blocked. */
async function writeClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {}
  const box = document.createElement("textarea");
  box.value = text;
  box.setAttribute("readonly", "");
  box.className = "sr-only";
  document.body.append(box);
  box.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {}
  box.remove();
  return ok;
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

function copies() {
  const n = Math.floor(Number(times.value));
  return Number.isFinite(n) && n >= 1 ? Math.min(n, MAX_COPIES) : 1;
}

const copiedTimers = new WeakMap();
for (const btn of document.querySelectorAll(".blank-copy")) {
  btn.addEventListener("click", async () => {
    const cp = Number(btn.dataset.cp);
    const n = copies();
    if (!(await writeClipboard(repeatChar(cp, n)))) {
      say(t.copyFailed, copyStatus);
      return;
    }
    btn.dataset.state = "copied";
    clearTimeout(copiedTimers.get(btn));
    copiedTimers.set(btn, setTimeout(() => delete btn.dataset.state, 2000));
    say((n === 1 ? t.copiedOne : t.copiedMany).replace("{hex}", hex(cp)).replace("{n}", num(n)), copyStatus);
  });
}

times.addEventListener("change", () => {
  times.value = String(copies());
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
  if (!(await writeClipboard(text))) {
    say(t.copyFailed);
    return;
  }
  copyBtn.dataset.state = "copied";
  say(t.copied);
  clearTimeout(copiedTimer);
  copiedTimer = setTimeout(() => delete copyBtn.dataset.state, 2000);
});

for (const input of [keepEmoji, ...radios]) {
  input.addEventListener("change", () => {
    readOptions();
    update();
  });
}

$("reset").addEventListener("click", () => {
  options = { ...CLEAN_DEFAULTS };
  saveOptions(options);
  paint();
  update();
});

paint();
update();
