#!/usr/bin/env node
// Verification for web/ui/qr.mjs. Run: node tools/qr-check.mjs   (exit code 1 on any failure)
//
// Built-in, always run:
//   * Published ISO/IEC 18004 data: format info (Annex C), version info (Annex D), alignment
//     centers (Annex E), data capacities (Table 7), and the Annex I "01234567" codewords.
//   * A reference matrix decoder, written separately from the encoder, reads every symbol back:
//     finder/timing/alignment patterns, dark module, both format and version copies, remainder
//     bits, Reed-Solomon syndromes of every block, padding, and the payload. It runs over all
//     40 versions x 4 ECC levels x 8 masks plus the app test strings.
//   * An independent penalty scorer confirms the automatic mask is the lowest-scoring one.
//   * qrSvg markup: attributes, a single path, and the path rasterized back equals the matrix.
// Independent tools, each skipped with a note when unavailable:
//   * segno: bit-for-bit matrices with forced version/ECC/mask, and its mask scorer reproduces
//     ours. zxing-cpp decodes PNG renders of the matrices.
//       python3 -m venv /tmp/qrvenv && /tmp/qrvenv/bin/pip install --only-binary=:all: segno zxing-cpp pillow
//       QR_PYTHON=/tmp/qrvenv/bin/python node tools/qr-check.mjs
//   * Headless Chrome renders qrSvg() output and decodes it with BarcodeDetector (Apple Vision
//     on macOS); those renders are fed to zxing-cpp too. QR_CHROME overrides the browser path.

import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { qrMatrix, qrSvg } from '../web/ui/qr.mjs';

const LEVELS = ['L', 'M', 'Q', 'H'];
const ALNUM = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:';
const PYTHON = process.env.QR_PYTHON || 'python3';
const CHROME = process.env.QR_CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

let failures = 0;
function report(label, ok, detail = '') {
  if (!ok) failures++;
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${label}${detail ? `: ${detail}` : ''}`);
}
const skip = (label, reason) => console.log(`skip  ${label}: ${reason}`);

// ---------------------------------------------------------------------------------------
// Published reference data (ISO/IEC 18004:2015)

// Annex C: the 15-bit format information (already XORed with 101010000010010), by level and mask.
const FORMAT_INFO = {
  L: ['111011111000100', '111001011110011', '111110110101010', '111100010011101', '110011000101111', '110001100011000', '110110001000001', '110100101110110'],
  M: ['101010000010010', '101000100100101', '101111001111100', '101101101001011', '100010111111001', '100000011001110', '100111110010111', '100101010100000'],
  Q: ['011010101011111', '011000001101000', '011111100110001', '011101000000110', '010010010110100', '010000110000011', '010111011011010', '010101111101101'],
  H: ['001011010001001', '001001110111110', '001110011100111', '001100111010000', '000011101100010', '000001001010101', '000110100001100', '000100000111011'],
};

// Annex D: 18-bit version information for versions 7..40.
const VERSION_INFO = [
  0x07c94, 0x085bc, 0x09a99, 0x0a4d3, 0x0bbf6, 0x0c762, 0x0d847, 0x0e60d, 0x0f928, 0x10b78, 0x1145d, 0x12a17,
  0x13532, 0x149a6, 0x15683, 0x168c9, 0x177ec, 0x18ec4, 0x191e1, 0x1afab, 0x1b08e, 0x1cc1a, 0x1d33f, 0x1ed75,
  0x1f250, 0x209d5, 0x216f0, 0x228ba, 0x2379f, 0x24b0b, 0x2542e, 0x26a64, 0x27541, 0x28c69,
];

// Annex E: alignment pattern center coordinates by version.
const ALIGNMENT = [null, [],
  [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50],
  [6, 30, 54], [6, 32, 58], [6, 34, 62], [6, 26, 46, 66], [6, 26, 48, 70], [6, 26, 50, 74], [6, 30, 54, 78],
  [6, 30, 56, 82], [6, 30, 58, 86], [6, 34, 62, 90], [6, 28, 50, 72, 94], [6, 26, 50, 74, 98],
  [6, 30, 54, 78, 102], [6, 28, 54, 80, 106], [6, 32, 58, 84, 110], [6, 30, 58, 86, 114], [6, 34, 62, 90, 118],
  [6, 26, 50, 74, 98, 122], [6, 30, 54, 78, 102, 126], [6, 26, 52, 78, 104, 130], [6, 30, 56, 82, 108, 134],
  [6, 34, 60, 86, 112, 138], [6, 30, 58, 86, 114, 142], [6, 34, 62, 90, 118, 146], [6, 30, 54, 78, 102, 126, 150],
  [6, 24, 50, 76, 102, 128, 154], [6, 28, 54, 80, 106, 132, 158], [6, 32, 58, 84, 110, 136, 162],
  [6, 26, 54, 82, 110, 138, 166], [6, 30, 58, 86, 114, 142, 170],
];

// Table 7: number of data codewords, and Table 9: number of error correction blocks.
const DATA_CODEWORDS = {
  L: [0, 19, 34, 55, 80, 108, 136, 156, 194, 232, 274, 324, 370, 428, 461, 523, 589, 647, 721, 795, 861, 932, 1006, 1094, 1174, 1276, 1370, 1468, 1531, 1631, 1735, 1843, 1955, 2071, 2191, 2306, 2434, 2566, 2702, 2812, 2956],
  M: [0, 16, 28, 44, 64, 86, 108, 124, 154, 182, 216, 254, 290, 334, 365, 415, 453, 507, 563, 627, 669, 714, 782, 860, 914, 1000, 1062, 1128, 1193, 1267, 1373, 1455, 1541, 1631, 1725, 1812, 1914, 1992, 2102, 2216, 2334],
  Q: [0, 13, 22, 34, 48, 62, 76, 88, 110, 132, 154, 180, 206, 244, 261, 295, 325, 367, 397, 445, 485, 512, 568, 614, 664, 718, 754, 808, 871, 911, 985, 1033, 1115, 1171, 1231, 1286, 1354, 1426, 1502, 1582, 1666],
  H: [0, 9, 16, 26, 36, 46, 60, 66, 86, 100, 122, 140, 158, 180, 197, 223, 253, 283, 313, 341, 385, 406, 442, 464, 514, 538, 596, 628, 661, 701, 745, 793, 845, 901, 961, 986, 1054, 1096, 1142, 1222, 1276],
};
const EC_BLOCKS = {
  L: [0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25],
  M: [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49],
  Q: [0, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34, 34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68],
  H: [0, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35, 37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81],
};

// Table 1: remainder bits left over after the last codeword.
const remainderBits = v => (v === 1 ? 0 : v <= 6 ? 7 : v <= 13 ? 0 : v <= 20 ? 3 : v <= 27 ? 4 : v <= 34 ? 3 : 0);

// Table 7 character capacities: [numeric, alphanumeric, byte] for versions 1 and 40.
const CAPACITY = {
  1: { L: [41, 25, 17], M: [34, 20, 14], Q: [27, 16, 11], H: [17, 10, 7] },
  40: { L: [7089, 4296, 2953], M: [5596, 3391, 2331], Q: [3993, 2420, 1663], H: [3057, 1852, 1273] },
};

// Final codewords of worked examples: ISO/IEC 18004 Annex I ("01234567", 1-M) and the
// thonky.com QR tutorial ("HELLO WORLD", 1-M and 1-Q).
const CODEWORD_VECTORS = [
  { text: '01234567', ecc: 'M', codewords: [0x10, 0x20, 0x0c, 0x56, 0x61, 0x80, 0xec, 0x11, 0xec, 0x11, 0xec, 0x11, 0xec, 0x11, 0xec, 0x11,
    0xa5, 0x24, 0xd4, 0xc1, 0xed, 0x36, 0xc7, 0x87, 0x2c, 0x55] },
  { text: 'HELLO WORLD', ecc: 'M', codewords: [32, 91, 11, 120, 209, 114, 220, 77, 67, 64, 236, 17, 236, 17, 236, 17,
    196, 35, 39, 119, 235, 215, 231, 226, 93, 23] },
  { text: 'HELLO WORLD', ecc: 'Q', codewords: [32, 91, 11, 120, 209, 114, 220, 77, 67, 64, 236, 17, 236,
    168, 72, 22, 82, 217, 54, 156, 0, 46, 15, 180, 122, 16] },
];

// ---------------------------------------------------------------------------------------
// Reference decoder: reads a module matrix (no image processing) and reports any deviation.

const MASK_CONDITIONS = [ // i = row, j = column, as written in the standard
  (i, j) => (i + j) % 2 === 0,
  i => i % 2 === 0,
  (i, j) => j % 3 === 0,
  (i, j) => (i + j) % 3 === 0,
  (i, j) => (Math.floor(i / 2) + Math.floor(j / 3)) % 2 === 0,
  (i, j) => ((i * j) % 2) + ((i * j) % 3) === 0,
  (i, j) => (((i * j) % 2) + ((i * j) % 3)) % 2 === 0,
  (i, j) => (((i * j) % 3) + ((i + j) % 2)) % 2 === 0,
];
const FINDER = ['1111111', '1000001', '1011101', '1011101', '1011101', '1000001', '1111111'];
const ALIGN = ['11111', '10001', '10101', '10001', '11111'];

// GF(256) multiply without tables (shift-and-add, reduced by 0x11D).
function gfMul(a, b) {
  let r = 0;
  for (; b; b >>= 1) {
    if (b & 1) r ^= a;
    a <<= 1;
    if (a & 0x100) a ^= 0x11d;
  }
  return r;
}

function decodeSymbol(modules) {
  const problems = [];
  const size = modules.length;
  const version = (size - 17) / 4;
  if (!Number.isInteger(version) || version < 1 || version > 40 || modules.some(row => row.length !== size)) {
    return { problems: [`bad dimensions ${size}`] };
  }
  const bit = (x, y) => (modules[y][x] ? 1 : 0);
  const read = coords => coords.reduce((acc, [x, y]) => acc * 2 + bit(x, y), 0); // first = MSB

  // Function regions as rectangles (finder+separator+format corners, timing lines, version blocks).
  const isFunction = Array.from({ length: size }, () => new Uint8Array(size));
  const region = (left, top, width, height) => {
    for (let y = top; y < top + height; y++) for (let x = left; x < left + width; x++) isFunction[y][x] = 1;
  };
  region(0, 0, 9, 9);
  region(size - 8, 0, 8, 9);
  region(0, size - 8, 9, 8);
  region(6, 9, 1, size - 17);
  region(9, 6, size - 17, 1);
  if (version >= 7) {
    region(size - 11, 0, 3, 6);
    region(0, size - 11, 6, 3);
  }

  for (const [fx, fy] of [[0, 0], [size - 7, 0], [0, size - 7]]) {
    for (let y = fy - 1; y <= fy + 7; y++) {
      for (let x = fx - 1; x <= fx + 7; x++) {
        if (x < 0 || y < 0 || x >= size || y >= size) continue;
        const inside = x >= fx && x < fx + 7 && y >= fy && y < fy + 7;
        if (bit(x, y) !== (inside ? Number(FINDER[y - fy][x - fx]) : 0)) problems.push(`finder/separator module ${x},${y}`);
      }
    }
  }
  for (let k = 8; k < size - 8; k++) {
    if (bit(k, 6) !== (k % 2 ? 0 : 1) || bit(6, k) !== (k % 2 ? 0 : 1)) problems.push(`timing module ${k}`);
  }
  const nearFinder = (x, y) => (x < 9 && y < 9) || (x >= size - 8 && y < 9) || (x < 9 && y >= size - 8);
  for (const cy of ALIGNMENT[version]) {
    for (const cx of ALIGNMENT[version]) {
      if (nearFinder(cx, cy)) continue;
      region(cx - 2, cy - 2, 5, 5);
      for (let dy = 0; dy < 5; dy++) {
        for (let dx = 0; dx < 5; dx++) {
          if (bit(cx - 2 + dx, cy - 2 + dy) !== Number(ALIGN[dy][dx])) problems.push(`alignment ${cx},${cy}`);
        }
      }
    }
  }
  if (!bit(8, size - 8)) problems.push('dark module is light');

  // Format information: two copies read MSB first, must be identical and a valid Annex C codeword.
  const nearCorner = [], split = [];
  for (let x = 0; x <= 5; x++) nearCorner.push([x, 8]);
  nearCorner.push([7, 8], [8, 8], [8, 7]);
  for (let y = 5; y >= 0; y--) nearCorner.push([8, y]);
  for (let y = size - 1; y >= size - 7; y--) split.push([8, y]);
  for (let x = size - 8; x < size; x++) split.push([x, 8]);
  const format = read(nearCorner);
  if (read(split) !== format) problems.push('format info copies differ');
  let ecc, mask;
  for (const level of LEVELS) {
    FORMAT_INFO[level].forEach((code, m) => {
      if (parseInt(code, 2) === format) [ecc, mask] = [level, m];
    });
  }
  if (ecc === undefined) return { problems: [...problems, `format info ${format.toString(2)} is not valid`] };

  if (version >= 7) {
    const topRight = [], bottomLeft = [];
    for (let y = 5; y >= 0; y--) for (let x = size - 9; x >= size - 11; x--) topRight.push([x, y]);
    for (let x = 5; x >= 0; x--) for (let y = size - 9; y >= size - 11; y--) bottomLeft.push([x, y]);
    const expected = VERSION_INFO[version - 7];
    if (read(topRight) !== expected) problems.push('top-right version info');
    if (read(bottomLeft) !== expected) problems.push('bottom-left version info');
  }

  // Data modules: column pairs from the right, alternating bottom-up and top-down, unmasked.
  const bits = [];
  let upward = true;
  for (let right = size - 1; right > 0; right -= 2) {
    if (right === 6) right--;
    for (let k = 0; k < size; k++) {
      const y = upward ? size - 1 - k : k;
      for (let x = right; x > right - 2; x--) {
        if (!isFunction[y][x]) bits.push(bit(x, y) ^ (MASK_CONDITIONS[mask](y, x) ? 1 : 0));
      }
    }
    upward = !upward;
  }
  const total = Math.floor(bits.length / 8);
  const leftover = bits.slice(total * 8);
  if (leftover.length !== remainderBits(version)) problems.push(`${leftover.length} remainder bits, expected ${remainderBits(version)}`);
  if (leftover.some(b => b)) problems.push('remainder bits are not zero');
  const codewords = [];
  for (let k = 0; k < total; k++) codewords.push(bits.slice(k * 8, k * 8 + 8).reduce((acc, b) => acc * 2 + b, 0));

  // De-interleave into blocks (Table 9) and check every block is a Reed-Solomon codeword.
  const blockCount = EC_BLOCKS[ecc][version];
  const eccPerBlock = (total - DATA_CODEWORDS[ecc][version]) / blockCount;
  if (!Number.isInteger(eccPerBlock)) return { problems: [...problems, 'codeword count does not match Table 7/9'] };
  const shortData = Math.floor(total / blockCount) - eccPerBlock;
  const longFrom = blockCount - (total % blockCount);
  const blocks = Array.from({ length: blockCount }, (_, b) => ({ length: shortData + (b >= longFrom ? 1 : 0), data: [], ecc: [] }));
  let next = 0;
  for (let i = 0; i <= shortData; i++) for (const block of blocks) if (i < block.length) block.data.push(codewords[next++]);
  for (let i = 0; i < eccPerBlock; i++) for (const block of blocks) block.ecc.push(codewords[next++]);
  blocks.forEach((block, b) => {
    const word = [...block.data, ...block.ecc];
    for (let j = 0, root = 1; j < eccPerBlock; j++, root = gfMul(root, 2)) {
      if (word.reduce((s, c) => gfMul(s, root) ^ c, 0) !== 0) {
        problems.push(`block ${b}: Reed-Solomon syndrome S${j} is not zero`);
        break;
      }
    }
  });

  // Parse segments, then require the terminator, zero fill and EC/11 pad codewords.
  const stream = blocks.flatMap(block => block.data).flatMap(byte => [7, 6, 5, 4, 3, 2, 1, 0].map(s => (byte >> s) & 1));
  let pos = 0;
  const take = n => {
    let v = 0;
    for (let i = 0; i < n; i++) v = v * 2 + (stream[pos++] ?? 0);
    return v;
  };
  const countBits = widths => widths[version <= 9 ? 0 : version <= 26 ? 1 : 2];
  const modes = [];
  let text = '';
  while (stream.length - pos >= 4) {
    const indicator = take(4);
    if (indicator === 0) break;
    if (indicator === 0b0001) {
      modes.push('numeric');
      let n = take(countBits([10, 12, 14]));
      for (; n >= 3; n -= 3) text += String(take(10)).padStart(3, '0');
      if (n === 2) text += String(take(7)).padStart(2, '0');
      if (n === 1) text += String(take(4));
    } else if (indicator === 0b0010) {
      modes.push('alphanumeric');
      let n = take(countBits([9, 11, 13]));
      for (; n >= 2; n -= 2) {
        const v = take(11);
        text += ALNUM[Math.floor(v / 45)] + ALNUM[v % 45];
      }
      if (n === 1) text += ALNUM[take(6)];
    } else if (indicator === 0b0100) {
      modes.push('byte');
      const n = take(countBits([8, 16, 16]));
      const bytes = Uint8Array.from({ length: n }, () => take(8));
      try {
        text += new TextDecoder('utf-8', { fatal: true }).decode(bytes);
      } catch {
        problems.push('byte segment is not valid UTF-8');
      }
    } else {
      problems.push(`unexpected mode indicator ${indicator}`);
      break;
    }
    if (pos > stream.length) problems.push('segment runs past the data codewords');
  }
  while (pos < stream.length && pos % 8) if (take(1)) problems.push('non-zero bit after the terminator');
  for (let p = 0; pos < stream.length; p++) {
    if (take(8) !== (p % 2 ? 0x11 : 0xec)) {
      problems.push('pad codewords are not EC 11 EC ...');
      break;
    }
  }
  return { version, ecc, mask, modes, text, codewords, problems };
}

// ---------------------------------------------------------------------------------------
// Test inputs

const TEXTS = [
  'A',
  'http://192.168.1.23:8082/join?code=7F3K2Q',
  'http://10.0.0.5:8082/join?code=AB12CD',
  'http://172.16.254.100:8082/join?code=ZZ9Y8X',
  'http://192.168.1.23:8082/join?code=7F3K2Q&host=river-lab-macbook-pro.local&table=main&seat=6&buyin=200&blinds=1-2',
  'http://192.168.100.200:8082/join?code=7F3K2Q&name=%E5%B0%8F%E6%98%8E&seat=6&buyin=200&blinds=1-2&t=1764100000',
  '加入朋友的房间',
  'http://192.168.1.23:8082/join?code=7F3K2Q#加入朋友的房间',
  'River Lab ♠♥♦♣ 🂡 ünïcødé',
  'HTTP://192.168.1.23:8082/JOIN/7F3K2Q',
  'HELLO WORLD',
  '01234567',
  '',
];

// Deterministic filler text of `n` characters that must use `mode`.
function fillerText(mode, n, seed) {
  const pool = mode === 'numeric' ? '0123456789' : mode === 'alphanumeric' ? ALNUM : 'abcdefghijklmnopqrstuvwxyz0123456789:/?&=.-_%ABCXYZ';
  let s = mode === 'numeric' ? '' : mode === 'alphanumeric' ? 'R' : 'h';
  for (let x = seed >>> 0; s.length < n;) {
    x = (Math.imul(x, 1103515245) + 12345) >>> 0;
    s += pool[(x >>> 16) % pool.length];
  }
  return s.slice(0, n);
}

// Characters of `mode` that fit in `version` at `ecc`, computed from Table 7 data codewords.
function capacityOf(mode, version, ecc) {
  const widths = { numeric: [10, 12, 14], alphanumeric: [9, 11, 13], byte: [8, 16, 16] }[mode];
  const free = DATA_CODEWORDS[ecc][version] * 8 - 4 - widths[version <= 9 ? 0 : version <= 26 ? 1 : 2];
  if (mode === 'numeric') return Math.floor(free / 10) * 3 + (free % 10 >= 7 ? 2 : free % 10 >= 4 ? 1 : 0);
  if (mode === 'alphanumeric') return Math.floor(free / 11) * 2 + (free % 11 >= 6 ? 1 : 0);
  return Math.floor(free / 8);
}

// Is the bit stream already byte-aligned after the terminator (with room left for pad bytes)?
function alignedBeforePadding(text, mode, version, ecc) {
  const n = mode === 'byte' ? new TextEncoder().encode(text).length : text.length;
  const payload = mode === 'numeric' ? Math.floor(n / 3) * 10 + [0, 4, 7][n % 3]
    : mode === 'alphanumeric' ? Math.floor(n / 2) * 11 + (n % 2) * 6 : n * 8;
  const widths = { numeric: [10, 12, 14], alphanumeric: [9, 11, 13], byte: [8, 16, 16] }[mode];
  const used = 4 + widths[version <= 9 ? 0 : version <= 26 ? 1 : 2] + payload;
  const capacity = DATA_CODEWORDS[ecc][version] * 8;
  const end = used + Math.min(4, capacity - used);
  return end % 8 === 0 && end < capacity;
}

const rowsOf = qr => qr.modules.map(row => row.map(b => (b ? '1' : '0')).join(''));

// Independent penalty scorer (ISO/IEC 18004 7.8.3) for a finished symbol given as '0'/'1' rows.
// Rule 3 counts every 1011101 with 4 light modules on either side (the edge counts as light);
// with segnoStyle the search resumes 7 modules after a counted pattern, as segno does, which
// misses patterns overlapping it (e.g. 1011101011101 followed by 0000).
function penaltyScore(rows, segnoStyle = false) {
  const n = rows.length;
  const cols = rows.map((_, x) => rows.map(row => row[x]).join(''));
  let score = 0;
  for (const line of [...rows, ...cols]) {
    for (const run of line.match(/0+|1+/g)) if (run.length >= 5) score += run.length - 2;
    for (let i = line.indexOf('1011101'); i !== -1;) {
      const counted = !line.slice(Math.max(i - 4, 0), i).includes('1') || !line.slice(i + 7, i + 11).includes('1');
      if (counted) score += 40;
      i = line.indexOf('1011101', i + (counted && segnoStyle ? 7 : 1));
    }
  }
  let dark = 0;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      dark += Number(rows[y][x]);
      if (x + 1 < n && y + 1 < n && rows[y][x] === rows[y][x + 1] && rows[y][x] === rows[y + 1][x] && rows[y][x] === rows[y + 1][x + 1]) score += 3;
    }
  }
  return score + 10 * Math.floor((Math.abs(dark * 2 - n * n) * 10) / (n * n));
}

// ---------------------------------------------------------------------------------------
// Built-in checks

const symbols = []; // { id, text, qr } for the external comparisons

// Every version x level x mask, near or at full capacity, cycling through the three modes.
let sweepOk = 0;
const sweepFailures = [];
for (let version = 1; version <= 40; version++) {
  for (const ecc of LEVELS) {
    for (let mask = 0; mask < 8; mask++) {
      const mode = ['byte', 'alphanumeric', 'numeric'][(version + mask) % 3];
      const text = fillerText(mode, capacityOf(mode, version, ecc) - ((version * 7 + mask) % 4), version * 64 + mask);
      const qr = qrMatrix(text, { ecc, minVersion: version, maxVersion: version, mask });
      const d = decodeSymbol(qr.modules);
      const ok = qr.version === version && qr.mode === mode && d.problems.length === 0 &&
        d.version === version && d.ecc === ecc && d.mask === mask && d.text === text;
      if (ok) sweepOk++;
      else sweepFailures.push(`${version}-${ecc} mask ${mask} ${mode}: ${d.problems.slice(0, 3).join('; ') || 'payload/header mismatch'}`);
      symbols.push({ id: `sweep ${version}-${ecc} m${mask}`, text, qr });
    }
  }
}
report('reference decoder, versions 1-40 x L/M/Q/H x masks 0-7', sweepFailures.length === 0,
  `${sweepOk}/1280 symbols decode cleanly${sweepFailures.length ? `; first: ${sweepFailures[0]}` : ''}`);

// App strings at every level with automatic version and mask.
const autoCases = [];
const autoFailures = [];
for (const text of TEXTS) {
  for (const ecc of LEVELS) {
    const qr = qrMatrix(text, { ecc });
    const d = decodeSymbol(qr.modules);
    if (d.problems.length || d.text !== text || d.ecc !== ecc || d.mask !== qr.mask || d.version !== qr.version) {
      autoFailures.push(`${JSON.stringify(text.slice(0, 24))} ${ecc}: ${d.problems.slice(0, 3).join('; ') || 'mismatch'}`);
    }
    autoCases.push({ text, ecc, qr });
    symbols.push({ id: `text ${JSON.stringify(text.slice(0, 30))} ${ecc}`, text, qr });
  }
}
report('reference decoder, app strings x L/M/Q/H (auto version/mask)', autoFailures.length === 0,
  `${autoCases.length - autoFailures.length}/${autoCases.length}${autoFailures.length ? `; first: ${autoFailures[0]}` : ''}`);

{
  const versions = autoCases.map(c => c.qr.version);
  report('versions on both sides of 7 covered by app strings', Math.min(...versions) < 7 && Math.max(...versions) >= 7,
    `versions ${[...new Set(versions)].sort((a, b) => a - b).join(', ')}`);
}

// Automatic mask = lowest penalty (ties: lowest index) among the 8 finished candidates, scored
// independently. App strings plus one filler symbol per version at ECC M.
const maskCases = [...autoCases];
for (let version = 1; version <= 40; version++) {
  const text = fillerText('byte', Math.ceil(capacityOf('byte', version, 'M') * 0.9), version);
  maskCases.push({ text, ecc: 'M', qr: qrMatrix(text, { ecc: 'M', minVersion: version }) });
}
for (const c of maskCases) {
  c.candidates = Array.from({ length: 8 }, (_, mask) => rowsOf(qrMatrix(c.text, { ecc: c.ecc, minVersion: c.qr.version, mask })));
}
{
  const bad = maskCases.filter(c => {
    const scores = c.candidates.map(rows => penaltyScore(rows));
    return scores.indexOf(Math.min(...scores)) !== c.qr.mask || c.candidates[c.qr.mask].join() !== rowsOf(c.qr).join();
  });
  report('automatic mask is the minimum of an independent 4-rule penalty scorer', bad.length === 0,
    `${maskCases.length - bad.length}/${maskCases.length} symbols (v1-40)${bad.length ? `; first: v${bad[0].qr.version}-${bad[0].ecc}` : ''}`);
}

// Published vectors: format info for all 32 level/mask pairs, version info for v7-40.
{
  let bad = 0;
  for (const ecc of LEVELS) {
    for (let mask = 0; mask < 8; mask++) {
      const d = decodeSymbol(qrMatrix('RIVER LAB', { ecc, mask }).modules);
      if (d.problems.length || d.ecc !== ecc || d.mask !== mask) bad++;
    }
  }
  report('format info matches Annex C (32 level/mask pairs, both copies)', bad === 0, bad ? `${bad} wrong` : '');
}
{
  const bad = [];
  for (let v = 7; v <= 40; v++) if (decodeSymbol(qrMatrix('x', { minVersion: v }).modules).problems.length) bad.push(v);
  report('version info matches Annex D (v7-40, both blocks); alignment centers match Annex E (v2-40)', bad.length === 0, bad.join(', '));
}
for (const vector of CODEWORD_VECTORS) {
  const d = decodeSymbol(qrMatrix(vector.text, { ecc: vector.ecc }).modules);
  report(`codewords for "${vector.text}" 1-${vector.ecc} match the published example`,
    d.version === 1 && JSON.stringify(d.codewords) === JSON.stringify(vector.codewords));
}
{
  const bad = [];
  for (const [version, table] of Object.entries(CAPACITY)) {
    for (const ecc of LEVELS) {
      ['numeric', 'alphanumeric', 'byte'].forEach((mode, k) => {
        const n = table[ecc][k];
        const full = qrMatrix(fillerText(mode, n, 7), { ecc });
        if (full.version !== Number(version) || full.mode !== mode) bad.push(`${mode} ${n} @${version}-${ecc}`);
        let over;
        try {
          over = qrMatrix(fillerText(mode, n + 1, 7), { ecc }).version;
        } catch (e) {
          over = e instanceof Error && /does not fit/.test(e.message) && e.message.includes(`at most ${n}`) ? 'threw' : String(e);
        }
        if (over !== (version === '1' ? 2 : 'threw')) bad.push(`${mode} ${n + 1} @${version}-${ecc} -> ${over}`);
      });
    }
  }
  report('Table 7 capacities at v1 and v40 (fits exactly; one more overflows or throws)', bad.length === 0, bad.slice(0, 3).join('; '));
}

// Errors and options.
{
  const throws = (fn, type, pattern) => {
    try {
      fn();
      return false;
    } catch (e) {
      return e instanceof type && pattern.test(e.message);
    }
  };
  const url = TEXTS[1];
  const results = [
    throws(() => qrMatrix('x'.repeat(2954), { ecc: 'L' }), Error, /does not fit.*2954 bytes.*version 40.*at most 2953/),
    throws(() => qrMatrix(url, { maxVersion: 2 }), Error, /does not fit/),
    throws(() => qrMatrix(url, { ecc: 'X' }), RangeError, /ecc/),
    throws(() => qrMatrix(url, { minVersion: 5, maxVersion: 4 }), RangeError, /minVersion/),
    throws(() => qrMatrix(url, { mask: 8 }), RangeError, /mask/),
    throws(() => qrMatrix(42), TypeError, /string/),
    throws(() => qrSvg(url, { margin: -1 }), RangeError, /margin/),
    qrMatrix(url, { ecc: 'q' }).ecc === 'Q',
    qrMatrix('A', { minVersion: 12 }).version === 12,
    JSON.stringify(qrMatrix(url)) === JSON.stringify(qrMatrix(url)),
  ];
  report('errors and options (too long, bad ecc/versions/mask/text/margin, lowercase ecc, minVersion)',
    results.every(Boolean), results.map((ok, i) => (ok ? '' : `#${i}`)).filter(Boolean).join(' '));
}

// SVG markup: attributes, one path, and the path rasterized back equals the module matrix.
function checkSvg(svg, text, { ecc = 'M', margin = 4, size = 220, dark = '#0b0f0e', light = '#ffffff', title = '' } = {}) {
  const qr = qrMatrix(text, { ecc });
  const n = qr.size + margin * 2;
  const problems = [];
  const head = svg.match(/^<svg ([^>]*)>/)?.[1] ?? '';
  for (const attr of ['xmlns="http://www.w3.org/2000/svg"', `viewBox="0 0 ${n} ${n}"`, `width="${size}"`, `height="${size}"`, 'shape-rendering="crispEdges"']) {
    if (!head.includes(attr)) problems.push(`missing ${attr}`);
  }
  if (!svg.endsWith('</svg>')) problems.push('not closed');
  if ((svg.match(/<path /g) ?? []).length !== 1) problems.push('not exactly one path');
  const rect = svg.match(/<rect ([^>]*)\/>/);
  if (light === 'transparent' ? rect : !rect || !rect[1].includes(`width="${n}" height="${n}" fill="${light}"`)) problems.push('background rect');
  if (!svg.includes(`fill="${dark}"/></svg>`)) problems.push('path fill');
  if (title && !svg.startsWith(`<svg ${head}><title>`)) problems.push('title is not the first child');
  const d = svg.match(/<path d="([^"]*)" fill="([^"]*)"\/>/);
  if (!d) return [...problems, 'no path data'];
  const grid = Array.from({ length: n }, () => new Array(n).fill(false));
  let consumed = 0;
  for (const m of d[1].matchAll(/M(\d+) (\d+)h(\d+)v1h-(\d+)z/g)) {
    const [x, y, w, back] = m.slice(1).map(Number);
    if (w !== back) problems.push('run is not closed');
    for (let k = 0; k < w; k++) grid[y][x + k] = true;
    consumed += m[0].length;
  }
  if (consumed !== d[1].length) problems.push('unparsed path data');
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const inside = x >= margin && y >= margin && x < margin + qr.size && y < margin + qr.size;
      if (grid[y][x] !== (inside && qr.modules[y - margin][x - margin])) {
        problems.push(`path differs from matrix at ${x},${y}`);
        return problems;
      }
    }
  }
  return problems;
}
{
  const escape = s => s.replace(/&/g, '&#38;').replace(/</g, '&#60;').replace(/>/g, '&#62;').replace(/"/g, '&#34;').replace(/'/g, '&#39;');
  const cases = [
    [TEXTS[1], {}],
    [TEXTS[4], { ecc: 'H', margin: 2, size: 320 }],
    [TEXTS[6], { light: 'transparent', dark: '#123456' }],
    [TEXTS[1], { margin: 0, size: '100%', title: 'Join <River Lab> & "friends"' }],
  ];
  const problems = cases.flatMap(([text, opts]) => checkSvg(qrSvg(text, opts), text, opts));
  const titled = qrSvg(TEXTS[1], { title: 'Join <River Lab> & "friends"' });
  if (!titled.includes(`<title>${escape('Join <River Lab> & "friends"')}</title>`)) problems.push('title not escaped');
  if (!qrSvg(TEXTS[1], { dark: '#123456' }).includes('fill="#123456"')) problems.push('dark color');
  report('qrSvg markup (attributes, one path, raster equals matrix, rect/transparent, title escaping)', problems.length === 0, problems.slice(0, 3).join('; '));
}

// ---------------------------------------------------------------------------------------
// Independent tools

const work = mkdtempSync(join(existsSync('/tmp') ? '/tmp' : tmpdir(), 'qr-check-'));
const decodable = TEXTS.filter(t => t !== ''); // an empty payload is skipped by image decoders

// Headless Chrome: decode qrSvg() output with BarcodeDetector, keep the canvases for zxing-cpp.
async function detectInPage(items) {
  const detector = new BarcodeDetector({ formats: ['qr_code'] });
  const out = [];
  for (const item of items) {
    const url = URL.createObjectURL(new Blob([item.svg], { type: 'image/svg+xml' }));
    const img = new Image();
    img.src = url;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = item.px;
    const g = canvas.getContext('2d');
    g.fillStyle = '#ffffff'; // page background behind transparent codes
    g.fillRect(0, 0, item.px, item.px);
    g.drawImage(img, 0, 0, item.px, item.px);
    URL.revokeObjectURL(url);
    const found = await detector.detect(canvas);
    out.push({ id: item.id, values: found.map(f => f.rawValue), png: canvas.toDataURL('image/png') });
  }
  return out;
}

async function runChrome(items) {
  // BarcodeDetector needs a secure context; a local file page is one, about:blank is not.
  // --no-sandbox lets Chrome start inside other sandboxes; it only loads content generated here.
  const page = join(work, 'detect.html');
  writeFileSync(page, '<!doctype html><title>qr-check</title>');
  const proc = spawn(CHROME, ['--headless=new', '--no-sandbox', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
    `--user-data-dir=${join(work, 'chrome-profile')}`, '--remote-debugging-port=0', pathToFileURL(page).href], { stdio: ['ignore', 'ignore', 'pipe'] });
  try {
    const endpoint = await new Promise((resolve, reject) => {
      let log = '';
      const timer = setTimeout(() => reject(new Error('Chrome did not start')), 30000);
      proc.on('error', reject);
      proc.on('exit', code => reject(new Error(`Chrome exited with ${code}`)));
      proc.stderr.on('data', chunk => {
        log += chunk;
        const m = log.match(/DevTools listening on (ws:\/\/\S+)/);
        if (m) {
          clearTimeout(timer);
          resolve(new URL(m[1]));
        }
      });
    });
    const base = `http://127.0.0.1:${endpoint.port}`;
    const browser = (await (await fetch(`${base}/json/version`)).json()).Browser;
    const page = (await (await fetch(`${base}/json/list`)).json()).find(t => t.type === 'page');
    const ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => Object.assign(ws, { onopen: resolve, onerror: reject }));
    const reply = await new Promise(resolve => {
      ws.onmessage = e => {
        const message = JSON.parse(e.data);
        if (message.id === 1) resolve(message);
      };
      ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate',
        params: { expression: `(${detectInPage})(${JSON.stringify(items)})`, awaitPromise: true, returnByValue: true } }));
    });
    ws.close();
    if (reply.result?.exceptionDetails) throw new Error(reply.result.exceptionDetails.exception?.description ?? 'page error');
    return { browser, results: reply.result.result.value };
  } finally {
    if (proc.exitCode === null && proc.signalCode === null) {
      const exited = new Promise(resolve => proc.once('exit', resolve));
      proc.kill();
      await exited;
    }
  }
}

const chromePngs = [];
if (typeof WebSocket === 'undefined') {
  skip('Chrome BarcodeDetector', 'needs Node 22+ (global WebSocket)');
} else if (!existsSync(CHROME)) {
  skip('Chrome BarcodeDetector', `no browser at ${CHROME} (set QR_CHROME)`);
} else {
  const variants = [
    { label: 'default 220px' },
    { label: 'transparent, custom colors, margin 2', opts: { light: 'transparent', dark: '#1f3d2b', margin: 2 } },
  ];
  const items = [];
  for (const text of decodable) {
    for (const ecc of LEVELS) {
      for (const [k, variant] of variants.entries()) {
        if (k > 0 && ecc !== 'M') continue;
        const opts = { ecc, ...variant.opts };
        const id = `svg #${items.length} ${JSON.stringify(text.slice(0, 30))} ${ecc} ${variant.label}`;
        items.push({ id, text, svg: qrSvg(text, opts), px: 220 });
      }
    }
  }
  try {
    const { browser, results } = await runChrome(items.map(({ id, svg, px }) => ({ id, svg, px })));
    const bad = results.filter((r, k) => r.values.length !== 1 || r.values[0] !== items[k].text);
    report(`${browser} BarcodeDetector decodes qrSvg() output at 220px`, bad.length === 0,
      `${results.length - bad.length}/${items.length}${bad.length ? `; first: ${bad[0].id} -> ${JSON.stringify(bad[0].values)}` : ''}`);
    results.forEach((r, k) => {
      const file = join(work, `chrome-${k}.png`);
      writeFileSync(file, Buffer.from(r.png.split(',')[1], 'base64'));
      chromePngs.push({ id: r.id, png: file, text: items[k].text });
    });
  } catch (e) {
    report('Chrome BarcodeDetector', false, e.message);
  }
}

// Python: segno (bit-for-bit, penalty scorer) and zxing-cpp (image decoding).
const PYTHON_CHECK = String.raw`
import json, sys
job = json.load(open(sys.argv[1]))
out = {}
try:
    import segno, segno.encoder as enc
except ImportError as e:
    segno = None
    out['segno_error'] = str(e)
if segno:
    out['segno_version'] = segno.__version__
    def compare(case):
        try:
            q = segno.make_qr(case['text'], error=case['ecc'], version=case['version'], mode=case['mode'], mask=case['mask'],
                              encoding='utf-8' if case['mode'] == 'byte' else None, boost_error=False)
            return [''.join(map(str, row)) for row in q.matrix] == case['rows']
        except Exception as e:
            return 'error: %s' % e
    out['unpatched'] = [compare(c) for c in job['symbols']]
    # segno appends 8 - len % 8 zero bits, i.e. a whole 0x00 codeword when the stream is already
    # byte-aligned; ISO/IEC 18004 7.4.10 pads only up to a codeword boundary. Patch that one step.
    original = enc.write_padding_bits
    enc.write_padding_bits = lambda buff, version, length: original(buff, version, length) if length % 8 else None
    out['patched'] = [compare(c) for c in job['symbols']]
    out['scores'] = [[enc.evaluate_mask([bytearray(int(b) for b in row) for row in rows], len(rows), len(rows))
                      for rows in item] for item in job['penalty']]
try:
    import zxingcpp
    from PIL import Image
    from importlib.metadata import version as dist_version
except ImportError as e:
    zxingcpp = None
    out['zxing_error'] = str(e)
if zxingcpp:
    out['zxing_version'] = dist_version('zxing-cpp')
    nearest = getattr(Image, 'Resampling', Image).NEAREST
    def render(rows, scale=4, border=4):
        n = len(rows)
        w = n + 2 * border
        px = bytearray(b'\xff' * (w * w))
        for y, row in enumerate(rows):
            px[(y + border) * w + border:(y + border) * w + border + n] = bytes(0 if c == '1' else 255 for c in row)
        return Image.frombytes('L', (w, w), bytes(px)).resize((w * scale, w * scale), nearest)
    def decode(img):
        return [{'bytes': r.bytes.hex(), 'ec': r.ec_level} for r in zxingcpp.read_barcodes(img, formats=zxingcpp.BarcodeFormat.QRCode)]
    out['zxing'] = [decode(render(s['rows'])) if s['text'] else [] for s in job['symbols']]
    out['zxing_png'] = [decode(Image.open(path).convert('L')) for path in job['pngs']]
print(json.dumps(out))
`;

{
  const probe = spawnSync(PYTHON, ['-I', '-c', 'import sys; print(sys.version.split()[0])'], { encoding: 'utf8' });
  if (probe.status !== 0) {
    skip('segno / zxing-cpp', `no Python at ${PYTHON} (set QR_PYTHON)`);
  } else {
    const segnoCases = symbols.map(({ text, qr }) => ({ text, ecc: qr.ecc, version: qr.version, mask: qr.mask, mode: qr.mode, rows: rowsOf(qr) }));
    const jobFile = join(work, 'job.json');
    writeFileSync(jobFile, JSON.stringify({ symbols: segnoCases, penalty: maskCases.map(c => c.candidates), pngs: chromePngs.map(p => p.png) }));
    const run = spawnSync(PYTHON, ['-I', '-c', PYTHON_CHECK, jobFile], { encoding: 'utf8', maxBuffer: 1 << 28 });
    if (run.status !== 0) {
      report('Python cross-check', false, run.stderr.trim().split('\n').pop());
    } else {
      const out = JSON.parse(run.stdout);
      if (out.segno_error) {
        skip('segno', `${out.segno_error} (pip install segno)`);
      } else {
        const patchedBad = segnoCases.filter((_, k) => out.patched[k] !== true);
        report(`segno ${out.segno_version}: identical matrices with forced version/ECC/mask (padding step patched to the spec)`,
          patchedBad.length === 0, `${segnoCases.length - patchedBad.length}/${segnoCases.length}${patchedBad.length ? `; first: v${patchedBad[0].version}-${patchedBad[0].ecc} m${patchedBad[0].mask}` : ''}`);
        let alignedDiffs = 0;
        const unexplained = [];
        segnoCases.forEach((c, k) => {
          if (out.unpatched[k] === true) return;
          if (alignedBeforePadding(c.text, c.mode, c.version, c.ecc)) alignedDiffs++;
          else unexplained.push(`v${c.version}-${c.ecc} m${c.mask} ${c.mode}: ${out.unpatched[k]}`);
        });
        report(`segno ${out.segno_version} unpatched: every difference is its extra 0x00 codeword on byte-aligned streams`,
          unexplained.length === 0, `${segnoCases.length - alignedDiffs - unexplained.length} identical, ${alignedDiffs} byte-aligned${unexplained.length ? `, unexplained: ${unexplained[0]}` : ''}`);
        const scored = maskCases.flatMap((c, k) => c.candidates.map((rows, mask) => ({ c, mask, ours: penaltyScore(rows, true), segno: out.scores[k][mask] })));
        const differ = scored.filter(s => s.ours !== s.segno);
        report(`segno ${out.segno_version} evaluate_mask equals our scorer (with segno's rule-3 skip-ahead) on every candidate`, differ.length === 0,
          `${scored.length - differ.length}/${scored.length}${differ.length ? `; first: v${differ[0].c.qr.version}-${differ[0].c.ecc} mask ${differ[0].mask} ours ${differ[0].ours} segno ${differ[0].segno}` : ''}`);
        const skipAffected = maskCases.filter(c => c.candidates.some(rows => penaltyScore(rows, true) !== penaltyScore(rows)));
        console.log(`      (segno's skip-ahead changes a candidate score in ${skipAffected.length}/${maskCases.length} symbols; segno scores before format info is drawn, so its own auto mask can differ)`);
      }
      if (out.zxing_error) {
        skip('zxing-cpp', `${out.zxing_error} (pip install zxing-cpp pillow)`);
      } else {
        const hex = text => Buffer.from(text, 'utf8').toString('hex');
        const decodedAs = (found, text, ecc) => found.length === 1 && found[0].bytes === hex(text) && (!ecc || found[0].ec === ecc);
        const matrixCases = symbols.map((s, k) => ({ ...s, found: out.zxing[k] })).filter(s => s.text !== '');
        const matrixBad = matrixCases.filter(s => !decodedAs(s.found, s.text, s.qr.ecc));
        report(`zxing-cpp ${out.zxing_version} decodes PNG renders of the matrices (payload bytes and ECC level)`, matrixBad.length === 0,
          `${matrixCases.length - matrixBad.length}/${matrixCases.length}${matrixBad.length ? `; first: ${matrixBad[0].id}` : ''}`);
        if (chromePngs.length) {
          const pngBad = chromePngs.filter((p, k) => !decodedAs(out.zxing_png[k], p.text));
          report(`zxing-cpp ${out.zxing_version} decodes the Chrome-rendered qrSvg() canvases`, pngBad.length === 0,
            `${chromePngs.length - pngBad.length}/${chromePngs.length}${pngBad.length ? `; first: ${pngBad[0].id}` : ''}`);
        }
      }
    }
  }
}

try {
  rmSync(work, { recursive: true, force: true });
} catch {
  console.log(`note: could not remove ${work}`);
}

const typical = qrMatrix(TEXTS[1]);
console.log(`\n${JSON.stringify(TEXTS[1])} (${TEXTS[1].length} chars) at ECC M -> version ${typical.version}, ${typical.size}x${typical.size} modules, mask ${typical.mask}, ${typical.mode} mode`);
console.log(failures ? `\n${failures} check(s) FAILED` : '\nall checks passed');
process.exit(failures ? 1 : 0);
