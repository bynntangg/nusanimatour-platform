// Pure TypeScript ISO/IEC 18004 QR Code encoder (Byte mode, ECC Level M, Versions 1-6)

interface QrVersionSpec {
  version: number;
  size: number;
  maxBytes: number;
  totalCodewords: number;
  blocks: number;
  dataPerBlock: number;
  ecPerBlock: number;
  alignmentCenters: number[];
}

const VERSION_SPECS_M: QrVersionSpec[] = [
  { version: 1, size: 21, maxBytes: 14, totalCodewords: 26, blocks: 1, dataPerBlock: 16, ecPerBlock: 10, alignmentCenters: [] },
  { version: 2, size: 25, maxBytes: 26, totalCodewords: 44, blocks: 1, dataPerBlock: 28, ecPerBlock: 16, alignmentCenters: [6, 18] },
  { version: 3, size: 29, maxBytes: 42, totalCodewords: 70, blocks: 1, dataPerBlock: 44, ecPerBlock: 26, alignmentCenters: [6, 22] },
  { version: 4, size: 33, maxBytes: 62, totalCodewords: 100, blocks: 2, dataPerBlock: 32, ecPerBlock: 18, alignmentCenters: [6, 26] },
  { version: 5, size: 37, maxBytes: 84, totalCodewords: 134, blocks: 2, dataPerBlock: 43, ecPerBlock: 24, alignmentCenters: [6, 30] },
  { version: 6, size: 41, maxBytes: 106, totalCodewords: 172, blocks: 4, dataPerBlock: 27, ecPerBlock: 16, alignmentCenters: [6, 34] },
];

// GF(256) log/exp tables with primitive polynomial 0x11d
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

function buildGeneratorPoly(degree: number): number[] {
  let poly = [1];
  for (let i = 0; i < degree; i += 1) {
    const next = new Array<number>(poly.length + 1).fill(0);
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j += 1) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function computeReedSolomon(data: number[], ecLength: number): number[] {
  const gen = buildGeneratorPoly(ecLength);
  const rem = new Array<number>(ecLength).fill(0);
  for (let i = 0; i < data.length; i += 1) {
    const factor = data[i] ^ rem[0];
    rem.shift();
    rem.push(0);
    if (factor !== 0) {
      for (let j = 0; j < ecLength; j += 1) {
        rem[j] ^= gfMul(gen[j + 1], factor);
      }
    }
  }
  return rem;
}

function formatBch15_5(formatBits5: number): number {
  let d = formatBits5 << 10;
  const gen = 0x537;
  for (let i = 14; i >= 10; i -= 1) {
    if ((d >> i) & 1) {
      d ^= gen << (i - 10);
    }
  }
  return ((formatBits5 << 10) | d) ^ 0x5412;
}

function placeFinder(grid: number[][], reserved: boolean[][], row: number, col: number) {
  for (let r = -1; r <= 7; r += 1) {
    for (let c = -1; c <= 7; c += 1) {
      const rr = row + r;
      const cc = col + c;
      if (rr < 0 || cc < 0 || rr >= grid.length || cc >= grid.length) continue;
      reserved[rr][cc] = true;
      if (r === -1 || r === 7 || c === -1 || c === 7) {
        grid[rr][cc] = 0;
      } else if (
        r === 0 ||
        r === 6 ||
        c === 0 ||
        c === 6 ||
        (r >= 2 && r <= 4 && c >= 2 && c <= 4)
      ) {
        grid[rr][cc] = 1;
      } else {
        grid[rr][cc] = 0;
      }
    }
  }
}

function placeAlignment(grid: number[][], reserved: boolean[][], centerR: number, centerC: number) {
  for (let r = -2; r <= 2; r += 1) {
    for (let c = -2; c <= 2; c += 1) {
      const rr = centerR + r;
      const cc = centerC + c;
      reserved[rr][cc] = true;
      const dist = Math.max(Math.abs(r), Math.abs(c));
      grid[rr][cc] = dist === 2 || dist === 0 ? 1 : 0;
    }
  }
}

function encodeCodewords(text: string): { spec: QrVersionSpec; codewords: number[] } {
  const bytes = Array.from(new TextEncoder().encode(text));
  const spec =
    VERSION_SPECS_M.find((v) => bytes.length <= v.maxBytes) ??
    VERSION_SPECS_M[VERSION_SPECS_M.length - 1];
  const clipped = bytes.slice(0, spec.maxBytes);

  const bits: number[] = [];
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i -= 1) {
      bits.push((val >> i) & 1);
    }
  };

  // Mode indicator 0100 (Byte), 8-bit character count (valid for Versions 1..9)
  pushBits(0b0100, 4);
  pushBits(clipped.length, 8);
  clipped.forEach((b) => pushBits(b, 8));

  const totalDataBytes = spec.blocks * spec.dataPerBlock;
  const maxDataBits = totalDataBytes * 8;
  const termLen = Math.min(4, maxDataBits - bits.length);
  pushBits(0, termLen);

  while (bits.length % 8 !== 0) bits.push(0);

  const dataBytes: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    let val = 0;
    for (let j = 0; j < 8; j += 1) {
      val = (val << 1) | bits[i + j];
    }
    dataBytes.push(val);
  }

  let padIdx = 0;
  while (dataBytes.length < totalDataBytes) {
    dataBytes.push(padIdx % 2 === 0 ? 0xec : 0x11);
    padIdx += 1;
  }

  const dataBlocks: number[][] = [];
  const ecBlocks: number[][] = [];
  let offset = 0;
  for (let b = 0; b < spec.blocks; b += 1) {
    const slice = dataBytes.slice(offset, offset + spec.dataPerBlock);
    offset += spec.dataPerBlock;
    dataBlocks.push(slice);
    ecBlocks.push(computeReedSolomon(slice, spec.ecPerBlock));
  }

  const interleaved: number[] = [];
  for (let i = 0; i < spec.dataPerBlock; i += 1) {
    for (let b = 0; b < spec.blocks; b += 1) {
      interleaved.push(dataBlocks[b][i]);
    }
  }
  for (let i = 0; i < spec.ecPerBlock; i += 1) {
    for (let b = 0; b < spec.blocks; b += 1) {
      interleaved.push(ecBlocks[b][i]);
    }
  }

  return { spec, codewords: interleaved };
}

function maskBit(maskId: number, r: number, c: number): boolean {
  switch (maskId) {
    case 0:
      return (r + c) % 2 === 0;
    case 1:
      return r % 2 === 0;
    case 2:
      return c % 3 === 0;
    case 3:
      return (r + c) % 3 === 0;
    case 4:
      return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
    case 5:
      return ((r * c) % 2) + ((r * c) % 3) === 0;
    case 6:
      return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
    default:
      return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
  }
}

function evaluatePenalty(grid: number[][]): number {
  const n = grid.length;
  let penalty = 0;

  for (let r = 0; r < n; r += 1) {
    let runColor = grid[r][0];
    let runLen = 1;
    for (let c = 1; c < n; c += 1) {
      if (grid[r][c] === runColor) {
        runLen += 1;
        if (runLen === 5) penalty += 3;
        else if (runLen > 5) penalty += 1;
      } else {
        runColor = grid[r][c];
        runLen = 1;
      }
    }
  }

  for (let c = 0; c < n; c += 1) {
    let runColor = grid[0][c];
    let runLen = 1;
    for (let r = 1; r < n; r += 1) {
      if (grid[r][c] === runColor) {
        runLen += 1;
        if (runLen === 5) penalty += 3;
        else if (runLen > 5) penalty += 1;
      } else {
        runColor = grid[r][c];
        runLen = 1;
      }
    }
  }

  return penalty;
}

function writeFormatInfo(grid: number[][], maskId: number) {
  const n = grid.length;
  // ECC Level M = 00
  const formatted = formatBch15_5((0b00 << 3) | maskId);
  const getBit = (idx: number) => (formatted >> idx) & 1;

  const topLeftCoords: [number, number][] = [
    [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
    [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8],
  ];
  topLeftCoords.forEach(([r, c], idx) => {
    grid[r][c] = getBit(14 - idx);
  });

  for (let i = 0; i < 7; i += 1) {
    grid[n - 1 - i][8] = getBit(14 - i);
  }
  for (let i = 0; i < 8; i += 1) {
    grid[8][n - 8 + i] = getBit(7 - i);
  }
}

export function generateQrMatrix(value: string): boolean[][] {
  const { spec, codewords } = encodeCodewords(value);
  const n = spec.size;

  const baseGrid = Array.from({ length: n }, () => new Array<number>(n).fill(0));
  const reserved = Array.from({ length: n }, () => new Array<boolean>(n).fill(false));

  placeFinder(baseGrid, reserved, 0, 0);
  placeFinder(baseGrid, reserved, 0, n - 7);
  placeFinder(baseGrid, reserved, n - 7, 0);

  // Timing patterns
  for (let i = 8; i < n - 8; i += 1) {
    const bit = i % 2 === 0 ? 1 : 0;
    baseGrid[6][i] = bit;
    reserved[6][i] = true;
    baseGrid[i][6] = bit;
    reserved[i][6] = true;
  }

  // Alignment patterns (skip corners overlapping finders)
  for (const r of spec.alignmentCenters) {
    for (const c of spec.alignmentCenters) {
      if (reserved[r][c]) continue;
      placeAlignment(baseGrid, reserved, r, c);
    }
  }

  // Reserve format info & dark module
  for (let i = 0; i <= 8; i += 1) {
    if (i !== 6) {
      reserved[8][i] = true;
      reserved[i][8] = true;
    }
  }
  for (let i = 0; i < 8; i += 1) {
    reserved[8][n - 1 - i] = true;
    reserved[n - 1 - i][8] = true;
  }
  baseGrid[4 * spec.version + 9][8] = 1;
  reserved[4 * spec.version + 9][8] = true;

  // Convert codewords to bit stream
  const dataBits: number[] = [];
  codewords.forEach((cw) => {
    for (let i = 7; i >= 0; i -= 1) {
      dataBits.push((cw >> i) & 1);
    }
  });

  // Place data bits in zig-zag
  let bitIdx = 0;
  let upward = true;
  for (let col = n - 1; col > 0; col -= 2) {
    if (col === 6) col -= 1;
    for (let i = 0; i < n; i += 1) {
      const r = upward ? n - 1 - i : i;
      for (let dc = 0; dc < 2; dc += 1) {
        const c = col - dc;
        if (!reserved[r][c]) {
          baseGrid[r][c] = bitIdx < dataBits.length ? dataBits[bitIdx] : 0;
          bitIdx += 1;
        }
      }
    }
    upward = !upward;
  }

  // Pick best mask among 0..7
  let bestGrid = baseGrid;
  let bestPenalty = Number.POSITIVE_INFINITY;

  for (let m = 0; m < 8; m += 1) {
    const candidate = baseGrid.map((row, r) =>
      row.map((val, c) => (reserved[r][c] ? val : maskBit(m, r, c) ? val ^ 1 : val)),
    );
    writeFormatInfo(candidate, m);
    const p = evaluatePenalty(candidate);
    if (p < bestPenalty) {
      bestPenalty = p;
      bestGrid = candidate;
    }
  }

  return bestGrid.map((row) => row.map((v) => v === 1));
}

export function generateQrSvgString(value: string, quietModules = 4): string {
  const matrix = generateQrMatrix(value);
  const size = matrix.length + quietModules * 2;
  const paths: string[] = [];

  for (let r = 0; r < matrix.length; r += 1) {
    for (let c = 0; c < matrix.length; c += 1) {
      if (matrix[r][c]) {
        paths.push(`M${c + quietModules},${r + quietModules}h1v1h-1z`);
      }
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges"><rect width="${size}" height="${size}" fill="#FFFFFF"/><path d="${paths.join('')}" fill="#174C3C"/></svg>`;
}

export function renderQrToCanvas(
  value: string,
  canvas: HTMLCanvasElement,
  quietModules = 4,
  modulePx = 24,
): boolean {
  const matrix = generateQrMatrix(value);
  const totalModules = matrix.length + quietModules * 2;
  const pxSize = totalModules * modulePx;
  canvas.width = pxSize;
  canvas.height = pxSize;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, pxSize, pxSize);
  ctx.fillStyle = '#174C3C';

  for (let r = 0; r < matrix.length; r += 1) {
    for (let c = 0; c < matrix.length; c += 1) {
      if (matrix[r][c]) {
        ctx.fillRect(
          (c + quietModules) * modulePx,
          (r + quietModules) * modulePx,
          modulePx,
          modulePx,
        );
      }
    }
  }
  return true;
}

export function generateQrJpgDataUrl(
  value: string,
  quietModules = 4,
  modulePx = 24,
): string | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  if (!renderQrToCanvas(value, canvas, quietModules, modulePx)) return null;
  try {
    const dataUrl = canvas.toDataURL('image/jpeg', 0.96);
    return dataUrl.startsWith('data:image/jpeg') ? dataUrl : null;
  } catch {
    return null;
  }
}

export async function generateQrJpgBlob(
  value: string,
  quietModules = 4,
  modulePx = 24,
): Promise<Blob | null> {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  if (!renderQrToCanvas(value, canvas, quietModules, modulePx)) return null;

  if (typeof canvas.toBlob === 'function') {
    const blob = await new Promise<Blob | null>((resolve) => {
      try {
        canvas.toBlob((res) => resolve(res), 'image/jpeg', 0.96);
      } catch {
        resolve(null);
      }
    });
    if (blob) return blob;
  }

  const dataUrl = generateQrJpgDataUrl(value, quietModules, modulePx);
  if (!dataUrl) return null;
  const base64 = dataUrl.split(',')[1];
  if (!base64) return null;
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: 'image/jpeg' });
}
