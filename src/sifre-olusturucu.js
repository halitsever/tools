/** Wires the şifre oluşturucu page. Passwords live only in this tab's DOM; localStorage holds the settings and never a password. */
import { SETS, SET_NAMES, LENGTH, PIN_LENGTH, buildGroups, generate, generatePin, entropyBits, strength, searchTime } from "./sifre.js";

const $ = (id) => document.getElementById(id);
const t = JSON.parse($("strings").textContent);
const KEY = "tools.sifre-olusturucu.options";
const modes = [...document.querySelectorAll('input[name="mode"]')];
const counts = [...document.querySelectorAll('input[name="count"]')];
const parts = [...document.querySelectorAll("[data-for]")];
const sets = Object.fromEntries(SET_NAMES.map((n) => [n, $(n)]));
const lengthBox = $("length");
const range = $("length-range");
const eachSet = $("each-set");
const noLookalike = $("no-lookalike");
const list = $("list");
const copyAll = $("copy");
const rowTpl = $("row").content.firstElementChild;
const status = $("status");
const fill = (tpl, map) => tpl.replace(/\{(\w+)\}/g, (_, k) => map[k] ?? "");
const mode = () => modes.find((r) => r.checked)?.value ?? "password";
const count = () => Number(counts.find((r) => r.checked)?.value ?? 5);
const bounds = () => (mode() === "pin" ? PIN_LENGTH : LENGTH);
/** Each mode keeps its own length, so switching to PIN and back does not cut a 20-character password to 12. */
const lengths = { password: LENGTH.initial, pin: PIN_LENGTH.initial };
let shown = [];

const say = (msg) => (status.textContent = msg);

function load() {
  try {
    const o = JSON.parse(localStorage.getItem(KEY) || "{}");
    if (modes.some((r) => r.value === o.mode)) for (const r of modes) r.checked = r.value === o.mode;
    if (counts.some((r) => r.value === String(o.count))) for (const r of counts) r.checked = r.value === String(o.count);
    for (const [m, b] of [["password", LENGTH], ["pin", PIN_LENGTH]]) if (Number.isInteger(o.lengths?.[m]) && o.lengths[m] >= b.min && o.lengths[m] <= b.max) lengths[m] = o.lengths[m];
    if (Array.isArray(o.sets) && o.sets.length) for (const n of SET_NAMES) sets[n].checked = o.sets.includes(n);
    if (typeof o.eachSet === "boolean") eachSet.checked = o.eachSet;
    if (typeof o.noLookalike === "boolean") noLookalike.checked = o.noLookalike;
  } catch {}
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ mode: mode(), count: count(), lengths, sets: chosen(), eachSet: eachSet.checked, noLookalike: noLookalike.checked }));
  } catch {}
}

const chosen = () => SET_NAMES.filter((n) => sets[n].checked);

/** Puts the stored length of the current mode into both controls and narrows the slider to that mode's range. */
function showMode() {
  const pin = mode() === "pin";
  for (const p of parts) p.hidden = pin && p.dataset.for === "password";
  const b = bounds();
  range.min = b.min;
  range.max = b.max;
  range.value = lengthBox.value = lengths[mode()];
  $("length-hint").textContent = fill(pin ? t.lengthHintPin : t.lengthHint, { min: b.min, max: b.max });
}

/** The typed length, or null with a message when it is not a whole number in range. */
function readLength() {
  const raw = lengthBox.value.trim();
  const b = bounds();
  const n = /^\d{1,3}$/.test(raw) ? Number(raw) : NaN;
  if (n >= b.min && n <= b.max) return n;
  say(fill(t.badLength, { min: b.min, max: b.max }));
  return null;
}

function clear() {
  shown = [];
  list.replaceChildren();
  for (const id of ["bits", "pool", "time"]) $(id).textContent = "-";
  $("label").textContent = $("note").textContent = "";
  copyAll.disabled = true;
}

/** "10^42 yıldan fazla" with a real superscript. */
function setPower(node, text) {
  const m = /^10\^(\d+)(.*)$/.exec(text);
  if (!m) return (node.textContent = text);
  const sup = document.createElement("sup");
  sup.textContent = m[1];
  node.replaceChildren("10", sup, m[2]);
}

function render() {
  const length = readLength();
  if (length === null) return clear();
  const pin = mode() === "pin";
  const groups = pin ? [SETS.digits] : buildGroups(chosen(), { noLookalike: noLookalike.checked });
  if (!groups.length) {
    clear();
    return say(t.noSets);
  }
  lengths[mode()] = length;
  range.value = length;
  const opts = { length, sets: chosen(), noLookalike: noLookalike.checked, eachSet: eachSet.checked };
  shown = Array.from({ length: count() }, () => (pin ? generatePin(length) : generate(opts)));
  list.replaceChildren(
    ...shown.map((pw, i) => {
      const li = rowTpl.cloneNode(true);
      li.querySelector("code").textContent = pw;
      const btn = li.querySelector("button");
      btn.dataset.index = i;
      btn.setAttribute("aria-label", fill(pin ? t.copyPin : t.copyOne, { n: i + 1 }));
      return li;
    }),
  );
  const pool = groups.join("").length;
  const bits = entropyBits(groups.map((g) => g.length), length, { eachSet: !pin && eachSet.checked });
  $("bits").textContent = fill(t.bits, { n: Math.floor(bits) });
  $("label").textContent = t.labels[strength(bits)];
  $("pool").textContent = fill(pin ? t.poolPin : t.poolChars, { n: pool });
  setPower($("time"), searchTime(bits));
  $("note").textContent = pin ? t.pinNote : length < 15 ? t.shortNote : "";
  copyAll.disabled = false;
  copyAll.querySelector(".idle").textContent = shown.length === 1 ? t.copyOnly : t.copyAll;
  say(fill(pin ? t.madePin : t.made, { n: shown.length }));
}

/** Renders first, since a valid typed length only lands in `lengths` there. */
function update() {
  render();
  save();
}

async function copy(text, btn, msg) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    return say(t.copyFailed);
  }
  btn.dataset.state = "copied";
  setTimeout(() => delete btn.dataset.state, 1500);
  say(msg);
}

for (const r of modes)
  r.addEventListener("change", () => {
    showMode();
    update();
  });
for (const el of [...counts, eachSet, noLookalike, ...Object.values(sets)]) el.addEventListener("change", update);
range.addEventListener("input", () => {
  lengthBox.value = range.value;
  update();
});
lengthBox.addEventListener("input", update);
lengthBox.addEventListener("keydown", (e) => {
  if (e.key === "Enter") update();
});
$("regen").addEventListener("click", render);
list.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-index]");
  if (btn) copy(shown[btn.dataset.index], btn, t.copiedOnly);
});
copyAll.addEventListener("click", () => {
  if (shown.length) copy(shown.join("\n"), copyAll, shown.length === 1 ? t.copiedOnly : fill(t.copiedAll, { n: shown.length }));
});

load();
showMode();
render();
