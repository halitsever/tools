/** Wires the iş günü hesaplama page. Dates stay in this tab: no network call, and only the options are stored. */
import { parseDate, parseDateText, daysInMonth, weekday, formatDate, formatNumber, MONTHS, WEEKDAYS } from "./yas.js";
import { countBusinessDays, shiftBusinessDays, formatValue } from "./is-gunu.js";

const $ = (id) => document.getElementById(id);
const t = JSON.parse($("strings").textContent);
const KEY = "tools.is-gunu-hesaplama.options";
const fields = (p) => ({ d: $(`${p}-d`), m: $(`${p}-m`), y: $(`${p}-y`) });
const F = { start: fields("start"), end: fields("end"), base: fields("base") };
const holidays = $("holidays");
const saturday = $("saturday");
const includeStart = $("include-start");
const shiftInput = $("shift-days");
const radios = (name) => [...document.querySelectorAll(`input[name="${name}"]`)];
const ops = radios("op");
const arefes = radios("arefe");
const picked = (list, fallback) => list.find((r) => r.checked)?.value ?? fallback;
const fill = (tpl, map) => tpl.replace(/\{(\w+)\}/g, (_, k) => map[k] ?? "");
/** Long ranges can hold thousands of holidays; the first ones are enough to check a result. */
const MAX_ROWS = 40;

/** Read at every use so a tab left open past midnight moves to the new day. */
function today() {
  const now = new Date();
  return { y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() };
}

const opts = () => ({ holidays: holidays.checked, saturday: saturday.checked, arefe: picked(arefes, "half") });

function load() {
  try {
    const o = JSON.parse(localStorage.getItem(KEY) || "{}");
    if (typeof o.holidays === "boolean") holidays.checked = o.holidays;
    if (typeof o.saturday === "boolean") saturday.checked = o.saturday;
    if (typeof o.includeStart === "boolean") includeStart.checked = o.includeStart;
    for (const [list, v] of [
      [ops, o.op],
      [arefes, o.arefe],
    ])
      if (list.some((r) => r.value === v)) for (const r of list) r.checked = r.value === v;
  } catch {}
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...opts(), includeStart: includeStart.checked, op: picked(ops, "add") }));
  } catch {}
}

const read = (f) => parseDate(f.d.value, f.m.value, f.y.value);
const empty = (f) => !f.d.value.trim() && !f.m.value && !f.y.value.trim();
const complete = (f) => f.d.value.trim() && f.m.value && f.y.value.trim().length === 4;
const long = (date) => `${formatDate(date)} ${WEEKDAYS[weekday(date)]}`;

function set(f, date) {
  f.d.value = String(date.d);
  f.m.value = String(date.m);
  f.y.value = String(date.y);
}

/** Names the missing day, e.g. "Şubat 2023 28 gün çekiyor", which says more than a generic error. */
function dateError(f, generic) {
  const d = Number(f.d.value);
  const m = Number(f.m.value);
  const y = Number(f.y.value);
  if (/^\d{4}$/.test(f.y.value.trim()) && m && d > daysInMonth(y, m) && d <= 31) return fill(t.noSuchDay, { month: MONTHS[m - 1], year: y, days: daysInMonth(y, m) });
  return generic;
}

/** "2036-2040" for a run of years, commas between runs. */
function yearsText(list) {
  const runs = [];
  for (const y of list) {
    const last = runs.at(-1);
    if (last && y === last[1] + 1) last[1] = y;
    else runs.push([y, y]);
  }
  return runs.map(([a, b]) => (a === b ? String(a) : `${a}-${b}`)).join(", ");
}

function yearsNote(el, years) {
  const parts = [];
  if (years.none.length) parts.push(fill(t.none, { years: yearsText(years.none) }));
  if (years.fixedOnly.length) parts.push(fill(t.fixedOnly, { years: yearsText(years.fixedOnly) }));
  el.textContent = parts.join(" ");
}

const effect = (h) => (h.weekend ? t.effectWeekend : h.value === 0 ? t.effectOff : h.value === 1 ? t.effectWork : t.effectHalf);

function holidayRows(id, list) {
  const wrap = $(`${id}-wrap`);
  const body = $(`${id}-body`);
  const rows = list.slice(0, MAX_ROWS).map((h) => {
    const tr = document.createElement("tr");
    for (const text of [long(h.date), h.name, effect(h)]) {
      const td = document.createElement("td");
      td.textContent = text;
      tr.append(td);
    }
    return tr;
  });
  body.replaceChildren(...rows);
  $(`${id}-more`).textContent = list.length > MAX_ROWS ? fill(t.more, { shown: MAX_ROWS, n: formatNumber(list.length) }) : "";
  wrap.hidden = list.length === 0;
}

function clearBetween(message) {
  for (const id of ["count-main", "cal", "we", "hol", "half"]) $(id).textContent = "-";
  $("range").textContent = "";
  $("formula").textContent = "";
  $("years-note").textContent = "";
  $("status").textContent = message ?? "";
  holidayRows("hol", []);
}

function renderBetween() {
  const start = read(F.start);
  const end = read(F.end);
  if (empty(F.start) && empty(F.end)) return clearBetween("");
  if (!start) return clearBetween(complete(F.start) ? dateError(F.start, t.badStart) : empty(F.start) ? t.needStart : "");
  if (!end) return clearBetween(complete(F.end) ? dateError(F.end, t.badEnd) : empty(F.end) ? t.needEnd : "");
  const r = countBusinessDays(start, end, { ...opts(), includeStart: includeStart.checked });
  if (!r) return clearBetween(t.outOfRange);

  $("status").textContent = r.swapped ? t.swapped : "";
  $("count-main").textContent = fill(t.workDays, { n: formatValue(r.value) });
  $("range").textContent = fill(includeStart.checked ? t.range : t.rangeNoStart, { from: long(r.from), to: long(r.to) });
  $("cal").textContent = fill(t.days, { n: formatNumber(r.calendarDays) });
  $("we").textContent = fill(t.days, { n: formatNumber(r.weekendDays) });
  $("hol").textContent = fill(t.days, { n: formatNumber(r.holidayDays) });
  $("half").textContent = fill(t.days, { n: formatNumber(r.halfDays) });
  const terms = [fill(t.formulaCal, { n: formatNumber(r.calendarDays) })];
  if (r.weekendDays) terms.push(fill(t.formulaWeekend, { n: formatNumber(r.weekendDays) }));
  if (r.holidayDays) terms.push(fill(t.formulaHoliday, { n: formatNumber(r.holidayDays) }));
  if (r.halfDays) terms.push(fill(t.formulaHalf, { n: formatNumber(r.halfDays) }));
  $("formula").textContent = `${terms.join(" - ")} = ${fill(t.formulaResult, { n: formatValue(r.value) })}`;
  yearsNote($("years-note"), r.years);
  holidayRows("hol", r.holidays);
}

function clearShift(message) {
  $("shift-out").textContent = "-";
  $("shift-cal").textContent = "-";
  $("shift-sub").textContent = "";
  $("shift-formula").textContent = "";
  $("shift-years").textContent = "";
  $("shift-status").textContent = message ?? "";
  holidayRows("shift-hol", []);
}

function renderShift() {
  const base = read(F.base);
  const raw = shiftInput.value.trim().replace(/\./g, "");
  if (empty(F.base) && !raw) return clearShift("");
  if (!base) return clearShift(complete(F.base) ? dateError(F.base, t.badBase) : empty(F.base) ? t.needBase : "");
  if (!raw) return clearShift("");
  if (!/^\d{1,7}$/.test(raw)) return clearShift(t.badShift);
  const n = Number(raw);
  const sub = picked(ops, "add") === "sub";
  const r = shiftBusinessDays(base, sub ? -n : n, opts());
  if (!r) return clearShift(t.outOfRange);
  $("shift-out").textContent = formatDate(r.date);
  $("shift-sub").textContent = fill(sub ? t.before : t.after, { weekday: WEEKDAYS[r.weekday], n: formatNumber(r.calendarDays) });
  $("shift-cal").textContent = fill(t.days, { n: formatNumber(r.calendarDays) });
  $("shift-formula").textContent = fill(sub ? t.formulaSub : t.formulaAdd, { base: formatDate(base), n: formatNumber(n), out: formatDate(r.date) });
  $("shift-status").textContent = r.counted > n ? fill(t.halfOver, { n: formatValue(r.counted), goal: formatNumber(n) }) : "";
  yearsNote($("shift-years"), r.years);
  holidayRows("shift-hol", r.holidays);
}

const render = () => {
  renderBetween();
  renderShift();
};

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

for (const el of [holidays, saturday, includeStart, ...arefes, ...ops])
  el.addEventListener("change", () => {
    save();
    render();
  });
shiftInput.addEventListener("input", renderShift);

load();
set(F.start, today());
set(F.base, today());
render();
