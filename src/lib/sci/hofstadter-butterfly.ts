// Hofstadter butterfly: spectrum of a charged particle on a lattice in a magnetic field of p/q flux quanta per cell.
// Square lattice: Harper's equation  E psi_n = psi_{n+1} + psi_{n-1} + 2 cos(2 pi n p/q + ky) psi_n  (hopping 1, so E is in [-4, 4]).
// Gap Chern numbers from the TKNN Diophantine equation r = q s + p t (Thouless, Kohmoto, Nightingale, den Nijs 1982) and
// from the Fukui-Hatsugai-Suzuki (2005) link-variable method. Honeycomb: the brick-wall form with a 2 x 2q magnetic cell.
// Plain TypeScript, no DOM.
import { symEig } from './spin-chains.ts';
import { chernFHS, hermEig, bloch, type Num } from './topological-bands.ts';

export const gcd = (a: number, b: number): number => { a = Math.abs(a); b = Math.abs(b); while (b) { [a, b] = [b, a % b]; } return a; };

/** Every reduced fraction p/q in [0, 1) with q <= qmax, as [p, q] sorted by value (0/1 included). */
export function fractions(qmax: number): [number, number][] {
  const out: [number, number][] = [[0, 1]];
  for (let q = 2; q <= qmax; q++) for (let p = 1; p < q; p++) if (gcd(p, q) === 1) out.push([p, q]);
  return out.sort((a, b) => a[0] / a[1] - b[0] / b[1]);
}

/** Harper matrix, real symmetric, for the Bloch phases with cos(q kx) = cx (corner element) and ky. */
function harperReal(p: number, q: number, corner: number, ky: number): Float64Array {
  const a = new Float64Array(q * q);
  for (let n = 0; n < q; n++) a[n * q + n] = 2 * Math.cos((2 * Math.PI * p * n) / q + ky);
  if (q === 1) { a[0] += 2 * corner; return a; }
  for (let n = 0; n < q - 1; n++) { a[n * q + n + 1] += 1; a[(n + 1) * q + n] += 1; }
  if (q === 2) { a[1] += corner; a[2] += corner; } else { a[(q - 1) * q] += corner; a[(q - 1)] += corner; }
  return a;
}
const sortedEig = (a: Float64Array, n: number) => Array.from(symEig(a, n, false).values).sort((x, y) => x - y);

/** The q bands of the square lattice at flux p/q: [lo, hi] for each, from the two Bloch points where the band edges sit. */
export function squareBands(p: number, q: number): [number, number][] {
  const e1 = sortedEig(harperReal(p, q, 1, 0), q), e2 = sortedEig(harperReal(p, q, -1, Math.PI / q), q);
  return e1.map((v, j) => [Math.min(v, e2[j]), Math.max(v, e2[j])] as [number, number]);
}
/** All energies E(kx, ky) (complex Hermitian Harper matrix) for checks; kx in [0, 2 pi / q), ky in [0, 2 pi). */
export function squareEnergies(p: number, q: number, kx: number, ky: number): number[] {
  const n = q, re = new Float64Array(n * n), im = new Float64Array(n * n);
  for (let i = 0; i < n; i++) re[i * n + i] = 2 * Math.cos((2 * Math.PI * p * i) / q + ky);
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, c = i === n - 1 ? Math.cos(q * kx) : 1, s = i === n - 1 ? Math.sin(q * kx) : 0; if (n === 1) { re[0] += 2 * c; continue; } re[i * n + j] += c; im[i * n + j] += s; re[j * n + i] += c; im[j * n + i] -= s; }
  return Array.from(hermEig({ n, re, im }, false).values);
}

/** Tight-binding model of the magnetic cell for chernFHS: q orbitals along y, Landau gauge. */
export function squareModel(p: number, q: number): Num {
  const hops: Num['hops'] = [];
  for (let n = 0; n < q; n++) {
    if (q > 1) hops.push({ i: n, j: (n + 1) % q, n1: n === q - 1 ? 1 : 0, n2: 0, re: 1, im: 0 });
    hops.push({ i: n, j: n, n1: 0, n2: 1, re: Math.cos((2 * Math.PI * p * n) / q), im: Math.sin((2 * Math.PI * p * n) / q) });
  }
  if (q === 1) hops.push({ i: 0, j: 0, n1: 1, n2: 0, re: 1, im: 0 });
  return { dim: 2, n: q, names: Array.from({ length: q }, (_, i) => 'o' + i), pos: new Float64Array(2 * q), onsite: new Float64Array(q), hops };
}

/** Chern number of the lowest r bands from the TKNN Diophantine equation r = q s + p t, |t| <= q/2 (t is the Hall conductance in e^2/h). */
export function tknn(p: number, q: number, r: number): number {
  if (q === 1 || p === 0) return 0;
  // t = r p^-1 mod q
  let inv = 1; for (let x = 1; x < q; x++) if ((p * x) % q === 1) { inv = x; break; }
  let t = (r * inv) % q; if (t > q / 2) t -= q;
  return t;
}
/** Does r = q s + p t hold with |t| <= q/2? (the identity itself, for checks) */
export const tknnS = (p: number, q: number, r: number) => { const t = tknn(p, q, r); return { s: (r - p * t) / q, t }; };

export type Gap = { r: number; lo: number; hi: number; size: number; t: number; open: boolean };
export function squareGaps(p: number, q: number, bands = squareBands(p, q)): Gap[] {
  const out: Gap[] = [];
  for (let r = 1; r < q; r++) { const lo = bands[r - 1][1], hi = bands[r][0]; out.push({ r, lo, hi, size: hi - lo, t: tknn(p, q, r), open: hi - lo > 1e-9 }); }
  return out;
}
/** Chern number of the lowest r bands by the Fukui-Hatsugai-Suzuki method; the sign follows the TKNN convention (the lowest Landau level counts +1). */
export function fukuiChern(p: number, q: number, r: number, N = 14): { C: number; Craw: number; gapMin: number } {
  const res = chernFHS(squareModel(p, q), r, N);
  return { C: res.C, Craw: res.Craw, gapMin: res.gapMin };
}

/** Landau fan of the square lattice at small flux: E_n = -4 + 4 pi phi (n + 1/2), the lowest levels. */
export const landauSquare = (phi: number, n: number) => -4 + 4 * Math.PI * phi * (n + 0.5);
/** Honeycomb (graphene) Landau levels, hopping 1, flux phi per hexagon: E_n = +- (3/2) sqrt(8 pi phi n / (3 sqrt 3)). */
export const landauHoney = (phi: number, n: number) => 1.5 * Math.sqrt((8 * Math.PI * phi * n) / (3 * Math.sqrt(3)));

/** Honeycomb in brick-wall form: 4q sites per magnetic cell for flux p/q per hexagon. */
export function honeycombModel(p: number, q: number): Num {
  const rows = 2 * q, id = (a: number, n: number) => a * rows + n, hops: Num['hops'] = [];
  for (let n = 0; n < rows; n++) {
    const ph = (2 * Math.PI * p * n) / rows, re = Math.cos(ph), im = Math.sin(ph);
    hops.push({ i: id(0, n), j: id(1, n), n1: 0, n2: 0, re, im });
    hops.push({ i: id(1, n), j: id(0, n), n1: 1, n2: 0, re, im });
    for (let a = 0; a < 2; a++) if ((a + n) % 2 === 0) hops.push({ i: id(a, n), j: id(a, (n + 1) % rows), n1: 0, n2: n === rows - 1 ? 1 : 0, re: 1, im: 0 });
  }
  return { dim: 2, n: 2 * rows, names: [], pos: new Float64Array(4 * rows), onsite: new Float64Array(2 * rows), hops };
}
/** Honeycomb energies at a handful of k points (the butterfly is drawn as a cloud of these). */
export function honeycombEnergies(p: number, q: number, k1: number, k2: number): number[] {
  return Array.from(hermEig(bloch(honeycombModel(p, q), k1, k2), false).values);
}

export type WannierPoint = { phi: number; dens: number; t: number };
/** Wannier diagram: for each flux p/q and each open gap r, its density r/q and Chern number t. */
export function wannier(qmax: number): WannierPoint[] {
  const out: WannierPoint[] = [];
  for (const [p, q] of fractions(qmax)) { if (q === 1) continue; const g = squareGaps(p, q); for (const x of g) if (x.open) out.push({ phi: p / q, dens: x.r / q, t: x.t }); }
  return out;
}
/** Hall conductance staircase at flux p/q: sigma_xy (units e^2/h) against energy, as step points. */
export function hallStaircase(p: number, q: number): { x: number[]; y: number[] } {
  const b = squareBands(p, q), g = squareGaps(p, q, b), x: number[] = [-4.2], y: number[] = [0];
  for (const gap of g) { if (!gap.open) continue; x.push((gap.lo + gap.hi) / 2); y.push(gap.t); }
  x.push(4.2); y.push(0);
  return { x, y };
}
