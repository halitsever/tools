/** Wires the kura çekme page. Names stay in this tab: no network call, and only the mode and the two switches are stored. */
import { parseEntries, parseWhole, drawWinners, splitGroups, drawNumbers, formatStamp, MAX_ABS, MAX_NUMBERS } from "./kura.js";
import { formatNumber as num } from "./yas.js";

const $ = (id) => document.getElementById(id);
const t = JSON.parse($("strings").textContent);
const KEY = "tools.kura-cekme.options";
const modes = [...document.querySelectorAll('input[name="mode"]')];
const parts = [...document.querySelectorAll("[data-for]")];
const list = $("list");
const dedupe = $("dedupe");
const repeat = $("repeat");
const drawBtn = $("draw");
const copyBtn = $("copy");
const result = $("result");
const status = $("status");
const empty = result.firstElementChild.cloneNode(true);
const restLabel = $("out-label").textContent;
const fill = (tpl, map) => tpl.replace(/\{(\w+)\}/g, (_, k) => map[k] ?? "");
const mode = () => modes.find((r) => r.checked)?.value ?? "names";
/** The copy text of the result on screen, or null before a draw. */
let last = null;

function load() {
  try {
    const o = JSON.parse(localStorage.getItem(KEY) || "{}");
    if (modes.some((r) => r.value === o.mode)) for (const r of modes) r.checked = r.value === o.mode;
    if (typeof o.dedupe === "boolean") dedupe.checked = o.dedupe;
    if (typeof o.repeat === "boolean") repeat.checked = o.repeat;
  } catch {}
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ mode: mode(), dedupe: dedupe.checked, repeat: repeat.checked }));
  } catch {}
}

const say = (msg) => (status.textContent = msg);
const entries = () => parseEntries(list.value, { dedupe: dedupe.checked });

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}

function block(title, items, { ordered = true, cls = "" } = {}) {
  const box = el("div", "kura-block");
  const ol = el(ordered ? "ol" : "ul", `kura-ol${cls ? ` ${cls}` : ""}`);
  for (const x of items) ol.append(el("li", "", x));
  box.append(el("h3", "", title), ol);
  return box;
}

const numbered = (items) => items.map((x, i) => `${i + 1}. ${x}`);

function showMode() {
  for (const p of parts) p.hidden = !p.dataset.for.split(" ").includes(mode());
}

function renderCount() {
  const { items, blank, dupes } = entries();
  const box = $("list-count");
  if (!items.length && !blank) return (box.textContent = t.countEmpty);
  const dropped = [dupes && fill(t.dupes, { n: num(dupes) }), blank && fill(t.blank, { n: num(blank) })].filter(Boolean);
  box.textContent = [fill(t.count, { n: num(items.length) }), dropped.length ? fill(t.dropped, { list: dropped.join(t.and) }) : ""].filter(Boolean).join(" ");
}

function reset(message = "") {
  last = null;
  result.replaceChildren(empty.cloneNode(true));
  $("out-label").textContent = restLabel;
  $("out").textContent = "-";
  $("stamp").textContent = "";
  drawBtn.textContent = t.draw;
  say(message);
}

/** A count field: its number, or null when it is not a whole number of at least `min`. An empty field reads as `blank`. */
function count(id, min, blank = null) {
  const raw = $(id).value.trim();
  if (!raw) return blank;
  const n = parseWhole(raw);
  return n !== null && n >= min ? n : null;
}

function names(stamp) {
  const { items } = entries();
  if (!items.length) return t.needList;
  const w = count("winners", 1);
  if (w === null) return t.badWinners;
  const r = count("reserves", 0, 0);
  if (r === null) return t.badReserves;
  const d = drawWinners(items, w, r);
  const got = { w: num(d.winners.length), r: num(d.reserves.length) };
  const nodes = [block(t.winnersTitle, d.winners)];
  const text = [t.copyNames, stamp, fill(t.copyFrom, { n: num(items.length) }), "", t.winnersTitle, ...numbered(d.winners)];
  if (d.reserves.length) {
    nodes.push(block(t.reservesTitle, d.reserves));
    text.push("", t.reservesTitle, ...numbered(d.reserves));
  }
  const missing = w + r - d.winners.length - d.reserves.length;
  return {
    label: fill(t.fromList, { n: num(items.length) }),
    head: d.winners.length === 1 && !d.reserves.length ? d.winners[0] : fill(d.reserves.length ? t.headBoth : t.headWinners, got),
    nodes,
    text,
    note: missing ? fill(t.short, { n: num(items.length), want: num(w + r), missing: num(missing) }) : fill(d.reserves.length ? t.drawnBoth : t.drawnWinners, got),
  };
}

function groups(stamp) {
  const { items } = entries();
  if (!items.length) return t.needList;
  const g = count("groups", 2);
  if (g === null) return t.badGroups;
  const split = splitGroups(items, g);
  if (!split) return fill(t.tooManyGroups, { g: num(g), n: num(items.length) });
  const wrap = el("div", "kura-groups");
  const text = [t.copyGroups, stamp, fill(t.drawnGroups, { n: num(items.length), g: num(g) })];
  split.forEach((members, i) => {
    const title = fill(t.groupTitle, { i: i + 1, n: num(members.length) });
    wrap.append(block(title, members, { ordered: false }));
    text.push("", title, ...members);
  });
  return {
    label: fill(t.people, { n: num(items.length) }),
    head: fill(t.headGroups, { g: num(g) }),
    nodes: [wrap],
    text,
    note: fill(t.drawnGroups, { n: num(items.length), g: num(g) }),
  };
}

function numbers(stamp) {
  const min = parseWhole($("min").value);
  if (min === null) return t.badMin;
  const max = parseWhole($("max").value);
  if (max === null) return t.badMax;
  if (Math.abs(min) > MAX_ABS || Math.abs(max) > MAX_ABS) return t.outOfRange;
  if (min > max) return t.backwards;
  const k = count("count", 1);
  if (k === null || k > MAX_NUMBERS) return t.badCount;
  const span = max - min + 1;
  const unique = !repeat.checked;
  if (unique && k > span) return fill(t.tooManyUnique, { min: num(min), max: num(max), span: num(span) });
  const raw = drawNumbers(min, max, k, { unique });
  const drawn = raw.map(num);
  const range = { min: num(min), max: num(max) };
  const nodes = [block(t.numbersTitle, drawn, { cls: "kura-nums" })];
  const text = [t.copyNumbers, stamp, fill(t.copyRange, { ...range, k: num(k), rule: unique ? t.noRepeat : t.withRepeat }), "", drawn.join(", ")];
  if (k > 1) {
    const order = fill(t.sorted, { list: [...raw].sort((a, b) => a - b).map(num).join(", ") });
    nodes.push(el("p", "kura-sorted", order));
    text.push(order);
  }
  return {
    label: fill(t.fromRange, range),
    head: k === 1 ? drawn[0] : fill(t.headNumbers, { k: num(k) }),
    nodes,
    text,
    note: fill(t.drawnNumbers, { k: num(k) }),
  };
}

function draw() {
  const stamp = fill(t.stamp, { stamp: formatStamp(new Date()) });
  const r = { names, groups, numbers }[mode()](stamp);
  if (typeof r === "string") return reset(r);
  $("out-label").textContent = r.label;
  $("out").textContent = r.head;
  $("stamp").textContent = stamp;
  result.replaceChildren(...r.nodes);
  last = r.text.join("\n");
  drawBtn.textContent = t.redraw;
  say(r.note);
}

/** A result stays on screen after an edit, so a screenshot can still be taken, but it is marked as belonging to the old list. */
function changed() {
  renderCount();
  if (last) say(t.stale);
}

for (const r of modes)
  r.addEventListener("change", () => {
    save();
    showMode();
    reset();
  });
for (const box of [dedupe, repeat])
  box.addEventListener("change", () => {
    save();
    changed();
  });
for (const id of ["list", "winners", "reserves", "groups", "min", "max", "count"]) $(id).addEventListener("input", changed);
for (const id of ["winners", "reserves", "groups", "min", "max", "count"])
  $(id).addEventListener("keydown", (e) => {
    if (e.key === "Enter") draw();
  });
drawBtn.addEventListener("click", draw);

let copiedTimer;
copyBtn.addEventListener("click", async () => {
  if (!last) return say(t.nothingToCopy);
  try {
    await navigator.clipboard.writeText(last);
  } catch {
    return say(t.copyFailed);
  }
  copyBtn.dataset.state = "copied";
  say(t.copied);
  clearTimeout(copiedTimer);
  copiedTimer = setTimeout(() => delete copyBtn.dataset.state, 2000);
});

load();
showMode();
renderCount();
