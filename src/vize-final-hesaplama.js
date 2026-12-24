/** Wires the vize final hesaplama page. Marks stay in this tab: no network call, and only the decimal places and the midterm share are stored. */
import { parseNumber, parsePercent, format, round, sub, ZERO, HUNDRED } from "./sayi.js";
import { courseMark, neededFinal } from "./vize.js";

const $ = (id) => document.getElementById(id);
const t = JSON.parse($("strings").textContent);
const digits = $("digits");
const shares = [$("ortalama-b"), $("gereken-b")];
const KEY = "tools.vize-final-hesaplama.options";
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

/** Reads a card's inputs; null when one is still empty, false when one cannot be read. */
function read(id, keys) {
  const out = {};
  for (const k of keys) {
    const raw = $(`${id}-${k}`).value.trim();
    out[k] = k === "b" ? parsePercent(raw) : parseNumber(raw);
    if (raw && !out[k]) return false;
  }
  return keys.every((k) => out[k]) ? out : null;
}

function finish(id, lines, value) {
  if (eq(value) === "≈") lines.push(digits.value === "0" ? t.roundedInt : fill(t.rounded, { n: digits.value }));
  $(`${id}-formula`).textContent = lines.join("\n");
  $(`${id}-status`).textContent = "";
}

function renderMark() {
  const v = read("ortalama", ["a", "b", "c"]);
  if (!v) return clear("ortalama", v === false ? t.errors.bad : "");
  const r = courseMark(v.a, v.b, v.c);
  if (r.error) return clear("ortalama", t.errors[r.error]);
  $("ortalama-out").textContent = shown(r.result);
  $("ortalama-sub").textContent = "";
  $("ortalama-vize").textContent = shown(r.fromMidterm);
  $("ortalama-final").textContent = shown(r.fromFinal);
  finish("ortalama", [t.rules.ortalama, fill(t.steps.ortalama, { a: full(v.a), b: full(v.b), c: full(v.c), d: full(r.finalShare), eq: eq(r.result), r: shown(r.result) })], r.result);
}

function renderNeeded() {
  const v = read("gereken", ["a", "b", "c"]);
  if (!v) return clear("gereken", v === false ? t.errors.bad : "");
  const rawFloor = $("gereken-d").value.trim();
  const floor = rawFloor ? parseNumber(rawFloor) : ZERO;
  if (!floor) return clear("gereken", t.errors.bad);
  const r = neededFinal(v.a, v.b, v.c, floor);
  if (r.error) return clear("gereken", fill(t.errors[r.error], { best: r.best ? shown(r.best) : "", pass: full(v.c) }));
  $("gereken-out").textContent = shown(r.result);
  $("gereken-sub").textContent = r.byFloor ? (rawFloor ? t.byFloor : t.already) : r.result.d === 1n ? "" : fill(t.whole, { n: full(r.whole) });
  $("gereken-vize").textContent = shown(r.fromMidterm);
  $("gereken-share").textContent = `%${full(r.finalShare)}`;
  finish("gereken", [t.rules.gereken, fill(t.steps.gereken, { c: full(v.c), m: shown(r.fromMidterm), d: full(r.finalShare), eq: eq(r.raw), r: shown(r.raw) })], r.result);
}

function renderAll() {
  renderMark();
  renderNeeded();
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ digits: Number(digits.value), share: shares[0].value }));
  } catch {}
}

/** Both cards describe the same course, so its midterm share is typed once. */
for (const el of shares)
  el.addEventListener("input", () => {
    for (const other of shares) if (other !== el) other.value = el.value;
    save();
    renderAll();
  });
for (const id of ["ortalama-a", "ortalama-c", "gereken-a", "gereken-c", "gereken-d"]) $(id).addEventListener("input", renderAll);
digits.addEventListener("change", () => {
  save();
  renderAll();
});
try {
  const o = JSON.parse(localStorage.getItem(KEY) || "{}");
  if ([...digits.options].some((x) => x.value === String(o.digits))) digits.value = String(o.digits);
  const p = o.share ? parsePercent(o.share) : null;
  if (p && round(sub(HUNDRED, p), 0).value[0] !== "-") for (const el of shares) el.value = o.share;
} catch {}
renderAll();
