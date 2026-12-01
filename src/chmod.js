/** File mode arithmetic for the chmod calculator, following the GNU coreutils chmod manual. Pure, so Node tests and the page share it. */

export const SETUID = 0o4000;
export const SETGID = 0o2000;
export const STICKY = 0o1000;
export const CLASSES = ["u", "g", "o"];
const SHIFT = { u: 6, g: 3, o: 0 };
/** Bits each class letter may touch: its rwx plus its own special bit, as in GNU's modechange.c. */
const WHO = { u: 0o4700, g: 0o2070, o: 0o1007, a: 0o7777 };

/** One to four octal digits, leading zeros implied, as chmod reads them. */
export function parseOctal(input) {
  const s = String(input ?? "").trim();
  return /^[0-7]{1,4}$/.test(s) ? parseInt(s, 8) : null;
}

/** Three digits for a plain mode, four when a special bit is set. */
export function toOctal(mode, { four = false } = {}) {
  return mode.toString(8).padStart(four || mode > 0o777 ? 4 : 3, "0");
}

/** The nine characters ls -l prints; s, S, t and T show a special bit with or without execute. */
export function toSymbolic(mode) {
  let out = "";
  for (const c of CLASSES) {
    const bits = (mode >> SHIFT[c]) & 7;
    out += bits & 4 ? "r" : "-";
    out += bits & 2 ? "w" : "-";
    const x = bits & 1;
    const special = c === "u" ? mode & SETUID : c === "g" ? mode & SETGID : mode & STICKY;
    const letter = c === "o" ? "t" : "s";
    out += special ? (x ? letter : letter.toUpperCase()) : x ? "x" : "-";
  }
  return out;
}

/** Reads rwxr-xr-x, a ten-character ls -l mode such as drwxr-xr-x, or a whole ls -l line. */
export function parseSymbolic(input) {
  let s = String(input ?? "").trim().split(/\s+/)[0] ?? "";
  // ls appends . for an SELinux context, + for an ACL and @ for macOS extended attributes.
  s = s.replace(/[.+@]$/, "");
  if (s.length === 10 && /^[-dlbcpsD]/.test(s)) s = s.slice(1);
  const m = s.match(/^([r-])([w-])([xsS-])([r-])([w-])([xsS-])([r-])([w-])([xtT-])$/);
  if (!m) return null;
  let mode = 0;
  CLASSES.forEach((c, i) => {
    const [r, w, x] = m.slice(1 + i * 3, 4 + i * 3);
    const bits = (r === "r" ? 4 : 0) | (w === "w" ? 2 : 0) | (/[xst]/.test(x) ? 1 : 0);
    mode |= bits << SHIFT[c];
    if (/[sS]/.test(x)) mode |= c === "u" ? SETUID : SETGID;
    if (/[tT]/.test(x)) mode |= STICKY;
  });
  return mode;
}

/**
 * Applies a GNU symbolic mode such as u+x,g-w,o=r or a+X to a starting mode.
 * A clause with no class letter acts on all classes here; real chmod then also skips bits set in the umask.
 */
export function applySymbolic(start, expr, { dir = false } = {}) {
  const text = String(expr ?? "").replace(/\s+/g, "");
  if (!text) return null;
  let mode = start;
  for (const clause of text.split(",")) {
    const m = clause.match(/^([ugoa]*)((?:[-+=](?:[ugo]|[rwxXst]*))+)$/);
    if (!m) return null;
    const who = m[1] ? [...m[1]].reduce((acc, c) => acc | WHO[c], 0) : WHO.a;
    for (const [, op, perms] of m[2].matchAll(/([-+=])([ugo]|[rwxXst]*)/g)) {
      let value = 0;
      if (/^[ugo]$/.test(perms)) {
        value = ((mode >> SHIFT[perms]) & 7) * 0o111;
      } else {
        for (const p of perms) {
          if (p === "r") value |= 0o444;
          else if (p === "w") value |= 0o222;
          else if (p === "x") value |= 0o111;
          else if (p === "X" && (dir || mode & 0o111)) value |= 0o111;
          else if (p === "s") value |= SETUID | SETGID;
          else if (p === "t") value |= STICKY;
        }
      }
      value &= who;
      if (op === "+") mode |= value;
      else if (op === "-") mode &= ~value;
      else mode = (mode & ~who) | value;
    }
  }
  return mode & 0o7777;
}

/** Letters for one class in a u=...,g=...,o=... clause. */
function classLetters(mode, c) {
  const bits = (mode >> SHIFT[c]) & 7;
  let s = (bits & 4 ? "r" : "") + (bits & 2 ? "w" : "") + (bits & 1 ? "x" : "");
  if (c === "u" && mode & SETUID) s += "s";
  if (c === "g" && mode & SETGID) s += "s";
  if (c === "o" && mode & STICKY) s += "t";
  return s;
}

/** The absolute symbolic form, u=rwx,g=rx,o=rx, which sets every class whatever the file had before. */
export function toSymbolicMode(mode) {
  return CLASSES.map((c) => `${c}=${classLetters(mode, c)}`).join(",");
}

/** Leaves safe names bare and single-quotes the rest so the command pastes into any POSIX shell. */
export function shellQuote(name) {
  let s = String(name ?? "").trim();
  if (!s) return "file";
  // A leading dash would be read as an option.
  if (s.startsWith("-")) s = `./${s}`;
  return /^[A-Za-z0-9._\/~+-]+$/.test(s) && !/^~[^\/]/.test(s) ? s : `'${s.replace(/'/g, `'\\''`)}'`;
}

export function commands(mode, { file = "", recursive = false } = {}) {
  const flag = recursive ? "-R " : "";
  const target = shellQuote(file);
  return {
    numeric: `chmod ${flag}${toOctal(mode)} ${target}`,
    symbolic: `chmod ${flag}${toSymbolicMode(mode)} ${target}`,
  };
}

/** Which of read, write and execute each class has, plus the special bits; the page turns the keys into words. */
export function describe(mode) {
  const out = {};
  for (const c of CLASSES) {
    const bits = (mode >> SHIFT[c]) & 7;
    out[c] = ["r", "w", "x"].filter((_, i) => bits & (4 >> i));
  }
  out.special = [mode & SETUID && "setuid", mode & SETGID && "setgid", mode & STICKY && "sticky"].filter(Boolean);
  return out;
}

/** The sum behind each octal digit, such as 4 + 2 + 1 = 7. */
export function digitSteps(mode) {
  const steps = [];
  const special = mode >> 9;
  if (special) steps.push({ key: "special", parts: [4, 2, 1].filter((v) => special & v), value: special });
  for (const c of CLASSES) {
    const bits = (mode >> SHIFT[c]) & 7;
    steps.push({ key: c, parts: [4, 2, 1].filter((v) => bits & v), value: bits });
  }
  return steps;
}
