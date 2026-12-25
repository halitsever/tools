/** Wires the KDV hesaplama page. Amounts stay in this tab: no network call, and only the chosen options are stored. */
import { parseAmount, parseRate, calculate, formatAmount, underFloor } from "./kdv.js";

const $ = (id) => document.getElementById(id);
const t = JSON.parse($("strings").textContent);
const amount = $("amount");
const rateInput = $("rate");
const custom = $("custom-rate");
const withholding = $("withholding");
const formula = $("formula");
const status = $("status");
const KEY = "tools.kdv-hesaplama.options";

const radios = (name) => [...document.querySelectorAll(`input[name="${name}"]`)];
const picked = (name) => radios(name).find((r) => r.checked)?.value;

/** Options are a per-viewer convenience, so a blocked or empty storage just means defaults. */
function load() {
  try {
    const o = JSON.parse(localStorage.getItem(KEY) || "{}");
    const set = (name, v) => radios(name).forEach((r) => (r.checked = r.value === v));
    if (radios("mode").some((r) => r.value === o.mode)) set("mode", o.mode);
    if (radios("rate").some((r) => r.value === o.rate)) set("rate", o.rate);
    if (typeof o.custom === "string") rateInput.value = o.custom.slice(0, 6);
    if ([...withholding.options].some((x) => x.value === o.withholding)) withholding.value = o.withholding;
  } catch {}
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ mode: picked("mode"), rate: picked("rate"), custom: rateInput.value, withholding: withholding.value }));
  } catch {}
}

const tl = (k) => `${formatAmount(k)} TL`;
const pct = (bp) => `%${(bp / 100).toLocaleString("tr-TR", { maximumFractionDigits: 2 })}`;
const fill = (tpl, map) => tpl.replace(/\{(\w+)\}/g, (_, k) => map[k] ?? "");

function show(id, text) {
  $(id).textContent = text;
}

function clear(message) {
  for (const id of ["net", "vat", "gross", "withheld", "to-seller", "payable"]) show(id, "-");
  formula.textContent = "";
  status.textContent = message ?? "";
}

function render() {
  const mode = picked("mode");
  custom.hidden = picked("rate") !== "other";
  const rateBp = picked("rate") === "other" ? parseRate(rateInput.value) : Number(picked("rate")) * 100;
  const share = Number(withholding.value);
  document.querySelector(".kdv-withheld").hidden = !share;
  show("vat-label", fill(t.vatLabel, { rate: rateBp == null ? "" : pct(rateBp) }));
  show("amount-hint", t.amountHint[mode]);

  if (!amount.value.trim()) return clear("");
  const value = parseAmount(amount.value);
  if (value === null) return clear(t.badAmount);
  if (rateBp === null) return clear(t.badRate);
  const r = calculate({ amount: value, rateBp, mode, withholding: share });
  if (!r) return clear(t.zeroRate);

  show("net", tl(r.net));
  show("vat", tl(r.vat));
  show("gross", tl(r.gross));
  show("withheld", tl(r.withheld));
  show("to-seller", tl(r.vatToSeller));
  show("payable", tl(r.payable));
  status.textContent = underFloor(r.gross, share) ? t.underLimit : "";

  const factor = (10000 + rateBp) / 10000;
  const lines = [
    fill(t.formula[mode], {
      amount: formatAmount(value),
      rate: pct(rateBp),
      factor: factor.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 4 }),
      fraction: (rateBp / 10000).toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 4 }),
      net: formatAmount(r.net),
      vat: formatAmount(r.vat),
      gross: formatAmount(r.gross),
    }),
  ];
  if (share) lines.push(fill(t.formulaWithheld, { vat: formatAmount(r.vat), share: share === 10 ? "10/10" : `${share}/10`, withheld: formatAmount(r.withheld) }));
  formula.textContent = lines.join("\n");
}

for (const input of [...radios("mode"), ...radios("rate"), withholding]) {
  input.addEventListener("change", () => {
    save();
    render();
    if (input.name === "rate" && input.value === "other") rateInput.focus();
  });
}
amount.addEventListener("input", render);
rateInput.addEventListener("input", () => {
  save();
  render();
});

load();
render();
