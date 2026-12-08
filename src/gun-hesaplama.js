/** Wires the gün hesaplama page. Dates stay in this tab: no network call, and only the two options are stored. */
import { parseDate, parseDateText, daysInMonth, addMonths, addDays, weekday, formatDate, formatNumber, MONTHS, WEEKDAYS } from "./yas.js";
import { between, shiftDays } from "./date-diff.js";
import { UNITS, readCount, toDays, splitDays } from "./sure.js";

const $ = (id) => document.getElementById(id);
const t = JSON.parse($("strings").textContent);
const KEY = "tools.gun-hesaplama.options";
const fields = (p) => ({ d: $(`${p}-d`), m: $(`${p}-m`), y: $(`${p}-y`) });
const F = { start: fields("start"), end: fields("end"), base: fields("base") };
const includeEnd = $("include-end");
const shiftInput = $("shift-days");
const ops = [...document.querySelectorAll('input[name="op"]')];
const fill = (tpl, map) => tpl.replace(/\{(\w+)\}/g, (_, k) => map[k] ?? "");
const op = () => ops.find((r) => r.checked)?.value ?? "add";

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
const long = (date) => `${formatDate(date)} ${WEEKDAYS[weekday(date)]}`;
const days = (n) => fill(t.days, { n: formatNumber(n) });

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

function clearBetween(message) {
  for (const id of ["days-main", "ymd", "weeks", "months", "weekdays", "weekend"]) $(id).textContent = "-";
  $("range").textContent = "";
  $("formula").textContent = "";
  $("status").textContent = message ?? "";
}

function renderBetween() {
  const start = read(F.start);
  const end = read(F.end);
  if (empty(F.start) && empty(F.end)) return clearBetween("");
  if (!start) return clearBetween(complete(F.start) ? dateError(F.start, t.badStart) : empty(F.start) ? t.needStart : "");
  if (!end) return clearBetween(complete(F.end) ? dateError(F.end, t.badEnd) : empty(F.end) ? t.needEnd : "");
  const r = between(start, end, { includeEnd: includeEnd.checked });
  if (!r) return clearBetween(t.outOfRange);

  $("status").textContent = r.swapped ? t.swapped : "";
  $("days-main").textContent = days(r.totalDays);
  $("range").textContent = fill(includeEnd.checked ? t.rangeIncl : t.range, { from: long(r.from), to: long(r.to) });
  $("ymd").textContent = fill(t.ymd, { y: r.years, m: r.months, d: r.days });
  $("weeks").textContent = r.weekDays ? fill(t.weeksDays, { w: formatNumber(r.weeks), d: r.weekDays }) : fill(t.weeks, { w: formatNumber(r.weeks) });
  $("months").textContent = r.days ? fill(t.monthsDays, { m: formatNumber(r.totalMonths), d: r.days }) : fill(t.months, { m: formatNumber(r.totalMonths) });
  $("weekdays").textContent = days(r.weekdays);
  $("weekend").textContent = days(r.weekendDays);

  const anchor = addMonths(r.from, r.totalMonths);
  const until = includeEnd.checked ? fill(t.dayAfter, { date: formatDate(addDays(r.to, 1)) }) : formatDate(r.to);
  $("formula").textContent = [
    fill(t.formulaMonths, { from: formatDate(r.from), y: r.years, m: r.months, anchor: formatDate(anchor) }),
    fill(t.formulaDays, { anchor: formatDate(anchor), d: r.days, until }),
    fill(t.formulaWeeks, { days: formatNumber(r.totalDays), w: formatNumber(r.weeks), d: r.weekDays }),
  ].join("\n");
}

function clearShift(message) {
  $("shift-out").textContent = "-";
  $("shift-sub").textContent = "";
  $("shift-formula").textContent = "";
  $("shift-status").textContent = message ?? "";
}

function renderShift() {
  const base = read(F.base);
  const raw = shiftInput.value.trim().replace(/\./g, "");
  if (empty(F.base) && !raw) return clearShift("");
  if (!base) return clearShift(complete(F.base) ? dateError(F.base, t.badBase) : empty(F.base) ? t.needBase : "");
  if (!raw) return clearShift("");
  if (!/^\d{1,7}$/.test(raw)) return clearShift(t.badShift);
  const n = Number(raw);
  const out = shiftDays(base, op() === "sub" ? -n : n);
  if (!out) return clearShift(t.outOfRange);
  $("shift-out").textContent = formatDate(out);
  $("shift-sub").textContent = WEEKDAYS[weekday(out)];
  $("shift-formula").textContent = fill(op() === "sub" ? t.formulaSub : t.formulaAdd, { base: formatDate(base), n: formatNumber(n), out: formatDate(out) });
  $("shift-status").textContent = "";
}

const durInputs = Object.fromEntries(Object.keys(UNITS).map((k) => [k, $(`dur-${k}`)]));
const TERM = { y: t.termY, m: t.termM, w: t.termW, d: t.termD };

function clearConvert(message) {
  for (const id of ["dur-out", "dur-weeks", "dur-months"]) $(id).textContent = "-";
  $("dur-formula").textContent = "";
  $("dur-status").textContent = message ?? "";
}

function renderConvert() {
  const parts = {};
  for (const [k, el] of Object.entries(durInputs)) parts[k] = readCount(el.value);
  if (Object.values(durInputs).every((el) => !el.value.trim())) return clearConvert("");
  if (Object.values(parts).includes(null)) return clearConvert(t.badDur);
  const total = toDays(parts);
  const s = splitDays(total);
  $("dur-out").textContent = days(total);
  /** "17 gün" reads better than "0 ay 17 gün" when the length is under one unit. */
  const part = (n, rest, one, both) => (!n ? days(rest) : rest ? fill(both, { w: formatNumber(n), m: formatNumber(n), d: rest }) : fill(one, { w: formatNumber(n), m: formatNumber(n) }));
  $("dur-weeks").textContent = part(s.weeks, s.weekDays, t.weeks, t.weeksDays);
  $("dur-months").textContent = part(s.months, s.monthDays, t.months, t.monthsDays);
  const terms = Object.keys(UNITS)
    .filter((k) => parts[k])
    .map((k) => fill(TERM[k], { n: formatNumber(parts[k]) }));
  $("dur-formula").textContent = fill(t.formulaDur, { terms: terms.join(" + ") || "0", total: days(total) });
  $("dur-status").textContent = "";
}

const render = () => {
  renderBetween();
  renderShift();
  renderConvert();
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

includeEnd.addEventListener("change", () => {
  save();
  renderBetween();
});
for (const r of ops)
  r.addEventListener("change", () => {
    save();
    renderShift();
  });
shiftInput.addEventListener("input", renderShift);
for (const el of Object.values(durInputs)) el.addEventListener("input", renderConvert);

load();
set(F.start, today());
set(F.base, today());
render();
