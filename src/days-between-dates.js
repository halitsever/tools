/** Wires the days between dates page. Dates stay in this tab: no network call, and only the two options are stored. */
import { parseDate, daysInMonth, addMonths, addDays } from "./yas.js";
import { between, shiftDays, offsetRows, parseDateText, formatDate, formatLong, formatNumber, formatYmd, count, MONTHS, WEEKDAYS } from "./date-diff.js";
import { weekday } from "./yas.js";

const $ = (id) => document.getElementById(id);
const t = JSON.parse($("strings").textContent);
const KEY = "tools.days-between-dates.options";
const fields = (p) => ({ d: $(`${p}-d`), m: $(`${p}-m`), y: $(`${p}-y`) });
const F = { start: fields("start"), end: fields("end"), base: fields("base") };
const includeEnd = $("include-end");
const shiftInput = $("shift-days");
const ops = [...document.querySelectorAll('input[name="op"]')];
const op = () => ops.find((r) => r.checked)?.value ?? "add";
const fill = (tpl, map) => tpl.replace(/\{(\w+)\}/g, (_, k) => map[k] ?? "");

/** Read at every use so a tab left open past midnight moves to the new day. */
function today() {
  const now = new Date();
  return { y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() };
}

function load() {
  try {
    const o = JSON.parse(localStorage.getItem(KEY) || "{}");
    includeEnd.checked = o.includeEnd === true;
    if (ops.some((r) => r.value === o.op)) for (const r of ops) r.checked = r.value === o.op;
  } catch {}
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ includeEnd: includeEnd.checked, op: op() }));
  } catch {}
}

const read = (f) => parseDate(f.d.value, f.m.value, f.y.value);
const empty = (f) => !f.d.value.trim() && !f.m.value && !f.y.value.trim();
const complete = (f) => f.d.value.trim() && f.m.value && f.y.value.trim().length === 4;

function set(f, date) {
  f.d.value = String(date.d);
  f.m.value = String(date.m);
  f.y.value = String(date.y);
}

/** Names the missing day, e.g. "February 2023 has 28 days", which says more than a generic error. */
function dateError(f, generic) {
  const d = Number(f.d.value);
  const m = Number(f.m.value);
  const y = Number(f.y.value);
  if (/^\d{4}$/.test(f.y.value.trim()) && m && d > daysInMonth(y, m) && d <= 31) return fill(t.noSuchDay, { month: MONTHS[m - 1], year: y, days: daysInMonth(y, m) });
  return generic;
}

const ROWS = ["days", "weeks", "months", "weekdays", "weekend"];

function clear(message) {
  for (const id of ROWS) $(id).textContent = "-";
  $("ymd").textContent = "-";
  $("range").textContent = "";
  $("formula").textContent = "";
  $("status").textContent = message ?? "";
}

function render() {
  const start = read(F.start);
  const end = read(F.end);
  if (empty(F.start) && empty(F.end)) return clear("");
  if (!start) return clear(complete(F.start) ? dateError(F.start, t.badStart) : empty(F.start) ? t.needStart : "");
  if (!end) return clear(complete(F.end) ? dateError(F.end, t.badEnd) : empty(F.end) ? t.needEnd : "");
  const r = between(start, end, { includeEnd: includeEnd.checked });
  if (!r) return clear(t.outOfRange);

  $("status").textContent = r.swapped ? t.swapped : "";
  $("ymd").textContent = formatYmd(r);
  $("range").textContent = fill(includeEnd.checked ? t.rangeIncl : t.range, { from: formatLong(r.from), to: formatLong(r.to) });
  $("days").textContent = count(r.totalDays, "day");
  $("weeks").textContent = r.weekDays ? `${count(r.weeks, "week")}, ${count(r.weekDays, "day")}` : count(r.weeks, "week");
  $("months").textContent = r.days ? `${count(r.totalMonths, "month")}, ${count(r.days, "day")}` : count(r.totalMonths, "month");
  $("weekdays").textContent = count(r.weekdays, "day");
  $("weekend").textContent = count(r.weekendDays, "day");

  const anchor = addMonths(r.from, r.totalMonths);
  const until = includeEnd.checked ? fill(t.dayAfter, { date: formatDate(addDays(r.to, 1)) }) : formatDate(r.to);
  const lines = [
    fill(t.formulaMonths, { from: formatDate(r.from), span: `${count(r.years, "year")} ${count(r.months, "month")}`, anchor: formatDate(anchor) }),
    fill(t.formulaDays, { anchor: formatDate(anchor), span: count(r.days, "day"), until }),
    fill(t.formulaWeeks, { days: count(r.totalDays, "day"), weeks: count(r.weeks, "week"), rest: count(r.weekDays, "day") }),
  ];
  $("formula").textContent = lines.join("\n");
}

function clearShift(message) {
  $("shift-out").textContent = "-";
  $("shift-sub").textContent = "";
  $("shift-formula").textContent = "";
  $("shift-status").textContent = message ?? "";
}

function renderShift() {
  const base = read(F.base);
  const raw = shiftInput.value.trim().replace(/,/g, "");
  if (empty(F.base) && !raw) return clearShift("");
  if (!base) return clearShift(complete(F.base) ? dateError(F.base, t.badBase) : empty(F.base) ? t.needBase : "");
  if (!raw) return clearShift("");
  if (!/^\d{1,7}$/.test(raw)) return clearShift(t.badShift);
  const n = Number(raw);
  const out = shiftDays(base, op() === "sub" ? -n : n);
  if (!out) return clearShift(t.shiftOutOfRange);
  $("shift-out").textContent = formatDate(out);
  $("shift-sub").textContent = WEEKDAYS[weekday(out)];
  $("shift-formula").textContent = fill(op() === "sub" ? t.formulaSub : t.formulaAdd, { base: formatDate(base), n: count(n, "day"), out: formatDate(out) });
  $("shift-status").textContent = "";
}

/** The table is built on the deploy date; recounting it from this device's date keeps "from today" true every day. */
function refreshOffsets() {
  const table = $("offsets");
  const now = today();
  if (!table || table.dataset.from === `${now.y}-${now.m}-${now.d}`) return;
  const rows = new Map(offsetRows(now).map((r) => [String(r.n), r]));
  for (const tr of table.querySelectorAll("tr[data-n]")) {
    const r = rows.get(tr.dataset.n);
    if (!r) continue;
    tr.querySelector('[data-k="after"]').textContent = r.after;
    tr.querySelector('[data-k="before"]').textContent = r.before;
  }
  for (const el of table.querySelectorAll("[data-from-text]")) el.textContent = formatLong(now);
  table.dataset.from = `${now.y}-${now.m}-${now.d}`;
}

const renderAll = () => {
  render();
  renderShift();
};

for (const f of Object.values(F)) {
  /** A whole date pasted or typed into the day field is spread over the three fields. */
  f.d.addEventListener("input", () => {
    const date = parseDateText(f.d.value);
    if (date) set(f, date);
    renderAll();
  });
  f.m.addEventListener("change", renderAll);
  f.y.addEventListener("input", renderAll);
}

for (const b of document.querySelectorAll("[data-today]")) {
  b.addEventListener("click", () => {
    set(F[b.dataset.today], today());
    renderAll();
  });
}

includeEnd.addEventListener("change", () => {
  save();
  render();
});

for (const r of ops)
  r.addEventListener("change", () => {
    save();
    renderShift();
  });
shiftInput.addEventListener("input", renderShift);

load();
refreshOffsets();
set(F.end, today());
set(F.base, today());
renderAll();
