/** Wires the yüzde hesaplama page. Numbers stay in this tab: no network call, and only the decimal places and indirim/zam choices are stored. */
import { parseNumber, parsePercent, format, round, abs, sign } from "./sayi.js";
import { calculate } from "./yuzde.js";

const $ = (id) => document.getElementById(id);
const t = JSON.parse($("strings").textContent);
const digits = $("digits");
const KEY = "tools.yuzde-hesaplama.options";
const cards = [...document.querySelectorAll(".pct-card")].map((el) => el.id);
const fill = (tpl, map) => tpl.replace(/\{(\w+)\}/g, (_, k) => map[k] ?? "");
const dirOf = (id) => document.querySelector(`input[name="${id}-dir"]:checked`)?.value;
const dirRadios = (id) => [...document.querySelectorAll(`input[name="${id}-dir"]`)];

/** Options are a per-viewer convenience, so a blocked or empty storage just means defaults. */
function load() {
  try {
    const o = JSON.parse(localStorage.getItem(KEY) || "{}");
    if ([...digits.options].some((x) => x.value === String(o.digits))) digits.value = String(o.digits);
    for (const id of cards) for (const r of dirRadios(id)) if (o.dirs?.[id]) r.checked = r.value === o.dirs[id];
  } catch {}
}

function save() {
  try {
    const dirs = Object.fromEntries(cards.filter((id) => dirOf(id)).map((id) => [id, dirOf(id)]));
    localStorage.setItem(KEY, JSON.stringify({ digits: Number(digits.value), dirs }));
  } catch {}
}

/** Inputs are written out in full; results are rounded to the chosen places, with ≈ when digits were dropped. */
const full = (x) => format(x, null);
const shown = (x) => format(x, Number(digits.value));
const eq = (x) => (round(x, Number(digits.value)).exact ? "=" : "≈");

function clear(id, message) {
  $(`${id}-out`).textContent = "-";
  $(`${id}-sub`).textContent = "";
  $(`${id}-formula`).textContent = "";
  $(`${id}-status`).textContent = message ?? "";
  for (const dd of $(id).querySelectorAll("dd")) dd.textContent = "-";
}

function labels(id) {
  const dir = dirOf(id);
  if (!dir) return;
  const l = t.labels[id][dir];
  $(`${id}-a`).previousElementSibling.textContent = l.a;
  $(`${id}-b`).previousElementSibling.textContent = l.b;
  $(`${id}-label`).textContent = l.result;
  const amount = $(`${id}-amount-label`);
  if (amount) amount.textContent = l.amount;
}

function render(id) {
  labels(id);
  const rawA = $(`${id}-a`).value;
  const rawB = $(`${id}-b`).value;
  if (!rawA.trim() && !rawB.trim()) return clear(id, "");
  const a = parseNumber(rawA);
  const b = id === "oran" || id === "fiyat" || id === "once" ? parsePercent(rawB) : parseNumber(rawB);
  if (rawA.trim() && !a) return clear(id, t.errors.bad);
  if (rawB.trim() && !b) return clear(id, t.errors.bad);
  if (!a || !b) return clear(id, "");
  const dir = dirOf(id);
  const r = calculate(id, a, b, dir);
  if (r.error) return clear(id, fill(t.errors[r.error], { a: full(a), b: full(b) }));

  const v = { a: full(a), b: full(b), r: shown(r.result), eq: eq(r.result) };
  const sub = $(`${id}-sub`);
  sub.textContent = "";
  const lines = [];
  if (id === "oran") {
    $(`${id}-out`).textContent = v.r;
    lines.push(t.rules.oran, fill(t.steps.oran, v));
  } else if (id === "kaci") {
    $(`${id}-out`).textContent = `%${v.r}`;
    lines.push(t.rules.kaci, fill(t.steps.kaci, v));
  } else if (id === "degisim") {
    $(`${id}-out`).textContent = `%${shown(abs(r.result))}`;
    sub.textContent = r.direction > 0 ? t.up : r.direction < 0 ? t.down : t.same;
    $(`${id}-diff`).textContent = `${sign(r.diff) > 0 ? "+" : ""}${shown(r.diff)}`;
    lines.push(t.rules.degisim, fill(sign(a) < 0 ? t.steps.degisimNeg : t.steps.degisim, { ...v, abs: full(abs(a)) }));
    if (sign(a) < 0) lines.push(t.negativeNote);
  } else if (id === "fiyat") {
    $(`${id}-out`).textContent = v.r;
    $(`${id}-amount`).textContent = shown(r.amount);
    lines.push(t.rules.fiyat[dir], fill(t.steps.fiyat[dir], { ...v, amount: shown(r.amount), eqA: eq(r.amount) }));
  } else if (id === "once") {
    $(`${id}-out`).textContent = v.r;
    $(`${id}-amount`).textContent = shown(r.amount);
    lines.push(t.rules.once[dir], fill(t.steps.once, { ...v, factor: full(r.factor) }));
  }
  if (!round(r.result, Number(digits.value)).exact) lines.push(digits.value === "0" ? t.roundedInt : fill(t.rounded, { n: digits.value }));
  $(`${id}-formula`).textContent = lines.join("\n");
  $(`${id}-status`).textContent = "";
}

const renderAll = () => cards.forEach(render);

for (const id of cards) {
  for (const k of ["a", "b"]) $(`${id}-${k}`).addEventListener("input", () => render(id));
  for (const r of dirRadios(id))
    r.addEventListener("change", () => {
      save();
      render(id);
    });
}
digits.addEventListener("change", () => {
  save();
  renderAll();
});

load();
renderAll();
