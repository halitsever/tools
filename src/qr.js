/**
 * QR Code Model 2 encoder for the QR kod oluşturma page, byte mode only, following ISO/IEC 18004:2015.
 * Text goes in as UTF-8 without an ECI header, which is what phone camera apps expect.
 */

/** Error correction levels in the order of the spec's tables, with the two format bits each one writes. */
export const LEVELS = Object.freeze(["L", "M", "Q", "H"]);
const FORMAT_BITS = { L: 1, M: 0, Q: 3, H: 2 };

/** ISO/IEC 18004 table 9: error correction codewords per block, then the number of blocks, indexed by version. */
const ECC_PER_BLOCK = {
  L: [0, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
  M: [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28],
  Q: [0, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30, 28, 30, 30, 30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
  H: [0, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
};
const BLOCKS = {
  L: [0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25],
  M: [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49],
  Q: [0, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34, 34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68],
  H: [0, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35, 37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81],
};

export const sizeOf = (version) => version * 4 + 17;

/** Modules left for data and error correction once the function patterns and format and version info are drawn. */
function rawModules(version) {
  let n = (16 * version + 128) * version + 64;
  if (version >= 2) {
    const align = Math.floor(version / 7) + 2;
    n -= (25 * align - 10) * align - 55;
    if (version >= 7) n -= 36;
  }
  return n;
}

export const dataCodewords = (version, level) => Math.floor(rawModules(version) / 8) - ECC_PER_BLOCK[level][version] * BLOCKS[level][version];

/** Byte mode spends 4 bits on the mode and 8 or 16 on the length before the data. */
const countBits = (version) => (version <= 9 ? 8 : 16);

/** How many bytes of byte-mode data a version holds at a level. */
export const byteCapacity = (version, level) => Math.floor((dataCodewords(version, level) * 8 - 4 - countBits(version)) / 8);

/** The most bytes a QR code can hold at each level, from version 40. */
export const MAX_BYTES = Object.freeze(Object.fromEntries(LEVELS.map((l) => [l, byteCapacity(40, l)])));

/** The smallest version that fits n bytes at a level, or 0 when even version 40 is too small. */
export function versionFor(n, level) {
  for (let v = 1; v <= 40; v++) if (byteCapacity(v, level) >= n) return v;
  return 0;
}

export const utf8 = (text) => new TextEncoder().encode(text);

/** Centre coordinates of the alignment patterns for a version; the same list serves rows and columns. */
export function alignmentPositions(version) {
  if (version === 1) return [];
  const count = Math.floor(version / 7) + 2;
  const step = Math.floor((version * 8 + count * 3 + 5) / (count * 4 - 4)) * 2;
  const out = [6];
  for (let pos = sizeOf(version) - 7; out.length < count; pos -= step) out.splice(1, 0, pos);
  return out;
}

/** GF(2^8) product with the QR field polynomial x^8 + x^4 + x^3 + x^2 + 1. */
function gfMul(x, y) {
  let z = 0;
  for (let i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d);
    z ^= ((y >>> i) & 1) * x;
  }
  return z;
}

/** Coefficients of the Reed-Solomon generator polynomial of a degree, highest power first and its leading 1 left out. */
export function rsGenerator(degree) {
  const out = new Uint8Array(degree);
  out[degree - 1] = 1;
  let root = 1;
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < degree; j++) {
      out[j] = gfMul(out[j], root);
      if (j + 1 < degree) out[j] ^= out[j + 1];
    }
    root = gfMul(root, 0x02);
  }
  return out;
}

/** The error correction codewords of one block: the remainder of the data divided by the generator. */
export function rsRemainder(data, generator) {
  const out = new Uint8Array(generator.length);
  for (const b of data) {
    const factor = b ^ out[0];
    out.copyWithin(0, 1);
    out[out.length - 1] = 0;
    for (let i = 0; i < out.length; i++) out[i] ^= gfMul(generator[i], factor);
  }
  return out;
}

/** Mode, length, data, terminator and the 0xEC 0x11 pad bytes, filling the version's data codewords. */
function dataStream(bytes, version, level) {
  const total = dataCodewords(version, level);
  const bits = [];
  const put = (value, len) => {
    for (let i = len - 1; i >= 0; i--) bits.push((value >>> i) & 1);
  };
  put(0b0100, 4);
  put(bytes.length, countBits(version));
  for (const b of bytes) put(b, 8);
  put(0, Math.min(4, total * 8 - bits.length));
  put(0, (8 - (bits.length % 8)) % 8);
  const out = new Uint8Array(total);
  for (let i = 0; i < bits.length; i++) out[i >>> 3] |= bits[i] << (7 - (i & 7));
  for (let i = bits.length / 8, pad = 0xec; i < total; i++, pad ^= 0xec ^ 0x11) out[i] = pad;
  return out;
}

/** Splits the data into blocks, adds each block's error correction and interleaves them column by column. */
function withEcc(data, version, level) {
  const blocks = BLOCKS[level][version];
  const eccLen = ECC_PER_BLOCK[level][version];
  const raw = Math.floor(rawModules(version) / 8);
  const short = blocks - (raw % blocks);
  const shortLen = Math.floor(raw / blocks) - eccLen;
  const gen = rsGenerator(eccLen);
  const parts = [];
  for (let i = 0, k = 0; i < blocks; i++) {
    const len = shortLen + (i < short ? 0 : 1);
    const d = data.subarray(k, k + len);
    k += len;
    parts.push({ d, e: rsRemainder(d, gen) });
  }
  const out = [];
  for (let i = 0; i <= shortLen; i++) for (const p of parts) if (i < p.d.length) out.push(p.d[i]);
  for (let i = 0; i < eccLen; i++) for (const p of parts) out.push(p.e[i]);
  return out;
}

/** The 15 format bits: level and mask, a BCH(15,5) check and the fixed XOR mask that keeps them from being all zero. */
export function formatBits(level, mask) {
  const data = (FORMAT_BITS[level] << 3) | mask;
  let rem = data;
  for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
  return ((data << 10) | rem) ^ 0x5412;
}

/** The 18 version bits from version 7 up: the version and a BCH(18,6) check. */
export function versionBits(version) {
  let rem = version;
  for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
  return (version << 12) | rem;
}

const MASKS = [
  (x, y) => (x + y) % 2 === 0,
  (x, y) => y % 2 === 0,
  (x) => x % 3 === 0,
  (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
  (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
  (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
];

/** A blank symbol with every function pattern drawn; `fixed` marks the modules that data and masks must skip. */
function template(version) {
  const size = sizeOf(version);
  const dark = new Uint8Array(size * size);
  const fixed = new Uint8Array(size * size);
  const set = (x, y, on) => {
    dark[y * size + x] = on ? 1 : 0;
    fixed[y * size + x] = 1;
  };
  for (let i = 0; i < size; i++) {
    set(6, i, i % 2 === 0);
    set(i, 6, i % 2 === 0);
  }
  for (const [cx, cy] of [[3, 3], [size - 4, 3], [3, size - 4]]) {
    for (let dy = -4; dy <= 4; dy++)
      for (let dx = -4; dx <= 4; dx++) {
        const x = cx + dx;
        const y = cy + dy;
        const d = Math.max(Math.abs(dx), Math.abs(dy));
        if (x >= 0 && x < size && y >= 0 && y < size) set(x, y, d !== 2 && d !== 4);
      }
  }
  const pos = alignmentPositions(version);
  const last = pos.length - 1;
  for (let i = 0; i <= last; i++)
    for (let j = 0; j <= last; j++) {
      if ((i === 0 && j === 0) || (i === 0 && j === last) || (i === last && j === 0)) continue;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(pos[i] + dx, pos[j] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }
  drawFormat(dark, fixed, size, 0);
  if (version >= 7) {
    const bits = versionBits(version);
    for (let i = 0; i < 18; i++) {
      const on = (bits >>> i) & 1;
      const a = size - 11 + (i % 3);
      const b = Math.floor(i / 3);
      set(a, b, on);
      set(b, a, on);
    }
  }
  return { size, dark, fixed };
}

/** Both copies of the format bits plus the dark module that always sits next to the lower one. */
function drawFormat(dark, fixed, size, bits) {
  const set = (x, y, i) => {
    dark[y * size + x] = (bits >>> i) & 1;
    fixed[y * size + x] = 1;
  };
  for (let i = 0; i <= 5; i++) set(8, i, i);
  set(8, 7, 6);
  set(8, 8, 7);
  set(7, 8, 8);
  for (let i = 9; i < 15; i++) set(14 - i, 8, i);
  for (let i = 0; i < 8; i++) set(size - 1 - i, 8, i);
  for (let i = 8; i < 15; i++) set(8, size - 15 + i, i);
  dark[(size - 8) * size + 8] = 1;
  fixed[(size - 8) * size + 8] = 1;
}

/** Codeword bits go up and down two-module columns from the bottom right, stepping over the vertical timing pattern. */
function placeData(dark, fixed, size, codewords) {
  let i = 0;
  const total = codewords.length * 8;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    const upward = ((right + 1) & 2) === 0;
    for (let v = 0; v < size; v++) {
      const y = upward ? size - 1 - v : v;
      for (let j = 0; j < 2; j++) {
        const at = y * size + right - j;
        if (fixed[at]) continue;
        if (i < total) dark[at] = (codewords[i >>> 3] >>> (7 - (i & 7))) & 1;
        i++;
      }
    }
  }
}

function applyMask(dark, fixed, size, mask) {
  const hit = MASKS[mask];
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!fixed[y * size + x] && hit(x, y)) dark[y * size + x] ^= 1;
}

/** Rule 3 looks for 1:1:3:1:1 runs with four light modules on one side; the light area past the edge counts as light. */
function finderRuns(history) {
  const n = history[1];
  const core = n > 0 && history[2] === n && history[3] === n * 3 && history[4] === n && history[5] === n;
  return (core && history[0] >= n * 4 && history[6] >= n ? 1 : 0) + (core && history[6] >= n * 4 && history[0] >= n ? 1 : 0);
}

function lineScore(get, size) {
  let score = 0;
  let color = 0;
  let run = 0;
  const history = [0, 0, 0, 0, 0, 0, 0];
  const push = (len) => {
    if (history[0] === 0) len += size;
    history.pop();
    history.unshift(len);
  };
  for (let i = 0; i < size; i++) {
    const c = get(i);
    if (c === color) {
      run++;
      if (run === 5) score += 3;
      else if (run > 5) score++;
    } else {
      push(run);
      if (!color) score += finderRuns(history) * 40;
      color = c;
      run = 1;
    }
  }
  if (color) {
    push(run);
    run = 0;
  }
  push(run + size);
  return score + finderRuns(history) * 40;
}

/** ISO/IEC 18004 7.8.3: the four penalty rules that pick the mask; the lowest total wins. */
export function penalty(dark, size) {
  let score = 0;
  for (let y = 0; y < size; y++) score += lineScore((x) => dark[y * size + x], size);
  for (let x = 0; x < size; x++) score += lineScore((y) => dark[y * size + x], size);
  for (let y = 0; y < size - 1; y++)
    for (let x = 0; x < size - 1; x++) {
      const c = dark[y * size + x];
      if (c === dark[y * size + x + 1] && c === dark[(y + 1) * size + x] && c === dark[(y + 1) * size + x + 1]) score += 3;
    }
  let on = 0;
  for (const c of dark) on += c;
  const total = size * size;
  score += (Math.ceil(Math.abs(on * 20 - total * 10) / total) - 1) * 10;
  return score;
}

/**
 * Encodes bytes into the smallest version that fits at the given level. Returns null when even version 40 is too small.
 * `mask` forces one of the eight masks; left out, the mask with the lowest penalty is used.
 */
export function encodeBytes(bytes, { level = "M", mask = -1, minVersion = 1 } = {}) {
  if (!LEVELS.includes(level)) throw new RangeError(`unknown error correction level ${level}`);
  if (!(Number.isInteger(mask) && mask >= -1 && mask <= 7)) throw new RangeError(`mask must be -1 to 7, got ${mask}`);
  let version = versionFor(bytes.length, level);
  if (!version) return null;
  version = Math.max(version, minVersion);
  const codewords = withEcc(dataStream(bytes, version, level), version, level);
  const { size, dark, fixed } = template(version);
  placeData(dark, fixed, size, codewords);
  const pick = (m) => {
    const d = dark.slice();
    applyMask(d, fixed, size, m);
    drawFormat(d, fixed, size, formatBits(level, m));
    return d;
  };
  let best = mask;
  let modules = mask >= 0 ? pick(mask) : null;
  if (mask < 0) {
    let low = Infinity;
    for (let m = 0; m < 8; m++) {
      const d = pick(m);
      const p = penalty(d, size);
      if (p < low) [low, best, modules] = [p, m, d];
    }
  }
  return { version, level, mask: best, size, modules, bytes: bytes.length, capacity: byteCapacity(version, level) };
}

export const encodeText = (text, options) => encodeBytes(utf8(text), options);

/** True when the module at column x, row y is dark. */
export const isDark = (qr, x, y) => qr.modules[y * qr.size + x] === 1;

/** One SVG path for every dark module, joining runs along a row so a version 40 code stays small. */
export function svgPath(qr, border = 0) {
  const parts = [];
  for (let y = 0; y < qr.size; y++) {
    for (let x = 0; x < qr.size; x++) {
      if (!isDark(qr, x, y)) continue;
      let end = x;
      while (end + 1 < qr.size && isDark(qr, end + 1, y)) end++;
      parts.push(`M${x + border} ${y + border}h${end - x + 1}v1h-${end - x + 1}z`);
      x = end;
    }
  }
  return parts.join("");
}

/** A standalone SVG file: one unit per module, so it prints sharp at any size. */
export function toSvg(qr, { border = 4, dark = "#000000", light = "#ffffff", px = 0 } = {}) {
  const n = qr.size + border * 2;
  const dim = px ? ` width="${px}" height="${px}"` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}"${dim} shape-rendering="crispEdges"><rect width="${n}" height="${n}" fill="${light}"/><path fill="${dark}" d="${svgPath(qr, border)}"/></svg>\n`;
}
