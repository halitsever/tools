/** Wires the text compare page. Both texts stay in this tab: no network call, no storage of the text. */
import { compareTexts, collapse, DEFAULTS } from "./diff.js";

const $ = (id) => document.getElementById(id);
const left = $("a");
const right = $("b");
const result = $("result");
const summary = $("summary");
const status = $("status");
const t = JSON.parse($("strings").textContent);
const lang = document.documentElement.lang;
const KEY = "tools.text-compare.options";
const OPTION_DEFAULTS = { ...DEFAULTS, hideUnchanged: false, view: matchMedia("(max-width: 640px)").matches ? "inline" : "split" };

/** Options are a per-viewer convenience, so a blocked or empty storage just means defaults. */
function loadOptions() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "{}");
    const o = { ...OPTION_DEFAULTS };
    for (const k of ["ignoreCase", "ignoreWhitespace", "hideUnchanged"]) if (typeof saved[k] === "boolean") o[k] = saved[k];
    if (saved.view === "split" || saved.view === "inline") o.view = saved.view;
    return o;
  } catch {
    return { ...OPTION_DEFAULTS };
  }
}

function saveOptions() {
  try {
    localStorage.setItem(KEY, JSON.stringify(options));
  } catch {}
}

let options = loadOptions();
const boxes = [...document.querySelectorAll("input[data-option]")];
const viewButtons = [...document.querySelectorAll("button[data-view]")];
for (const box of boxes) box.checked = options[box.dataset.option];

function syncView() {
  for (const b of viewButtons) b.setAttribute("aria-pressed", String(b.dataset.view === options.view));
}

/** One sign icon per row type, cloned from templates in the page so no glyph stands in for an icon. */
const icons = Object.fromEntries(["delete", "insert"].map((k) => [k, document.getElementById(`icon-${k}`).content.firstElementChild]));

const el = (tag, cls, text) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
};

function segments(cell, segs) {
  for (const s of segs) {
    if (s.type === "equal") cell.append(s.text);
    else cell.append(el(s.type === "delete" ? "del" : "ins", null, s.text));
  }
}

function num(n) {
  return el("td", "num", n == null ? "" : String(n));
}

/** Marks a cell as removed or added: an SVG sign plus words for screen readers. */
function sign(cell, kind) {
  cell.prepend(icons[kind].cloneNode(true), el("span", "sr-only", `${kind === "delete" ? t.removed : t.added}: `));
}

function textCell(segs, kind) {
  const cell = el("td", `txt${kind ? ` ${kind}` : ""}`);
  segments(cell, segs);
  if (kind === "delete" || kind === "insert") sign(cell, kind);
  return cell;
}

function skipRow(count, span) {
  const tr = el("tr", "skip");
  const td = el("td", null, (count === 1 ? t.skipOne : t.skipMany).replace("{n}", count.toLocaleString(lang)));
  td.colSpan = span;
  tr.append(td);
  return tr;
}

function splitRows(rows, body) {
  for (const row of rows) {
    if (row.type === "skip") {
      body.append(skipRow(row.count, 4));
      continue;
    }
    const tr = el("tr", row.type === "insert" || row.type === "delete" ? `${row.type} whole` : row.type);
    const lk = row.type === "change" || row.type === "delete" ? "delete" : row.type === "insert" ? "empty" : null;
    const rk = row.type === "change" || row.type === "insert" ? "insert" : row.type === "delete" ? "empty" : null;
    tr.append(num(row.a), textCell(row.left, lk), num(row.b), textCell(row.right, rk));
    body.append(tr);
  }
}

function inlineRows(rows, body) {
  for (const row of rows) {
    if (row.type === "skip") {
      body.append(skipRow(row.count, 3));
      continue;
    }
    if (row.type === "equal") {
      const tr = el("tr", "equal");
      tr.append(num(row.a), num(row.b), textCell(row.right, null));
      body.append(tr);
      continue;
    }
    if (row.type !== "insert") {
      const tr = el("tr", row.type === "delete" ? "delete whole" : "delete");
      tr.append(num(row.a), num(null), textCell(row.left, "delete"));
      body.append(tr);
    }
    if (row.type !== "delete") {
      const tr = el("tr", row.type === "insert" ? "insert whole" : "insert");
      tr.append(num(null), num(row.b), textCell(row.right, "insert"));
      body.append(tr);
    }
  }
}

function header(cols) {
  const thead = el("thead");
  const tr = el("tr");
  for (const [text, cls] of cols) {
    const th = el("th", cls);
    // line number columns are named for screen readers only, the digits speak for themselves on screen
    th.append(cls === "num" ? el("span", "sr-only", text) : text);
    tr.append(th);
  }
  thead.append(tr);
  return thead;
}

const count = (n, [one, many]) => `${n.toLocaleString(lang)} ${n === 1 ? one : many}`;

function describe(stats) {
  const lines = [];
  if (stats.changed) lines.push(count(stats.changed, t.changedLines));
  if (stats.added) lines.push(count(stats.added, t.addedLines));
  if (stats.removed) lines.push(count(stats.removed, t.removedLines));
  const words = [];
  if (stats.wordsAdded) words.push(count(stats.wordsAdded, t.wordsAdded));
  if (stats.wordsRemoved) words.push(count(stats.wordsRemoved, t.wordsRemoved));
  return [lines.join(", "), words.join(", ")].filter(Boolean).join(" · ");
}

function render() {
  const a = left.value;
  const b = right.value;
  result.replaceChildren();
  delete result.dataset.state;
  if (!a && !b) {
    summary.textContent = t.empty;
    result.dataset.state = "empty";
    result.append(el("p", "diff-note", t.emptyHint));
    return;
  }
  const { rows, stats, identical } = compareTexts(a, b, { ...options, locale: lang });
  if (identical) {
    const ignoring = options.ignoreCase || options.ignoreWhitespace;
    summary.textContent = ignoring ? t.identicalIgnoring : t.identical;
    result.dataset.state = "identical";
    result.append(el("p", "diff-note", ignoring ? t.identicalIgnoring : t.identical));
    return;
  }
  summary.textContent = describe(stats);
  const shown = options.hideUnchanged ? collapse(rows, 3) : rows;
  const table = el("table", `diff-table ${options.view}`);
  const body = el("tbody");
  if (options.view === "split") {
    table.append(header([[t.lineA, "num"], [t.original, "txt"], [t.lineB, "num"], [t.changed, "txt"]]));
    splitRows(shown, body);
  } else {
    table.append(header([[t.lineA, "num"], [t.lineB, "num"], [t.text, "txt"]]));
    inlineRows(shown, body);
  }
  table.append(body);
  result.append(table);
}

/** Typing re-renders after a short pause, so a long paste is compared once and not on every key. */
let timer;
const schedule = () => {
  clearTimeout(timer);
  timer = setTimeout(render, 120);
};

let statusTimer;
function say(message) {
  clearTimeout(statusTimer);
  status.textContent = message;
  statusTimer = setTimeout(() => (status.textContent = ""), 6000);
}

left.addEventListener("input", schedule);
right.addEventListener("input", schedule);

for (const box of boxes) {
  box.addEventListener("change", () => {
    options[box.dataset.option] = box.checked;
    saveOptions();
    render();
  });
}

for (const b of viewButtons) {
  b.addEventListener("click", () => {
    options.view = b.dataset.view;
    saveOptions();
    syncView();
    render();
  });
}

$("swap").addEventListener("click", () => {
  [left.value, right.value] = [right.value, left.value];
  render();
  say(t.swapped);
});

for (const btn of document.querySelectorAll("button[data-clear]")) {
  btn.addEventListener("click", () => {
    const box = $(btn.dataset.clear);
    box.value = "";
    render();
    box.focus();
    say(t.cleared);
  });
}

/** The file is read by the browser on this device; nothing is sent anywhere. */
for (const input of document.querySelectorAll("input[data-file]")) {
  input.addEventListener("change", async () => {
    const file = input.files?.[0];
    if (!file) return;
    const box = $(input.dataset.file);
    try {
      if (file.size > 5 * 1024 * 1024) throw new Error("too big");
      box.value = await file.text();
      render();
      say(t.loaded.replace("{name}", file.name));
    } catch {
      say(t.fileFailed);
    }
    input.value = "";
  });
}

syncView();
render();
