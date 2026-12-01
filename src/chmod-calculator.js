/** Wires the chmod calculator page. Only the directory and -R options are stored. */
import { parseOctal, toOctal, toSymbolic, parseSymbolic, applySymbolic, commands, describe, digitSteps } from "./chmod.js";

const $ = (id) => document.getElementById(id);
const octal = $("octal");
const symbolic = $("symbolic");
const change = $("change");
const file = $("file");
const status = $("status");
const t = JSON.parse($("strings").textContent);
const KEY = "tools.chmod-calculator.options";
const bits = [...document.querySelectorAll("input[data-bit]")];
const boxes = [...document.querySelectorAll("input[data-option]")];
let mode = 0o755;
let touched = false;

try {
  const saved = JSON.parse(localStorage.getItem(KEY) || "{}");
  for (const box of boxes) box.checked = saved[box.dataset.option] === true;
} catch {}

const opt = (key) => boxes.find((b) => b.dataset.option === key).checked;

let statusTimer;
function say(message, sticky = false) {
  clearTimeout(statusTimer);
  status.textContent = message;
  if (!sticky) statusTimer = setTimeout(() => (status.textContent = ""), 6000);
}

/** The field being typed in keeps its text, so a half-typed value is not rewritten under the cursor. */
function render(skip) {
  const dir = opt("dir");
  for (const box of bits) box.checked = (mode & Number(box.dataset.bit)) !== 0;
  if (skip !== octal) octal.value = toOctal(mode);
  if (skip !== symbolic) symbolic.value = toSymbolic(mode);
  $("out-octal").textContent = toOctal(mode);
  $("out-ls").textContent = (dir ? "d" : "-") + toSymbolic(mode);
  const cmd = commands(mode, { file: file.value, recursive: opt("recursive") });
  $("out-cmd").textContent = cmd.numeric;
  $("out-sym").textContent = cmd.symbolic;
  const d = describe(mode);
  const words = dir ? t.dir : t.file;
  for (const c of ["u", "g", "o"]) $(`out-${c}`).textContent = d[c].length ? d[c].map((p) => words[p]).join(", ") : t.none;
  const special = t.specialWords[dir ? "dir" : "file"];
  $("out-s").textContent = d.special.length ? d.special.map((s) => special[s]).join("; ") : t.noSpecial;
  const lines = digitSteps(mode).map((s) => `${t.classes[s.key]}: ${s.parts.length ? s.parts.join(" + ") : "0"} = ${s.value}`);
  if (dir && !(mode & 0o6000)) lines.push("", t.dirNote.replace("{mode}", toOctal(mode)).replace("{four}", toOctal(mode, { four: true })));
  $("formula").textContent = lines.join("\n");
  if (touched) {
    try {
      history.replaceState(null, "", `#${toOctal(mode)}`);
    } catch {}
  }
}

function set(next, skip) {
  mode = next;
  touched = true;
  render(skip);
}

for (const box of bits) {
  box.addEventListener("change", () => {
    const bit = Number(box.dataset.bit);
    set(box.checked ? mode | bit : mode & ~bit);
    say("");
  });
}

octal.addEventListener("input", () => {
  const v = parseOctal(octal.value);
  if (v === null) return say(octal.value.trim() ? t.badOctal : "", true);
  say("");
  set(v, octal);
});

symbolic.addEventListener("input", () => {
  const v = parseSymbolic(symbolic.value);
  if (v === null) return say(symbolic.value.trim() ? t.badSymbolic : "", true);
  say("");
  if (/^[dl]/.test(symbolic.value.trim())) boxes.find((b) => b.dataset.option === "dir").checked = symbolic.value.trim()[0] === "d";
  set(v, symbolic);
});

for (const field of [octal, symbolic]) field.addEventListener("blur", () => render());

function applyChange() {
  const v = applySymbolic(mode, change.value, { dir: opt("dir") });
  if (v === null) return say(t.badChange, true);
  set(v);
  say(t.applied.replace("{change}", change.value.trim()));
}
$("apply").addEventListener("click", applyChange);
change.addEventListener("keydown", (e) => {
  if (e.key === "Enter") applyChange();
});

for (const btn of document.querySelectorAll("[data-mode]")) {
  btn.addEventListener("click", () => {
    set(parseOctal(btn.dataset.mode));
    say("");
  });
}

file.addEventListener("input", () => render());
for (const box of boxes) {
  box.addEventListener("change", () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(boxes.map((b) => [b.dataset.option, b.checked]))));
    } catch {}
    render();
  });
}

for (const btn of document.querySelectorAll("[data-copy]")) {
  btn.addEventListener("click", async () => {
    const text = $(btn.dataset.copy).textContent;
    if (!text || text === "-") return say(t.nothingToCopy);
    try {
      await navigator.clipboard.writeText(text);
      btn.dataset.state = "copied";
      setTimeout(() => delete btn.dataset.state, 1500);
      say(t.copied.replace("{value}", text));
    } catch {
      say(t.copyFailed);
    }
  });
}

const fromHash = parseOctal(decodeURIComponent(location.hash.slice(1)));
if (fromHash !== null) mode = fromHash;
render();
