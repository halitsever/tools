/** Wires the indirim hesaplama page. Prices stay in this tab: no network call, and only the decimal places are stored. */
import { parseNumber, format, round } from "./sayi.js";
import { parseRates, discounted, rateBetween, beforeDiscount } from "./indirim.js";

const $ = (id) => document.getElementById(id);
const t = JSON.parse($("strings").textContent);
const digits = $("digits");
const KEY = "tools.indirim-hesaplama.options";
const CARDS = { fiyat: discounted, oran: rateBetween, once: beforeDiscount };
const fill = (tpl, map) => tpl.replace(/\{(\w+)\}/g, (_, k) => map[k] ?? "");
const full = (x) => format(x, null);
const shown = (x) => format(x, Number(digits.value));
const eq = (x) => (round(x, Number(digits.value)).exact ? "=" : "≈");

function clear(id, message) {
  for (const k of ["sub", "formula"]) $(`${id}-${k}`).textContent = "";
  $(`${id}-out`).textContent = "-";
  $(`${id}-status`).textContent = message ?? "";
  for (const dd of $(id).querySelectorAll("dd")) dd.textContent = "-";
}

function render(id) {
  const rawA = $(`${id}-a`).value.trim();
  const rawB = $(`${id}-b`).value.trim();
  const a = parseNumber(rawA);
  const b = id === "oran" ? parseNumber(rawB) : parseRates(rawB);
  if (rawA && !a) return clear(id, t.errors.bad);
  if (rawB && !b) return clear(id, id === "oran" ? t.errors.bad : t.errors.badRate);
  if (!a || !b) return clear(id, "");
  const r = CARDS[id](a, b);
  if (r.error) return clear(id, t.errors[r.error]);

  const v = { a: full(a), r: shown(r.result), eq: eq(r.result) };
  $(`${id}-out`).textContent = id === "oran" ? `%${v.r}` : v.r;
  $(`${id}-amount`).textContent = shown(r.amount);
  if (r.net) $(`${id}-net`).textContent = `%${shown(r.net)}`;
  const step = id === "oran" ? fill(t.steps.oran, { ...v, b: full(b) }) : fill(t.steps[id], { ...v, f: r.factors.map(full).join(id === "fiyat" ? " × " : " ÷ ") });
  const lines = [t.rules[id], step];
  if (eq(r.result) === "≈") lines.push(digits.value === "0" ? t.roundedInt : fill(t.rounded, { n: digits.value }));
  $(`${id}-sub`).textContent = id !== "oran" && b.length > 1 ? fill(t.chain, { n: b.length }) : "";
  $(`${id}-formula`).textContent = lines.join("\n");
  $(`${id}-status`).textContent = "";
}

const renderAll = () => Object.keys(CARDS).forEach(render);
for (const id of Object.keys(CARDS)) for (const k of ["a", "b"]) $(`${id}-${k}`).addEventListener("input", () => render(id));
digits.addEventListener("change", () => {
  try {
    localStorage.setItem(KEY, JSON.stringify({ digits: Number(digits.value) }));
  } catch {}
  renderAll();
});
try {
  const o = JSON.parse(localStorage.getItem(KEY) || "{}");
  if ([...digits.options].some((x) => x.value === String(o.digits))) digits.value = String(o.digits);
} catch {}
renderAll();
