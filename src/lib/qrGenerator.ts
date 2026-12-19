// ============================================================================
// Pure Local TypeScript QR Code Matrix Generator (Byte Mode, Error Level L)
// Zero external scripts, APIs, or third-party dependencies.
// Automatically encodes arbitrary URLs up to 53 bytes (Version 3: 29x29 modules).
// ============================================================================

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);

(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) {
    GF_EXP[i] = GF_EXP[i - 255];
  }
})();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function buildRsGenerator(ecCount: number): number[] {
  let poly = [1];
  for (let i = 0; i < ecCount; i++) {
    const next = new Array(poly.length + 1).fill(0);
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function computeRsParity(data: number[], ecCount: number): number[] {
  const gen = buildRsGenerator(ecCount);
  const work = [...data, ...new Array(ecCount).fill(0)];
  for (let i = 0; i < data.length; i++) {
    const coef = work[i];
    if (coef === 0) continue;
    for (let j = 0; j < gen.length; j++) {
      work[i + j] ^= gfMul(gen[j], coef);
    }
  }
  return work.slice(data.length);
}

// QR Version 3-L constants: 29x29 modules, 55 data codewords, 15 EC codewords
const QR_SIZE = 29;
const DATA_CW = 55;
const EC_CW = 15;

export interface QrMatrixResult {
  size: number;
  modules: boolean[][];
}

function encodeBytePayload(text: string): number[] {
  const bytes = Array.from(new TextEncoder().encode(text)).slice(0, 53);
  const bits: number[] = [];
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) {
      bits.push((val >> i) & 1);
    }
  };

  pushBits(0b0100, 4); // Byte mode indicator
  pushBits(bytes.length, 8);
  for (const b of bytes) pushBits(b, 8);

  const maxBits = DATA_CW * 8;
  const terminatorLen = Math.min(4, maxBits - bits.length);
  for (let i = 0; i < terminatorLen; i++) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);

  const codewords: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    let cw = 0;
    for (let j = 0; j < 8; j++) cw = (cw << 1) | bits[i + j];
    codewords.push(cw);
  }

  let padToggle = 0;
  while (codewords.length < DATA_CW) {
    codewords.push(padToggle % 2 === 0 ? 0xec : 0x11);
    padToggle++;
  }

  return [...codewords, ...computeRsParity(codewords, EC_CW)];
}

export function generateLocalQrMatrix(text: string): QrMatrixResult {
  const size = QR_SIZE;
  const grid: (boolean | null)[][] = Array.from({ length: size }, () =>
    Array<boolean | null>(size).fill(null)
  );
  const isReserved: boolean[][] = Array.from({ length: size }, () =>
    Array<boolean>(size).fill(false)
  );

  const setModule = (r: number, c: number, val: boolean, lock = true) => {
    if (r < 0 || r >= size || c < 0 || c >= size) return;
    grid[r][c] = val;
    if (lock) isReserved[r][c] = true;
  };

  const placeFinder = (top: number, left: number) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const rr = top + r;
        const cc = left + c;
        if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
        if (r === -1 || r === 7 || c === -1 || c === 7) {
          setModule(rr, cc, false);
        } else {
          const border = r === 0 || r === 6 || c === 0 || c === 6;
          const center = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          setModule(rr, cc, border || center);
        }
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, size - 7);
  placeFinder(size - 7, 0);

  // Version 3 alignment pattern at (22, 22)
  for (let r = -2; r <= 2; r++) {
    for (let c = -2; c <= 2; c++) {
      const dark = Math.max(Math.abs(r), Math.abs(c)) !== 1;
      setModule(22 + r, 22 + c, dark);
    }
  }

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    setModule(6, i, i % 2 === 0);
    setModule(i, 6, i % 2 === 0);
  }

  // Dark module & reserve format info strips
  setModule(size - 8, 8, true);
  for (let i = 0; i < 9; i++) {
    if (!isReserved[8][i]) isReserved[8][i] = true;
    if (!isReserved[i][8]) isReserved[i][8] = true;
  }
  for (let i = 0; i < 8; i++) {
    isReserved[8][size - 1 - i] = true;
    isReserved[size - 1 - i][8] = true;
  }

  // Fill data + parity bits (Mask 0: (r + c) % 2 === 0)
  const codewords = encodeBytePayload(text);
  let bitIndex = 0;
  let totalBits = codewords.length * 8;
  let upward = true;

  for (let rightCol = size - 1; rightCol > 0; rightCol -= 2) {
    if (rightCol === 6) rightCol--;
    for (let step = 0; step < size; step++) {
      const r = upward ? size - 1 - step : step;
      for (const c of [rightCol, rightCol - 1]) {
        if (isReserved[r][c]) continue;
        let bit = false;
        if (bitIndex < totalBits) {
          const cw = codewords[bitIndex >> 3];
          bit = ((cw >> (7 - (bitIndex & 7))) & 1) === 1;
          bitIndex++;
        }
        // Apply Mask 0 cleanly so dark modules stay well-balanced
        const masked = ((r + c) % 2 === 0) ? !bit : bit;
        grid[r][c] = masked;
      }
    }
    upward = !upward;
  }

  // Precomputed 15-bit format string for Error Level L (01) + Mask 0 (000): 111011111000100
  const FORMAT_L_M0 = 0b111011111000100;
  for (let i = 0; i < 15; i++) {
    const bit = ((FORMAT_L_M0 >> (14 - i)) & 1) === 1;
    if (i < 6) setModule(i, 8, bit);
    else if (i < 8) setModule(i + 1, 8, bit);
    else setModule(size - 15 + i, 8, bit);

    if (i < 8) setModule(8, size - 1 - i, bit);
    else if (i < 9) setModule(8, 7, bit);
    else setModule(8, 14 - i, bit);
  }

  return {
    size,
    modules: grid.map((row) => row.map((cell) => Boolean(cell))),
  };
}
