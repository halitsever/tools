/** Wires the kaç gün kaldı page. The date stays in this tab and in the address bar hash; nothing is sent or stored. */
import { parseDate, parseDateText, daysInMonth, formatDate, formatNumber, weekday, MONTHS, WEEKDAYS } from "./yas.js";
import { daysLeft, upcoming, iso, fromIso, picksHtml, upcomingHtml, monthsHtml, ramazanText } from "./kalan.js";

const $ = (id) => document.getElementById(id);
const t = JSON.parse($("strings").textContent);
const F = { d: $("target-d"), m: $("target-m"), y: $("target-y") };
const fill = (tpl, map) => tpl.replace(/\{(\w+)\}/g, (_, k) => map[k] ?? "");
const days = (n) => fill(t.days, { n: formatNumber(n) });
let target = null;
let touched = false;
let shown = "";

/** Read at every use so a tab left open past midnight moves to the new day. */
function today() {
  const now = new Date();
  return { y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() };
}

function set(date) {
  F.d.value = String(date.d);
  F.m.value = String(date.m);
  F.y.value = String(date.y);
}

const empty = () => !F.d.value.trim() && !F.m.value && !F.y.value.trim();
const complete = () => F.d.value.trim() && F.m.value && F.y.value.trim().length === 4;

function clear(message) {
  target = null;
  for (const id of ["left-main", "weeks", "ym", "weekdays", "clock"]) $(id).textContent = "-";
  $("target-long").textContent = "";
  $("status").textContent = message ?? "";
}

function noSuchDay() {
  const d = Number(F.d.value);
  const m = Number(F.m.value);
  const y = Number(F.y.value);
  if (/^\d{4}$/.test(F.y.value.trim()) && m && d > daysInMonth(y, m) && d <= 31) return fill(t.noSuchDay, { month: MONTHS[m - 1], year: y, days: daysInMonth(y, m) });
  return t.badDate;
}

/** Hours, minutes and seconds to the start of the target day; ticks every second while the date is ahead. */
function tick() {
  if (!target) return;
  const ms = new Date(target.y, target.m - 1, target.d).getTime() - Date.now();
  if (ms <= 0) {
    $("clock").textContent = "-";
    return;
  }
  const s = Math.floor(ms / 1000);
  $("clock").textContent = fill(t.clock, { d: formatNumber(Math.floor(s / 86400)), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 });
}

function render() {
  if (empty()) return clear("");
  const date = parseDate(F.d.value, F.m.value, F.y.value);
  if (!date) return clear(complete() ? noSuchDay() : "");
  const r = daysLeft(today(), date);
  if (!r) return clear(t.outOfRange);
  target = date;
  const n = Math.abs(r.totalDays);
  $("main-label").textContent = r.past ? t.passedLabel : t.leftLabel;
  $("left-main").textContent = r.totalDays === 0 ? t.today : days(n);
  $("target-long").textContent = fill(r.past ? t.passedOn : t.on, { date: formatDate(date), day: WEEKDAYS[r.weekday] });
  $("weeks").textContent = r.weekDays ? fill(t.weeksDays, { w: formatNumber(r.weeks), d: r.weekDays }) : fill(t.weeks, { w: formatNumber(r.weeks) });
  /** "1 ay 6 gün" reads better than "0 yıl 1 ay 6 gün". */
  const parts = [r.years && fill(t.yearPart, { n: r.years }), r.months && fill(t.monthPart, { n: r.months }), (r.days || (!r.years && !r.months)) && days(r.days)];
  $("ym").textContent = parts.filter(Boolean).join(" ");
  $("weekdays").textContent = days(r.weekdays);
  $("status").textContent = "";
  if (touched && location.hash !== `#${iso(date)}`) history.replaceState(null, "", `#${iso(date)}`);
  tick();
}

/** The lists are built at deploy; redrawing them here keeps the counts right on every later day. */
function redraw() {
  const now = today();
  shown = iso(now);
  $("picks").innerHTML = picksHtml(now, 8);
  $("upcoming-body").innerHTML = upcomingHtml(now);
  $("months").innerHTML = monthsHtml(now, 4);
  $("ramazan-left").textContent = ramazanText(now);
  $("today-text").textContent = fill(t.todayIs, { date: formatDate(now), day: WEEKDAYS[weekday(now)] });
}

function pick(e) {
  const b = e.target.closest("button[data-date]");
  const date = b && fromIso(b.dataset.date);
  if (!date) return;
  touched = true;
  set(date);
  render();
  if (b.closest("#months")) $("countdown").scrollIntoView({ block: "start", behavior: "smooth" });
}

F.d.addEventListener("input", () => {
  touched = true;
  /** A whole date pasted or typed into the day field is spread over the three fields. */
  const date = parseDateText(F.d.value);
  if (date) set(date);
  render();
});
const typed = () => {
  touched = true;
  render();
};
F.m.addEventListener("change", typed);
F.y.addEventListener("input", typed);
$("picks").addEventListener("click", pick);
$("months").addEventListener("click", pick);

redraw();
set(fromIso(location.hash.slice(1)) ?? upcoming(today())[0].date);
render();
setInterval(() => {
  if (iso(today()) !== shown) {
    redraw();
    render();
  }
  tick();
}, 1000);
