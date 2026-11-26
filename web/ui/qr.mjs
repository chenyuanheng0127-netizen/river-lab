// QR code generator (ISO/IEC 18004, model 2) for the LAN join link. Pure ES module, no
// dependencies, runs in browsers and Node.
//
//   qrMatrix(text, { ecc, minVersion, maxVersion, mask })
//     -> { version, size, ecc, mask, mode, modules }      modules[row][col], true = dark
//   qrSvg(text, { ecc, margin, size, dark, light, title }) -> SVG markup
//
// The text is encoded as one segment: numeric or alphanumeric mode when every character
// allows it, otherwise byte mode carrying UTF-8 (no ECI header, which is what phone
// cameras expect). The smallest version that fits is chosen; the mask with the lowest
// penalty score is applied unless `mask` (0-7) forces one.
//
// Verified by tools/qr-check.mjs (reference decoder, segno, zxing-cpp, Chrome BarcodeDetector).

const ECC_INDEX = { L: 0, M: 1, Q: 2, H: 3 };
const ECC_FORMAT_BITS = [0b01, 0b00, 0b11, 0b10]; // L, M, Q, H as written in the format info

// ISO/IEC 18004 Table 9, indexed [ecc][version] (index 0 unused).
const ECC_CODEWORDS_PER_BLOCK = [
  [0, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
  [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28],
  [0, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30, 28, 30, 30, 30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
  [0, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
];
const ECC_BLOCKS = [
  [0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25],
  [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49],
  [0, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34, 34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68],
  [0, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35, 37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81],
];

// Mode indicator and character-count bits for versions 1-9, 10-26 and 27-40.
const MODES = {
  numeric: { indicator: 0b0001, countBits: [10, 12, 14] },
  alphanumeric: { indicator: 0b0010, countBits: [9, 11, 13] },
  byte: { indicator: 0b0100, countBits: [8, 16, 16] },
};
const ALPHANUMERIC = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:';

// Data mask conditions (x = column, y = row); a module is inverted where the condition holds.
const MASKS = [
  (x, y) => (x + y) % 2 === 0,
  (x, y) => y % 2 === 0,
  (x, y) => x % 3 === 0,
  (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
  (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
  (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
];

// GF(256) with the QR primitive polynomial x^8 + x^4 + x^3 + x^2 + 1 (0x11D), generator α = 2.
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
for (let i = 0, x = 1; i < 255; i++) {
  GF_EXP[i] = x;
  GF_LOG[x] = i;
  x = x & 0x80 ? (x << 1) ^ 0x11d : x << 1;
}
for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];

const gfMul = (a, b) => (a && b ? GF_EXP[GF_LOG[a] + GF_LOG[b]] : 0);

export function qrMatrix(text, { ecc = 'M', minVersion = 1, maxVersion = 40, mask = -1 } = {}) {
  if (typeof text !== 'string') throw new TypeError('qrMatrix: text must be a string');
  const level = ECC_INDEX[String(ecc).toUpperCase()];
  if (level === undefined) throw new RangeError(`qrMatrix: ecc must be L, M, Q or H (got ${ecc})`);
  const isVersion = v => Number.isInteger(v) && v >= 1 && v <= 40;
  if (!isVersion(minVersion) || !isVersion(maxVersion) || minVersion > maxVersion) {
    throw new RangeError(`qrMatrix: need 1 <= minVersion <= maxVersion <= 40 (got ${minVersion}..${maxVersion})`);
  }
  if (mask !== -1 && !(Number.isInteger(mask) && mask >= 0 && mask <= 7)) {
    throw new RangeError(`qrMatrix: mask must be 0-7, or -1 for automatic (got ${mask})`);
  }

  const segment = makeSegment(text);
  let version = minVersion;
  while (segmentBits(segment, version) > dataCodewords(version, level) * 8) {
    if (++version > maxVersion) throw new Error(tooLongMessage(segment, maxVersion, level));
  }

  const codewords = addErrorCorrection(encodeData(segment, version, level), version, level);
  const { size, modules, reserved } = drawFunctionPatterns(version);
  placeCodewords(modules, reserved, size, codewords);

  let best = null;
  for (const m of mask === -1 ? [0, 1, 2, 3, 4, 5, 6, 7] : [mask]) {
    const grid = applyMask(modules, reserved, size, m);
    drawFormatInfo(grid, size, level, m);
    const score = mask === -1 ? penalty(grid, size) : 0;
    if (!best || score < best.score) best = { mask: m, grid, score };
  }

  const rows = [];
  for (let y = 0; y < size; y++) rows.push(Array.from(best.grid.subarray(y * size, (y + 1) * size), v => v === 1));
  return { version, size, ecc: 'LMQH'[level], mask: best.mask, mode: segment.mode, modules: rows };
}

export function qrSvg(text, { ecc = 'M', margin = 4, size = 220, dark = '#0b0f0e', light = '#ffffff', title = '' } = {}) {
  if (!Number.isInteger(margin) || margin < 0) throw new RangeError(`qrSvg: margin must be a non-negative integer (got ${margin})`);
  const qr = qrMatrix(text, { ecc });
  const extent = qr.size + margin * 2;

  // One rectangle per horizontal run of dark modules, all in a single path.
  let d = '';
  qr.modules.forEach((row, y) => {
    for (let x = 0; x < qr.size; x++) {
      if (!row[x]) continue;
      const start = x;
      while (x + 1 < qr.size && row[x + 1]) x++;
      const run = x - start + 1;
      d += `M${start + margin} ${y + margin}h${run}v1h-${run}z`;
    }
  });

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${extent} ${extent}" width="${escapeXml(size)}" height="${escapeXml(size)}" shape-rendering="crispEdges">`,
    title ? `<title>${escapeXml(title)}</title>` : '',
    light === 'transparent' ? '' : `<rect width="${extent}" height="${extent}" fill="${escapeXml(light)}"/>`,
    `<path d="${d}" fill="${escapeXml(dark)}"/>`,
    '</svg>',
  ].join('');
}

function escapeXml(value) {
  return String(value).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
}

// ---------------------------------------------------------------------------------------
// Data encoding

function makeSegment(text) {
  const bits = [];
  if (/^[0-9]+$/.test(text)) {
    // Groups of 3 digits -> 10 bits (a trailing 2 -> 7 bits, 1 -> 4 bits).
    for (let i = 0; i < text.length; i += 3) {
      const group = text.slice(i, i + 3);
      pushBits(bits, Number(group), group.length * 3 + 1);
    }
    return { mode: 'numeric', count: text.length, bits };
  }
  if (/^[0-9A-Z $%*+\-./:]+$/.test(text)) {
    // Pairs -> 11 bits (45 * first + second), a trailing single character -> 6 bits.
    for (let i = 0; i < text.length; i += 2) {
      const first = ALPHANUMERIC.indexOf(text[i]);
      if (i + 1 < text.length) pushBits(bits, first * 45 + ALPHANUMERIC.indexOf(text[i + 1]), 11);
      else pushBits(bits, first, 6);
    }
    return { mode: 'alphanumeric', count: text.length, bits };
  }
  const bytes = new TextEncoder().encode(text);
  for (const b of bytes) pushBits(bits, b, 8);
  return { mode: 'byte', count: bytes.length, bits };
}

function pushBits(bits, value, length) {
  for (let i = length - 1; i >= 0; i--) bits.push((value >>> i) & 1);
}

function countBits(mode, version) {
  return MODES[mode].countBits[version <= 9 ? 0 : version <= 26 ? 1 : 2];
}

// Header + payload length in bits, or Infinity if the count does not fit its field.
function segmentBits(segment, version) {
  const ccBits = countBits(segment.mode, version);
  return segment.count < 2 ** ccBits ? 4 + ccBits + segment.bits.length : Infinity;
}

function tooLongMessage(segment, version, level) {
  const free = dataCodewords(version, level) * 8 - 4 - countBits(segment.mode, version);
  const capacity = segment.mode === 'numeric' ? Math.floor(free / 10) * 3 + (free % 10 >= 7 ? 2 : free % 10 >= 4 ? 1 : 0)
    : segment.mode === 'alphanumeric' ? Math.floor(free / 11) * 2 + (free % 11 >= 6 ? 1 : 0)
    : Math.floor(free / 8);
  const unit = segment.mode === 'byte' ? 'bytes' : 'characters';
  return `qrMatrix: text does not fit in a QR code: ${segment.count} ${unit} in ${segment.mode} mode, ` +
    `but version ${version} at ECC level ${'LMQH'[level]} holds at most ${capacity}`;
}

// Segment, terminator, zero bits to a byte boundary, then alternating pad bytes 0xEC 0x11.
function encodeData(segment, version, level) {
  const capacityBits = dataCodewords(version, level) * 8;
  const bits = [];
  pushBits(bits, MODES[segment.mode].indicator, 4);
  pushBits(bits, segment.count, countBits(segment.mode, version));
  for (const bit of segment.bits) bits.push(bit);
  pushBits(bits, 0, Math.min(4, capacityBits - bits.length));
  pushBits(bits, 0, (8 - (bits.length % 8)) % 8);

  const data = [];
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0;
    for (let j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j];
    data.push(byte);
  }
  for (let pad = 0xec; data.length < capacityBits / 8; pad ^= 0xec ^ 0x11) data.push(pad);
  return data;
}

// Codewords (8-bit) available in a symbol: all modules minus function patterns and format/version info.
function rawCodewords(version) {
  const size = version * 4 + 17;
  const align = version === 1 ? 0 : Math.floor(version / 7) + 2;
  const modules = size * size
    - 3 * 64 // finder patterns with separators
    - 2 * (size - 16) // timing patterns
    - 25 * Math.max(align * align - 3, 0) // alignment patterns...
    + 10 * Math.max(align - 2, 0) // ...minus their overlap with the timing patterns
    - 31 // format info (2 x 15) and the dark module
    - (version >= 7 ? 36 : 0); // version info (2 x 18)
  return Math.floor(modules / 8);
}

function dataCodewords(version, level) {
  return rawCodewords(version) - ECC_CODEWORDS_PER_BLOCK[level][version] * ECC_BLOCKS[level][version];
}

// ---------------------------------------------------------------------------------------
// Reed-Solomon error correction and block interleaving

// Generator polynomial (x - α^0)(x - α^1)...(x - α^(degree-1)), highest power first.
function rsGenerator(degree) {
  let poly = [1];
  for (let i = 0; i < degree; i++) {
    const next = new Array(poly.length + 1).fill(0);
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], GF_EXP[i]);
    }
    poly = next;
  }
  return poly;
}

// Remainder of data(x) * x^degree divided by the generator: the ECC codewords.
function rsRemainder(data, generator) {
  const degree = generator.length - 1;
  const rem = new Array(degree).fill(0);
  for (const byte of data) {
    const factor = byte ^ rem.shift();
    rem.push(0);
    for (let i = 0; i < degree; i++) rem[i] ^= gfMul(generator[i + 1], factor);
  }
  return rem;
}

// Split data into blocks (shorter blocks first), add ECC to each, then interleave
// the data codewords column by column, followed by the ECC codewords.
function addErrorCorrection(data, version, level) {
  const blockCount = ECC_BLOCKS[level][version];
  const eccLength = ECC_CODEWORDS_PER_BLOCK[level][version];
  const total = rawCodewords(version);
  const shortBlocks = blockCount - (total % blockCount);
  const shortDataLength = Math.floor(total / blockCount) - eccLength;
  const generator = rsGenerator(eccLength);

  const blocks = [];
  for (let b = 0, offset = 0; b < blockCount; b++) {
    const length = shortDataLength + (b < shortBlocks ? 0 : 1);
    const block = data.slice(offset, offset + length);
    offset += length;
    blocks.push({ data: block, ecc: rsRemainder(block, generator) });
  }

  const out = [];
  for (let i = 0; i <= shortDataLength; i++) {
    for (const block of blocks) if (i < block.data.length) out.push(block.data[i]);
  }
  for (let i = 0; i < eccLength; i++) {
    for (const block of blocks) out.push(block.ecc[i]);
  }
  return out;
}

// ---------------------------------------------------------------------------------------
// Symbol layout

// Alignment pattern centers per axis: 6, then evenly spaced up to size - 7 (Annex E).
function alignmentCenters(version) {
  if (version === 1) return [];
  const count = Math.floor(version / 7) + 2;
  const step = Math.floor((version * 8 + count * 3 + 5) / (count * 4 - 4)) * 2;
  const centers = [6];
  for (let pos = version * 4 + 10; centers.length < count; pos -= step) centers.splice(1, 0, pos);
  return centers;
}

// Finder, timing and alignment patterns, the dark module, version info, and reserved format areas.
function drawFunctionPatterns(version) {
  const size = version * 4 + 17;
  const modules = new Uint8Array(size * size);
  const reserved = new Uint8Array(size * size);
  const set = (x, y, dark) => {
    modules[y * size + x] = dark ? 1 : 0;
    reserved[y * size + x] = 1;
  };

  // Timing patterns on row 6 and column 6 (the finders overwrite both ends).
  for (let i = 0; i < size; i++) {
    set(6, i, i % 2 === 0);
    set(i, 6, i % 2 === 0);
  }

  // Finder patterns with their light separators, clipped to the symbol.
  for (const [cx, cy] of [[3, 3], [size - 4, 3], [3, size - 4]]) {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const x = cx + dx, y = cy + dy;
        if (x < 0 || y < 0 || x >= size || y >= size) continue;
        const ring = Math.max(Math.abs(dx), Math.abs(dy));
        set(x, y, ring !== 2 && ring !== 4);
      }
    }
  }

  // Alignment patterns on every pair of centers except the three finder corners.
  const centers = alignmentCenters(version);
  const last = centers.length - 1;
  centers.forEach((cy, i) => centers.forEach((cx, j) => {
    if ((i === 0 && (j === 0 || j === last)) || (i === last && j === 0)) return;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) set(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }
  }));

  // Format info is written per mask later; reserve it now. The dark module sits beside it.
  for (let i = 0; i < 15; i++) for (const [x, y] of formatCoords(size, i)) set(x, y, false);
  set(8, size - 8, true);

  // Version info (version 7+): 6 data bits + BCH(18,6), as 6x3 blocks near the top-right
  // and bottom-left finders.
  if (version >= 7) {
    let rem = version;
    for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
    const bits = (version << 12) | rem;
    for (let i = 0; i < 18; i++) {
      const dark = (bits >>> i) & 1;
      const a = size - 11 + (i % 3), b = Math.floor(i / 3);
      set(a, b, dark);
      set(b, a, dark);
    }
  }
  return { size, modules, reserved };
}

// Both [x, y] positions of format bit i (0 = least significant).
function formatCoords(size, i) {
  const nearTopLeft = i < 6 ? [8, i] : i < 8 ? [8, i + 1] : i === 8 ? [7, 8] : [14 - i, 8];
  const split = i < 8 ? [size - 1 - i, 8] : [8, size - 15 + i];
  return [nearTopLeft, split];
}

// Format info: 2-bit ECC level + 3-bit mask, BCH(15,5) remainder, XOR 0x5412.
function drawFormatInfo(grid, size, level, mask) {
  const data = (ECC_FORMAT_BITS[level] << 3) | mask;
  let rem = data;
  for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
  const bits = ((data << 10) | rem) ^ 0x5412;
  for (let i = 0; i < 15; i++) {
    for (const [x, y] of formatCoords(size, i)) grid[y * size + x] = (bits >>> i) & 1;
  }
}

// Zigzag placement: two-column strips from the right edge, alternately upward and downward,
// skipping the vertical timing column and all reserved modules. Remainder bits stay light.
function placeCodewords(modules, reserved, size, codewords) {
  const totalBits = codewords.length * 8;
  let bit = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    const upward = ((right + 1) & 2) === 0;
    for (let i = 0; i < size; i++) {
      const y = upward ? size - 1 - i : i;
      for (const x of [right, right - 1]) {
        const index = y * size + x;
        if (reserved[index] || bit >= totalBits) continue;
        modules[index] = (codewords[bit >>> 3] >>> (7 - (bit & 7))) & 1;
        bit++;
      }
    }
  }
}

function applyMask(modules, reserved, size, mask) {
  const grid = modules.slice();
  const invert = MASKS[mask];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) if (!reserved[y * size + x] && invert(x, y)) grid[y * size + x] ^= 1;
  }
  return grid;
}

// ---------------------------------------------------------------------------------------
// Mask evaluation (ISO/IEC 18004 7.8.3), scored on the complete symbol

function penalty(grid, size) {
  let score = 0;
  const line = new Uint8Array(size);
  for (let horizontal = 0; horizontal < 2; horizontal++) {
    for (let a = 0; a < size; a++) {
      for (let b = 0; b < size; b++) line[b] = horizontal ? grid[a * size + b] : grid[b * size + a];
      score += linePenalty(line);
    }
  }

  // N2: every 2x2 block of one color scores 3. N4: 10 per full 5% the dark share is away from 50%.
  let dark = 0;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const c = grid[y * size + x];
      dark += c;
      if (x + 1 < size && y + 1 < size && c === grid[y * size + x + 1] &&
          c === grid[(y + 1) * size + x] && c === grid[(y + 1) * size + x + 1]) score += 3;
    }
  }
  const total = size * size;
  return score + Math.floor((Math.abs(dark * 2 - total) * 10) / total) * 10;
}

// N1: a run of 5 + k same-colored modules scores 3 + k.
// N3: dark-light-dark-dark-dark-light-dark with 4 light modules on either side scores 40
// (beyond the edge counts as light, like the quiet zone).
function linePenalty(line) {
  const n = line.length;
  let score = 0;
  for (let start = 0, i = 1; i <= n; i++) {
    if (i < n && line[i] === line[start]) continue;
    if (i - start >= 5) score += i - start - 2;
    start = i;
  }
  const light = (from, to) => {
    for (let i = Math.max(from, 0); i < Math.min(to, n); i++) if (line[i]) return false;
    return true;
  };
  for (let i = 0; i + 7 <= n; i++) {
    if (line[i] && !line[i + 1] && line[i + 2] && line[i + 3] && line[i + 4] && !line[i + 5] && line[i + 6] &&
        (light(i - 4, i) || light(i + 7, i + 11))) score += 40;
  }
  return score;
}
