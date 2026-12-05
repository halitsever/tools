/** Wires the QR kod oluşturma page. What you type stays in this tab; only the look settings are stored, never the content. */
import { encodeText, svgPath, toSvg, MAX_BYTES, LEVELS } from "./qr.js";
import { payload, contrast, parseColor, pngLayout, TYPES, AUTHS } from "./qr-payload.js";

const $ = (id) => document.getElementById(id);
const t = JSON.parse($("strings").textContent);
const KEY = "tools.qr-kod-olusturma.options";
const SVG_NS = "http://www.w3.org/2000/svg";
const types = [...document.querySelectorAll('input[name="type"]')];
const levels = [...document.querySelectorAll('input[name="level"]')];
const groups = [...document.querySelectorAll(".qr-group")];
const box = $("qr-box");
const emptyMsg = $("qr-empty");
const status = $("status");
const buttons = ["png", "svg", "copy"].map($);
const num = new Intl.NumberFormat("tr-TR");
const fill = (tpl, map) => tpl.replace(/\{(\w+)\}/g, (_, k) => map[k] ?? "");
const FILE = { text: "baglanti", wifi: "wifi", email: "e-posta", tel: "telefon", sms: "sms", vcard: "kisi-karti" };
const canCopyImage = typeof ClipboardItem !== "undefined" && !!navigator.clipboard?.write;

const type = () => types.find((r) => r.checked)?.value ?? "text";
const level = () => levels.find((r) => r.checked)?.value ?? "M";
const val = (id) => $(id).value;
const colors = { fg: "#000000", bg: "#ffffff" };

/** The fields of the visible type, read straight from the inputs. */
function fields(kind) {
  switch (kind) {
    case "wifi":
      return { ssid: val("w-ssid"), password: val("w-pass"), auth: val("w-auth"), hidden: $("w-hidden").checked };
    case "email":
      return { to: val("m-to"), subject: val("m-subject"), body: val("m-body") };
    case "tel":
      return { phone: val("t-phone") };
    case "sms":
      return { phone: val("s-phone"), message: val("s-body") };
    case "vcard":
      return { first: val("v-first"), last: val("v-last"), phone: val("v-phone"), mail: val("v-mail"), org: val("v-org") };
    default:
      return { text: val("q-text") };
  }
}

function load() {
  try {
    const o = JSON.parse(localStorage.getItem(KEY) || "{}");
    if (TYPES.includes(o.type)) for (const r of types) r.checked = r.value === o.type;
    if (LEVELS.includes(o.level)) for (const r of levels) r.checked = r.value === o.level;
    for (const id of ["border", "px"]) if ([...$(id).options].some((op) => op.value === o[id])) $(id).value = o[id];
    if (AUTHS.includes(o.auth)) $("w-auth").value = o.auth;
    for (const k of ["fg", "bg"]) if (parseColor(o[k])) colors[k] = o[k];
  } catch {}
  for (const k of ["fg", "bg"]) $(k).value = $(`${k}-pick`).value = colors[k];
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ type: type(), level: level(), border: val("border"), px: val("px"), auth: val("w-auth"), fg: colors.fg, bg: colors.bg }));
  } catch {}
}

/** The code on screen, kept for the download and copy buttons. */
let current = null;

function setRows(qr) {
  const n = qr ? num.format(qr.size) : "";
  $("version").textContent = qr ? fill(t.versionVal, { v: qr.version, n }) : "-";
  $("fill").textContent = qr ? fill(t.fillVal, { used: num.format(qr.bytes), cap: num.format(qr.capacity) }) : "-";
  $("ecl").textContent = qr ? t.ecl[qr.level] : "-";
}

function showEmpty(message) {
  current = null;
  box.replaceChildren(emptyMsg);
  emptyMsg.textContent = message;
  setRows(null);
  for (const b of buttons) b.disabled = true;
}

function draw(qr, border) {
  const n = qr.size + border * 2;
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", `0 0 ${n} ${n}`);
  svg.setAttribute("shape-rendering", "crispEdges");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", t.label);
  svg.id = "qr";
  const bg = document.createElementNS(SVG_NS, "rect");
  bg.setAttribute("width", n);
  bg.setAttribute("height", n);
  bg.setAttribute("fill", colors.bg);
  const path = document.createElementNS(SVG_NS, "path");
  path.setAttribute("fill", colors.fg);
  path.setAttribute("d", svgPath(qr, border));
  svg.append(bg, path);
  box.replaceChildren(svg);
}

function tooLong(bytes, lv) {
  const parts = [fill(t.tooLong, { n: num.format(bytes), level: lv, max: num.format(MAX_BYTES[lv]) })];
  const lower = LEVELS.slice(0, LEVELS.indexOf(lv)).find((l) => MAX_BYTES[l] >= bytes);
  parts.push(lower ? fill(t.tryLower, { level: lower, max: num.format(MAX_BYTES[lower]) }) : t.shorten);
  return parts.join(" ");
}

function notes() {
  const c = contrast(colors.fg, colors.bg);
  const out = [];
  if (c) {
    const gap = Math.round(c.gap * 100);
    out.push(c.inverted ? t.inverted : fill(c.low ? t.contrastLow : t.contrastOk, { gap }));
  }
  if (Number(val("border")) < 4) out.push(t.quiet);
  const p = $("contrast");
  p.textContent = out.join(" ");
  p.classList.toggle("warn", !!c && (c.inverted || c.low));
}

function render() {
  const kind = type();
  const lv = level();
  const border = Number(val("border"));
  notes();
  const built = payload(kind, fields(kind));
  $("raw").textContent = built.text ?? "";
  if (built.error) {
    status.textContent = "";
    return showEmpty(fill(t[built.error], { n: num.format(val("w-pass").length) }));
  }
  const qr = encodeText(built.text, { level: lv });
  if (!qr) {
    const bytes = new TextEncoder().encode(built.text).length;
    showEmpty(tooLong(bytes, lv));
    status.textContent = "";
    return;
  }
  current = { qr, border, kind };
  draw(qr, border);
  setRows(qr);
  for (const b of buttons) b.disabled = false;
}

/** Long content takes a few dozen milliseconds to encode, so bursts of typing are folded into one frame. */
let queued = false;
function schedule() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    render();
  });
}

function showType() {
  for (const g of groups) g.hidden = g.dataset.for !== type();
}

function pngBlob() {
  const { qr, border } = current;
  const px = Number(val("px"));
  const lay = pngLayout(qr.size, border, px);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = px;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = colors.bg;
  ctx.fillRect(0, 0, px, px);
  ctx.fillStyle = colors.fg;
  for (let y = 0; y < qr.size; y++)
    for (let x = 0; x < qr.size; x++) if (qr.modules[y * qr.size + x]) ctx.fillRect(lay.offset + x * lay.scale, lay.offset + y * lay.scale, lay.scale, lay.scale);
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob failed"))), "image/png"));
}

function download(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  status.textContent = fill(t.downloaded, { file: name });
}

const fileName = (ext) => `qr-kod-${FILE[current.kind]}.${ext}`;

$("png").addEventListener("click", async () => {
  if (current) download(await pngBlob(), fileName("png"));
});

$("svg").addEventListener("click", () => {
  if (!current) return;
  const svg = toSvg(current.qr, { border: current.border, dark: colors.fg, light: colors.bg, px: Number(val("px")) });
  download(new Blob([svg], { type: "image/svg+xml" }), fileName("svg"));
});

let copiedTimer;
const copyBtn = $("copy");
copyBtn.hidden = !canCopyImage;
copyBtn.addEventListener("click", async () => {
  if (!current) return;
  try {
    // Safari only allows the write while the click is still being handled, so the blob goes in as a promise.
    await navigator.clipboard.write([new ClipboardItem({ "image/png": pngBlob() })]);
  } catch {
    status.textContent = t.copyFailed;
    return;
  }
  copyBtn.dataset.state = "copied";
  status.textContent = t.copiedMsg;
  clearTimeout(copiedTimer);
  copiedTimer = setTimeout(() => delete copyBtn.dataset.state, 2000);
});

/** The hex field and the picker edit the same colour; a half-typed hex leaves the last good one in place. */
for (const k of ["fg", "bg"]) {
  const text = $(k);
  const pick = $(`${k}-pick`);
  text.addEventListener("input", () => {
    const c = parseColor(text.value);
    if (!c) return (status.textContent = t.badColor);
    status.textContent = "";
    colors[k] = `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
    pick.value = colors[k];
    save();
    schedule();
  });
  text.addEventListener("blur", () => (text.value = colors[k]));
  pick.addEventListener("input", () => {
    colors[k] = text.value = pick.value;
    save();
    schedule();
  });
}

for (const r of types)
  r.addEventListener("change", () => {
    showType();
    save();
    status.textContent = "";
    schedule();
  });
for (const r of levels)
  r.addEventListener("change", () => {
    save();
    schedule();
  });
for (const id of ["border", "px", "w-auth"])
  $(id).addEventListener("change", () => {
    save();
    schedule();
  });
for (const g of groups) g.addEventListener("input", schedule);
$("w-hidden").addEventListener("change", schedule);

load();
showType();
render();
