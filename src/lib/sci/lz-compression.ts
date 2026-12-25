// LZ77, LZ78 and LZW on bytes, with bit-size accounting, order-0 entropy, normalised compression distance
// and the counting argument (no DOM).
export const MAX_LEN = 258, MIN_MATCH = 3;
export const enc = (s: string): Uint8Array => new TextEncoder().encode(s);
export const dec = (b: Uint8Array): string => new TextDecoder().decode(b);
const clog2 = (n: number) => (n <= 1 ? 0 : Math.ceil(Math.log2(n)));

export type T77 = { pos: number; len: number; lit?: number; d?: number; l?: number };
/** LZ77 with a sliding window: each token is a literal byte or a (distance, length) copy of at least MIN_MATCH bytes. Copies may overlap themselves. */
export function lz77(b: Uint8Array, window = 4096, minMatch = MIN_MATCH): { tokens: T77[]; bits: number } {
  const tokens: T77[] = [], n = b.length; let i = 0;
  const dBits = clog2(window), lBits = clog2(MAX_LEN - minMatch + 1);
  while (i < n) {
    let bl = 0, bd = 0; const lo = Math.max(0, i - window);
    for (let j = i - 1; j >= lo; j--) { let l = 0; while (l < MAX_LEN && i + l < n && b[j + l] === b[i + l]) l++; if (l > bl) { bl = l; bd = i - j; if (l === MAX_LEN) break; } }
    if (bl >= minMatch) { tokens.push({ pos: i, len: bl, d: bd, l: bl }); i += bl; } else { tokens.push({ pos: i, len: 1, lit: b[i] }); i++; }
  }
  let bits = 0; for (const t of tokens) bits += t.lit !== undefined ? 9 : 1 + dBits + lBits;
  return { tokens, bits };
}
export function unlz77(tokens: T77[]): Uint8Array {
  const o: number[] = [];
  for (const t of tokens) { if (t.lit !== undefined) o.push(t.lit); else for (let k = 0; k < t.l!; k++) o.push(o[o.length - t.d!]); }
  return Uint8Array.from(o);
}

export type T78 = { pos: number; len: number; idx: number; ch: number; entry: number };
/** LZ78: each token is (index of the longest known phrase, next byte); the new phrase joins the dictionary. The last token may have no new byte (ch = -1). */
export function lz78(b: Uint8Array): { tokens: T78[]; bits: number; dict: Uint8Array[] } {
  const tokens: T78[] = [], dict: Uint8Array[] = [new Uint8Array(0)], trie = new Map<string, number>(); let i = 0, bits = 0;
  while (i < b.length) {
    let idx = 0, j = i;
    while (j < b.length) { const nx = trie.get(idx + ',' + b[j]); if (nx === undefined) break; idx = nx; j++; }
    if (j < b.length) { const ch = b[j], e = dict.length; trie.set(idx + ',' + ch, e); dict.push(Uint8Array.from([...dict[idx], ch])); tokens.push({ pos: i, len: j - i + 1, idx, ch, entry: e }); bits += clog2(tokens.length) + 8; i = j + 1; }
    else { tokens.push({ pos: i, len: j - i, idx, ch: -1, entry: -1 }); bits += clog2(tokens.length) + 8; i = j; }
  }
  return { tokens, bits, dict };
}
export function unlz78(tokens: T78[]): Uint8Array {
  const dict: number[][] = [[]], o: number[] = [];
  for (const t of tokens) { const s = [...dict[t.idx]]; if (t.ch >= 0) s.push(t.ch); if (t.ch >= 0) dict.push(s); o.push(...s); }
  return Uint8Array.from(o);
}

export type TW = { pos: number; len: number; code: number; width: number; entry: number; str: Uint8Array };
/** LZW: codes 0 to 255 are the bytes; each emitted code adds one phrase (previous phrase plus the next byte). Codes are written with 9 bits, then 10, and so on as the table grows. */
export function lzw(b: Uint8Array): { tokens: TW[]; bits: number; entries: { code: number; str: Uint8Array }[] } {
  const tokens: TW[] = [], entries: { code: number; str: Uint8Array }[] = [], trie = new Map<string, number>(); let next = 256, i = 0, bits = 0;
  while (i < b.length) {
    let code = b[i], j = i + 1;
    while (j < b.length) { const nx = trie.get(code + ',' + b[j]); if (nx === undefined) break; code = nx; j++; }
    const width = Math.max(9, clog2(next + 1));
    let entry = -1, str = new Uint8Array(0);
    if (j < b.length) { entry = next++; trie.set(code + ',' + b[j], entry); str = b.slice(i, j + 1); entries.push({ code: entry, str }); }
    tokens.push({ pos: i, len: j - i, code, width, entry, str }); bits += width; i = j;
  }
  return { tokens, bits, entries };
}
export function unlzw(codes: number[]): Uint8Array {
  const dict = new Map<number, number[]>(); for (let i = 0; i < 256; i++) dict.set(i, [i]);
  let next = 256, prev: number[] | null = null; const o: number[] = [];
  for (const c of codes) {
    let s: number[]; if (dict.has(c)) s = dict.get(c)!; else if (prev && c === next) s = [...prev, prev[0]]; else throw new Error('bad LZW code ' + c);
    o.push(...s); if (prev) dict.set(next++, [...prev, s[0]]); prev = s;
  }
  return Uint8Array.from(o);
}

/** Order-0 entropy in bits per byte: the best a code can do if it only knows how often each byte occurs. */
export function entropy0(b: Uint8Array): number {
  if (!b.length) return 0; const c = new Array(256).fill(0); for (const v of b) c[v]++;
  let h = 0; for (const k of c) if (k) { const p = k / b.length; h -= p * Math.log2(p); } return h;
}
export type Sizes = { n: number; originalBits: number; h0: number; entropyBits: number; lz77: number; lz78: number; lzw: number };
export function sizes(b: Uint8Array, window = 4096): Sizes {
  const h0 = entropy0(b);
  return { n: b.length, originalBits: 8 * b.length, h0, entropyBits: h0 * b.length, lz77: lz77(b, window).bits, lz78: lz78(b).bits, lzw: lzw(b).bits };
}
/** Normalised compression distance (Cilibrasi and Vitanyi 2005) using our LZ77 size as the compressor. */
export function ncd(x: Uint8Array, y: Uint8Array, window = 8192): number {
  const cx = lz77(x, window).bits, cy = lz77(y, window).bits, xy = new Uint8Array(x.length + y.length); xy.set(x); xy.set(y, x.length);
  const cxy = lz77(xy, window).bits; return (cxy - Math.min(cx, cy)) / Math.max(cx, cy);
}
/** Real DEFLATE (LZ77 plus Huffman) size in bytes, where the browser offers CompressionStream. */
export async function deflateSize(b: Uint8Array): Promise<number | null> {
  try {
    const CS = (globalThis as any).CompressionStream; if (!CS) return null;
    const cs = new CS('deflate-raw'), w = cs.writable.getWriter(); w.write(b); w.close();
    const r = cs.readable.getReader(); let n = 0; for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; } return n;
  } catch { return null; }
}
/** Counting argument: at most this fraction of all n-bit files can be mapped to files that are k bits or more shorter. */
export function shrinkFraction(nBits: number, k: number): number { return (2 ** (nBits - k + 1) - 1) / 2 ** nBits; }

export function mulberry32(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function randomText(n: number, alphabet: string, seed = 1): string { const r = mulberry32(seed); let s = ''; for (let i = 0; i < n; i++) s += alphabet[Math.floor(r() * alphabet.length)]; return s; }
