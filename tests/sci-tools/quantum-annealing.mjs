// #T2018 Quantum annealing: headline values from recent papers.
// Juhasz and Roosz (2023), arXiv 2309.12827: in the annealed transverse-field Ising chain the lowest excitation at the critical
//   point (t/tau = 1/2) scales as 1/L for balanced low disorder, which includes the clean chain; the tool's minimum gap of the
//   open ferromagnetic chain H = -(1 - s) sum X + s H_P (couplings -1) falls as 1/L (fitted exponent about -0.9 for 6 to 10 spins) with the gap near s = 1/2.
// Pecci, Wang, Torta, Mbeng and Santoro (2024), arXiv 2405.08630: max-cut on weighted 3-regular graphs (weights in [0,1]), problem Hamiltonian
//   (1/2) sum J (Z Z - 1), i.e. energy minus the cut weight; the tool's energy for such an instance equals minus the cut weight (checked on a 6-vertex example).
import { fromMatrix, spectrum, maxCut, enumerate } from '../../src/lib/sci/quantum-annealing.ts';

export default async (check) => {
  const gaps = [6, 8, 10].map((n) => { const M = Array.from({ length: n }, () => new Array(n).fill(0)); for (let i = 0; i < n - 1; i++) M[i][i + 1] = -1; const sp = spectrum(fromMatrix(M, 'ising'), { gamma: 1, kappa: 1 }, 31, 3, 0.9); return [n, sp.minGap, sp.sMin]; });
  const x = gaps.map((g) => Math.log(g[0])), y = gaps.map((g) => Math.log(g[1])), mx = x.reduce((a, b) => a + b) / 3, my = y.reduce((a, b) => a + b) / 3;
  const slope = x.reduce((s, v, i) => s + (v - mx) * (y[i] - my), 0) / x.reduce((s, v) => s + (v - mx) ** 2, 0);
  check(`quantum-annealing: gap of the clean Ising chain falls as 1/L (exponent ${slope.toFixed(2)})`, slope < -0.8 && slope > -1.1);
  check('quantum-annealing: that gap is smallest near the critical point s = 1/2 (0.55 to 0.6 for 6 to 10 spins)', gaps.every((g) => g[2] > 0.5 && g[2] < 0.62));
  const edges = [[0, 1, 0.3], [1, 2, 0.9], [2, 0, 0.5], [3, 4, 0.7], [4, 5, 0.2], [5, 3, 0.8], [0, 3, 0.4], [1, 4, 0.6], [2, 5, 0.1]];
  const ex = enumerate(maxCut({ n: 6, edges }));
  let best = 0; for (let k = 0; k < 64; k++) { let c = 0; for (const [u, v, w] of edges) if (((k >> u) & 1) !== ((k >> v) & 1)) c += w; best = Math.max(best, c); }
  check(`quantum-annealing: minimum energy is minus the largest cut weight (${(-ex.emin).toFixed(2)})`, Math.abs(ex.emin + best) < 1e-9);
};
