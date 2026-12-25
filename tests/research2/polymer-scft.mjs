// Polymer SCFT: lamellar diblock fields polished by an independent SciPy implementation (hybr root finder, scipy.fft cosine transforms, twice the contour steps),
// the Leibler random-phase-approximation spinodal (chi N = 10.495 at f = 0.5, q* Rg = 1.9456), exact Debye-function identities, a finite-difference
// Crank-Nicolson brush solved in SciPy, and the Milner-Witten-Cates strong-stretching height. References in polymer-scft.ref.json and polymer-scft.brush.ref.json.
import { readFileSync } from 'node:fs';
import * as P from '../../src/lib/sci/polymer-scft.ts';
const ref = JSON.parse(readFileSync(new URL('./polymer-scft.ref.json', import.meta.url), 'utf8'));
const bref = JSON.parse(readFileSync(new URL('./polymer-scft.brush.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const check = (ok, msg) => { if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
// RPA
{ const s = P.spinodal(0.5); check(Math.abs(s.chiN - 10.495) < 1e-3 && Math.abs(s.qRg - 1.9456) < 1e-3, `Leibler spinodal at f = 0.5: chi N = ${s.chiN.toFixed(4)} (10.495), q* Rg = ${s.qRg.toFixed(4)} (1.9456)`);
  const t = P.spinodal(0.3), u = P.spinodal(0.7); check(Math.abs(t.chiN - u.chiN) < 1e-6 && t.chiN > 14.5 && t.chiN < 14.8, `symmetry f <-> 1 - f: spinodal at 0.3 and 0.7 both ${t.chiN.toFixed(4)}`);
  check(Math.abs(P.debye(1, 1e-9) - 1) < 1e-6 && Math.abs(P.debye(1, 2) - 2 * (2 + Math.exp(-2) - 1) / 4) < 1e-12, 'Debye function g(1, x): 1 at x = 0 and the closed form at x = 2');
  check(Math.abs(P.rpaInverse(0.5, s.qRg ** 2, s.chiN)) < 1e-6 && P.rpaInverse(0.5, 3.785, 5) > 0, 'N/S(q) is zero at the spinodal and positive below it'); }
// lamellae against SciPy
for (const [k, v] of Object.entries(ref)) {
  const M = 64, Ns = 200, init = { wp: new Array(M).fill(0), wm: [] };
  const s = P.lamellar({ f: v.f, chiN: v.chiN, D: v.D, M, Ns }, {}); if (typeof s === 'string') { check(false, s); continue; }
  check(s.converged && Math.abs(s.F - v.F) < 5e-4 && Math.abs(Math.abs(s.amp) - v.amp) < 2e-3, `f = ${v.f}, chi N = ${v.chiN}, D = ${v.D}: F = ${s.F.toFixed(5)} kT (SciPy ${v.F.toFixed(5)}), first-harmonic amplitude ${Math.abs(s.amp).toFixed(4)} (${v.amp.toFixed(4)}), ${s.iters} iterations`);
  void init;
}
// physical checks
{ const s = P.lamellar({ f: 0.5, chiN: 12, D: 3.4, M: 48, Ns: 100 }); const sum = s.phiA.map((a, i) => a + s.phiB[i]);
  check(Math.max(...sum.map((x) => Math.abs(x - 1))) < 1e-6 && s.F < s.Fhom && Math.abs(s.Fhom - 3) < 1e-12, 'incompressibility: phi_A + phi_B = 1 everywhere; ordered F below the disordered chi N f (1 - f) = 3');
  const m = P.lamellar({ f: 0.5, chiN: 12, D: 3.4, M: 48, Ns: 100 }), mean = m.phiA.reduce((a, x) => a + x, 0) / m.phiA.length; check(Math.abs(mean - 0.5) < 1e-6, 'the A fraction averaged over a period equals f');
  const o = P.optimumPeriod(0.5, 11.5, 48, 100, 4e-3); check(o.D > 3.2 && o.D < 3.5 && o.F < 11.5 * 0.25, `just above the ODT (chi N = 11.5) the best period is ${o.D.toFixed(3)} Rg, close to 2 pi / q* = 3.229`);
  const a = P.optimumPeriod(0.5, 20, 48, 100, 4e-3), b = P.optimumPeriod(0.5, 40, 48, 100, 4e-3); check(b.D > a.D && Math.log(b.D / a.D) / Math.log(2) > 0.1 && Math.log(b.D / a.D) / Math.log(2) < 0.3, `period grows with chi N: ${a.D.toFixed(3)} (20) to ${b.D.toFixed(3)} (40), exponent ${(Math.log(b.D / a.D) / Math.log(2)).toFixed(3)}`);
  const bel = P.lamellar({ f: 0.5, chiN: 9, D: 3.3, M: 48, Ns: 100 }); check(Math.abs(bel.amp) < 1e-5 && Math.abs(bel.F - 9 * 0.25) < 1e-6, 'below the spinodal (chi N = 9) only the disordered solution exists'); }
// brush
{ const A = bref.ideal, w = bref.weak, m = bref.mid;
  const i = P.brush({ Sigma: A.Sigma, v: 0, Lz: A.Lz, M: 64, Ns: 200 }), b = P.brush({ Sigma: w.Sigma, v: w.v, Lz: w.Lz, M: 64, Ns: 200 }), c = P.brush({ Sigma: m.Sigma, v: m.v, Lz: m.Lz, M: 192, Ns: 200, z0: 0.234375, wid: 0.1875 });
  check(Math.abs(i.mean / A.mean - 1) < 1e-3 && Math.abs(b.mean / w.mean - 1) < 1e-3 && Math.abs(c.mean / m.mean - 1) < 1e-2, `brush first moment: ideal ${i.mean.toFixed(4)} (SciPy FD ${A.mean.toFixed(4)}), v = 10: ${b.mean.toFixed(4)} (${w.mean.toFixed(4)}), Sigma = 2, v = 20: ${c.mean.toFixed(3)} (${m.mean.toFixed(3)})`);
  const tot = b.n.reduce((a, x) => a + x, 0) * (w.Lz / 64); check(Math.abs(tot - w.Sigma) < 1e-3, `the brush density integrates to the grafting density (${tot.toFixed(4)} for Sigma = ${w.Sigma})`);
  check(Math.abs(P.brushHeightSST(2, 100) - Math.cbrt(24 * 200 / Math.PI ** 2)) < 1e-12 && Math.abs(P.brushHeightSST(1, 0.5 * Math.PI ** 2 / 24 * 8 / 8 * 24 / 24 * 1) - Math.cbrt(0.5)) < 1e-12, 'strong-stretching height H = (24 v Sigma / pi^2)^(1/3)'); }
// edge cases
{ check(typeof P.lamellar({ f: 1.2, chiN: 20, D: 4, M: 32, Ns: 60 }) === 'string' && typeof P.lamellar({ f: 0.5, chiN: -1, D: 4, M: 32, Ns: 60 }) === 'string' && typeof P.brush({ Sigma: 0, v: 1, Lz: 5, M: 32, Ns: 60 }) === 'string', 'f above 1, negative chi N and zero grafting density each give a message'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
