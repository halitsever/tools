/** Wires the yaş hesaplama page. Dates stay in this tab: no network call, and only the 29 February rule is stored. */
import { parseDate, parseDateText, addMonths, age, formatDate, formatNumber, daysInMonth, weekday, MONTHS, WEEKDAYS } from "./yas.js";

const $ = (id) => document.getElementById(id);
const t = JSON.parse($("strings").textContent);
const KEY = "tools.yas-hesaplama.options";
const fields = (p) => ({ d: $(`${p}-d`), m: $(`${p}-m`), y: $(`${p}-y`) });
const birthF = fields("birth");
const targetF = fields("target");
const targetBox = $("target-fields");
const ruleBox = $("rule-field");

const radios = (name) => [...document.querySelectorAll(`input[name="${name}"]`)];
const picked = (name) => radios(name).find((r) => r.checked)?.value;
const fill = (tpl, map) => tpl.replace(/\{(\w+)\}/g, (_, k) => map[k] ?? "");
const n = formatNumber;
const long = (date) => `${formatDate(date)}, ${WEEKDAYS[weekday(date)]}`;

/** Read at every render so a tab left open past midnight counts from the new day. */
function today() {
  const now = new Date();
  return { y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() };
}

function load() {
  try {
    const o = JSON.parse(localStorage.getItem(KEY) || "{}");
    if (radios("rule").some((r) => r.value === o.rule)) radios("rule").forEach((r) => (r.checked = r.value === o.rule));
  } catch {}
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ rule: picked("rule") }));
  } catch {}
}

const read = (f) => parseDate(f.d.value, f.m.value, f.y.value);
const empty = (f) => !f.d.value.trim() && !f.m.value && !f.y.value.trim();
const complete = (f) => f.d.value.trim() && f.m.value && f.y.value.trim().length === 4;

/** Names the missing day, e.g. "Şubat 2023 28 gün çeker", which says more than a generic error. */
function dateError(f, generic) {
  const d = Number(f.d.value);
  const m = Number(f.m.value);
  const y = Number(f.y.value);
  if (/^\d{4}$/.test(f.y.value.trim()) && m && d > daysInMonth(y, m) && d <= 31) return fill(t.noSuchDay, { month: MONTHS[m - 1], year: y, days: daysInMonth(y, m) });
  return generic;
}

const ROWS = ["born", "next", "left", "months", "weeks", "days", "day10000", "milestone"];

function clear(message) {
  for (const id of ROWS) $(id).textContent = "-";
  $("age").textContent = "-";
  $("age-sub").textContent = "";
  $("formula").textContent = "";
  $("status").textContent = message ?? "";
  $("milestone-label").textContent = t.milestone;
}

function render() {
  const other = picked("on") === "other";
  targetBox.hidden = !other;
  const now = today();
  $("today-hint").textContent = other ? "" : fill(t.todayHint, { date: long(now) });

  const birth = read(birthF);
  const leap = birth?.m === 2 && birth?.d === 29;
  ruleBox.hidden = !leap;
  const rule = leap ? picked("rule") : "end";

  if (empty(birthF)) return clear("");
  if (!birth) return clear(complete(birthF) ? dateError(birthF, t.badBirth) : "");
  const on = other ? read(targetF) : now;
  if (!on) return clear(complete(targetF) ? dateError(targetF, t.badTarget) : t.needTarget);
  const r = age(birth, on, { rule });
  if (!r) return clear(t.beforeBirth);

  $("status").textContent = "";
  $("age").textContent = fill(t.ageValue, { y: r.years, m: r.months, d: r.days });
  $("age-sub").textContent = r.totalDays === 0 ? t.newborn : r.birthday ? fill(t.birthday, { n: r.years }) : fill(t.gunAliyor, { n: r.years + 1 });
  $("born").textContent = WEEKDAYS[r.bornWeekday];
  $("next").textContent = fill(t.nextValue, { date: long(r.next.date), n: r.next.turning });
  $("left").textContent = fill(t.daysValue, { n: n(r.next.days) });
  $("months").textContent = fill(t.monthsValue, { n: n(r.totalMonths), d: r.days });
  $("weeks").textContent = fill(t.weeksValue, { n: n(r.weeks), d: r.weekDays });
  $("days").textContent = fill(t.daysValue, { n: n(r.totalDays) });
  $("day10000").textContent = long(r.day10000);
  const showMilestone = r.milestone.day !== 10000;
  $("milestone").parentElement.hidden = !showMilestone;
  $("milestone-label").textContent = fill(t.milestoneLabel, { n: n(r.milestone.day) });
  $("milestone").textContent = long(r.milestone.date);

  const anchor = addMonths(birth, r.totalMonths, rule);
  $("formula").textContent = [
    fill(t.formulaMonths, { birth: formatDate(birth), y: r.years, m: r.months, anchor: formatDate(anchor) }),
    fill(t.formulaDays, { anchor: formatDate(anchor), d: r.days, on: formatDate(on) }),
    fill(t.formulaTotal, { on: formatDate(on), birth: formatDate(birth), n: n(r.totalDays) }),
  ].join("\n");
}

/** A whole date pasted or typed into the day field is spread over the three fields. */
function spread(f) {
  const date = parseDateText(f.d.value);
  if (!date) return false;
  f.d.value = String(date.d);
  f.m.value = String(date.m);
  f.y.value = String(date.y);
  return true;
}

for (const f of [birthF, targetF]) {
  f.d.addEventListener("input", () => {
    spread(f);
    render();
  });
  f.m.addEventListener("change", render);
  f.y.addEventListener("input", render);
}

for (const r of radios("on")) {
  r.addEventListener("change", () => {
    if (picked("on") === "other" && empty(targetF)) {
      const now = today();
      targetF.d.value = String(now.d);
      targetF.m.value = String(now.m);
      targetF.y.value = String(now.y);
    }
    render();
  });
}
for (const r of radios("rule")) {
  r.addEventListener("change", () => {
    save();
    render();
  });
}

/** The age table is built at deploy time; a visit in a later year recounts it so it never shows last year's ages. */
function refreshAgeTable() {
  const table = $("yas-tablo");
  const year = new Date().getFullYear();
  if (!table || Number(table.dataset.year) === year) return;
  for (const cell of table.querySelectorAll("td[data-born]")) {
    const ageNow = year - Number(cell.dataset.born);
    cell.textContent = ageNow >= 1 ? String(ageNow) : "";
  }
  for (const el of table.querySelectorAll("[data-year-text]")) el.textContent = String(year);
  table.dataset.year = String(year);
}

load();
refreshAgeTable();
render();
