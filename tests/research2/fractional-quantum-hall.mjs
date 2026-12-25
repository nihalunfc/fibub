// Checks for src/lib/sci/fractional-quantum-hall.ts. References: sympy Wigner 3j/6j sums for the sphere pseudopotentials,
// scipy Gamma for the plane pseudopotentials, an independent numpy/sympy exact diagonalisation (dense, sympy
// Clebsch-Gordan) of 6 electrons at 2S = 15, and exact identities (filled-shell energy, Laughlin zero mode, R_K).
import * as F from '../../src/lib/sci/fractional-quantum-hall.ts';
let fails = 0;
const close = (a, b, tol, msg) => { const ok = Math.abs(a - b) <= tol; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg} (${+a.toPrecision(8)} vs ${+b.toPrecision(8)}, tol ${tol})`); if (!ok) fails++; };
const yes = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) fails++; };

// 1. sphere pseudopotentials against the Wigner 3j/6j multipole sum (sympy)
for (const [S2, m, v] of [[15, 1, 0.47810021624597787], [15, 3, 0.3092084360199232], [21, 1, 0.4681236240216472], [21, 5, 0.2421519321786246], [9, 3, 0.33203907223833246]]) close(F.vSphere(S2, m), v, 1e-12, `V_${m} on the sphere, 2S = ${S2}`);
// 2. plane pseudopotentials Gamma(m + 1/2) / (2 m!)
for (const [m, v] of [[0, 0.8862269254527579], [1, 0.44311346272637897], [3, 0.2769459142039869]]) close(F.vDisc(m), v, 1e-13, `V_${m} in the plane`);
// 3. Clebsch-Gordan
close(F.cg2(1, 1, 1, -1, 0, 0), Math.SQRT1_2, 1e-14, '<1/2 1/2 1/2 -1/2 | 0 0>');
close(F.cg2(2, 2, 2, -2, 0, 0), 1 / Math.sqrt(3), 1e-14, '<1 1 1 -1 | 0 0>');
// 4. ED of 6 electrons at 2S = 15 (nu = 1/3) against numpy
{
  const r = F.diagonalise(6, 15, { kind: 'coulomb' }, 3);
  close(r.levels[0].E, 3.8716349140212456, 1e-9, 'N = 6, 2S = 15: Coulomb ground energy');
  close(r.levels[1].E, 3.953669903830761, 1e-9, 'N = 6, 2S = 15: first excited level');
  yes(r.levels[0].L === 0, 'ground state has L = 0');
  close(r.perParticle, -0.45017262934012453, 1e-10, 'energy per particle with background');
  const L = F.laughlinED(6, 3);
  close(L.E, 0, 1e-10, 'Laughlin state is the zero mode of V1');
  close(F.overlap(L.psi, r.psi0), 0.9964458673347372, 1e-8, 'overlap of Coulomb ground state with the Laughlin state');
}
// 5. filled lowest Landau level: closed form equals ED, and tends to -sqrt(pi/8)
{
  const r1 = F.diagonalise(5, 4, { kind: 'coulomb' }, 1);
  close(r1.perParticle, F.filledShellPerParticle(5), 1e-12, 'nu = 1, N = 5: ED = sum (2L+1) V_L');
  const xs = [100, 200, 400].map((n) => 1 / n), ys = [100, 200, 400].map((n) => F.densityCorrect(F.filledShellPerParticle(n), n, n - 1, 1));
  close(F.linFit(xs, ys).a, -Math.sqrt(Math.PI / 8), 2e-4, 'nu = 1 extrapolates to -sqrt(pi/8)');
}
// 6. Laughlin Monte Carlo reproduces the exact Laughlin energy (N = 6, m = 3) and nu = 1 (N = 6)
{
  const L = F.laughlinED(6, 3), eL = (F.expectation(L.B, L.psi, { kind: 'coulomb' }) + F.backgroundEnergy(6, 15)) / 6;
  const mc = F.mcInit(6, 3, 11); F.mcRun(mc, 2000, false); F.mcRun(mc, 30000, true); const s = F.mcStats(mc);
  close(s.mean, eL, Math.max(4 * s.err, 5e-4), `Monte Carlo Laughlin 1/3, N = 6 (error ${s.err.toExponential(1)})`);
  const g = F.mcG(mc); yes(g.g[0] < 1e-3 && Math.max(...g.g) > 1, 'g(r) vanishes at contact and overshoots 1');
}
// 7. constants and the Jain sequence
close(F.R_K, 25812.80745, 1e-5, 'von Klitzing constant h/e^2');
{ const j = F.jain(3); yes(j.some((f) => f.label === '2/5' && f.shift === 4) && j.some((f) => f.label === '2/3' && f.shift === 0), 'Jain 2/5 (shift 4) and 2/3 (shift 0)'); }
// 8. edge: an empty sector
yes(F.sectorDim(3, 4, 1) === 0, 'odd 2Lz in an even sector gives an empty basis');
console.log(fails ? `${fails} FAILED` : 'ALL PASS');
process.exit(fails ? 1 : 0);
