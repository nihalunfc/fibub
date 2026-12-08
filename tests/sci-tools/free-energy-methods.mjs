// Pinned headline values from recent papers (see /mnt/project-files/fibub/ideas/paper-tests/free-energy-methods.md).
import * as F from '../../src/lib/sci/free-energy-methods.ts';
export default async (check) => {
  // arXiv 2502.03734 (2025): a particle in a harmonic trap (k = 1, kT = 1, mobility 1) dragged 0 to 5 in time 1 has exact dF = 0 and mean work beta W of about 9.20 (linear protocol).
  // Overdamped limit by friction 100 (time scaled by 100): mean work 25 / e = 9.197 analytically.
  { const P = F.typedPotential('0*x', -9, 14), c = { P, L: { kT: 1, gamma: 100, dt: 0.002 }, kTrap: 1, a: 0, b: 5, steps: 50000 }, w = []; for (let i = 0; i < 400; i++) w.push(F.pullWork(c, false, i + 1)); const m = w.reduce((s, v) => s + v) / w.length;
    check('free-energy-methods: exact dF of a dragged trap is 0 (arXiv 2502.03734)', Math.abs(F.pullExactDeltaF(P, 1, 0, 5, 1)) < 1e-9);
    check('free-energy-methods: mean work of the linear 0-to-5 drag is 9.20 (paper 9.20, analytic 25/e = 9.197)', Math.abs(m - 9.197) < 0.6); }
  // arXiv 2602.16634 (2026) uses double wells with free energy differences of several kT between the states: umbrella sampling and WHAM recover a 7 kT difference
  { let lo = 2, hi = 6; const dw = (a) => { const P = F.doubleWell(4, a), xs = Array.from({ length: 801 }, (_, i) => -2 + i * 0.005); return F.basinDifference(xs, xs.map(P.pmf), 1, 0); };
    for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (dw(m) < 7) lo = m; else hi = m; }
    const a = (lo + hi) / 2, P = F.doubleWell(4, a), L = { kT: 1, gamma: 1, dt: 0.01 }, wins = []; for (let i = 0; i < 25; i++) wins.push(F.umbrellaWindow(P, L, -1.7 + 0.14 * i, 40, 100000, 10, 300 + i));
    const w = F.wham(wins, 1, -2, 2, 80); check('free-energy-methods: a 7 kT basin free energy difference is recovered by WHAM (within 0.3 kT)', Math.abs(F.basinDifference(w.x, w.F, 1, 0) - 7) < 0.3); }
};
