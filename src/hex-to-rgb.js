/** Wires the hex-to-rgb page. Colours stay in this tab; only the lowercase option is stored. */
import { parseHex, parseRgb, toHex, toRgbString, toHslString, hexSteps, roundAlpha } from "./color.js";

const $ = (id) => document.getElementById(id);
const hex = $("hex");
const rgb = $("rgb");
const picker = $("picker");
const lowerBox = $("lower");
const status = $("status");
const t = JSON.parse($("strings").textContent);
const KEY = "tools.hex-to-rgb.options";
let color = null;

try {
  lowerBox.checked = JSON.parse(localStorage.getItem(KEY) || "{}").lower === true;
} catch {}

let statusTimer;
function say(message, sticky = false) {
  clearTimeout(statusTimer);
  status.textContent = message;
  if (!sticky) statusTimer = setTimeout(() => (status.textContent = ""), 6000);
}

const hexOf = (c) => toHex(c, { upper: !lowerBox.checked });

function render() {
  const set = (id, v) => ($(id).textContent = v);
  if (!color) {
    for (const id of ["out-hex", "out-rgb", "out-hsl", "out-nums"]) set(id, "-");
    $("swatch").style.backgroundColor = "transparent";
    $("formula").textContent = "";
    return;
  }
  const { r, g, b, a } = color;
  set("out-hex", hexOf(color));
  set("out-rgb", toRgbString(color));
  set("out-hsl", toHslString(color));
  set("out-nums", a < 1 ? `${r}, ${g}, ${b}, ${roundAlpha(a)}` : `${r}, ${g}, ${b}`);
  $("swatch").style.backgroundColor = toRgbString(color);
  picker.value = toHex({ r, g, b }, { upper: false });
  const steps = hexSteps(hexOf(color));
  const names = ["R", "G", "B", "A"];
  $("formula").textContent = steps
    .map((s, i) => `${names[i]}: ${s.pair} = ${s.hi} \u00D7 16 + ${s.lo} = ${s.value}${i === 3 ? `, ${s.value} / 255 = ${roundAlpha(s.value / 255)}` : ""}`)
    .join("\n");
}

function fromHex() {
  const v = hex.value.trim();
  const c = parseHex(v);
  if (!v) {
    color = null;
    say("");
  } else if (!c) {
    say(t.badHex, true);
    return;
  } else {
    color = c;
    say("");
    rgb.value = toRgbString(c);
  }
  render();
}

function fromRgb() {
  const v = rgb.value.trim();
  const c = parseRgb(v);
  if (!v) {
    color = null;
    say("");
  } else if (!c) {
    say(t.badRgb, true);
    return;
  } else {
    color = c;
    say("");
    hex.value = hexOf(c);
  }
  render();
}

hex.addEventListener("input", fromHex);
rgb.addEventListener("input", fromRgb);
picker.addEventListener("input", () => {
  color = parseHex(picker.value);
  hex.value = hexOf(color);
  rgb.value = toRgbString(color);
  say("");
  render();
});
lowerBox.addEventListener("change", () => {
  try {
    localStorage.setItem(KEY, JSON.stringify({ lower: lowerBox.checked }));
  } catch {}
  if (color && parseHex(hex.value)) hex.value = hexOf(color);
  render();
});

for (const btn of document.querySelectorAll("[data-copy]")) {
  btn.addEventListener("click", async () => {
    const text = $(btn.dataset.copy).textContent;
    if (!color || text === "-") {
      say(t.nothingToCopy);
      return;
    }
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

hex.value = hex.value || hexOf(parseHex("#1E90FF"));
fromHex();
