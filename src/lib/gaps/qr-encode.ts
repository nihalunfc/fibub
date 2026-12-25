// QR Code encoder (ISO/IEC 18004), byte mode only, versions 1 to 40, four error-correction levels, all 8 masks with penalty scoring.
// Plain TypeScript, no DOM. Written for fibub; table values are the standard ones from the specification.
export type Ecl = 'L' | 'M' | 'Q' | 'H';
export interface QrResult { version: number; size: number; ecl: Ecl; mask: number; modules: boolean[][] }

const ECC_PER_BLOCK: Record<Ecl, number[]> = {
  L: [-1, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
  M: [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28],
  Q: [-1, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30, 28, 30, 30, 30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
  H: [-1, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
};
const NUM_BLOCKS: Record<Ecl, number[]> = {
  L: [-1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25],
  M: [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49],
  Q: [-1, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34, 34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68],
  H: [-1, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35, 37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81],
};
const FORMAT_BITS: Record<Ecl, number> = { L: 1, M: 0, Q: 3, H: 2 };

export function utf8(s: string): number[] { return Array.from(new TextEncoder().encode(s)); }

/** Number of data modules (bits) in a version, before error correction. */
export function rawModules(ver: number): number {
  let r = (16 * ver + 128) * ver + 64;
  if (ver >= 2) { const n = Math.floor(ver / 7) + 2; r -= (25 * n - 10) * n - 55; if (ver >= 7) r -= 36; }
  return r;
}
export function dataCodewords(ver: number, ecl: Ecl): number {
  return Math.floor(rawModules(ver) / 8) - ECC_PER_BLOCK[ecl][ver] * NUM_BLOCKS[ecl][ver];
}
/** Largest number of bytes that fit at this level (version 40). */
export function maxBytes(ecl: Ecl): number { return dataCodewords(40, ecl) - 3; }

// Reed-Solomon over GF(256), polynomial 0x11D
function rsMul(x: number, y: number): number {
  let z = 0;
  for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11d); z ^= ((y >>> i) & 1) * x; }
  return z;
}
function rsDivisor(deg: number): number[] {
  const r: number[] = new Array(deg).fill(0); r[deg - 1] = 1;
  let root = 1;
  for (let i = 0; i < deg; i++) {
    for (let j = 0; j < r.length; j++) { r[j] = rsMul(r[j], root); if (j + 1 < r.length) r[j] ^= r[j + 1]; }
    root = rsMul(root, 2);
  }
  return r;
}
function rsRemainder(data: number[], div: number[]): number[] {
  const r: number[] = new Array(div.length).fill(0);
  for (const b of data) {
    const f = b ^ (r.shift() as number); r.push(0);
    div.forEach((c, i) => (r[i] ^= rsMul(c, f)));
  }
  return r;
}

function alignPositions(ver: number): number[] {
  if (ver === 1) return [];
  const n = Math.floor(ver / 7) + 2;
  const step = ver === 32 ? 26 : Math.ceil((ver * 4 + 4) / (n * 2 - 2)) * 2;
  const res = [6];
  for (let pos = ver * 4 + 10; res.length < n; pos -= step) res.splice(1, 0, pos);
  return res;
}

function appendBits(bb: number[], val: number, len: number) { for (let i = len - 1; i >= 0; i--) bb.push((val >>> i) & 1); }

function penalty(m: boolean[][], size: number): number {
  let result = 0;
  const run = (get: (a: number, b: number) => boolean) => {
    for (let a = 0; a < size; a++) {
      let color = false, runX = 0; const hist = [0, 0, 0, 0, 0, 0, 0];
      const addHist = (len: number) => { if (hist[0] === 0) len += size; hist.pop(); hist.unshift(len); };
      const countPat = () => {
        const n = hist[1];
        const core = n > 0 && hist[2] === n && hist[3] === n * 3 && hist[4] === n && hist[5] === n;
        return (core && hist[0] >= n * 4 && hist[6] >= n ? 1 : 0) + (core && hist[6] >= n * 4 && hist[0] >= n ? 1 : 0);
      };
      for (let b = 0; b < size; b++) {
        if (get(a, b) === color) { runX++; if (runX === 5) result += 3; else if (runX > 5) result++; }
        else { addHist(runX); if (!color) result += countPat() * 40; color = get(a, b); runX = 1; }
      }
      // terminate run
      addHist(runX);
      if (color) { result += countPat() * 40; addHist(0); runX = 0; }
      addHist(0);
      result += countPat() * 40;
    }
  };
  run((a, b) => m[a][b]);
  run((a, b) => m[b][a]);
  for (let y = 0; y < size - 1; y++) for (let x = 0; x < size - 1; x++) {
    const c = m[y][x]; if (c === m[y][x + 1] && c === m[y + 1][x] && c === m[y + 1][x + 1]) result += 3;
  }
  let dark = 0; for (const row of m) for (const c of row) if (c) dark++;
  const total = size * size;
  result += (Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1) * 10;
  return result;
}

/** Encode bytes (or a string, as UTF-8) as a QR Code. Picks the smallest version at or above minVersion. mask -1 = best. */
export function encode(data: string | number[] | Uint8Array, ecl: Ecl = 'M', opts: { minVersion?: number; mask?: number } = {}): QrResult {
  const bytes = typeof data === 'string' ? utf8(data) : Array.from(data);
  const minV = Math.max(1, Math.min(40, opts.minVersion || 1));
  let ver = minV, bits: number[] = [];
  for (; ; ver++) {
    const ccBits = ver < 10 ? 8 : 16, cap = dataCodewords(ver, ecl) * 8;
    const used = 4 + ccBits + bytes.length * 8;
    if (used <= cap) break;
    if (ver >= 40) throw new Error('Too much text for a QR code at this error-correction level. Shorten it or lower the level.');
  }
  appendBits(bits, 4, 4); appendBits(bits, bytes.length, ver < 10 ? 8 : 16);
  for (const b of bytes) appendBits(bits, b, 8);
  const cap = dataCodewords(ver, ecl) * 8;
  appendBits(bits, 0, Math.min(4, cap - bits.length));
  appendBits(bits, 0, (8 - (bits.length % 8)) % 8);
  for (let pad = 0xec; bits.length < cap; pad ^= 0xec ^ 0x11) appendBits(bits, pad, 8);
  const dc: number[] = [];
  for (let i = 0; i < bits.length; i += 8) { let v = 0; for (let j = 0; j < 8; j++) v = (v << 1) | bits[i + j]; dc.push(v); }

  // blocks + error correction
  const nb = NUM_BLOCKS[ecl][ver], eb = ECC_PER_BLOCK[ecl][ver], raw = Math.floor(rawModules(ver) / 8);
  const shortBlocks = nb - (raw % nb), shortLen = Math.floor(raw / nb);
  const blocks: number[][] = [], div = rsDivisor(eb);
  for (let i = 0, k = 0; i < nb; i++) {
    const dat = dc.slice(k, k + shortLen - eb + (i < shortBlocks ? 0 : 1)); k += dat.length;
    const ec = rsRemainder(dat, div);
    if (i < shortBlocks) dat.push(0);
    blocks.push(dat.concat(ec));
  }
  const all: number[] = [];
  for (let i = 0; i < blocks[0].length; i++) blocks.forEach((b, j) => { if (i !== shortLen - eb || j >= shortBlocks) all.push(b[i]); });

  // matrix
  const size = ver * 4 + 17;
  const m: boolean[][] = Array.from({ length: size }, () => new Array(size).fill(false));
  const fn: boolean[][] = Array.from({ length: size }, () => new Array(size).fill(false));
  const set = (x: number, y: number, d: boolean) => { m[y][x] = d; fn[y][x] = true; };
  for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  const finder = (cx: number, cy: number) => {
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const d = Math.max(Math.abs(dx), Math.abs(dy)), x = cx + dx, y = cy + dy;
      if (x >= 0 && x < size && y >= 0 && y < size) set(x, y, d !== 2 && d !== 4);
    }
  };
  finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
  const ap = alignPositions(ver);
  for (let i = 0; i < ap.length; i++) for (let j = 0; j < ap.length; j++) {
    if ((i === 0 && j === 0) || (i === 0 && j === ap.length - 1) || (i === ap.length - 1 && j === 0)) continue;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(ap[i] + dx, ap[j] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
  }
  const drawFormat = (mask: number) => {
    const d = (FORMAT_BITS[ecl] << 3) | mask; let rem = d;
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    const f = ((d << 10) | rem) ^ 0x5412, bit = (i: number) => ((f >>> i) & 1) !== 0;
    for (let i = 0; i <= 5; i++) set(8, i, bit(i));
    set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8));
    for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i++) set(size - 1 - i, 8, bit(i));
    for (let i = 8; i < 15; i++) set(8, size - 15 + i, bit(i));
    set(8, size - 8, true);
  };
  drawFormat(0);
  if (ver >= 7) {
    let rem = ver; for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
    const bitsV = (ver << 12) | rem;
    for (let i = 0; i < 18; i++) {
      const bit = ((bitsV >>> i) & 1) !== 0, a = size - 11 + (i % 3), b = Math.floor(i / 3);
      set(a, b, bit); set(b, a, bit);
    }
  }
  // zigzag data
  let i = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert++) for (let j = 0; j < 2; j++) {
      const x = right - j, upward = ((right + 1) & 2) === 0, y = upward ? size - 1 - vert : vert;
      if (!fn[y][x] && i < all.length * 8) { m[y][x] = ((all[i >>> 3] >>> (7 - (i & 7))) & 1) !== 0; i++; }
    }
  }
  const applyMask = (mask: number) => {
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      let inv: boolean;
      switch (mask) {
        case 0: inv = (x + y) % 2 === 0; break; case 1: inv = y % 2 === 0; break; case 2: inv = x % 3 === 0; break; case 3: inv = (x + y) % 3 === 0; break;
        case 4: inv = (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0; break; case 5: inv = ((x * y) % 2) + ((x * y) % 3) === 0; break;
        case 6: inv = (((x * y) % 2) + ((x * y) % 3)) % 2 === 0; break; default: inv = (((x + y) % 2) + ((x * y) % 3)) % 2 === 0;
      }
      if (!fn[y][x] && inv) m[y][x] = !m[y][x];
    }
  };
  let best = opts.mask !== undefined && opts.mask >= 0 ? opts.mask : -1;
  if (best < 0) {
    let minP = Infinity;
    for (let mk = 0; mk < 8; mk++) { applyMask(mk); drawFormat(mk); const p = penalty(m, size); if (p < minP) { best = mk; minP = p; } applyMask(mk); }
  }
  applyMask(best); drawFormat(best);
  return { version: ver, size, ecl, mask: best, modules: m };
}

// ---------- output ----------
/** RGBA pixels (Uint8ClampedArray-compatible) of the symbol with a quiet zone, `scale` pixels per module. */
export function toRgba(q: QrResult, scale = 4, border = 4, fg = [0, 0, 0], bg = [255, 255, 255]): { data: Uint8ClampedArray; width: number; height: number } {
  const w = (q.size + border * 2) * scale, data = new Uint8ClampedArray(w * w * 4);
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) {
    const mx = Math.floor(x / scale) - border, my = Math.floor(y / scale) - border;
    const on = mx >= 0 && my >= 0 && mx < q.size && my < q.size && q.modules[my][mx], c = on ? fg : bg, o = (y * w + x) * 4;
    data[o] = c[0]; data[o + 1] = c[1]; data[o + 2] = c[2]; data[o + 3] = 255;
  }
  return { data, width: w, height: w };
}
export function toSvg(q: QrResult, px = 512, border = 4, fg = '#000000', bg = '#ffffff'): string {
  const n = q.size + border * 2; let d = '';
  q.modules.forEach((row, y) => { let x = 0; while (x < q.size) { if (!row[x]) { x++; continue; } let e = x; while (e < q.size && row[e]) e++; d += `M${x + border} ${y + border}h${e - x}v1h${-(e - x)}z`; x = e; } });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" width="${px}" height="${px}" shape-rendering="crispEdges"><rect width="${n}" height="${n}" fill="${bg}"/><path d="${d}" fill="${fg}"/></svg>`;
}

// ---------- payload builders ----------
const wifiEsc = (s: string) => s.replace(/([\;,:"])/g, '\\$1');
export function wifiPayload(ssid: string, password: string, type: 'WPA' | 'WEP' | 'nopass', hidden = false): string {
  return `WIFI:T:${type};S:${wifiEsc(ssid)};${type === 'nopass' ? '' : `P:${wifiEsc(password)};`}${hidden ? 'H:true;' : ''};`;
}
const vEsc = (s: string) => s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');
export function vcardPayload(c: { first?: string; last?: string; org?: string; title?: string; phone?: string; email?: string; url?: string; address?: string }): string {
  const L = ['BEGIN:VCARD', 'VERSION:3.0', `N:${vEsc(c.last || '')};${vEsc(c.first || '')};;;`, `FN:${vEsc(((c.first || '') + ' ' + (c.last || '')).trim())}`];
  if (c.org) L.push('ORG:' + vEsc(c.org)); if (c.title) L.push('TITLE:' + vEsc(c.title));
  if (c.phone) L.push('TEL:' + c.phone.replace(/[^\d+]/g, '')); if (c.email) L.push('EMAIL:' + c.email.trim());
  if (c.url) L.push('URL:' + c.url.trim()); if (c.address) L.push('ADR:;;' + vEsc(c.address) + ';;;;');
  L.push('END:VCARD'); return L.join('\r\n');
}
export function emailPayload(to: string, subject = '', body = ''): string {
  const q: string[] = []; if (subject) q.push('subject=' + encodeURIComponent(subject)); if (body) q.push('body=' + encodeURIComponent(body));
  return 'mailto:' + to.trim() + (q.length ? '?' + q.join('&') : '');
}
export function smsPayload(num: string, msg = ''): string { return 'SMSTO:' + num.replace(/[^\d+]/g, '') + ':' + msg; }
export function phonePayload(num: string): string { return 'tel:' + num.replace(/[^\d+]/g, ''); }
