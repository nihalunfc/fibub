// #markov-chains checked against recent papers (one headline value each).
// Kooij and Dubbeldam (2025), Entropy 27(4):384, CC BY 4.0: Kemeny constant K = 3.71212 for the random walk on a 5-cycle with one extra link (a chord between nodes 1 and 3).
// Fredes and Marckert, arXiv 2510.26207, section 3: M = (1/12)[[5,2,4,1],[1,3,3,5],[1,6,4,1],[2,1,6,3]] has stationary distribution (209, 396, 475, 296)/1376.
// Fernandez, Manzo, Quattropani and Scoppola (2024), arXiv 2409.19246, section 4.1: the homogeneous triangle has uniform stationary distribution.
import { parseChain, normaliseRows, classesOf, stationaryDistributions, absorption, exactPower, passageTimes, qText } from '../../src/lib/sci/markov-chains.ts';

export default async (check, h) => {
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
  // Yahaya and Hasan (2021), ITM Web of Conferences 36:01004, CC BY 4.0: a six-state student-progression chain
  // (years 1-4, W withdrawn, G graduated). Table 3 row 1 prints 0.2041 where the text's 2.04 % means 0.0204; the
  // paper's own Table 13 (P^2) decides it. See src/blog/discoveries/markov-chain-student-progression-mistyped-cell.md.
  {
    const names = '1,2,3,4,W,G';
    const rows = (first) => [`${first} 0.9320 0 0 0.04762 0`, '0 0.0143 0.9643 0 0.02142 0', '0 0 0.0072 0.9856 0.0072 0', '0 0 0 0.0088 0.0175 0.9737', '0 0 0 0 1 0', '0 0 0 0 0 1'].join('\n');
    let refused = '';
    try { parseChain(names, rows('0.2041'), false); } catch (e) { refused = e.message; }
    check('markov: a row adding to 1.18372 is refused, naming the row and the exact sum (ITM 36:01004 Table 3)', refused.includes('Row 1') && refused.includes('29593/25000'));
    const fixed = parseChain(names, normaliseRows(rows('0.0204')), false);
    const cls = classesOf(fixed), ab = absorption(fixed, cls, stationaryDistributions(fixed, cls));
    const kG = ab.closedClasses.findIndex((s) => s.includes(5));
    const grad = ab.probs.map((r) => r[kG].toNumber() * 100), yrs = ab.steps.map((q) => q.toNumber());
    h.near('markov: graduation chance from year 1 = 90.76 % (ITM 36:01004 text)', grad[0], 90.76, 0.02);
    h.near('markov: graduation chance from year 4 = 98.23 % (ITM 36:01004 text)', grad[3], 98.23, 0.01);
    h.near('markov: expected years to absorption from year 1 = 3.8556', yrs[0], 3.8556, 5e-4);
    const T13 = [[0.0004, 0.0323, 0.8987, 0, 0.0686, 0], [0, 0.0002, 0.0207, 0.9504, 0.0287, 0], [0, 0, 0, 0.0157, 0.0245, 0.9597], [0, 0, 0, 0, 0.0177, 0.9822]];
    const gap = (c) => { const P2 = exactPower(c.P, 2); let w = 0; T13.forEach((r, i) => r.forEach((v, j) => { const d = Math.abs(P2[i][j].toNumber() - v); if (d > w) w = d; })); return w; };
    const bad = parseChain(names, normaliseRows(rows('0.2041')), false);
    check('markov: exact P^2 of the repaired chain matches all 24 cells of the paper Table 13 to 1.5e-4, the 0.2041 reading misses by over 0.1', gap(fixed) < 1.5e-4 && gap(bad) > 0.1);
  }
};
