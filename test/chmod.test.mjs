import { test } from "node:test";
import assert from "node:assert/strict";
import { parseOctal, toOctal, toSymbolic, parseSymbolic, applySymbolic, toSymbolicMode, shellQuote, commands, describe, digitSteps } from "../src/chmod.js";

test("octal modes of one to four digits, leading zeros implied", () => {
  assert.equal(parseOctal("755"), 0o755);
  assert.equal(parseOctal(" 0644 "), 0o644);
  assert.equal(parseOctal("4755"), 0o4755);
  assert.equal(parseOctal("55"), 0o55);
  assert.equal(parseOctal("0055"), 0o55);
  for (const bad of ["", "8", "789", "12345", "75a", "-755", null]) assert.equal(parseOctal(bad), null, String(bad));
});

test("octal output has three digits unless a special bit is set", () => {
  assert.equal(toOctal(0o755), "755");
  assert.equal(toOctal(0o7), "007");
  assert.equal(toOctal(0o1777), "1777");
  assert.equal(toOctal(0o644, { four: true }), "0644");
});

test("symbolic form matches ls -l", () => {
  assert.equal(toSymbolic(0o755), "rwxr-xr-x");
  assert.equal(toSymbolic(0o644), "rw-r--r--");
  assert.equal(toSymbolic(0o600), "rw-------");
  assert.equal(toSymbolic(0o4755), "rwsr-xr-x");
  assert.equal(toSymbolic(0o4644), "rwSr--r--");
  assert.equal(toSymbolic(0o2775), "rwxrwsr-x");
  assert.equal(toSymbolic(0o1777), "rwxrwxrwt");
  assert.equal(toSymbolic(0o1776), "rwxrwxrwT");
  assert.equal(toSymbolic(0), "---------");
});

test("reads symbolic strings, ls -l modes and whole ls -l lines", () => {
  assert.equal(parseSymbolic("rwxr-xr-x"), 0o755);
  assert.equal(parseSymbolic("-rw-r--r--"), 0o644);
  assert.equal(parseSymbolic("drwxrwxrwt"), 0o1777);
  assert.equal(parseSymbolic("-rwsr-xr-x. 1 root root 59976 Feb  6 passwd"), 0o4755);
  assert.equal(parseSymbolic("drwxrwsr-x+"), 0o2775);
  assert.equal(parseSymbolic("rwSr--r--"), 0o4644);
  for (const m of [0, 0o755, 0o4755, 0o2644, 0o1777, 0o7000, 0o7777]) assert.equal(parseSymbolic(toSymbolic(m)), m);
  for (const bad of ["", "rwx", "rwxr-xr-", "rwtr-xr-x", "rwxr-xr-s", "abcdefghi", "xrwr-xr-x"]) assert.equal(parseSymbolic(bad), null, bad);
});

test("symbolic changes follow the GNU manual examples", () => {
  assert.equal(applySymbolic(0o664, "o+g"), 0o666);
  assert.equal(applySymbolic(0o741, "o+g"), 0o745);
  assert.equal(applySymbolic(0o644, "u+x"), 0o744);
  assert.equal(applySymbolic(0o777, "go-w"), 0o755);
  assert.equal(applySymbolic(0o644, "a+x"), 0o755);
  assert.equal(applySymbolic(0o644, "+x"), 0o755);
  assert.equal(applySymbolic(0, "u=rwx,g=rx,o=rx"), 0o755);
  assert.equal(applySymbolic(0o755, "u+s"), 0o4755);
  assert.equal(applySymbolic(0o6755, "a-s"), 0o755);
  assert.equal(applySymbolic(0o755, "o+s"), 0o755);
  assert.equal(applySymbolic(0o777, "+t"), 0o1777);
  assert.equal(applySymbolic(0o777, "o=t"), 0o1770);
  assert.equal(applySymbolic(0o755, "u+t"), 0o755);
  assert.equal(applySymbolic(0o4755, "u=rwx"), 0o755);
  assert.equal(applySymbolic(0o640, "ug=rw,o=r"), 0o664);
  assert.equal(applySymbolic(0o750, "o="), 0o750);
  assert.equal(applySymbolic(0o644, "u+x-w"), 0o544);
});

test("X adds execute only for directories or files someone can already run", () => {
  assert.equal(applySymbolic(0o644, "a+X"), 0o644);
  assert.equal(applySymbolic(0o744, "a+X"), 0o755);
  assert.equal(applySymbolic(0o644, "a+X", { dir: true }), 0o755);
});

test("invalid symbolic changes are rejected", () => {
  for (const bad of ["", "u", "x+u", "u+q", "+ux", "u+r,", "z=r", "755"]) assert.equal(applySymbolic(0o644, bad), null, bad);
});

test("absolute symbolic mode for the command", () => {
  assert.equal(toSymbolicMode(0o755), "u=rwx,g=rx,o=rx");
  assert.equal(toSymbolicMode(0o640), "u=rw,g=r,o=");
  assert.equal(toSymbolicMode(0o4751), "u=rwxs,g=rx,o=x");
  assert.equal(toSymbolicMode(0o1777), "u=rwx,g=rwx,o=rwxt");
  for (const m of [0, 0o755, 0o4751, 0o2770, 0o1777, 0o7000]) assert.equal(applySymbolic(0o7777, toSymbolicMode(m)), m);
});

test("file names are quoted for the shell", () => {
  assert.equal(shellQuote(""), "file");
  assert.equal(shellQuote("deploy.sh"), "deploy.sh");
  assert.equal(shellQuote("~/.ssh/id_ed25519"), "~/.ssh/id_ed25519");
  assert.equal(shellQuote("my file.txt"), "'my file.txt'");
  assert.equal(shellQuote("it's"), "'it'\\''s'");
  assert.equal(shellQuote("-v"), "./-v");
  assert.equal(shellQuote("$HOME"), "'$HOME'");
});

test("commands in numeric and symbolic form", () => {
  assert.deepEqual(commands(0o755, { file: "script.sh" }), { numeric: "chmod 755 script.sh", symbolic: "chmod u=rwx,g=rx,o=rx script.sh" });
  assert.deepEqual(commands(0o2775, { file: "shared", recursive: true }), { numeric: "chmod -R 2775 shared", symbolic: "chmod -R u=rwx,g=rwxs,o=rx shared" });
});

test("description and digit sums", () => {
  assert.deepEqual(describe(0o4750), { u: ["r", "w", "x"], g: ["r", "x"], o: [], special: ["setuid"] });
  assert.deepEqual(digitSteps(0o755), [
    { key: "u", parts: [4, 2, 1], value: 7 },
    { key: "g", parts: [4, 1], value: 5 },
    { key: "o", parts: [4, 1], value: 5 },
  ]);
  assert.deepEqual(digitSteps(0o3770)[0], { key: "special", parts: [2, 1], value: 3 });
});
