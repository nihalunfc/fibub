// Markus-Lyapunov fractals, no DOM. A one-dimensional map x -> f(x; r) is driven with its parameter r switching between two
// values a and b following a typed sequence such as AABAB (repeated). The Lyapunov exponent is the average of ln|f'(x_n)|:
// negative means nearby orbits converge (order), positive means they separate (chaos).
// Checked in tests/eqviz2/lyapunov-fractal.mjs.

export type MapId = 'logistic' | 'sine' | 'gauss';
export type MapDef = { id: MapId; name: string; f: (x: number, r: number, k: number) => number; df: (x: number, r: number, k: number) => number; x0: number; range: [number, number]; extra?: { label: string; def: number; min: number; max: number } };

export const MAPS: Record<MapId, MapDef> = {
  logistic: { id: 'logistic', name: 'Logistic x → r x (1 − x)', f: (x, r) => r * x * (1 - x), df: (x, r) => r * (1 - 2 * x), x0: 0.5, range: [2, 4] },
  sine: { id: 'sine', name: 'Sine x → r sin(π x)', f: (x, r) => r * Math.sin(Math.PI * x), df: (x, r) => r * Math.PI * Math.cos(Math.PI * x), x0: 0.5, range: [0.2, 1] },
  gauss: { id: 'gauss', name: 'Gauss x → exp(−k x²) + r', f: (x, r, k) => Math.exp(-k * x * x) + r, df: (x, r, k) => -2 * k * x * Math.exp(-k * x * x), x0: 0, range: [-1, 1], extra: { label: 'k', def: 6.2, min: 1, max: 12 } },
};

/** Keep only A and B (any case) from what was typed; empty gives "AB". */
export function cleanSequence(s: string): string {
  const t = s.toUpperCase().replace(/[^AB]/g, '');
  return t.slice(0, 64);
}

const TINY = 1e-300;
/** Lyapunov exponent of the driven map. warm iterations are thrown away, then n iterations are averaged.
 *  Returns NaN when the orbit escapes to infinity (the map leaves its working interval). */
export function lyapunov(seq: string, a: number, b: number, map: MapDef = MAPS.logistic, n = 400, warm = 100, x0?: number, k = map.extra?.def ?? 0): number {
  const L = seq.length || 1, s = seq || 'A';
  let x = x0 ?? map.x0;
  const ESC = map.id === 'gauss' ? 1e6 : 1e6;
  for (let i = 0; i < warm; i++) {
    const r = s.charCodeAt(i % L) === 65 ? a : b;
    x = map.f(x, r, k);
    if (!(Math.abs(x) < ESC)) return NaN;
  }
  let sum = 0;
  for (let i = 0; i < n; i++) {
    const r = s.charCodeAt((warm + i) % L) === 65 ? a : b;
    const d = Math.abs(map.df(x, r, k));
    sum += Math.log(d > TINY ? d : TINY);
    x = map.f(x, r, k);
    if (!(Math.abs(x) < ESC)) return NaN;
  }
  return sum / n;
}

/** A whole picture: rows of b (top = largest b), columns of a. Returns the exponents in a Float32Array (NaN = escaped). */
export function lyapunovGrid(seq: string, map: MapDef, a0: number, a1: number, b0: number, b1: number, w: number, h: number, n: number, warm: number, k?: number, rows?: [number, number]): Float32Array {
  const out = new Float32Array(w * h), r0 = rows ? rows[0] : 0, r1 = rows ? rows[1] : h;
  for (let j = r0; j < r1; j++) {
    const b = b1 - ((b1 - b0) * (j + 0.5)) / h;
    for (let i = 0; i < w; i++) out[j * w + i] = lyapunov(seq, a0 + ((a1 - a0) * (i + 0.5)) / w, b, map, n, warm, undefined, k);
  }
  return out;
}

/** Exponent along a line in the (a, b) plane: 'a' varies with b fixed, 'b' varies with a fixed, 'diag' sets a = b (an ordinary single-parameter map). */
export function lyapunovLine(seq: string, map: MapDef, mode: 'a' | 'b' | 'diag', fixed: number, lo: number, hi: number, m: number, n: number, warm: number, k?: number): { r: number[]; v: number[] } {
  const r: number[] = [], v: number[] = [];
  for (let i = 0; i < m; i++) {
    const t = lo + ((hi - lo) * i) / (m - 1); r.push(t);
    v.push(mode === 'a' ? lyapunov(seq, t, fixed, map, n, warm, undefined, k) : mode === 'b' ? lyapunov(seq, fixed, t, map, n, warm, undefined, k) : lyapunov(seq, t, t, map, n, warm, undefined, k));
  }
  return { r, v };
}

/** Exact exponent of an attracting fixed point of the single logistic map: ln|r (1 - 2 x*)| = ln|2 - r| for 1 < r < 3. */
export const logisticFixedExponent = (r: number) => Math.log(Math.abs(2 - r));
/** Exact exponent of the period-2 cycle of the logistic map for 3 < r < 1 + sqrt 6: (1/2) ln|-r^2 + 2r + 4|. */
export const logisticPeriod2Exponent = (r: number) => 0.5 * Math.log(Math.abs(-r * r + 2 * r + 4));

/** Colour for an exponent: orders in blues (dark = strongly stable), chaos in oranges (dark = strongly chaotic), near zero close to white, escape = near-black. Returns [r, g, b]. */
export function exponentColour(l: number, scale = 1): [number, number, number] {
  if (Number.isNaN(l)) return [38, 38, 48];
  const t = Math.min(1, Math.abs(l) / (scale * (l < 0 ? 2.0 : 0.9)));
  const e = Math.pow(t, 0.6);
  if (l < 0) return [Math.round(235 - 215 * e), Math.round(240 - 150 * e), Math.round(250 - 100 * e)]; // light blue-white to deep blue (20, 90, 150)
  return [Math.round(252 - 112 * e), Math.round(236 - 160 * e), Math.round(215 - 190 * e)]; // light cream to dark orange-brown (140, 76, 25)
}
