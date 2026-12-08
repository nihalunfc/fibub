// Nuclear single-particle levels in a Woods-Saxon potential (with spin-orbit and Coulomb terms), shell closures, the harmonic
// oscillator for comparison, and the semi-empirical (liquid drop) mass formula with a nuclear chart and drip lines. Plain TypeScript, no DOM.
// Radial equation: u'' = (l(l+1)/r^2 + (V(r) - E) / hb2m) u with hb2m = hbar^2 / 2 mu = 20.7355 MeV fm^2; levels found by Numerov integration and
// node counting (the oscillation theorem), so every level below the energy limit is found, in order, with no guessing.

export const HB2M = 20.7355; // (hbar c)^2 / (2 m c^2), nucleon mass 938.92 MeV, MeV fm^2
export const E2 = 1.43996; // e^2 / (4 pi eps0), MeV fm
const LETTER = 'spdfghijklmn';

// ---------- radial eigenvalues for any potential ----------
/** Number of nodes of the regular solution on (0, rmax] at energy E (equals the number of Dirichlet eigenvalues below E). */
function nodeCount(V: (r: number) => number, l: number, E: number, hb2m: number, rmax: number, h: number): number {
  const M = Math.round(rmax / h), h2 = h * h;
  const f = (i: number) => { const r = i * h; return (E - V(r)) / hb2m - (l * (l + 1)) / (r * r); }; // u'' = -f u
  let um = Math.pow(h, l + 1), u = Math.pow(2 * h, l + 1), fm = f(1), fi = f(2), nodes = 0;
  for (let i = 2; i < M; i++) {
    const fn = f(i + 1), un = (2 * u * (1 - (5 * h2 * fi) / 12) - um * (1 + (h2 * fm) / 12)) / (1 + (h2 * fn) / 12);
    if (un * u < 0) nodes++;
    um = u; u = un; fm = fi; fi = fn;
    if (Math.abs(u) > 1e100) { u *= 1e-100; um *= 1e-100; }
  }
  return nodes;
}
/** All eigenvalues below Emax of the radial problem for angular momentum l, lowest first (up to kmax of them). */
export function radialLevels(V: (r: number) => number, l: number, o: { hb2m?: number; rmax: number; h?: number; Emax: number; Emin?: number; kmax?: number; tol?: number }): number[] {
  const hb2m = o.hb2m ?? HB2M, h = o.h ?? 0.025, tol = o.tol ?? 1e-7, kmax = o.kmax ?? 12;
  let Emin = o.Emin;
  if (Emin === undefined) { Emin = Infinity; for (let r = h; r <= o.rmax; r += 0.1) Emin = Math.min(Emin, V(r) + hb2m * (l * (l + 1)) / (r * r)); Emin -= 1; }
  const out: number[] = [], total = nodeCount(V, l, o.Emax, hb2m, o.rmax, h);
  for (let k = 1; k <= Math.min(total, kmax); k++) {
    let lo = Emin, hi = o.Emax;
    while (hi - lo > tol) { const mid = (lo + hi) / 2; if (nodeCount(V, l, mid, hb2m, o.rmax, h) >= k) hi = mid; else lo = mid; }
    out.push((lo + hi) / 2);
  }
  return out;
}

// ---------- Woods-Saxon with spin-orbit and Coulomb ----------
export type WSParams = { V0: number; kappa: number; r0: number; a: number; Vso: number; rso: number; aso: number; rc: number; chargeMinusOne: boolean };
export type ParamSet = { id: string; name: string; source: string; p: WSParams };
export const PARAM_SETS: ParamSet[] = [
  { id: 'bm', name: 'Textbook set (Bohr and Mottelson type)', source: 'Central well V0 = 51 MeV with a symmetry term of 33 (N−Z)/A MeV, r0 = 1.27 fm, a = 0.67 fm: the form and sizes given in Bohr and Mottelson, Nuclear Structure, vol. I (1969), ch. 2. The spin-orbit strength 37 MeV fm² is a typical value chosen here so the magic numbers appear. Check the source.', p: { V0: 51, kappa: 33, r0: 1.27, a: 0.67, Vso: 37, rso: 1.27, aso: 0.67, rc: 1.25, chargeMinusOne: true } },
  { id: 'round', name: 'Round numbers (Wikipedia style)', source: 'V0 = 50 MeV, r0 = 1.25 fm, a = 0.5 fm, no symmetry term, and a spin-orbit strength of 30 MeV fm²: the approximate sizes quoted in general references on the Woods-Saxon potential. Check the source.', p: { V0: 50, kappa: 0, r0: 1.25, a: 0.5, Vso: 30, rso: 1.25, aso: 0.5, rc: 1.25, chargeMinusOne: true } },
];
export type Species = 'n' | 'p';
const ws = (r: number, R: number, a: number) => 1 / (1 + Math.exp((r - R) / a));
/** The potential for one particle species in the nucleus (Z protons, N neutrons), for a given <l.s>. */
export function potential(p: WSParams, Z: number, N: number, sp: Species, ls: number, soOn = true): (r: number) => number {
  const A = Z + N, I = (N - Z) / A, V0 = p.V0 + (sp === 'n' ? -p.kappa * I : p.kappa * I), R = p.r0 * Math.cbrt(A), Rso = p.rso * Math.cbrt(A), Rc = p.rc * Math.cbrt(A);
  const q = sp === 'p' ? (p.chargeMinusOne ? Z - 1 : Z) : 0;
  return (r: number) => {
    let v = -V0 * ws(r, R, p.a);
    if (soOn && ls !== 0) { const e = Math.exp((r - Rso) / p.aso); v += p.Vso * ls * (-(1 / p.aso) * e / ((1 + e) * (1 + e))) / r; }
    if (q > 0) v += r < Rc ? (q * E2 * (3 - (r * r) / (Rc * Rc))) / (2 * Rc) : (q * E2) / r;
    return v;
  };
}
export type Level = { n: number; l: number; j2: number; E: number; deg: number; label: string; species: Species };
export const labelOf = (n: number, l: number, j2: number, so = true) => `${n}${LETTER[l] ?? '?'}${so ? `${j2}/2` : ''}`;
/** Bound levels (E < 0) of one species, sorted by energy. With the spin-orbit term off, each l level holds 2(2l+1) particles. */
export function levels(p: WSParams, Z: number, N: number, sp: Species, soOn = true, lmax = 10): Level[] {
  const A = Z + N, rmax = Math.max(24, p.r0 * Math.cbrt(A) + 14), out: Level[] = [];
  for (let l = 0; l <= lmax; l++) {
    const js = !soOn ? [{ j2: 2 * l + 1, ls: 0, deg: 2 * (2 * l + 1) }] : l === 0 ? [{ j2: 1, ls: 0, deg: 2 }] : [{ j2: 2 * l + 1, ls: l / 2, deg: 2 * l + 2 }, { j2: 2 * l - 1, ls: -(l + 1) / 2, deg: 2 * l }];
    for (const jj of js) {
      const V = potential(p, Z, N, sp, jj.ls, soOn);
      radialLevels(V, l, { rmax, Emax: -1e-4, kmax: 10 }).forEach((E, k) => out.push({ n: k + 1, l, j2: jj.j2, E, deg: jj.deg, label: labelOf(k + 1, l, jj.j2, soOn), species: sp }));
    }
  }
  return out.sort((a, b) => a.E - b.E);
}
export type Filled = Level & { occ: number; cum: number };
/** Fill levels from the bottom with `count` particles. */
export function fill(lv: Level[], count: number): { levels: Filled[]; fermi: number | null; gapAbove: number | null; short: number } {
  let left = count, cum = 0; const out = lv.map((l) => { const occ = Math.max(0, Math.min(l.deg, left)); left -= occ; cum += l.deg; return { ...l, occ, cum }; });
  const last = out.filter((l) => l.occ > 0).pop();
  const idx = last ? out.indexOf(last) : -1;
  return { levels: out, fermi: last ? last.E : null, gapAbove: idx >= 0 && idx + 1 < out.length ? out[idx + 1].E - last!.E : null, short: left };
}
/** Closed-shell numbers: cumulative particle numbers after which the next level is at least `minGap` MeV higher. */
export function closures(lv: Level[], minGap: number): { n: number; gap: number }[] {
  const out: { n: number; gap: number }[] = []; let cum = 0;
  for (let i = 0; i + 1 < lv.length; i++) { cum += lv[i].deg; const g = lv[i + 1].E - lv[i].E; if (g >= minGap) out.push({ n: cum, gap: g }); }
  return out;
}
// ---------- harmonic oscillator ----------
export const hbarOmega = (A: number) => 41 / Math.cbrt(A);
/** Oscillator shells N = 0, 1, ...: energy hw (N + 3/2), 2 (N+1)(N+2)/2 = (N+1)(N+2) particles, split into (n, l) states. */
export function oscillator(A: number, nShells: number): { N: number; E: number; deg: number; cum: number; states: string }[] {
  const hw = hbarOmega(A); let cum = 0;
  return Array.from({ length: nShells }, (_, N) => {
    const deg = (N + 1) * (N + 2); cum += deg;
    const st: string[] = []; for (let l = N; l >= 0; l -= 2) st.push(`${(N - l) / 2 + 1}${LETTER[l]}`);
    return { N, E: hw * (N + 1.5) - 0, deg, cum, states: st.join(' ') };
  });
}

// ---------- semi-empirical mass formula ----------
export type SEMFSet = { id: string; name: string; source: string; aV: number; aS: number; aC: number; aA: number; aP: number };
export const SEMF_SETS: SEMFSet[] = [
  { id: 'rohlf', name: 'Rohlf (1994)', source: 'Rohlf, Modern Physics from α to Z0 (1994): 15.75, 17.8, 0.711, 23.7, 11.18 MeV. Check the source.', aV: 15.75, aS: 17.8, aC: 0.711, aA: 23.7, aP: 11.18 },
  { id: 'povh', name: 'Povh, Rith, Scholz and Zetsche', source: 'Particles and Nuclei (Springer): 15.67, 17.23, 0.714, 23.285 (93.14 / 4), 11.2 MeV. Check the source.', aV: 15.67, aS: 17.23, aC: 0.714, aA: 23.285, aP: 11.2 },
  { id: 'wiki', name: 'Round numbers (general reference)', source: 'About 15.8, 18.3, 0.714, 23.2 and 12 MeV, the rounded values given in general references. Check the source.', aV: 15.8, aS: 18.3, aC: 0.714, aA: 23.2, aP: 12 },
];
export type SEMFTerms = { volume: number; surface: number; coulomb: number; asymmetry: number; pairing: number; B: number };
export function semf(Z: number, N: number, c: { aV: number; aS: number; aC: number; aA: number; aP: number }): SEMFTerms {
  const A = Z + N; if (A <= 0 || Z < 0 || N < 0) return { volume: 0, surface: 0, coulomb: 0, asymmetry: 0, pairing: 0, B: 0 };
  const volume = c.aV * A, surface = -c.aS * Math.pow(A, 2 / 3), coulomb = -(c.aC * Z * (Z - 1)) / Math.cbrt(A), asymmetry = -(c.aA * (A - 2 * Z) ** 2) / A;
  const pairing = (Z % 2 === 0 && N % 2 === 0 ? 1 : Z % 2 === 1 && N % 2 === 1 ? -1 : 0) * (c.aP / Math.sqrt(A));
  return { volume, surface, coulomb, asymmetry, pairing, B: volume + surface + coulomb + asymmetry + pairing };
}
export const bindingPerNucleon = (Z: number, N: number, c: SEMFSet) => (Z + N > 0 ? Math.max(0, semf(Z, N, c).B) / (Z + N) : 0);
/** The Z with the largest binding energy for a mass number A (the valley of stability of the formula). */
export function mostBound(A: number, c: SEMFSet): number { let best = 0, bz = 0; for (let Z = 0; Z <= A; Z++) { const b = semf(Z, A - Z, c).B; if (b > best || Z === 0) { best = b; bz = Z; } } return bz; }
export const sn = (Z: number, N: number, c: SEMFSet) => semf(Z, N, c).B - semf(Z, N - 1, c).B;
export const sp = (Z: number, N: number, c: SEMFSet) => semf(Z, N, c).B - semf(Z - 1, N, c).B;
export const s2n = (Z: number, N: number, c: SEMFSet) => semf(Z, N, c).B - semf(Z, N - 2, c).B;
export const s2p = (Z: number, N: number, c: SEMFSet) => semf(Z, N, c).B - semf(Z - 2, N, c).B;
/** Drip lines: for each Z the largest N with S2n > 0 (neutron side), for each N the largest Z with S2p > 0 (proton side); the smoother two-nucleon criterion avoids odd-even jumps. */
export function dripLines(c: SEMFSet, Zmax: number, Nmax: number): { nLine: { Z: number; N: number }[]; pLine: { Z: number; N: number }[] } {
  const nLine: { Z: number; N: number }[] = [], pLine: { Z: number; N: number }[] = [];
  for (let Z = 2; Z <= Zmax; Z += 1) { const N0 = Math.max(2, Math.round(Z * 1.0)); let N = N0; while (N < Nmax && s2n(Z, N + 2, c) > 0) N += 2; nLine.push({ Z, N }); }
  for (let N = 2; N <= Nmax; N += 1) { let Z = Math.max(2, Math.round(N * 0.6)); while (Z < Zmax && s2p(Z + 2, N, c) > 0) Z += 2; if (Z < Zmax) pLine.push({ Z, N }); }
  return { nLine, pLine };
}
