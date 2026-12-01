/** Wires the slug generator page. Titles stay in this tab; only the options are stored. */
import { slugifyLines, DEFAULTS } from "./slug.js";

const $ = (id) => document.getElementById(id);
const src = $("src");
const out = $("out");
const copyBtn = $("copy");
const status = $("status");
const counts = $("counts");
const max = $("max");
const t = JSON.parse($("strings").textContent);
const KEY = "tools.slug-generator.options";

const boxes = [...document.querySelectorAll("input[data-option]")];
const radios = [...document.querySelectorAll('input[name="separator"]')];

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
  for (const r of radios) r.checked = r.value === options.separator;
  max.value = options.max ? String(options.max) : "";
}

function readOptions() {
  const n = Math.floor(Number(max.value));
  options = {
    separator: document.querySelector('input[name="separator"]:checked')?.value ?? "hyphen",
    max: Number.isFinite(n) && n > 0 ? n : 0,
    ...Object.fromEntries(boxes.map((b) => [b.dataset.option, b.checked])),
  };
  try {
    localStorage.setItem(KEY, JSON.stringify(options));
  } catch {}
}

const num = (n) => n.toLocaleString("en");
const plural = (n, [one, many]) => `${num(n)} ${n === 1 ? one : many}`;

let statusTimer;
function say(message, sticky = false) {
  clearTimeout(statusTimer);
  status.textContent = message;
  if (!sticky) statusTimer = setTimeout(() => (status.textContent = ""), 6000);
}

function update() {
  out.value = slugifyLines(src.value, options);
  const list = out.value.split("\n").filter(Boolean);
  const lengths = list.map((s) => [...s].length);
  const parts = [plural(list.length, t.slugs)];
  if (list.length === 1) parts.push(plural(lengths[0], t.characters));
  else if (list.length > 1) parts.push(t.longest.replace("{n}", num(Math.max(...lengths))));
  counts.textContent = parts.join(" · ");
  const wide = /[^\x00-\x7F]/.test(out.value);
  if (wide) say(t.nonAscii, true);
  else if (status.dataset.wide) say("");
  status.dataset.wide = wide ? "1" : "";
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
  const text = out.value.trim();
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
  if (!ok) return say(t.copyFailed);
  const n = text.split("\n").filter(Boolean).length;
  copyBtn.dataset.state = "copied";
  say(n > 1 ? t.copiedMany.replace("{n}", num(n)) : t.copied);
  clearTimeout(copiedTimer);
  copiedTimer = setTimeout(() => delete copyBtn.dataset.state, 2000);
});

for (const input of [...boxes, ...radios]) {
  input.addEventListener("change", () => {
    readOptions();
    update();
  });
}
max.addEventListener("input", () => {
  readOptions();
  update();
});

$("reset").addEventListener("click", () => {
  options = { ...DEFAULTS };
  try {
    localStorage.setItem(KEY, JSON.stringify(options));
  } catch {}
  paint();
  update();
});

paint();
update();
