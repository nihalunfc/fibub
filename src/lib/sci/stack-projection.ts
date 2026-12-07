// Z-projections of an image stack (maximum, mean, sum, minimum, standard deviation as in ImageJ's Z Project), colour
// merges of up to four channels with false colours and display ranges, and orthogonal (XZ and YZ) slices. No DOM.
export type Mode = 'max' | 'mean' | 'sum' | 'min' | 'sd';
export const MODES: { id: Mode; name: string; hint: string }[] = [
  { id: 'max', name: 'Maximum', hint: 'brightest value at each pixel: shows every bright structure in the stack' },
  { id: 'mean', name: 'Average', hint: 'mean at each pixel: smooth, less noisy, keeps relative brightness' },
  { id: 'sum', name: 'Sum', hint: 'total at each pixel: for counting light (not clipped, saved as 32-bit if needed)' },
  { id: 'min', name: 'Minimum', hint: 'darkest value at each pixel: shows dark holes and shadows' },
  { id: 'sd', name: 'Standard deviation', hint: 'how much each pixel changes through the stack (sample SD, n - 1): finds what moves or flickers' },
];

/** Projects slices z0..z1 (counted from 0, both included) of equally sized planes. */
export function project(planes: Float32Array[], z0: number, z1: number, mode: Mode): Float32Array {
  const a = Math.max(0, Math.min(z0, z1)), b = Math.min(planes.length - 1, Math.max(z0, z1)), n = b - a + 1, len = planes[0].length, o = new Float32Array(len);
  if (n < 1) return o;
  for (let i = 0; i < len; i++) {
    let mx = -Infinity, mn = Infinity, s = 0, q = 0;
    for (let z = a; z <= b; z++) { const v = planes[z][i]; if (v > mx) mx = v; if (v < mn) mn = v; s += v; q += v * v; }
    o[i] = mode === 'max' ? mx : mode === 'min' ? mn : mode === 'sum' ? s : mode === 'mean' ? s / n : n > 1 ? Math.sqrt(Math.max(0, (q - (s * s) / n) / (n - 1))) : 0;
  }
  return o;
}

export type Colour = 'green' | 'magenta' | 'cyan' | 'yellow' | 'red' | 'blue' | 'grey';
export const COLOURS: Record<Colour, [number, number, number]> = { green: [0, 1, 0], magenta: [1, 0, 1], cyan: [0, 1, 1], yellow: [1, 1, 0], red: [1, 0, 0], blue: [0, 0, 1], grey: [1, 1, 1] };
export type MergeChannel = { data: ArrayLike<number>; colour: Colour; lo: number; hi: number; on?: boolean };

/** Colour merge: each channel is scaled from [lo, hi] to 0..1, tinted and added; the sum is clipped at 255 (ImageJ's composite image). Returns RGBA. */
export function merge(chs: MergeChannel[], w: number, h: number): Uint8ClampedArray {
  const o = new Uint8ClampedArray(w * h * 4), act = chs.filter((c) => c.on !== false);
  for (let i = 0; i < w * h; i++) {
    let r = 0, g = 0, b = 0;
    for (const c of act) { const s = c.hi > c.lo ? Math.min(1, Math.max(0, (c.data[i] - c.lo) / (c.hi - c.lo))) : 0, k = COLOURS[c.colour]; r += s * k[0]; g += s * k[1]; b += s * k[2]; }
    o[4 * i] = Math.min(1, r) * 255; o[4 * i + 1] = Math.min(1, g) * 255; o[4 * i + 2] = Math.min(1, b) * 255; o[4 * i + 3] = 255;
  }
  return o;
}
/** One grey plane scaled to 8 bits between lo and hi (RGBA out). */
export function toRgba(v: ArrayLike<number>, lo: number, hi: number): Uint8ClampedArray { return merge([{ data: v, colour: 'grey', lo, hi }], v.length, 1); }

/** Orthogonal slices through (x, y): XZ is nz rows by w columns (the row y of every slice), YZ is nz rows by h columns (the column x). Z step can be scaled by the caller when drawing. */
export function orthogonal(planes: Float32Array[], w: number, h: number, x: number, y: number) {
  const nz = planes.length, xz = new Float32Array(nz * w), yz = new Float32Array(nz * h);
  const xi = Math.max(0, Math.min(w - 1, Math.floor(x))), yi = Math.max(0, Math.min(h - 1, Math.floor(y)));
  for (let z = 0; z < nz; z++) { for (let i = 0; i < w; i++) xz[z * w + i] = planes[z][yi * w + i]; for (let j = 0; j < h; j++) yz[z * h + j] = planes[z][j * w + xi]; }
  return { xz, yz, nz };
}
/** Min and max of the finite values. */
export function minMax(v: ArrayLike<number>): [number, number] { let a = Infinity, b = -Infinity; for (let i = 0; i < v.length; i++) { const x = v[i]; if (x < a) a = x; if (x > b) b = x; } return a <= b ? [a, b] : [0, 1]; }

/** A made-up two-channel z-stack of 3D Gaussian blobs (channel 1 "green", channel 2 "magenta", some shared, some not), 16-bit-like values. */
export function exampleStack(w = 96, h = 96, nz = 9) {
  let s = 12345; const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  const blobs = Array.from({ length: 14 }, (_, i) => ({ x: 10 + rnd() * (w - 20), y: 10 + rnd() * (h - 20), z: rnd() * (nz - 1), r: 4 + rnd() * 4, a: 1500 + rnd() * 2500, ch: i < 6 ? 0 : i < 11 ? 1 : 2 }));
  const chans: Float32Array[][] = [[], []];
  for (let c = 0; c < 2; c++) for (let z = 0; z < nz; z++) {
    const p = new Float32Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let v = 80 + Math.floor(rnd() * 40);
      for (const b of blobs) if (b.ch === c || b.ch === 2) { const d = ((x - b.x) ** 2 + (y - b.y) ** 2) / (2 * b.r * b.r) + (z - b.z) ** 2 / (2 * 1.2 * 1.2); if (d < 12) v += b.a * Math.exp(-d) * (b.ch === 2 && c === 1 ? 0.7 : 1); }
      p[y * w + x] = Math.round(v);
    }
    chans[c].push(p);
  }
  return { w, h, nz, channels: chans };
}
