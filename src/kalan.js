/** Days left from today to a date, the next public holidays and school dates, and month grids of days left. Dates are plain { y, m, d } objects. */
import { isValidDate, compare, addDays, weekday, daysInMonth, formatDate, formatNumber, MONTHS, WEEKDAYS } from "./yas.js";
import { between } from "./date-diff.js";
import { BAYRAMS, FIXED } from "./is-gunu.js";

/** MEB's 2026-2027 calendar (news item 41057); each date drops off the list once it has passed. */
export const SCHOOL = Object.freeze(
  [
    ["Birinci dönemin sonu, karne günü", "Karne", 2027, 1, 22],
    ["Yarıyıl tatilinin başlangıcı", "Yarıyıl tatili", 2027, 1, 25],
    ["İkinci dönemin başlangıcı", "Okulların açılışı", 2027, 2, 8],
    ["İkinci dönem ara tatili", "Ara tatil", 2027, 3, 8],
    ["Okulların kapanışı", "Yaz tatili", 2027, 6, 25],
  ].map(([name, short, y, m, d]) => Object.freeze({ name, short, kind: "okul", date: Object.freeze({ y, m, d }) })),
);

/** First day of Ramazan and Kadir Gecesi from Diyanet's list of religious days, read 2026-12-28. Add the next year once these have passed. */
export const RAMAZAN = Object.freeze(
  [
    ["Ramazan'ın ilk günü", "Ramazan", 2027, 2, 8],
    ["Kadir Gecesi", "Kadir Gecesi", 2027, 3, 5],
  ].map(([name, short, y, m, d]) => Object.freeze({ name, short, kind: "ramazan", date: Object.freeze({ y, m, d }) })),
);

/** Whole days from `today` to `target`, the target day itself not counted. Negative when the date has passed. */
export function daysLeft(today, target) {
  if (!isValidDate(today) || !isValidDate(target)) return null;
  const sign = compare(target, today) < 0 ? -1 : 1;
  const r = between(today, target);
  if (!r) return null;
  return { ...r, totalDays: sign * r.totalDays, past: sign < 0, weekday: weekday(target) };
}

/** This year's month and day, or next year's once it has passed. */
export function nextOccurrence(today, m, d) {
  const date = { y: today.y, m, d };
  return compare(date, today) < 0 ? { y: today.y + 1, m, d } : date;
}

/** The general holidays of Law 2429 (without the 28 Ekim half day), the next two bayrams, Ramazan and the school dates still ahead, soonest first. */
export function upcoming(today) {
  const fixed = FIXED.filter(([, , , half]) => !half).map(([m, d, name]) => ({ name, short: m === 1 ? name : `${d} ${MONTHS[m - 1]}`, kind: "tatil", date: nextOccurrence(today, m, d) }));
  const bayrams = BAYRAMS.map((b) => {
    const name = b.kind === "ramazan" ? "Ramazan Bayramı" : "Kurban Bayramı";
    return { name, short: name, kind: "bayram", date: addDays(b.arefe, 1) };
  })
    .filter((b) => compare(b.date, today) >= 0)
    .slice(0, 2);
  const ahead = [...RAMAZAN, ...SCHOOL].filter((s) => compare(s.date, today) >= 0);
  return [...fixed, ...bayrams, ...ahead]
    .map((e) => ({ ...e, days: compare(e.date, today) }))
    .sort((a, b) => a.days - b.days);
}

/** `count` month grids from today's month on. `lead` is the number of empty cells before day 1 in a week that starts on Monday; `left` is null for days already gone. */
export function months(today, count) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const m0 = today.m - 1 + i;
    const y = today.y + Math.floor(m0 / 12);
    const m = (m0 % 12) + 1;
    const days = Array.from({ length: daysInMonth(y, m) }, (_, k) => {
      const left = compare({ y, m, d: k + 1 }, today);
      return { d: k + 1, left: left < 0 ? null : left };
    });
    out.push({ y, m, lead: weekday({ y, m, d: 1 }), days });
  }
  return out;
}

/** "2027-01-05", the value calendar and preset buttons carry. */
export const iso = ({ y, m, d }) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

export function fromIso(text) {
  const r = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(text ?? ""));
  if (!r) return null;
  const date = { y: Number(r[1]), m: Number(r[2]), d: Number(r[3]) };
  return isValidDate(date) ? date : null;
}

const left = (n) => (n === 0 ? "Bugün" : `${formatNumber(n)} gün`);
/** "42 gün kaldı", "bugün başlıyor" or what is left of the month; the build and the page script both write it. */
export function ramazanText(today) {
  const [first] = RAMAZAN;
  const n = compare(first.date, today);
  if (n > 0) return `Ramazan'a ${formatNumber(n)} gün kaldı.`;
  if (n === 0) return "Ramazan bugün başladı.";
  const bayram = upcoming(today).find((e) => e.name === "Ramazan Bayramı");
  return bayram ? `Ramazan Bayramı'na ${formatNumber(bayram.days)} gün kaldı.` : "";
}

const long = (date) => `${formatDate(date)} ${WEEKDAYS[weekday(date)]}`;
const SHORT = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];

/** Buttons for the first `count` upcoming days; the build and the page script both render them so the list never shows a date that has passed. */
export const picksHtml = (today, count) =>
  upcoming(today)
    .slice(0, count)
    .map((e) => `<button type="button" class="btn btn-outline" data-date="${iso(e.date)}">${e.short}</button>`)
    .join("");

/** The date sits in its own column on wide screens and under the name on phones, where three columns do not fit. */
export const upcomingHtml = (today) =>
  upcoming(today)
    .map((e) => `<tr><th scope="row">${e.name}<span class="kalan-date">${long(e.date)}</span></th><td class="kalan-when">${long(e.date)}</td><td class="n">${left(e.days)}</td></tr>`)
    .join("");

/** One table per month, Monday first; each day that is still ahead is a button that loads it into the calculator. */
export const monthsHtml = (today, count) =>
  months(today, count)
    .map(({ y, m, lead, days }) => {
      const cells = [...Array(lead).fill("<td></td>")];
      for (const { d, left: n } of days) {
        const date = { y, m, d };
        cells.push(
          n === null
            ? `<td class="gone"><span class="d">${d}</span></td>`
            : `<td><button type="button" data-date="${iso(date)}" aria-label="${long(date)}: ${n === 0 ? "bugün" : `${formatNumber(n)} gün kaldı`}"><span class="d">${d}</span><span class="l">${left(n)}</span></button></td>`,
        );
      }
      while (cells.length % 7) cells.push("<td></td>");
      const rows = [];
      for (let i = 0; i < cells.length; i += 7) rows.push(`<tr>${cells.slice(i, i + 7).join("")}</tr>`);
      const head = SHORT.map((s, i) => `<th scope="col" abbr="${WEEKDAYS[i]}">${s}</th>`).join("");
      return `<table class="kalan-cal"><caption>${MONTHS[m - 1]} ${y}</caption><thead><tr>${head}</tr></thead><tbody>${rows.join("")}</tbody></table>`;
    })
    .join("");
