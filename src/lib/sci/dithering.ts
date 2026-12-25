// #T1959 Dithering: pure maths, no DOM. A grey image (values 0..1) is turned into a few palette colours.

export type Kernel = { name: string; div: number; taps: [number, number, number][]; note: string };
/** Error diffusion kernels. A tap is [dx, dy, weight]; the pixel being decided is at (0, 0) and the scan moves to +x. */
export const KERNELS: Record<string, Kernel> = {
  fs: { name: 'Floyd-Steinberg', div: 16, taps: [[1, 0, 7], [-1, 1, 3], [0, 1, 5], [1, 1, 1]], note: 'Floyd and Steinberg, 1976. Passes all of the error on, to 4 neighbours.' },
  atkinson: { name: 'Atkinson', div: 8, taps: [[1, 0, 1], [2, 0, 1], [-1, 1, 1], [0, 1, 1], [1, 1, 1], [0, 2, 1]], note: 'Bill Atkinson, early Macintosh. Passes on only 6/8 of the error: crisper, but pure darks and lights clip.' },
  jjn: { name: 'Jarvis-Judice-Ninke', div: 48, taps: [[1, 0, 7], [2, 0, 5], [-2, 1, 3], [-1, 1, 5], [0, 1, 7], [1, 1, 5], [2, 1, 3], [-2, 2, 1], [-1, 2, 3], [0, 2, 5], [1, 2, 3], [2, 2, 1]], note: 'Jarvis, Judice and Ninke, 1976. A wide kernel (12 neighbours): smoother, slower.' },
  stucki: { name: 'Stucki', div: 42, taps: [[1, 0, 8], [2, 0, 4], [-2, 1, 2], [-1, 1, 4], [0, 1, 8], [1, 1, 4], [2, 1, 2], [-2, 2, 1], [-1, 2, 2], [0, 2, 4], [1, 2, 2], [2, 2, 1]], note: 'Peter Stucki, 1981. Like Jarvis-Judice-Ninke with weights that are powers of 2, so it is quick to compute.' },
};
export const ORDERED = ['bayer2', 'bayer4', 'bayer8', 'blue'] as const;
export const METHODS = ['threshold', 'random', 'bayer2', 'bayer4', 'bayer8', 'blue', 'fs', 'atkinson', 'jjn', 'stucki'] as const;
export type Method = (typeof METHODS)[number];
export const kernelSum = (k: Kernel) => k.taps.reduce((a, t) => a + t[2], 0);

/** Bayer index matrix of side 2^k (entries 0 .. 4^k - 1), by the recursive rule M(2n) = [[4M, 4M+2], [4M+3, 4M+1]]. */
export function bayer(side: number): number[][] {
  let m = [[0]];
  for (let s = 1; s < side; s *= 2) {
    const n = m.length, o: number[][] = Array.from({ length: 2 * n }, () => new Array(2 * n).fill(0));
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const v = 4 * m[y][x]; o[y][x] = v; o[y][x + n] = v + 2; o[y + n][x] = v + 3; o[y + n][x + n] = v + 1; }
    m = o;
  }
  return m;
}

export function rng(seed: number) { let a = (seed >>> 0) || 1; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/** Blue-noise rank mask of side s by void-and-cluster (Ulichney 1993): ranks 0 .. s*s - 1, torus wrapped. */
export function blueNoise(s = 64, seed = 1, sigma = 1.5): Int32Array {
  const N = s * s, R = rng(seed), rad = Math.ceil(sigma * 3.2), pat = new Uint8Array(N), en = new Float64Array(N);
  const ker: [number, number, number][] = [];
  for (let dy = -rad; dy <= rad; dy++) for (let dx = -rad; dx <= rad; dx++) ker.push([dx, dy, Math.exp(-(dx * dx + dy * dy) / (2 * sigma * sigma))]);
  const splat = (i: number, sgn: number) => { const x = i % s, y = (i / s) | 0; for (const [dx, dy, w] of ker) en[((y + dy + s) % s) * s + ((x + dx + s) % s)] += sgn * w; };
  const tightest = () => { let b = -1, bi = -1; for (let i = 0; i < N; i++) if (pat[i] && en[i] > b) { b = en[i]; bi = i; } return bi; };
  const largestVoid = () => { let b = Infinity, bi = -1; for (let i = 0; i < N; i++) if (!pat[i] && en[i] < b) { b = en[i]; bi = i; } return bi; };
  const ones = Math.round(N * 0.1);
  const order = Array.from({ length: N }, (_, i) => i); for (let i = N - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  for (let i = 0; i < ones; i++) { pat[order[i]] = 1; splat(order[i], 1); }
  for (let guard = 0; guard < 4 * N; guard++) { const a = tightest(); pat[a] = 0; splat(a, -1); const b = largestVoid(); if (a === b) { pat[a] = 1; splat(a, 1); break; } pat[b] = 1; splat(b, 1); }
  const rank = new Int32Array(N);
  const p1 = pat.slice(), e1 = en.slice();
  // phase 1: remove tightest clusters, giving ranks ones-1 down to 0
  for (let r = ones - 1; r >= 0; r--) { const a = tightest(); rank[a] = r; pat[a] = 0; splat(a, -1); }
  pat.set(p1); en.set(e1);
  // phases 2 and 3: fill the largest voids, giving ranks ones .. N-1
  for (let r = ones; r < N; r++) { const b = largestVoid(); rank[b] = r; pat[b] = 1; splat(b, 1); }
  return rank;
}

export type Palette = { name: string; colours: [number, number, number][]; grey: boolean };
export const PALETTES: Record<string, { name: string; colours: string[] }> = {
  one: { name: '1-bit: black and white', colours: ['#000000', '#ffffff'] },
  g4: { name: '4 greys', colours: ['#000000', '#555555', '#aaaaaa', '#ffffff'] },
  g8: { name: '8 greys', colours: ['#000000', '#242424', '#494949', '#6d6d6d', '#929292', '#b6b6b6', '#dbdbdb', '#ffffff'] },
  cga: { name: 'CGA: black, cyan, magenta, white', colours: ['#000000', '#55ffff', '#ff55ff', '#ffffff'] },
  green: { name: 'Phosphor: black and green', colours: ['#000000', '#33ff66'] },
};
export function parseHex(text: string): { colours: string[] } | { error: string } {
  const toks = text.split(/[\s,;]+/).filter(Boolean), out: string[] = [];
  for (const t of toks) {
    const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(t);
    if (!m) return { error: `"${t}" is not a colour. Use hex codes such as #000000 or #f80, separated by spaces.` };
    let h = m[1].toLowerCase(); if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    if (!out.includes('#' + h)) out.push('#' + h);
  }
  if (out.length < 2) return { error: 'Type at least two different colours, for example #000000 #ff0000 #ffffff.' };
  if (out.length > 64) return { error: 'At most 64 colours, please.' };
  return { colours: out };
}
export function makePalette(name: string, hex: string[]): Palette {
  const colours = hex.map((h) => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255] as [number, number, number]);
  return { name, colours, grey: colours.every((c) => c[0] === c[1] && c[1] === c[2]) };
}

export const toLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
export const toSrgb = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055);
/** Brightness of a colour to the eye (Rec. 709 luminance of linear light). */
export const lumLinear = (c: [number, number, number]) => 0.2126 * toLinear(c[0]) + 0.7152 * toLinear(c[1]) + 0.0722 * toLinear(c[2]);

export type Opts = { method: Method; palette: Palette; serpentine?: boolean; linear?: boolean; seed?: number; mask?: Int32Array; maskSide?: number };
export type Result = { idx: Uint8Array; w: number; h: number };

/** Dither a grey image g (0..1, w*h) to palette indices. */
export function dither(g: ArrayLike<number>, w: number, h: number, o: Opts): Result {
  const P = o.palette, K = P.colours.length, idx = new Uint8Array(w * h);
  // working space: sRGB values by default; linear light when asked (palette converted the same way)
  const conv = o.linear ? toLinear : (v: number) => v;
  const pal = P.colours.map((c) => [conv(c[0]), conv(c[1]), conv(c[2])]);
  const nearest = (r: number, gg: number, b: number) => { let bi = 0, bd = Infinity; for (let i = 0; i < K; i++) { const p = pal[i], d = (p[0] - r) ** 2 + (p[1] - gg) ** 2 + (p[2] - b) ** 2; if (d < bd) { bd = d; bi = i; } } return bi; };
  const spread = P.grey ? 1 / (K - 1) : 0.5 * (o.linear ? 1 : 1);
  const R = rng(o.seed ?? 1);
  const m = o.method;
  if (m === 'threshold' || m === 'random' || m === 'bayer2' || m === 'bayer4' || m === 'bayer8' || m === 'blue') {
    let side = 0, M: ArrayLike<number> | null = null, den = 1;
    if (m === 'bayer2' || m === 'bayer4' || m === 'bayer8') { side = m === 'bayer2' ? 2 : m === 'bayer4' ? 4 : 8; const b = bayer(side); M = b.flat(); den = side * side; }
    else if (m === 'blue') { side = o.maskSide ?? 64; M = o.mask ?? blueNoise(side, 1); den = side * side; }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const v = conv(g[y * w + x]);
      let t = 0;
      if (m === 'random') t = R() - 0.5; else if (M) t = (M[(y % side) * side + (x % side)] + 0.5) / den - 0.5;
      const u = v + t * spread;
      idx[y * w + x] = nearest(u, u, u);
    }
    return { idx, w, h };
  }
  const k = KERNELS[m]; if (!k) throw new Error('unknown method ' + m);
  const er = new Float32Array(w * h), eg = new Float32Array(w * h), eb = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) { const v = conv(g[i]); er[i] = v; eg[i] = v; eb[i] = v; }
  for (let y = 0; y < h; y++) {
    const rev = !!o.serpentine && y % 2 === 1;
    for (let s = 0; s < w; s++) {
      const x = rev ? w - 1 - s : s, i = y * w + x, r = er[i], gg = eg[i], b = eb[i], q = nearest(r, gg, b), p = pal[q];
      idx[i] = q;
      const dr = r - p[0], dg = gg - p[1], db = b - p[2];
      for (const [dx, dy, wt] of k.taps) {
        const xx = x + (rev ? -dx : dx), yy = y + dy;
        if (xx < 0 || xx >= w || yy >= h) continue;
        const j = yy * w + xx, f = wt / k.div; er[j] += dr * f; eg[j] += dg * f; eb[j] += db * f;
      }
    }
  }
  return { idx, w, h };
}

/** Output as linear-light RGB planes (what the eye adds up). */
export function toLinearRgb(res: Result, P: Palette) {
  const n = res.w * res.h, r = new Float32Array(n), g = new Float32Array(n), b = new Float32Array(n);
  const L = P.colours.map((c) => [toLinear(c[0]), toLinear(c[1]), toLinear(c[2])]);
  for (let i = 0; i < n; i++) { const c = L[res.idx[i]]; r[i] = c[0]; g[i] = c[1]; b[i] = c[2]; }
  return { r, g, b };
}
export function greyLinear(g: ArrayLike<number>) { const o = new Float32Array(g.length); for (let i = 0; i < g.length; i++) o[i] = toLinear(g[i]); return o; }

/** Gaussian blur (separable, edges clamped). */
export function blur(a: ArrayLike<number>, w: number, h: number, sigma: number): Float32Array {
  const r = Math.max(1, Math.ceil(sigma * 3)), k = new Float32Array(2 * r + 1); let s = 0;
  for (let i = -r; i <= r; i++) { k[i + r] = Math.exp(-(i * i) / (2 * sigma * sigma)); s += k[i + r]; } for (let i = 0; i < k.length; i++) k[i] /= s;
  const t = new Float32Array(w * h), o = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = 0; for (let i = -r; i <= r; i++) v += k[i + r] * a[y * w + Math.min(w - 1, Math.max(0, x + i))]; t[y * w + x] = v; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = 0; for (let i = -r; i <= r; i++) v += k[i + r] * t[Math.min(h - 1, Math.max(0, y + i)) * w + x]; o[y * w + x] = v; }
  return o;
}

export type Report = { meanIn: number; meanOut: number; meanErr: number; colourErr: number; blurRmse: number; used: number };
/** Mean brightness error, mean colour cast (how far the average output is from a neutral grey) and error after blurring, all in linear light. */
export function report(g: ArrayLike<number>, res: Result, P: Palette, sigma: number): Report {
  const { w, h } = res, n = w * h, lin = greyLinear(g), out = toLinearRgb(res, P);
  let mi = 0, mr = 0, mg = 0, mb = 0, ol = 0; const used = new Set<number>();
  const Y = new Float32Array(n);
  for (let i = 0; i < n; i++) { mi += lin[i]; mr += out.r[i]; mg += out.g[i]; mb += out.b[i]; Y[i] = 0.2126 * out.r[i] + 0.7152 * out.g[i] + 0.0722 * out.b[i]; ol += Y[i]; used.add(res.idx[i]); }
  mi /= n; mr /= n; mg /= n; mb /= n; ol /= n;
  const bi = blur(lin, w, h, sigma), br = blur(out.r, w, h, sigma), bg = blur(out.g, w, h, sigma), bb = blur(out.b, w, h, sigma);
  let se = 0; for (let i = 0; i < n; i++) { const d = (br[i] - bi[i]) ** 2 + (bg[i] - bi[i]) ** 2 + (bb[i] - bi[i]) ** 2; se += d / 3; }
  return { meanIn: mi, meanOut: ol, meanErr: ol - mi, colourErr: Math.sqrt(((mr - (mr + mg + mb) / 3) ** 2 + (mg - (mr + mg + mb) / 3) ** 2 + (mb - (mr + mg + mb) / 3) ** 2) / 3), blurRmse: Math.sqrt(se / n), used: used.size };
}

export type Preset = 'gradient' | 'circle' | 'photo' | 'flat';
/** Test images, values 0..1. */
export function preset(id: Preset, w: number, h: number, level = 0.5): Float32Array {
  const g = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const u = (x + 0.5) / w, v = (y + 0.5) / h; let val = 0;
    if (id === 'gradient') val = u;
    else if (id === 'flat') val = level;
    else if (id === 'circle') {
      const dx = u - 0.5, dy = v - 0.5, r = Math.sqrt(dx * dx + dy * dy);
      if (r < 0.4) { const nx = (u - 0.4) / 0.4, ny = (v - 0.38) / 0.4, z = 1 - nx * nx - ny * ny; val = 0.12 + 0.88 * Math.max(0, z) ** 0.7 * 0.95 + 0.04; } else val = 0.12 + 0.2 * v;
    } else {
      // a photo-like scene: sky ramp, a sun, hills with texture, a sharp-edged building
      const sky = 0.75 - 0.35 * v, sun = 0.5 * Math.exp(-(((u - 0.72) ** 2 + (v - 0.25) ** 2) / 0.006)), hill = 0.55 + 0.08 * Math.sin(u * 9) + 0.05 * Math.sin(u * 23 + 1);
      val = sky + sun;
      if (v > hill) val = 0.25 + 0.18 * Math.sin(u * 60) * Math.sin(v * 45) + 0.1 * (v - hill);
      if (u > 0.12 && u < 0.3 && v > 0.42) val = ((Math.floor(u * 40) + Math.floor(v * 40)) % 3 === 0 ? 0.15 : 0.55);
    }
    g[y * w + x] = Math.min(1, Math.max(0, val));
  }
  return g;
}
