// #markov-chains checked against recent papers (one headline value each).
// Kooij and Dubbeldam (2025), Entropy 27(4):384, CC BY 4.0: Kemeny constant K = 3.71212 for the random walk on a 5-cycle with one extra link (a chord between nodes 1 and 3).
// Fredes and Marckert, arXiv 2510.26207, section 3: M = (1/12)[[5,2,4,1],[1,3,3,5],[1,6,4,1],[2,1,6,3]] has stationary distribution (209, 396, 475, 296)/1376.
// Fernandez, Manzo, Quattropani and Scoppola (2024), arXiv 2409.19246, section 4.1: the homogeneous triangle has uniform stationary distribution.
import { parseChain, classesOf, stationaryDistributions, passageTimes, qText } from '../../src/lib/sci/markov-chains.ts';

export default async (check) => {
  const stat = (c) => stationaryDistributions(c, classesOf(c))[0].pi;
  const n = 5, A = Array.from({ length: n }, () => Array(n).fill(0)); const e = (i, j) => { A[i][j] = A[j][i] = 1; };
  for (let i = 0; i < n; i++) e(i, (i + 1) % n); e(0, 2);
  const c5 = parseChain('', A.map((r) => { const d = r.reduce((a, b) => a + b); return r.map((x) => (x ? `1/${d}` : '0')).join(' '); }).join('\n'), false);
  const pi = stat(c5).map((q) => q.toNumber()), m = passageTimes(c5);
  const K = [0, 1, 2, 3, 4].filter((j) => j !== 2).reduce((s, j) => s + pi[j] * m[2][j].toNumber(), 0);
  check('Kemeny constant of the 5-cycle with a chord = 3.71212 (Kooij and Dubbeldam 2025)', Math.abs(K - 3.71212) < 5e-6);
  const c4 = parseChain('', '5/12 2/12 4/12 1/12\n1/12 3/12 3/12 5/12\n1/12 6/12 4/12 1/12\n2/12 1/12 6/12 3/12', false);
  const p4 = stat(c4).map((q) => q.toNumber());
  check('4-state stationary distribution (209, 396, 475, 296)/1376 (Fredes and Marckert)', [209, 396, 475, 296].every((v, i) => Math.abs(p4[i] - v / 1376) < 1e-13) && qText(stat(c4)[0]) === '209/1376');
  const t = parseChain('', '1/2 1/4 1/4\n1/4 1/2 1/4\n1/4 1/4 1/2', false);
  check('homogeneous triangle is uniform, 1/3 each (Fernandez et al. 2024)', stat(t).every((q) => qText(q) === '1/3'));
};
