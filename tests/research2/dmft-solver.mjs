// Checks for src/lib/sci/dmft-solver.ts. References: scipy.integrate.quad of the semicircular DOS (Bethe-lattice G),
// an independent numpy IPT loop (direct sine sums, Simpson rule on an 8x finer tau grid) for Z and the double occupancy,
// a numpy full-space Jordan-Wigner exact diagonalisation of a 4-site-bath Anderson model, and exact identities
// (Brinkman-Rice U_c = 32 D / 3 pi, U = 0 limits, Luttinger pinning A(0) = 2 / pi D, real-axis vs Matsubara IPT).
import * as M from '../../src/lib/sci/dmft-solver.ts';
let fails = 0;
const close = (a, b, tol, msg) => { const ok = Math.abs(a - b) <= tol; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg} (${+a.toPrecision(7)} vs ${+b.toPrecision(7)}, tol ${tol})`); if (!ok) fails++; };
const yes = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) fails++; };

// 1. Bethe-lattice G(i w) against quad of the semicircle
for (const [wn, g] of [[0.1, -1.809975124224505], [0.5, -1.23606797749977], [2.0, -0.4721359549995818]]) close(M.betheIm(wn), g, 1e-12, `Bethe G(i ${wn})`);
// 2. Brinkman-Rice critical U and the Gutzwiller Z
close(M.U_BR, 3.3953054526271, 1e-12, 'Brinkman-Rice U_c = 32/(3 pi)');
close(M.zGutzwiller(M.U_BR / 2), 0.75, 1e-12, 'Gutzwiller Z at U_c/2');
// 3. IPT on the Matsubara axis against an independent numpy loop (beta = 50)
for (const [U, beta, Z, d] of [[1, 50, 0.739601183681222, 0.1669916489583087], [2, 50, 0.3430458611750922, 0.0901737003240776], [2.5, 50, 0.18932129700695977, 0.05621736144132172], [4, 50, 0.0012356931003897024, 0.008369047471221247]]) {
  const r = M.solveMats({ U, beta, n: 1024 });
  close(r.Z, Z, 2e-4 * Math.max(Z, 0.01) + 1e-6, `IPT U = ${U}: quasiparticle weight Z`);
  close(r.docc, d, 3e-3 * d + 2e-5, `IPT U = ${U}: double occupancy`);
}
// 4. U = 0 limits
{ const r = M.solveMats({ U: 0, beta: 50 }); close(r.Z, 1, 1e-12, 'U = 0: Z = 1'); close(r.docc, 0.25, 1e-12, 'U = 0: d = 1/4'); }
// 5. coexistence at T = 0.01: metal from below, insulator from above at U = 3
{ const m = M.solveMats({ U: 3, beta: 100, seed: 'metal' }), i = M.solveMats({ U: 3, beta: 100, seed: 'insulator' }); yes(m.Z > 0.05 && i.Z < 0.005, `IPT U = 3, T = 0.01: metal (Z = ${m.Z.toFixed(4)}) and insulator (Z = ${i.Z.toFixed(5)}) coexist`); }
// 6. real-axis IPT: Luttinger pinning, sum rule, and agreement with the Matsubara solution transformed to i w
{
  const r = M.solveReal({ U: 2, T: 0.005 }), m = M.solveMats({ U: 2, beta: 200 });
  close(r.A0, 2 / Math.PI, 0.006, 'real axis U = 2: A(0) pinned at 2 / (pi D)');
  let s = 0; for (const a of r.A) s += a; close(s * (r.w[1] - r.w[0]), 1, 2e-3, 'real axis: spectral weight sums to 1');
  close(M.matsFromSpectral(r.w, r.A, m.w[0]), m.g[0], 5e-3, 'real axis vs Matsubara: G(i w0) at T = 0.005');
  close(r.Z, m.Z, 0.01, 'real axis vs Matsubara: Z at U = 2');
}
// 7. exact diagonalisation of the Anderson model against numpy (U = 2, beta = 20)
{
  const ed = M.solveImpurity({ e: [0.4, -0.4, 0.9, -0.9], V: [0.3, 0.3, 0.25, 0.25] }, 2, 20);
  for (const [wn, g] of [[0.15707963267948966, -0.8889202221252819], [0.47123889803846897, -0.7593076518401174], [1, -0.5726653691313552]]) close(M.gImFromPoles(ed.poles, wn), g, 1e-9, `ED G(i ${wn.toFixed(4)})`);
  close(ed.docc, 0.07181957393082973, 1e-10, 'ED double occupancy');
}
// 8. edge: strong U gives Z near zero, no NaN
{ const r = M.solveMats({ U: 8, beta: 50 }); yes(Number.isFinite(r.Z) && r.Z < 1e-3 && Number.isFinite(r.docc), `U = 8: insulating, finite (Z = ${r.Z.toExponential(2)})`); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS');
process.exit(fails ? 1 : 0);
