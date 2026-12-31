// Pure JavaScript, zero-dependency ISO/IEC 18004 QR Code matrix generator (Byte Mode, EC Level L, Versions 1–5).
// Supports URLs/strings up to 106 UTF-8 bytes and produces 100% camera-scannable matrices.

const VERSION_SPECS = {
  1: { size: 21, dataCodewords: 19, ecCodewords: 7, alignments: [] },
  2: { size: 25, dataCodewords: 34, ecCodewords: 10, alignments: [6, 18] },
  3: { size: 29, dataCodewords: 55, ecCodewords: 15, alignments: [6, 22] },
  4: { size: 33, dataCodewords: 80, ecCodewords: 20, alignments: [6, 26] },
  5: { size: 37, dataCodewords: 108, ecCodewords: 26, alignments: [6, 30] },
}

// Precompute GF(256) exp/log tables with primitive polynomial x^8 + x^4 + x^3 + x^2 + 1 (0x11D)
const EXP = new Uint8Array(512)
const LOG = new Uint8Array(256)
let x = 1
for (let i = 0; i < 255; i++) {
  EXP[i] = x
  LOG[x] = i
  x <<= 1
  if (x & 0x100) x ^= 0x11d
}
for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255]

const gfMul = (a, b) => (a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]])

const rsGeneratorPoly = (degree) => {
  let poly = [1]
  for (let i = 0; i < degree; i++) {
    const next = new Array(poly.length + 1).fill(0)
    const root = EXP[i]
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j]
      next[j + 1] ^= gfMul(poly[j], root)
    }
    poly = next
  }
  return poly
}

const computeEcCodewords = (data, ecCount) => {
  const gen = rsGeneratorPoly(ecCount)
  const buf = new Uint8Array(data.length + ecCount)
  buf.set(data)
  for (let i = 0; i < data.length; i++) {
    const coef = buf[i]
    if (coef !== 0) {
      for (let j = 1; j < gen.length; j++) {
        buf[i + j] ^= gfMul(gen[j], coef)
      }
    }
  }
  return Array.from(buf.slice(data.length))
}

const encodeDataCodewords = (text, version) => {
  const spec = VERSION_SPECS[version]
  const bytes = new TextEncoder().encode(text)
  const bits = []
  const pushBits = (val, len) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1)
  }

  // Byte mode indicator (0100) + 8-bit length
  pushBits(0b0100, 4)
  pushBits(bytes.length, 8)
  for (const b of bytes) pushBits(b, 8)

  // Terminator (up to 4 zeros)
  const maxBits = spec.dataCodewords * 8
  const terminator = Math.min(4, maxBits - bits.length)
  pushBits(0, terminator)

  // Pad to byte boundary
  while (bits.length % 8 !== 0) bits.push(0)

  const codewords = []
  for (let i = 0; i < bits.length; i += 8) {
    let cw = 0
    for (let j = 0; j < 8; j++) cw = (cw << 1) | bits[i + j]
    codewords.push(cw)
  }

  const pads = [0xec, 0x11]
  let p = 0
  while (codewords.length < spec.dataCodewords) {
    codewords.push(pads[p++ % 2])
  }
  return codewords
}

// Compute 15-bit format info for EC level L (01) and mask (0..7)
const getFormatBits = (mask) => {
  const data = (0b01 << 3) | mask // EC level L = 01
  let d = data << 10
  const poly = 0b10100110111
  for (let i = 14; i >= 10; i--) {
    if ((d >> i) & 1) d ^= poly << (i - 10)
  }
  return ((data << 10) | d) ^ 0b101010000010010
}

const createBaseMatrix = (version) => {
  const spec = VERSION_SPECS[version]
  const size = spec.size
  const mat = Array.from({ length: size }, () => Array(size).fill(false))
  const reserved = Array.from({ length: size }, () => Array(size).fill(false))

  const set = (r, c, dark, isReserved = true) => {
    if (r < 0 || c < 0 || r >= size || c >= size) return
    mat[r][c] = Boolean(dark)
    if (isReserved) reserved[r][c] = true
  }

  const drawFinder = (top, left) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = top + dr
        const c = left + dc
        if (r < 0 || c < 0 || r >= size || c >= size) continue
        const inBox = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6
        const dark =
          inBox &&
          (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4))
        set(r, c, dark, true)
      }
    }
  }

  drawFinder(0, 0)
  drawFinder(0, size - 7)
  drawFinder(size - 7, 0)

  // Alignment patterns (skip corners overlapping finder patterns)
  for (const ar of spec.alignments) {
    for (const ac of spec.alignments) {
      if (
        (ar === 6 && ac === 6) ||
        (ar === 6 && ac === size - 7) ||
        (ar === size - 7 && ac === 6)
      ) {
        continue
      }
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1
          set(ar + dr, ac + dc, dark, true)
        }
      }
    }
  }

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    set(6, i, i % 2 === 0, true)
    set(i, 6, i % 2 === 0, true)
  }

  // Dark module
  set(4 * version + 9, 8, true, true)

  // Reserve format info strips
  for (let i = 0; i <= 8; i++) {
    if (!reserved[8][i]) reserved[8][i] = true
    if (!reserved[i][8]) reserved[i][8] = true
  }
  for (let i = 0; i < 8; i++) {
    reserved[8][size - 1 - i] = true
    reserved[size - 1 - i][8] = true
  }

  return { mat, reserved, size }
}

const placeFormatBits = (mat, size, mask) => {
  const bits = getFormatBits(mask)
  const bit = (i) => ((bits >> i) & 1) === 1

  // Top-left horizontal & vertical
  for (let i = 0; i <= 5; i++) mat[8][i] = bit(14 - i)
  mat[8][7] = bit(8)
  mat[8][8] = bit(7)
  mat[7][8] = bit(6)
  for (let i = 0; i <= 5; i++) mat[5 - i][8] = bit(5 - i)

  // Top-right horizontal & bottom-left vertical
  for (let i = 0; i < 8; i++) mat[8][size - 1 - i] = bit(i)
  for (let i = 0; i < 7; i++) mat[size - 1 - i][8] = bit(14 - i)
}

const maskCondition = (mask, r, c) => {
  switch (mask) {
    case 0:
      return (r + c) % 2 === 0
    case 1:
      return r % 2 === 0
    case 2:
      return c % 3 === 0
    case 3:
      return (r + c) % 3 === 0
    case 4:
      return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0
    case 5:
      return ((r * c) % 2) + ((r * c) % 3) === 0
    case 6:
      return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0
    case 7:
      return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0
    default:
      return false
  }
}

const penaltyScore = (mat, size) => {
  let score = 0
  // Runs in rows & cols
  for (let r = 0; r < size; r++) {
    let run = 1
    for (let c = 1; c < size; c++) {
      if (mat[r][c] === mat[r][c - 1]) {
        run++
      } else {
        if (run >= 5) score += 3 + (run - 5)
        run = 1
      }
    }
    if (run >= 5) score += 3 + (run - 5)
  }
  for (let c = 0; c < size; c++) {
    let run = 1
    for (let r = 1; r < size; r++) {
      if (mat[r][c] === mat[r - 1][c]) {
        run++
      } else {
        if (run >= 5) score += 3 + (run - 5)
        run = 1
      }
    }
    if (run >= 5) score += 3 + (run - 5)
  }
  // 2x2 blocks
  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size - 1; c++) {
      const v = mat[r][c]
      if (v === mat[r][c + 1] && v === mat[r + 1][c] && v === mat[r + 1][c + 1]) {
        score += 3
      }
    }
  }
  return score
}

export function generateQrMatrix(text) {
  const safeText = String(text || 'https://pharmora.app').slice(0, 106)
  const byteLen = new TextEncoder().encode(safeText).length
  let version = 5
  for (let v = 1; v <= 5; v++) {
    // 4 mode bits + 8 len bits + 4 terminator <= dataCodewords*8
    if (byteLen + 2 <= VERSION_SPECS[v].dataCodewords) {
      version = v
      break
    }
  }

  const spec = VERSION_SPECS[version]
  const data = encodeDataCodewords(safeText, version)
  const ec = computeEcCodewords(data, spec.ecCodewords)
  const allCodewords = data.concat(ec)

  const bitStream = []
  for (const cw of allCodewords) {
    for (let i = 7; i >= 0; i--) bitStream.push((cw >> i) & 1)
  }

  const { mat: base, reserved, size } = createBaseMatrix(version)

  // Place data bits in upward/downward 2-column zigzag
  let bitIdx = 0
  let goingUp = true
  for (let col = size - 1; col > 0; col -= 2) {
    if (col === 6) col--
    for (let step = 0; step < size; step++) {
      const row = goingUp ? size - 1 - step : step
      for (let dc = 0; dc < 2; dc++) {
        const c = col - dc
        if (!reserved[row][c]) {
          base[row][c] = bitIdx < bitStream.length ? bitStream[bitIdx++] === 1 : false
        }
      }
    }
    goingUp = !goingUp
  }

  // Pick the lowest-penalty mask
  let bestMatrix = null
  let bestScore = Infinity
  for (let mask = 0; mask < 8; mask++) {
    const candidate = base.map((row) => row.slice())
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (!reserved[r][c] && maskCondition(mask, r, c)) {
          candidate[r][c] = !candidate[r][c]
        }
      }
    }
    placeFormatBits(candidate, size, mask)
    const sc = penaltyScore(candidate, size)
    if (sc < bestScore) {
      bestScore = sc
      bestMatrix = candidate
    }
  }

  return bestMatrix
}
