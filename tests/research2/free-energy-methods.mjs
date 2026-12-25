// Checks for src/lib/sci/free-energy-methods.ts against scipy quad/brentq references (tests/research2/free-energy-methods.ref.json)
// and exact identities (equipartition, harmonic free energies, noiseless WHAM).
import { readFileSync } from 'node:fs';
import * as F from '../../src/lib/sci/free-energy-methods.ts';
const ref = JSON.parse(readFileSync(new URL('./free-energy-methods.ref.json', import.meta.url), 'utf8'));
let bad = 0; const ok = (c, m) => { console.log(`${c ? 'PASS' : 'FAIL'}  free-energy-methods: ${m}`); if (!c) bad++; };
const L = { kT: 1, gamma: 1, dt: 0.01 };
// 1 to 3 exact free energy differences by grid quadrature vs scipy.integrate.quad
{ const p = F.alchemicalPair('tilt', { h: 4, tilt: 1 }); ok(Math.abs(F.exactDeltaF(p.UA, p.UB, p.xmin, p.xmax, 1) - ref.tilt) < 1e-6, `tilted double well dF ${ref.tilt.toFixed(5)}`); }
{ const p = F.alchemicalPair('harmonic', { kA: 1, kB: 2 }); ok(Math.abs(F.exactDeltaF(p.UA, p.UB, p.xmin, p.xmax, 1) - ref.harm) < 1e-6, 'harmonic k 1 to 2 gives (1/2) ln 2'); }
{ const p = F.alchemicalPair('shift', { shift: 1, offset: 2 }); ok(Math.abs(F.exactDeltaF(p.UA, p.UB, p.xmin, p.xmax, 1) - ref.shift) < 1e-6, 'moved harmonic well with offset 2 gives dF = 2'); }
ok(Math.abs(F.pullExactDeltaF(F.harmonic(1), 2, 0, 3, 1) - ref.pull) < 1e-5, 'trap pulled 0 to 3 over a harmonic well: dF = 3');
// BAR, Jarzynski, cumulant on noiseless Gaussian work quantiles (Crooks: sigma^2 = 2 kT (mean - dF)), scipy brentq
{ const n = 2000, q = (i) => (i + 0.5) / n; const ppf = (p, m, s) => { // inverse normal by bisection on erf
    const cdf = (x) => 0.5 * (1 + erf((x - m) / (s * Math.SQRT2))); let lo = m - 12 * s, hi = m + 12 * s; for (let i = 0; i < 80; i++) { const mid = (lo + hi) / 2; if (cdf(mid) < p) lo = mid; else hi = mid; } return (lo + hi) / 2; };
  function erf(x) { const t = 1 / (1 + 0.5 * Math.abs(x)), y = 1 - t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))); return x >= 0 ? y : -y; }
  // use precise normal quantile instead (Acklam is overkill): refine erf with series-free exact via Math (no erf in JS), so tolerate 1e-6
  const wF = Array.from({ length: n }, (_, i) => ppf(q(i), 4, Math.SQRT2)), wR = Array.from({ length: n }, (_, i) => ppf(q(i), -2, Math.SQRT2));
  ok(Math.abs(F.bar(wF, wR, 1) - ref.bar) < 2e-3, `BAR on Gaussian works gives dF = 3 (scipy ${ref.bar.toFixed(4)})`);
  ok(Math.abs(F.jarzynski(wF, 1) - ref.je) < 5e-3, `Jarzynski estimate ${ref.je.toFixed(4)}`);
  ok(Math.abs(F.cumulant(wF, 1) - ref.cum) < 5e-3, 'second cumulant estimate matches mean - var/2');
  ok(Math.abs(F.bar(wF.filter((_, i) => i % 2 === 0), wR, 1) - ref.bar_unequal) < 3e-3, 'BAR with unequal sample counts (1000 forward, 2000 reverse)');
  ok(Math.abs(F.crooksCrossing(wF, wR) - 3) < 0.05, 'Crooks crossing of the forward and reversed work densities is at dF = 3');
}
// noiseless WHAM: exact biased Gaussian quantiles of a harmonic well recover F = x^2/2
{ const k = 20, wins = []; const inv = (p, m, s) => { let lo = m - 10 * s, hi = m + 10 * s; for (let i = 0; i < 70; i++) { const mid = (lo + hi) / 2; const c = 0.5 * erfc(-(mid - m) / (s * Math.SQRT2)); if (c < p) lo = mid; else hi = mid; } return (lo + hi) / 2; };
  function erfc(x) { const z = Math.abs(x), t = 1 / (1 + 0.5 * z), r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))); return x >= 0 ? r : 2 - r; }
  for (let c = -2; c <= 2.001; c += 0.5) wins.push({ center: c, k, samples: Array.from({ length: 4000 }, (_, i) => inv((i + 0.5) / 4000, k * c / (1 + k), 1 / Math.sqrt(1 + k))) });
  const w = F.wham(wins, 1, -2.5, 2.5, 50); const cmp = F.compareToExact(w.x, w.F, (x) => 0.5 * x * x, 1, 2);
  ok(w.converged && cmp.rms < 0.03, `WHAM on exact harmonic-window samples recovers x^2/2 (rms ${cmp.rms.toFixed(4)})`); }
// Langevin: equipartition for a harmonic well (seeded)
{ const P = F.harmonic(4), R = F.rng(11), st = F.makeStepper(P, { kT: 1.5, gamma: 2, dt: 0.01 }, R), s = [0, 0, 0, 0]; let x2 = 0, v2 = 0, n = 0; st(s, 20000);
  for (let i = 0; i < 100000; i++) { st(s, 5); x2 += s[0] ** 2; v2 += s[2] ** 2; n++; }
  ok(Math.abs(x2 / n / (1.5 / 4) - 1) < 0.04 && Math.abs(v2 / n / 1.5 - 1) < 0.04, 'BAOAB: <x^2> = kT/k and <v^2> = kT'); }
// end-to-end runs against the exact answers
{ const P = F.doubleWell(5), wins = []; for (let i = 0; i < 21; i++) wins.push(F.umbrellaWindow(P, L, -1.6 + 0.16 * i, 30, 100000, 10, 100 + i));
  const w = F.wham(wins, 1, -2, 2, 80), c = F.compareToExact(w.x, w.F, P.pmf, 1); ok(c.rms < 0.12, `umbrella sampling + WHAM on a 5 kT double well: rms error ${c.rms.toFixed(3)} kT`);
  ok(Math.abs(F.barrierHeight(w.x, w.F, -0.3, 0.3) - 5) < 0.3, 'umbrella barrier is 5 kT within 0.3'); }
{ const pair = F.alchemicalPair('harmonic', { kA: 1, kB: 2 }), lam = Array.from({ length: 11 }, (_, i) => i / 10), runs = lam.map((_, i) => F.lambdaWindow(pair, lam, i, L, 200000, 10, 5 + i)), a = F.alchemicalAnalysis(runs, 1);
  ok([a.ti, a.simpson, a.fep, a.bar].every((v) => Math.abs(v - ref.harm) < 0.02), `TI, Simpson, FEP and BAR all give (1/2) ln 2 within 0.02 (BAR ${a.bar.toFixed(4)})`); }
{ const P = F.harmonic(1), c = { P, L, kTrap: 2, a: 0, b: 3, steps: 2000 }, wf = [], wr = []; for (let i = 0; i < 300; i++) { wf.push(F.pullWork(c, false, i + 1)); wr.push(F.pullWork(c, true, 1000 + i)); }
  ok(Math.abs(F.jarzynski(wf, 1) - 3) < 0.15 && Math.abs(F.bar(wf, wr, 1) - 3) < 0.1 && wf.reduce((s, v) => s + v) / 300 > 3, 'pulling: Jarzynski and BAR give dF = 3, mean work above it'); }
{ const P = F.doubleWell(5), m = F.metadynamics({ P, L, w0: 0.1, sigma: 0.15, stride: 500, steps: 2000000, gamma: 10 }, 3), c = F.compareToExact(m.x, m.F, P.pmf, 1); ok(c.rms < 0.25, `well-tempered metadynamics recovers the PMF (rms ${c.rms.toFixed(3)} kT)`); }
// edge cases
ok(F.bar([], [1], 1) !== F.bar([], [1], 1), 'BAR with no forward values gives NaN, not a number');
try { F.typedPotential('1/(', -2, 2); ok(false, 'bad formula throws'); } catch { ok(true, 'a bad formula throws a message'); }
process.exit(bad ? 1 : 0);
