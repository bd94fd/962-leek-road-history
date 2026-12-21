/**
 * Zero-dependency ISO/IEC 18004 QR Code matrix & inline SVG path generator
 * (Byte mode, Error Correction Level L, Versions 1–10 up to 271 UTF-8 bytes).
 * Used offline in TrailPrintSheet to print scannable live trail links with zero external requests.
 */

interface QrVersionSpec {
  version: number;
  size: number;
  dataCodewords: number;
  ecCodewordsPerBlock: number;
  blocks: number;
  alignmentCenters: readonly number[];
}

// Level-L QR version specs (Versions 1..10)
const QR_VERSIONS: readonly QrVersionSpec[] = [
  {
    version: 1,
    size: 21,
    dataCodewords: 19,
    ecCodewordsPerBlock: 7,
    blocks: 1,
    alignmentCenters: [],
  },
  {
    version: 2,
    size: 25,
    dataCodewords: 34,
    ecCodewordsPerBlock: 10,
    blocks: 1,
    alignmentCenters: [6, 18],
  },
  {
    version: 3,
    size: 29,
    dataCodewords: 55,
    ecCodewordsPerBlock: 15,
    blocks: 1,
    alignmentCenters: [6, 22],
  },
  {
    version: 4,
    size: 33,
    dataCodewords: 80,
    ecCodewordsPerBlock: 20,
    blocks: 1,
    alignmentCenters: [6, 26],
  },
  {
    version: 5,
    size: 37,
    dataCodewords: 108,
    ecCodewordsPerBlock: 26,
    blocks: 1,
    alignmentCenters: [6, 30],
  },
  {
    version: 6,
    size: 41,
    dataCodewords: 136,
    ecCodewordsPerBlock: 18,
    blocks: 2,
    alignmentCenters: [6, 34],
  },
  {
    version: 7,
    size: 45,
    dataCodewords: 156,
    ecCodewordsPerBlock: 20,
    blocks: 2,
    alignmentCenters: [6, 22, 38],
  },
  {
    version: 8,
    size: 49,
    dataCodewords: 194,
    ecCodewordsPerBlock: 24,
    blocks: 2,
    alignmentCenters: [6, 24, 42],
  },
  {
    version: 9,
    size: 53,
    dataCodewords: 232,
    ecCodewordsPerBlock: 30,
    blocks: 2,
    alignmentCenters: [6, 26, 46],
  },
  {
    version: 10,
    size: 57,
    dataCodewords: 274,
    ecCodewordsPerBlock: 18,
    blocks: 4,
    alignmentCenters: [6, 28, 50],
  },
];

// GF(256) exp/log tables with primitive polynomial 0x11d
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i += 1) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i += 1) {
    GF_EXP[i] = GF_EXP[i - 255];
  }
})();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(degree: number): Uint8Array {
  let poly = new Uint8Array([1]);
  for (let i = 0; i < degree; i += 1) {
    const next = new Uint8Array(poly.length + 1);
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j += 1) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function rsComputeRemainder(data: Uint8Array, ecCount: number): Uint8Array {
  const gen = rsGeneratorPoly(ecCount);
  const rem = new Uint8Array(ecCount);
  for (let i = 0; i < data.length; i += 1) {
    const factor = data[i] ^ rem[0];
    rem.copyWithin(0, 1);
    rem[ecCount - 1] = 0;
    if (factor !== 0) {
      for (let j = 0; j < ecCount; j += 1) {
        rem[j] ^= gfMul(gen[j + 1], factor);
      }
    }
  }
  return rem;
}

function encodeUtf8Bytes(text: string): Uint8Array {
  if (typeof TextEncoder !== 'undefined') {
    return new TextEncoder().encode(text);
  }
  const bytes: number[] = [];
  for (let i = 0; i < text.length; i += 1) {
    const code = text.charCodeAt(i);
    if (code < 0x80) bytes.push(code);
    else if (code < 0x800) bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
    else bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
  }
  return new Uint8Array(bytes);
}

function buildCodewords(bytes: Uint8Array, spec: QrVersionSpec): Uint8Array {
  const bits: number[] = [];
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i -= 1) {
      bits.push((val >>> i) & 1);
    }
  };

  // Byte mode indicator (0100) + length (8 bits for versions 1-9, 16 bits for version 10+)
  pushBits(0b0100, 4);
  pushBits(bytes.length, spec.version >= 10 ? 16 : 8);
  for (const b of bytes) pushBits(b, 8);

  const capacityBits = spec.dataCodewords * 8;
  const terminator = Math.min(4, capacityBits - bits.length);
  pushBits(0, terminator);
  while (bits.length % 8 !== 0) bits.push(0);

  const data = new Uint8Array(spec.dataCodewords);
  for (let i = 0; i < bits.length / 8; i += 1) {
    let byte = 0;
    for (let j = 0; j < 8; j += 1) {
      byte = (byte << 1) | bits[i * 8 + j];
    }
    data[i] = byte;
  }

  let padIdx = bits.length / 8;
  const pads = [0xec, 0x11];
  let padToggle = 0;
  while (padIdx < spec.dataCodewords) {
    data[padIdx] = pads[padToggle];
    padIdx += 1;
    padToggle ^= 1;
  }

  // Split into RS blocks and interleave
  const shortBlockLen = Math.floor(spec.dataCodewords / spec.blocks);
  const longBlockCount = spec.dataCodewords % spec.blocks;
  const shortBlockCount = spec.blocks - longBlockCount;

  const dataBlocks: Uint8Array[] = [];
  const ecBlocks: Uint8Array[] = [];
  let offset = 0;
  for (let b = 0; b < spec.blocks; b += 1) {
    const len = b < shortBlockCount ? shortBlockLen : shortBlockLen + 1;
    const block = data.slice(offset, offset + len);
    offset += len;
    dataBlocks.push(block);
    ecBlocks.push(rsComputeRemainder(block, spec.ecCodewordsPerBlock));
  }

  const totalLen = spec.dataCodewords + spec.blocks * spec.ecCodewordsPerBlock;
  const result = new Uint8Array(totalLen);
  let outIdx = 0;
  const maxDataLen = shortBlockLen + (longBlockCount > 0 ? 1 : 0);
  for (let i = 0; i < maxDataLen; i += 1) {
    for (const block of dataBlocks) {
      if (i < block.length) {
        result[outIdx] = block[i];
        outIdx += 1;
      }
    }
  }
  for (let i = 0; i < spec.ecCodewordsPerBlock; i += 1) {
    for (const ec of ecBlocks) {
      result[outIdx] = ec[i];
      outIdx += 1;
    }
  }
  return result;
}

function drawFinder(grid: Uint8Array, isFunc: Uint8Array, size: number, r0: number, c0: number) {
  for (let dr = -1; dr <= 7; dr += 1) {
    for (let dc = -1; dc <= 7; dc += 1) {
      const r = r0 + dr;
      const c = c0 + dc;
      if (r < 0 || r >= size || c < 0 || c >= size) continue;
      const idx = r * size + c;
      isFunc[idx] = 1;
      const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
      const onBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6;
      const inCenter = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
      grid[idx] = inOuter && (onBorder || inCenter) ? 1 : 0;
    }
  }
}

function drawAlignment(grid: Uint8Array, isFunc: Uint8Array, size: number, r0: number, c0: number) {
  for (let dr = -2; dr <= 2; dr += 1) {
    for (let dc = -2; dc <= 2; dc += 1) {
      const idx = (r0 + dr) * size + (c0 + dc);
      isFunc[idx] = 1;
      const dist = Math.max(Math.abs(dr), Math.abs(dc));
      grid[idx] = dist === 2 || dist === 0 ? 1 : 0;
    }
  }
}

function computeFormatBits(maskPattern: number): number {
  // Error correction level L = 01
  const data = (0b01 << 3) | maskPattern;
  let rem = data << 10;
  const poly = 0b10100110111;
  for (let i = 14; i >= 10; i -= 1) {
    if ((rem >>> i) & 1) rem ^= poly << (i - 10);
  }
  return ((data << 10) | rem) ^ 0b101010000010010;
}

function computeVersionBits(version: number): number {
  let rem = version << 12;
  const poly = 0b1111100100101;
  for (let i = 17; i >= 12; i -= 1) {
    if ((rem >>> i) & 1) rem ^= poly << (i - 12);
  }
  return (version << 12) | rem;
}

function drawFormatBits(grid: Uint8Array, isFunc: Uint8Array, size: number, maskPattern: number) {
  const bits = computeFormatBits(maskPattern);
  const set = (r: number, c: number, bitIdx: number) => {
    const idx = r * size + c;
    isFunc[idx] = 1;
    grid[idx] = (bits >>> bitIdx) & 1;
  };
  for (let i = 0; i <= 5; i += 1) set(8, i, 14 - i);
  set(8, 7, 8);
  set(8, 8, 7);
  set(7, 8, 6);
  for (let i = 0; i <= 5; i += 1) set(5 - i, 8, 5 - i);
  for (let i = 0; i <= 7; i += 1) set(8, size - 1 - i, i);
  for (let i = 0; i <= 6; i += 1) set(size - 7 + i, 8, 14 - i);
  // Dark module
  const darkIdx = (size - 8) * size + 8;
  isFunc[darkIdx] = 1;
  grid[darkIdx] = 1;
}

function drawVersionBits(grid: Uint8Array, isFunc: Uint8Array, size: number, version: number) {
  if (version < 7) return;
  const bits = computeVersionBits(version);
  for (let i = 0; i < 18; i += 1) {
    const bit = (bits >>> i) & 1;
    const a = size - 11 + (i % 3);
    const b = Math.floor(i / 3);
    grid[a * size + b] = bit;
    isFunc[a * size + b] = 1;
    grid[b * size + a] = bit;
    isFunc[b * size + a] = 1;
  }
}

export interface QrSvgData {
  size: number;
  viewBox: string;
  pathD: string;
}

/**
 * Generates a compact SVG `<path d="...">` for a scannable QR code (Level L, Mask 0)
 * encoding `text`. Returns `null` if `text` is empty or exceeds Version 10 capacity.
 */
export function buildQrSvgData(text: string, quietZone = 2): QrSvgData | null {
  if (!text) return null;
  const bytes = encodeUtf8Bytes(text);
  const spec = QR_VERSIONS.find((v) => {
    const headerBytes = v.version >= 10 ? 3 : 2;
    return bytes.length + headerBytes <= v.dataCodewords;
  });
  if (!spec) return null;

  const { size, version, alignmentCenters } = spec;
  const grid = new Uint8Array(size * size);
  const isFunc = new Uint8Array(size * size);

  drawFinder(grid, isFunc, size, 0, 0);
  drawFinder(grid, isFunc, size, 0, size - 7);
  drawFinder(grid, isFunc, size, size - 7, 0);

  for (let i = 8; i < size - 8; i += 1) {
    isFunc[6 * size + i] = 1;
    grid[6 * size + i] = i % 2 === 0 ? 1 : 0;
    isFunc[i * size + 6] = 1;
    grid[i * size + 6] = i % 2 === 0 ? 1 : 0;
  }

  for (const r of alignmentCenters) {
    for (const c of alignmentCenters) {
      if (isFunc[r * size + c]) continue;
      drawAlignment(grid, isFunc, size, r, c);
    }
  }

  const maskPattern = 0;
  drawFormatBits(grid, isFunc, size, maskPattern);
  drawVersionBits(grid, isFunc, size, version);

  const codewords = buildCodewords(bytes, spec);
  let bitIndex = 0;
  const totalBits = codewords.length * 8;
  let upward = true;

  for (let rightCol = size - 1; rightCol >= 1; rightCol -= 2) {
    if (rightCol === 6) rightCol -= 1;
    for (let step = 0; step < size; step += 1) {
      const r = upward ? size - 1 - step : step;
      for (let dc = 0; dc < 2; dc += 1) {
        const c = rightCol - dc;
        const idx = r * size + c;
        if (isFunc[idx]) continue;
        let bit = 0;
        if (bitIndex < totalBits) {
          bit = (codewords[bitIndex >>> 3] >>> (7 - (bitIndex & 7))) & 1;
          bitIndex += 1;
        }
        // Mask 0: (r + c) % 2 === 0
        if ((r + c) % 2 === 0) bit ^= 1;
        grid[idx] = bit;
      }
    }
    upward = !upward;
  }

  const parts: string[] = [];
  for (let r = 0; r < size; r += 1) {
    let c = 0;
    while (c < size) {
      if (grid[r * size + c] === 1) {
        const start = c;
        while (c < size && grid[r * size + c] === 1) c += 1;
        parts.push(`M${start + quietZone},${r + quietZone}h${c - start}v1h-${c - start}z`);
      } else {
        c += 1;
      }
    }
  }

  const totalSize = size + quietZone * 2;
  return {
    size: totalSize,
    viewBox: `0 0 ${totalSize} ${totalSize}`,
    pathD: parts.join(''),
  };
}
