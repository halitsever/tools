/** Wires the days between dates page. Dates stay in this tab: no network call, and only the end date option is stored. */
import { parseDate, daysInMonth, addMonths, addDays } from "./yas.js";
import { between, parseDateText, formatDate, formatLong, formatNumber, formatYmd, count, MONTHS } from "./date-diff.js";

const $ = (id) => document.getElementById(id);
const t = JSON.parse($("strings").textContent);
const KEY = "tools.days-between-dates.options";
const fields = (p) => ({ d: $(`${p}-d`), m: $(`${p}-m`), y: $(`${p}-y`) });
const F = { start: fields("start"), end: fields("end") };
const includeEnd = $("include-end");
const fill = (tpl, map) => tpl.replace(/\{(\w+)\}/g, (_, k) => map[k] ?? "");

/** Read at every use so a tab left open past midnight moves to the new day. */
function today() {
  const now = new Date();
  return { y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() };
}

function load() {
  try {
    includeEnd.checked = JSON.parse(localStorage.getItem(KEY) || "{}").includeEnd === true;
  } catch {}
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ includeEnd: includeEnd.checked }));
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

for (const f of Object.values(F)) {
  /** A whole date pasted or typed into the day field is spread over the three fields. */
  f.d.addEventListener("input", () => {
    const date = parseDateText(f.d.value);
    if (date) set(f, date);
    render();
  });
  f.m.addEventListener("change", render);
  f.y.addEventListener("input", render);
}

for (const b of document.querySelectorAll("[data-today]")) {
  b.addEventListener("click", () => {
    set(F[b.dataset.today], today());
    render();
  });
}

includeEnd.addEventListener("change", () => {
  save();
  render();
});

load();
set(F.end, today());
render();
