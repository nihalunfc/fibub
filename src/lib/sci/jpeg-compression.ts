// JPEG baseline maths: 8x8 DCT, the standard quantisation tables with the IJG quality scale, zigzag,
// RGB <-> YCbCr, 4:2:0 chroma subsampling and an entropy estimate of the compressed size. No DOM.
export const N = 8;
/** Orthonormal 8-point DCT-II matrix: C[u][x] = a(u) cos((2x+1) u pi / 16). */
export const DCT: number[][] = Array.from({ length: 8 }, (_, u) => Array.from({ length: 8 }, (_, x) => (u === 0 ? Math.SQRT1_2 : 1) * 0.5 * Math.cos(((2 * x + 1) * u * Math.PI) / 16)));
/** 2-D DCT of one block (row-major 64 values, already level-shifted). Coefficient (v, u) is at index v * 8 + u. */
export function dct8(b: ArrayLike<number>): Float64Array {
  const t = new Float64Array(64), o = new Float64Array(64);
  for (let y = 0; y < 8; y++) for (let u = 0; u < 8; u++) { let s = 0; for (let x = 0; x < 8; x++) s += DCT[u][x] * b[y * 8 + x]; t[y * 8 + u] = s; }
  for (let u = 0; u < 8; u++) for (let v = 0; v < 8; v++) { let s = 0; for (let y = 0; y < 8; y++) s += DCT[v][y] * t[y * 8 + u]; o[v * 8 + u] = s; }
  return o;
}
export function idct8(c: ArrayLike<number>): Float64Array {
  const t = new Float64Array(64), o = new Float64Array(64);
  for (let v = 0; v < 8; v++) for (let x = 0; x < 8; x++) { let s = 0; for (let u = 0; u < 8; u++) s += DCT[u][x] * c[v * 8 + u]; t[v * 8 + x] = s; }
  for (let x = 0; x < 8; x++) for (let y = 0; y < 8; y++) { let s = 0; for (let v = 0; v < 8; v++) s += DCT[v][y] * t[v * 8 + x]; o[y * 8 + x] = s; }
  return o;
}
/** The 8x8 pattern (values -1..1 scaled) of basis function (u horizontal, v vertical). */
export function basis(u: number, v: number): Float64Array { const o = new Float64Array(64); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) o[y * 8 + x] = DCT[u][x] * DCT[v][y] * 4; return o; }

/** Annex K luminance and chrominance quantisation tables of the JPEG standard (quality 50). */
export const LUMA_Q = [16, 11, 10, 16, 24, 40, 51, 61, 12, 12, 14, 19, 26, 58, 60, 55, 14, 13, 16, 24, 40, 57, 69, 56, 14, 17, 22, 29, 51, 87, 80, 62, 18, 22, 37, 56, 68, 109, 103, 77, 24, 35, 55, 64, 81, 104, 113, 92, 49, 64, 78, 87, 103, 121, 120, 101, 72, 92, 95, 98, 112, 100, 103, 99];
export const CHROMA_Q = [17, 18, 24, 47, 99, 99, 99, 99, 18, 21, 26, 66, 99, 99, 99, 99, 24, 26, 56, 99, 99, 99, 99, 99, 47, 66, 99, 99, 99, 99, 99, 99, ...new Array(32).fill(99)];
/** Independent JPEG Group quality scaling (the quality slider of most encoders), quality 1..100. */
export function scaleQ(table: number[], quality: number): number[] {
  const q = Math.max(1, Math.min(100, Math.round(quality))), s = q < 50 ? 5000 / q : 200 - 2 * q;
  return table.map((t) => Math.max(1, Math.min(255, Math.floor((t * s + 50) / 100))));
}
/** Zigzag scan: ZIGZAG[i] is the row-major index of the i-th coefficient in scan order. */
export const ZIGZAG: number[] = (() => { const o: number[] = []; for (let s = 0; s < 15; s++) { const cells: number[] = []; for (let v = 0; v < 8; v++) { const u = s - v; if (u >= 0 && u < 8) cells.push(v * 8 + u); } if (s % 2 === 0) cells.reverse(); o.push(...cells); } return o; })();

// ---------- colour ----------
export function rgb2ycc(r: number, g: number, b: number): [number, number, number] { return [0.299 * r + 0.587 * g + 0.114 * b, 128 - 0.168736 * r - 0.331264 * g + 0.5 * b, 128 + 0.5 * r - 0.418688 * g - 0.081312 * b]; }
export function ycc2rgb(y: number, cb: number, cr: number): [number, number, number] { return [y + 1.402 * (cr - 128), y - 0.344136 * (cb - 128) - 0.714136 * (cr - 128), y + 1.772 * (cb - 128)]; }
const clamp = (v: number) => (v < 0 ? 0 : v > 255 ? 255 : v);

export type Planes = { w: number; h: number; y: Float64Array; cb: Float64Array; cr: Float64Array };
export function toPlanes(rgba: ArrayLike<number>, w: number, h: number): Planes {
  const y = new Float64Array(w * h), cb = new Float64Array(w * h), cr = new Float64Array(w * h);
  for (let i = 0; i < w * h; i++) { const [a, b, c] = rgb2ycc(rgba[i * 4], rgba[i * 4 + 1], rgba[i * 4 + 2]); y[i] = a; cb[i] = b; cr[i] = c; }
  return { w, h, y, cb, cr };
}
export function toRgba(p: Planes): Uint8ClampedArray {
  const o = new Uint8ClampedArray(p.w * p.h * 4);
  for (let i = 0; i < p.w * p.h; i++) { const [r, g, b] = ycc2rgb(p.y[i], p.cb[i], p.cr[i]); o[i * 4] = Math.round(clamp(r)); o[i * 4 + 1] = Math.round(clamp(g)); o[i * 4 + 2] = Math.round(clamp(b)); o[i * 4 + 3] = 255; }
  return o;
}
/** Average each 2x2 square (4:2:0). Odd sizes repeat the last row or column. */
export function down2(a: Float64Array, w: number, h: number) { const cw = (w + 1) >> 1, ch = (h + 1) >> 1, o = new Float64Array(cw * ch); for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { const x1 = Math.min(w - 1, 2 * x + 1), y1 = Math.min(h - 1, 2 * y + 1); o[y * cw + x] = (a[2 * y * w + 2 * x] + a[2 * y * w + x1] + a[y1 * w + 2 * x] + a[y1 * w + x1]) / 4; } return { a: o, w: cw, h: ch }; }
/** Bilinear-free upsampling by repeating each sample (what simple decoders do). */
export function up2(a: Float64Array, cw: number, w: number, h: number) { const o = new Float64Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) o[y * w + x] = a[(y >> 1) * cw + (x >> 1)]; return o; }

// ---------- one channel through the JPEG chain ----------
export type Channel = { w: number; h: number; bw: number; bh: number; q: Int32Array; recon: Float64Array };
/** Level shift, DCT, quantise (round to nearest), and reconstruct. q holds the quantised coefficients block by block (64 per block, row-major). */
export function codeChannel(a: Float64Array, w: number, h: number, qt: number[]): Channel {
  const bw = Math.ceil(w / 8), bh = Math.ceil(h / 8), q = new Int32Array(bw * bh * 64), recon = new Float64Array(w * h), blk = new Float64Array(64), co = new Float64Array(64);
  for (let by = 0; by < bh; by++) for (let bx = 0; bx < bw; bx++) {
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) blk[y * 8 + x] = a[Math.min(h - 1, by * 8 + y) * w + Math.min(w - 1, bx * 8 + x)] - 128;
    const c = dct8(blk), o = (by * bw + bx) * 64;
    for (let i = 0; i < 64; i++) { q[o + i] = Math.round(c[i] / qt[i]); co[i] = q[o + i] * qt[i]; }
    const r = idct8(co);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const X = bx * 8 + x, Y = by * 8 + y; if (X < w && Y < h) recon[Y * w + X] = r[y * 8 + x] + 128; }
  }
  return { w, h, bw, bh, q, recon };
}
/** Estimated size in bits of baseline JPEG entropy coding for one or more channels sharing statistics: DC differences by size category,
 *  AC coefficients as (zero-run, size) symbols with EOB and ZRL, each symbol costing its own Shannon information, plus the extra bits of every value. */
export function entropyBits(chs: Channel[]): { bits: number; nonzero: number; blocks: number } {
  let bits = 0, nonzero = 0, blocks = 0; const cat = (v: number) => (v === 0 ? 0 : Math.floor(Math.log2(Math.abs(v))) + 1);
  const dcH = new Map<number, number>(), acH = new Map<number, number>(); let extra = 0;
  for (const ch of chs) { let prev = 0; for (let b = 0; b < ch.bw * ch.bh; b++) { blocks++; const o = b * 64, d = ch.q[o] - prev; prev = ch.q[o]; const c = cat(d); dcH.set(c, (dcH.get(c) ?? 0) + 1); extra += c;
    let last = 0; for (let i = 63; i >= 1; i--) if (ch.q[o + ZIGZAG[i]] !== 0) { last = i; break; }
    let run = 0; for (let i = 1; i <= last; i++) { const v = ch.q[o + ZIGZAG[i]]; if (v === 0) { run++; if (run === 16) { acH.set(0xf0, (acH.get(0xf0) ?? 0) + 1); run = 0; } continue; } const s = cat(v); acH.set(run * 16 + s, (acH.get(run * 16 + s) ?? 0) + 1); extra += s; nonzero++; run = 0; }
    if (last < 63) acH.set(0, (acH.get(0) ?? 0) + 1); } }
  const ent = (m: Map<number, number>) => { let t = 0, s = 0; for (const v of m.values()) t += v; for (const v of m.values()) s -= v * Math.log2(v / t); return s; };
  bits = ent(dcH) + ent(acH) + extra; return { bits, nonzero, blocks };
}
export const psnr = (a: ArrayLike<number>, b: ArrayLike<number>) => { let s = 0; for (let i = 0; i < a.length; i++) s += (a[i] - b[i]) ** 2; s /= a.length; return s === 0 ? Infinity : 10 * Math.log10((255 * 255) / s); };

export type Result = { w: number; h: number; rgba: Uint8ClampedArray; bits: number; bytes: number; bpp: number; ratio: number; psnr: number; psnrY: number; nonzero: number; blocks: number; luma: Channel; cb: Channel; cr: Channel; qL: number[]; qC: number[]; planes: Planes };
/** Run a whole image through JPEG at a quality, with or without 4:2:0 chroma subsampling. */
export function compress(rgba: ArrayLike<number>, w: number, h: number, quality: number, subsample = true): Result {
  const P = toPlanes(rgba, w, h), qL = scaleQ(LUMA_Q, quality), qC = scaleQ(CHROMA_Q, quality);
  const luma = codeChannel(P.y, w, h, qL); let cb: Channel, cr: Channel, cbR: Float64Array, crR: Float64Array;
  if (subsample) { const a = down2(P.cb, w, h), b = down2(P.cr, w, h); cb = codeChannel(a.a, a.w, a.h, qC); cr = codeChannel(b.a, b.w, b.h, qC); cbR = up2(cb.recon, a.w, w, h); crR = up2(cr.recon, b.w, w, h); }
  else { cb = codeChannel(P.cb, w, h, qC); cr = codeChannel(P.cr, w, h, qC); cbR = cb.recon; crR = cr.recon; }
  const out = toRgba({ w, h, y: luma.recon, cb: cbR, cr: crR }), e1 = entropyBits([luma]), e2 = entropyBits([cb, cr]), bits = e1.bits + e2.bits;
  const src = new Uint8ClampedArray(w * h * 3), dst = new Uint8ClampedArray(w * h * 3); for (let i = 0; i < w * h; i++) for (let c = 0; c < 3; c++) { src[i * 3 + c] = rgba[i * 4 + c]; dst[i * 3 + c] = out[i * 4 + c]; }
  const yo = new Float64Array(w * h); for (let i = 0; i < w * h; i++) yo[i] = Math.round(P.y[i]);
  return { w, h, rgba: out, bits, bytes: bits / 8, bpp: bits / (w * h), ratio: (w * h * 24) / bits, psnr: psnr(src, dst), psnrY: psnr(yo, luma.recon.map((v) => Math.max(0, Math.min(255, Math.round(v))))), nonzero: e1.nonzero + e2.nonzero, blocks: e1.blocks + e2.blocks, luma, cb, cr, qL, qC, planes: P };
}
/** Size (bytes) and PSNR at a list of qualities, for the size-versus-quality curve. */
export function curve(rgba: ArrayLike<number>, w: number, h: number, subsample: boolean, qualities = [5, 10, 20, 30, 40, 50, 60, 70, 80, 90, 95, 100]) { return qualities.map((q) => { const r = compress(rgba, w, h, q, subsample); return { quality: q, bytes: r.bytes, bpp: r.bpp, psnr: r.psnr }; }); }
/** Save the picture again and again. With shift, the image is moved by (dx, dy) pixels (edge pixels repeated) before every save so the 8x8 grid
 *  falls somewhere new; without it the blocks line up each time. PSNR is measured against the original moved the same way. */
export function generations(rgba: ArrayLike<number>, w: number, h: number, quality: number, count: number, shift: boolean, dx = 3, dy = 5) {
  const mv = (a: ArrayLike<number>, sx: number, sy: number) => { const o = new Uint8ClampedArray(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = Math.min(w - 1, x + sx), Y = Math.min(h - 1, y + sy); for (let c = 0; c < 4; c++) o[(y * w + x) * 4 + c] = a[(Y * w + X) * 4 + c]; } return o; };
  let cur: Uint8ClampedArray = Uint8ClampedArray.from(rgba as ArrayLike<number>), ref: Uint8ClampedArray = Uint8ClampedArray.from(rgba as ArrayLike<number>); const ps: number[] = [], sizes: number[] = [];
  for (let g = 0; g < count; g++) { if (shift && g > 0) { cur = mv(cur, dx, dy); ref = mv(ref, dx, dy); } const r = compress(cur, w, h, quality, true); cur = r.rgba; sizes.push(r.bytes); const a = new Uint8ClampedArray(w * h * 3), b = new Uint8ClampedArray(w * h * 3); for (let i = 0; i < w * h; i++) for (let c = 0; c < 3; c++) { a[i * 3 + c] = ref[i * 4 + c]; b[i * 3 + c] = cur[i * 4 + c]; } ps.push(psnr(a, b)); }
  return { psnr: ps, bytes: sizes, rgba: cur };
}

// ---------- test pictures made from maths ----------
export type Preset = 'photo' | 'gradient' | 'edge' | 'text' | 'colour' | 'texture';
export function mulberry32(a: number) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function vnoise(seed: number) { const r = mulberry32(seed), g = new Float64Array(33 * 33).map(() => r()); const sm = (t: number) => t * t * (3 - 2 * t); return (x: number, y: number) => { const X = Math.floor(x), Y = Math.floor(y), fx = sm(x - X), fy = sm(y - Y), at = (i: number, j: number) => g[(j & 31) * 33 + (i & 31)]; return at(X, Y) * (1 - fx) * (1 - fy) + at(X + 1, Y) * fx * (1 - fy) + at(X, Y + 1) * (1 - fx) * fy + at(X + 1, Y + 1) * fx * fy; }; }
const FONT: Record<string, string[]> = { J: ['00111', '00010', '00010', '00010', '10010', '10010', '01100'], P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'], E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'], G: ['01110', '10001', '10000', '10111', '10001', '10001', '01111'], F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'], I: ['11111', '00100', '00100', '00100', '00100', '00100', '11111'], B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'], U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'] };
/** A w x h RGBA test picture. */
export function preset(kind: Preset, w = 128, h = 128): Uint8ClampedArray {
  const o = new Uint8ClampedArray(w * h * 4), n1 = vnoise(3), n2 = vnoise(9), set = (x: number, y: number, r: number, g: number, b: number) => { const i = (y * w + x) * 4; o[i] = r; o[i + 1] = g; o[i + 2] = b; o[i + 3] = 255; };
  const rnd = mulberry32(5);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const u = x / w, v = y / h;
    if (kind === 'photo') { // sky, sun, two hills, with soft texture
      let r = 120 + 90 * v, g = 170 + 60 * v, b = 235 - 30 * v; const sun = Math.hypot(u - 0.72, v - 0.2); if (sun < 0.1) { r = 255; g = 236; b = 160; } else if (sun < 0.18) { const t = (0.18 - sun) / 0.08; r += (255 - r) * t * 0.5; g += (240 - g) * t * 0.5; b += (180 - b) * t * 0.3; }
      const h1 = 0.62 + 0.12 * Math.sin(u * 5 + 1) + 0.05 * n1(u * 8, 3), h2 = 0.78 + 0.07 * Math.sin(u * 7 + 4) + 0.04 * n2(u * 9, 7);
      if (v > h1) { const t = 0.8 + 0.5 * n1(u * 20, v * 20); r = 60 * t; g = 120 * t; b = 70 * t; } if (v > h2) { const t = 0.8 + 0.6 * n2(u * 26 + 5, v * 26); r = 110 * t; g = 150 * t; b = 60 * t; }
      const tx = (n1(u * 40, v * 40) - 0.5) * 14; set(x, y, r + tx, g + tx, b + tx);
    } else if (kind === 'gradient') { set(x, y, 40 + 180 * u, 60 + 120 * v, 200 - 140 * u * v); }
    else if (kind === 'edge') { // one sharp vertical step, a diagonal line and a circle outline on grey
      let c = x < 67 * w / 128 ? 40 : 215; if (Math.abs(Math.hypot(u - 0.27, v - 0.5) - 0.17) < 0.012) c = 235; if (Math.abs(u - v - 0.15) < 0.01 && x >= 67 * w / 128) c = 30; set(x, y, c, c, c);
    } else if (kind === 'colour') { // red/blue stripes and a green square on yellow: hard colour edges
      let r = 255, g = 220, b = 60; const s = Math.floor(x / 4) % 2; if (v < 0.5) { r = s ? 220 : 20; g = 30; b = s ? 30 : 220; } if (u > 0.55 && u < 0.85 && v > 0.6 && v < 0.9) { r = 20; g = 170; b = 70; } set(x, y, r, g, b);
    } else if (kind === 'texture') { const t = n1(u * 60, v * 60) * 0.6 + n2(u * 120, v * 120) * 0.4; set(x, y, 40 + 190 * t, 70 + 150 * t + rnd() * 30, 50 + 160 * t); }
    else set(x, y, 250, 248, 240);
  }
  if (kind === 'text') { // black text and thin lines on paper
    const glyph = (ch: string, ox: number, oy: number, sc: number) => { const g = FONT[ch]; for (let r = 0; r < 7; r++) for (let c = 0; c < 5; c++) if (g[r][c] === '1') for (let dy = 0; dy < sc; dy++) for (let dx = 0; dx < sc; dx++) { const X = ox + c * sc + dx, Y = oy + r * sc + dy; if (X < w && Y < h) set(X, Y, 15, 15, 15); } };
    'JPEG'.split('').forEach((ch, i) => glyph(ch, 8 + i * 30, 10, 4)); 'BIG'.split('').forEach((ch, i) => glyph(ch, 8 + i * 15, 50, 2)); 'FIJI'.split('').forEach((ch, i) => glyph(ch, 70 + i * 12, 50, 2));
    for (let y = 80; y < h - 4; y += 6) for (let x = 6; x < w - 6; x++) set(x, y, 20, 20, 20); for (let x = 10; x < w - 10; x += 12) for (let y = 84; y < h - 6; y++) set(x, y, 40, 40, 160);
  }
  return o;
}
