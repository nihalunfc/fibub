// Checks for src/lib/sci/photonic-bands.ts: eigenvalues against numpy/scipy (reference numbers in photonic-bands.ref.json from an
// independent numpy plane-wave script), the exact dispersion of a 1D Bragg stack, homogeneous-medium light lines, convergence with the
// number of plane waves, and the TM gap of a square lattice of alumina-like rods.
import { readFileSync } from 'node:fs';
import * as P from '../../src/lib/sci/photonic-bands.ts';
const REF = JSON.parse(readFileSync(new URL('./photonic-bands.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const close = (a, b, tol, msg) => { const ok = Math.abs(a - b) <= tol; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg} (${+a.toPrecision(6)} vs ${+b.toPrecision(6)}, tol ${tol})`); if (!ok) fails++; };
const yes = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) fails++; };

// eigen solver: random symmetric matrix against known spectrum (A = Q diag Q^T with a Householder Q)
{ const n = 40, d = Array.from({ length: n }, (_, i) => (i + 1) * 0.7 - 5), v = Array.from({ length: n }, (_, i) => Math.sin(1 + i * 1.3)), nv = Math.hypot(...v), u = v.map((x) => x / nv);
  const Q = u.map((ui, i) => u.map((uj, j) => (i === j ? 1 : 0) - 2 * ui * uj)), A = Q.map((row, i) => d.map((_, j) => row.reduce((s, q, k) => s + q * d[k] * Q[j][k], 0)));
  const r = P.eigSym(A, true); close(Math.max(...r.values.map((x, i) => Math.abs(x - [...d].sort((a, b) => a - b)[i]))), 0, 1e-10, 'eigenvalues of a symmetric 40x40 matrix with a known spectrum');
  let worst = 0; for (let j = 0; j < n; j++) { for (let i = 0; i < n; i++) { let s = 0; for (let k = 0; k < n; k++) s += A[i][k] * r.vectors[k][j]; worst = Math.max(worst, Math.abs(s - r.values[j] * r.vectors[i][j])); } } close(worst, 0, 1e-10, 'eigenvectors satisfy A v = lambda v'); }
close(P.besselJ1(3.0), 0.33905895852593645, 1e-12, 'Bessel J1(3) matches scipy'); close(P.besselJ1(20), 0.06683312417584994, 1e-12, 'Bessel J1(20) matches scipy');
// reference frequencies from the independent numpy script
for (const c of REF) {
  const Pp = P.prepare({ lattice: c.lattice, r: c.r, epsIn: c.epsIn, epsOut: c.epsOut, pol: c.pol, N: c.N, inverse: c.inverse });
  const w = P.bandsAt(Pp, c.k, 6);
  close(Math.max(...w.map((x, i) => Math.abs(x - c.w[i]))), 0, 1e-9, `${c.lattice} ${c.pol} r=${c.r} k=(${c.k.map((x) => x.toFixed(3))}) ${c.inverse}: six lowest bands match numpy`);
}
// 1D Bragg: PWE against the exact dispersion relation
{ const b = { eps1: 12, eps2: 2, f: 0.3 }; let worst = 0;
  for (const K of [0.05, 0.2, 0.35, 0.5]) { const p = P.bragg1D(b, K, 40, 5), e = P.braggExact(b, K, 5); for (let j = 0; j < 5; j++) worst = Math.max(worst, Math.abs(p[j] - e[j])); }
  close(worst, 0, 2e-3, '1D Bragg stack: plane-wave bands equal the exact dispersion relation (five bands, four K)');
  const p = P.bragg1D(b, 0.5, 80, 3), e = P.braggExact(b, 0.5, 3); close(Math.max(...p.map((x, i) => Math.abs(x - e[i]))), 0, 5e-4, 'converges further with 161 plane waves'); }
// quarter-wave stack: first gap midgap at w = 1 / (4 n1 d1) ... n1 d1 = n2 d2 = a/(2(n1+n2)/... ) so test: midgap of the lowest gap = 1/(2 (n1 d1 + n2 d2)) * ... use exact roots at K = 0.5
{ const n1 = 3, n2 = 1.5, d1 = 0.25, b = { eps1: n1 * n1, eps2: n2 * n2, f: d1 };
  // choose d so n1 d1 = n2 d2: d1 = n2/(n1+n2) = 1/3
  const bq = { eps1: 9, eps2: 2.25, f: 1 / 3 }; const e = P.braggExact(bq, 0.5, 2);
  close((e[0] + e[1]) / 2, 0.5 / (2 * (n1 * (1 / 3))) * 1, 1e-3, 'quarter-wave stack: the first gap is centred at w = 1/(4 n1 d1) = 0.25'); void b; }
// homogeneous medium: sorted eigenvalues equal the folded light lines |k + G| / n
{ const n = 2.0, k = [0.17, 0.09]; for (const lat of ['square', 'triangular']) for (const pol of ['TM', 'TE']) {
    const spec = { lattice: lat, r: 0.3, epsIn: n * n, epsOut: n * n, pol, N: 4 }, w = P.bandsAt(P.prepare(spec), k, 8), { b } = P.vectors(lat), vals = [];
    for (let m = -4; m <= 4; m++) for (let q = -4; q <= 4; q++) vals.push(Math.hypot(k[0] + m * b[0][0] + q * b[1][0], k[1] + m * b[0][1] + q * b[1][1]) / n);
    vals.sort((a, b2) => a - b2); close(Math.max(...w.map((x, i) => Math.abs(x - vals[i]))), 0, 1e-9, `${lat} ${pol}: a uniform medium gives the folded light lines |k+G|/n`);
  } }
// the first band at Gamma is zero frequency (TM: constant field)
close(P.bandsAt(P.prepare({ lattice: 'square', r: 0.2, epsIn: 8.9, epsOut: 1, pol: 'TM', N: 5 }), [0, 0], 2)[0], 0, 1e-6, 'TM first band at Gamma is a uniform field with w = 0');
// convergence with plane waves: TM square rods eps 8.9 r 0.2, X point, band 1 and 2
{ const f = (N) => P.bandsAt(P.prepare({ lattice: 'square', r: 0.2, epsIn: 8.9, epsOut: 1, pol: 'TM', N }), [0.5, 0], 2); const ref = f(14), e = [3, 5, 7, 9].map((N) => Math.abs(f(N)[1] - ref[1]));
  yes(e[0] > e[1] && e[1] > e[2] && e[2] >= e[3] - 1e-6, `band 2 at X converges as plane waves are added (errors ${e.map((x) => x.toExponential(1)).join(', ')})`); close(f(7)[1], ref[1], 0.003, 'N = 7 (225 plane waves) is within 0.003 of the N = 14 value'); }
// the classic TM gap: square lattice of alumina-like rods (eps 8.9, r = 0.2 a) in air, between bands 1 and 2
{ const bp = P.bandPath({ lattice: 'square', r: 0.2, epsIn: 8.9, epsOut: 1, pol: 'TM', N: 9 }, 6, 20), g = P.findGaps(bp.bands);
  yes(g.length >= 1 && g[0].lower === 1, 'a complete TM gap opens between bands 1 and 2'); console.log('INFO  TM gap 1-2:', JSON.stringify(g[0]));
  const hi = P.findGaps(P.bandPath({ lattice: 'square', r: 0.2, epsIn: 8.9, epsOut: 1, pol: 'TM', N: 13 }, 4, 12).bands)[0];
  close(g[0].min, hi.min, 0.002, 'gap bottom is converged (N = 9 against N = 13)'); close(g[0].max, hi.max, 0.002, 'gap top is converged (N = 9 against N = 13)');
  close(hi.min, 0.3224, 0.002, 'own converged result: the gap starts at 0.322 (omega a / 2 pi c)'); close(hi.max, 0.4425, 0.002, 'own converged result: the gap ends at 0.4425'); close(hi.ratio, 0.314, 0.005, 'own converged result: gap to midgap ratio 31 percent (the known TM gap of alumina rods, roughly 0.32 to 0.44)'); const te = P.findGaps(P.bandPath({ lattice: 'square', r: 0.2, epsIn: 8.9, epsOut: 1, pol: 'TE', N: 9 }, 6, 20).bands);
  yes(te.length === 0 || te[0].ratio < 0.02, 'no sizeable TE gap for the same rods'); }
// triangular lattice of air holes in a dielectric (eps 13, r 0.48 a... use r 0.4): TE gap between bands 1 and 2? check bands increase and a gap exists
{ const bp = P.bandPath({ lattice: 'triangular', r: 0.4, epsIn: 1, epsOut: 13, pol: 'TE', N: 7 }, 6, 16), g = P.findGaps(bp.bands);
  yes(g.length >= 1, 'triangular lattice of air holes in eps 13: a TE gap exists'); yes(bp.bands.every((b) => b.every((v, i) => v >= 0)), 'frequencies are never negative'); }
// the two ways of building 1/eps agree when many plane waves are used
{ const a = P.bandsAt(P.prepare({ lattice: 'square', r: 0.2, epsIn: 8.9, epsOut: 1, pol: 'TE', N: 12, inverse: 'matrix' }), [0.5, 0], 2), b = P.bandsAt(P.prepare({ lattice: 'square', r: 0.2, epsIn: 8.9, epsOut: 1, pol: 'TE', N: 12, inverse: 'fourier' }), [0.5, 0], 2);
  close(a[0], b[0], 0.01, 'inverse of the epsilon matrix and Fourier series of 1/eps agree to 0.01 at N = 12'); }
// field: normalised, symmetric at Gamma-like point
{ const f = P.field({ lattice: 'square', r: 0.2, epsIn: 8.9, epsOut: 1, pol: 'TM', N: 6 }, [0.5, 0], 0, 41, 1); yes(Math.abs(Math.max(...f.values) - 1) < 1e-9 || Math.abs(Math.min(...f.values) + 1) < 1e-9, 'field pattern is normalised to a peak of 1'); }
// edge cases
{ let m = ''; try { P.prepare({ lattice: 'square', r: 0.7, epsIn: 8.9, epsOut: 1, pol: 'TM', N: 3 }); } catch (e) { m = e.message; } yes(/radius/.test(m), 'radius above 0.5 gives a plain message'); }
{ let m = ''; try { P.prepare({ lattice: 'square', r: 0.2, epsIn: -1, epsOut: 1, pol: 'TM', N: 3 }); } catch (e) { m = e.message; } yes(/above 0/.test(m), 'negative dielectric constant gives a plain message'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
