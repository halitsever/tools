/** Wires the ortalama hesaplama page. Numbers stay in this tab: no network call, and only the decimal places are stored. */
import { parseNumber, format, round } from "./sayi.js";
import { parseList, stats, weighted } from "./ortalama.js";

const $ = (id) => document.getElementById(id);
const t = JSON.parse($("strings").textContent);
const digits = $("digits");
const list = $("list");
const rowsBox = document.querySelector(".avg-rows");
const KEY = "tools.ortalama-hesaplama.options";
const fill = (tpl, map) => tpl.replace(/\{(\w+)\}/g, (_, k) => map[k] ?? "");
/** Long lists are summarised in the formula, so it stays one readable line. */
const SPELL_OUT = 6;

function load() {
  try {
    const o = JSON.parse(localStorage.getItem(KEY) || "{}");
    if ([...digits.options].some((x) => x.value === String(o.digits))) digits.value = String(o.digits);
  } catch {}
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ digits: Number(digits.value) }));
  } catch {}
}

const places = () => Number(digits.value);
const full = (x) => format(x, null);
const shown = (x) => format(x, places());
const eq = (x) => (round(x, places()).exact ? "=" : "≈");
/** Negative numbers get brackets inside a formula, so "3 + -2" reads as "3 + (-2)". */
const term = (x) => (x.n < 0n ? `(${full(x)})` : full(x));

function clear(card, message) {
  $(`${card}-out`).textContent = "-";
  $(`${card}-sub`).textContent = "";
  $(`${card}-formula`).textContent = "";
  $(`${card}-status`).textContent = message ?? "";
  for (const dd of $(card).querySelectorAll("dd")) dd.textContent = "-";
}

function roundedNote(x) {
  if (round(x, places()).exact) return [];
  return [places() === 0 ? t.roundedInt : fill(t.rounded, { n: places() })];
}

function renderMean() {
  const { values, bad } = parseList(list.value);
  if (bad.length) return clear("aritmetik", fill(t.errors.badList, { value: bad[0] }));
  const s = stats(values);
  if (!s) return clear("aritmetik", "");
  $("aritmetik-out").textContent = shown(s.mean);
  $("aritmetik-sub").textContent = fill(t.meanSub, { n: s.count });
  $("aritmetik-count").textContent = String(s.count);
  $("aritmetik-sum").textContent = shown(s.sum);
  $("aritmetik-median").textContent = shown(s.median);
  $("aritmetik-mode").textContent = s.modes.length ? `${s.modes.map(shown).join("; ")} (${fill(t.times, { n: s.modeCount })})` : t.noMode;
  $("aritmetik-min").textContent = shown(s.min);
  $("aritmetik-max").textContent = shown(s.max);
  $("aritmetik-range").textContent = shown(s.range);
  const sum = values.length <= SPELL_OUT ? `(${values.map(term).join(" + ")})` : full(s.sum);
  $("aritmetik-formula").textContent = [t.rules.mean, `${sum} ÷ ${s.count} ${eq(s.mean)} ${shown(s.mean)}`, ...roundedNote(s.mean)].join("\n");
  $("aritmetik-status").textContent = "";
}

const rowEls = () => [...rowsBox.querySelectorAll(".avg-row:not(.avg-head)")];

function renderWeighted() {
  const rows = [];
  for (const [i, el] of rowEls().entries()) {
    const v = el.querySelector('[data-k="value"]').value;
    const w = el.querySelector('[data-k="weight"]').value;
    if (!v.trim() && !w.trim()) continue;
    const value = parseNumber(v);
    const weight = parseNumber(w);
    if (!value || !weight) return clear("agirlikli", fill(!v.trim() || !w.trim() ? t.errors.halfRow : t.errors.badRow, { n: i + 1 }));
    rows.push({ value, weight });
  }
  if (!rows.length) return clear("agirlikli", "");
  const r = weighted(rows);
  if (r.error) return clear("agirlikli", t.errors[r.error]);
  $("agirlikli-out").textContent = shown(r.result);
  $("agirlikli-sub").textContent = fill(t.weightedSub, { n: rows.length });
  $("agirlikli-weights").textContent = shown(r.weights);
  $("agirlikli-products").textContent = shown(r.products);
  $("agirlikli-plain").textContent = shown(stats(rows.map((x) => x.value)).mean);
  const top = rows.length <= SPELL_OUT ? `(${rows.map((x) => `${term(x.value)} × ${term(x.weight)}`).join(" + ")})` : full(r.products);
  const bottom = rows.length <= SPELL_OUT && rows.length > 1 ? `(${rows.map((x) => full(x.weight)).join(" + ")})` : full(r.weights);
  $("agirlikli-formula").textContent = [t.rules.weighted, `${top} ÷ ${bottom} ${eq(r.result)} ${shown(r.result)}`, ...roundedNote(r.result)].join("\n");
  $("agirlikli-status").textContent = "";
}

function relabel() {
  const els = rowEls();
  els.forEach((el, i) => {
    const n = String(i + 1);
    el.querySelector('[data-k="value"]').setAttribute("aria-label", fill(t.valueRow, { n }));
    el.querySelector('[data-k="weight"]').setAttribute("aria-label", fill(t.weightRow, { n }));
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

rowsBox.addEventListener("input", renderWeighted);
rowsBox.addEventListener("click", (e) => {
  const del = e.target.closest(".avg-del");
  if (!del || rowEls().length === 1) return;
  const el = del.closest(".avg-row");
  const next = el.nextElementSibling ?? el.previousElementSibling;
  el.remove();
  relabel();
  next?.querySelector("input")?.focus();
  renderWeighted();
});
$("add-row").addEventListener("click", addRow);
list.addEventListener("input", renderMean);
digits.addEventListener("change", () => {
  save();
  renderMean();
  renderWeighted();
});

load();
relabel();
renderMean();
renderWeighted();
