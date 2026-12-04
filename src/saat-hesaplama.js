/** Wires the saat hesaplama page. Times stay in this tab: no network call, and only the add or subtract choice is stored. */
import { parseTime, isPartialTime, parseCount, span, shiftTime, sumDurations, formatClock, formatHM, formatDuration, decimalHours, isExactHours, DAY } from "./saat.js";
import { formatNumber } from "./yas.js";

const $ = (id) => document.getElementById(id);
const t = JSON.parse($("strings").textContent);
const KEY = "tools.saat-hesaplama.options";
const ops = [...document.querySelectorAll('input[name="op"]')];
const rowsBox = document.querySelector(".avg-rows");
const fill = (tpl, map) => tpl.replace(/\{(\w+)\}/g, (_, k) => map[k] ?? "");
const op = () => ops.find((r) => r.checked)?.value ?? "add";
/** Long lists are summarised in the formula, so it stays one readable line. */
const SPELL_OUT = 7;

function load() {
  try {
    const o = JSON.parse(localStorage.getItem(KEY) || "{}");
    if (ops.some((r) => r.value === o.op)) for (const r of ops) r.checked = r.value === o.op;
  } catch {}
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ op: op() }));
  } catch {}
}

const minutes = (n) => fill(t.minutes, { n: formatNumber(n) });
const decimal = (min) => fill(t.hours, { n: decimalHours(min) });
const eq = (min) => (isExactHours(min) ? "=" : "≈");

/** A time field: its minutes, "" while empty or half typed, or false when it can no longer become a time. */
function readTime(el) {
  const v = el.value.trim();
  if (!v) return "";
  const min = parseTime(v);
  if (min !== null) return min;
  return isPartialTime(v) ? "" : false;
}

function clear(card, message) {
  $(`${card}-out`).textContent = "-";
  $(`${card}-sub`).textContent = "";
  $(`${card}-formula`).textContent = "";
  $(`${card}-status`).textContent = message ?? "";
  for (const dd of $(card).querySelectorAll("dd")) dd.textContent = "-";
}

function renderSpan() {
  const start = readTime($("start"));
  const end = readTime($("end"));
  const rawBreak = $("break").value.trim();
  const brk = rawBreak ? parseCount(rawBreak) : 0;
  if (start === "" && end === "" && !rawBreak) return clear("span", "");
  if (start === false) return clear("span", t.badStart);
  if (end === false) return clear("span", t.badEnd);
  if (brk === null) return clear("span", t.badBreak);
  if (start === "") return clear("span", $("start").value.trim() ? "" : t.needStart);
  if (end === "") return clear("span", $("end").value.trim() ? "" : t.needEnd);
  const r = span(start, end, brk);
  if (r.breakTooLong) return clear("span", fill(t.breakTooLong, { brk: formatNumber(brk), gross: formatDuration(r.gross) }));

  const s = formatClock(start);
  const e = formatClock(end);
  $("span-out").textContent = formatDuration(r.net);
  $("span-sub").textContent = fill(r.nextDay ? t.nextDay : t.sameDay, { start: s, end: e });
  $("span-gross").textContent = formatDuration(r.gross);
  $("span-break").textContent = brk ? minutes(brk) : t.none;
  $("span-min").textContent = minutes(r.net);
  $("span-dec").textContent = decimal(r.net);
  const lines = [fill(r.nextDay ? t.formulaNight : t.formulaDay, { start: s, end: e, gross: formatDuration(r.gross) })];
  if (brk) lines.push(fill(t.formulaBreak, { gross: formatDuration(r.gross), brk: formatNumber(brk), net: formatDuration(r.net) }));
  lines.push(fill(t.formulaDec, { min: formatNumber(r.net), eq: eq(r.net), dec: decimalHours(r.net) }));
  $("span-formula").textContent = lines.join("\n");
  $("span-status").textContent = r.same ? t.sameTime : r.nextDay ? fill(t.nightNote, { before: formatDuration(DAY - start), after: formatDuration(end) }) : "";
}

function dayText(days) {
  if (days === 0) return t.day0;
  if (days === 1) return t.day1;
  if (days === -1) return t.dayMinus1;
  return fill(days > 0 ? t.dayLater : t.dayEarlier, { n: formatNumber(Math.abs(days)) });
}

function renderShift() {
  const base = readTime($("base"));
  const rawH = $("shift-h").value.trim();
  const rawM = $("shift-m").value.trim();
  if (base === "" && !rawH && !rawM) return clear("shift", "");
  if (base === false) return clear("shift", t.badBase);
  const h = rawH ? parseCount(rawH) : 0;
  const m = rawM ? parseCount(rawM) : 0;
  if (h === null) return clear("shift", t.badHours);
  if (m === null) return clear("shift", t.badMinutes);
  if (base === "") return clear("shift", $("base").value.trim() ? "" : t.needBase);
  if (!rawH && !rawM) return clear("shift", "");
  const delta = h * 60 + m;
  const sub = op() === "sub";
  const r = shiftTime(base, sub ? -delta : delta);
  const out = formatClock(r.time);
  $("shift-out").textContent = out;
  $("shift-sub").textContent = dayText(r.days);
  $("shift-dur").textContent = formatDuration(delta);
  $("shift-formula").textContent = fill(sub ? t.formulaSub : t.formulaAdd, { base: formatClock(base), dur: formatDuration(delta), out: r.days ? fill(t.formulaDayNote, { out, day: dayText(r.days).toLocaleLowerCase("tr") }) : out });
  $("shift-status").textContent = "";
}

const rowEls = () => [...rowsBox.querySelectorAll(".avg-row:not(.avg-head)")];

function renderSum() {
  const rows = [];
  for (const [i, el] of rowEls().entries()) {
    const rawH = el.querySelector('[data-k="h"]').value.trim();
    const rawM = el.querySelector('[data-k="m"]').value.trim();
    if (!rawH && !rawM) continue;
    const h = rawH ? parseCount(rawH) : 0;
    const m = rawM ? parseCount(rawM) : 0;
    if (h === null || m === null) return clear("sum", fill(t.badRow, { n: i + 1 }));
    rows.push({ h, m });
  }
  if (!rows.length) return clear("sum", "");
  const total = sumDurations(rows);
  $("sum-out").textContent = formatDuration(total);
  $("sum-sub").textContent = fill(t.sumSub, { n: rows.length });
  $("sum-hm").textContent = formatHM(total);
  $("sum-min").textContent = minutes(total);
  $("sum-dec").textContent = decimal(total);
  const terms = rows.length <= SPELL_OUT ? rows.map((r) => formatHM(r.h * 60 + r.m)).join(" + ") : fill(t.sumSub, { n: rows.length });
  $("sum-formula").textContent = [fill(t.formulaSum, { terms, hm: formatHM(total) }), fill(t.formulaDec, { min: formatNumber(total), eq: eq(total), dec: decimalHours(total) })].join("\n");
  $("sum-status").textContent = rows.some((r) => r.m > 59) ? t.carry : "";
}

function relabel() {
  const els = rowEls();
  els.forEach((el, i) => {
    const n = String(i + 1);
    el.querySelector('[data-k="h"]').setAttribute("aria-label", fill(t.hRow, { n }));
    el.querySelector('[data-k="m"]').setAttribute("aria-label", fill(t.mRow, { n }));
    const del = el.querySelector(".avg-del");
    del.setAttribute("aria-label", fill(t.removeRow, { n }));
    del.disabled = els.length === 1;
  });
}

function addRow() {
  const el = rowEls()[0].cloneNode(true);
  for (const input of el.querySelectorAll("input")) {
    input.value = "";
    input.placeholder = "";
  }
  rowsBox.append(el);
  relabel();
  el.querySelector("input").focus();
}

for (const id of ["start", "end", "break"]) $(id).addEventListener("input", renderSpan);
for (const id of ["base", "shift-h", "shift-m"]) $(id).addEventListener("input", renderShift);
for (const r of ops)
  r.addEventListener("change", () => {
    save();
    renderShift();
  });
rowsBox.addEventListener("input", renderSum);
rowsBox.addEventListener("click", (e) => {
  const del = e.target.closest(".avg-del");
  if (!del || rowEls().length === 1) return;
  const el = del.closest(".avg-row");
  const next = el.nextElementSibling ?? el.previousElementSibling;
  el.remove();
  relabel();
  next?.querySelector("input")?.focus();
  renderSum();
});
$("add-row").addEventListener("click", addRow);

load();
relabel();
renderSpan();
renderShift();
renderSum();
