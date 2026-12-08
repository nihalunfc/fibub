// Density matrix paper checks (no tables copied).
// arXiv 2412.17027 (2024): state (sin^2 a /2)|10+01><10+01| + cos^2 a |00><00| with concurrence 0.515241: their negativity (trace norm of the partial transpose minus 1) 0.222676, entanglement of formation 0.371412 bits.
// arXiv 2210.00096 (2022 preprint, cited for the formula): GHZ-Werner n-qubit log negativity log2(((2^(n-1)+1)p + 2^(n-1) - 1)/2^(n-1)) for one qubit vs the rest.
// arXiv 2407.18474 (2024): two-qubit Werner concurrence 2 max(0, |q|/2 - |1-q|/4).
// arXiv 2505.21961 (2025): the two-qubit reduced state of the 3-qubit W state has concurrence 2/3.
import * as D from '../../src/lib/sci/density-matrices.ts';
export default async (check, hh) => {
  const al = Math.asin(Math.sqrt(0.515241)), s = Math.sin(al) ** 2, c = Math.cos(al) ** 2;
  const a = D.analyse(D.buildState(`${s}: 0 1 1 0\n${c}: 1 0 0 0`, 'mix', 4), [2, 2], [1], Math.LN2, null);
  check('dm: concurrence 0.515241 (arXiv 2412.17027)', Math.abs(a.concurrence - 0.515241) < 1e-6);
  check('dm: 2 x negativity 0.222676 (their trace-norm convention; arXiv 2412.17027)', Math.abs(2 * a.negativity - 0.222676) < 1e-6);
  check('dm: entanglement of formation 0.371412 bits (arXiv 2412.17027)', Math.abs(a.eof - 0.371412) < 2e-6);
  const ghz = (n, p) => { const N = 2 ** n, parts = [`${p}: ${[1, ...Array(N - 2).fill(0), 1].join(' ')}`]; for (let i = 0; i < N; i++) { const e = Array(N).fill(0); e[i] = 1; parts.push(`${(1 - p) / N}: ${e.join(' ')}`); } return D.buildState(parts.join('\n'), 'mix', N); };
  let ok = true; for (const n of [2, 3, 4]) for (const p of [0.3, 0.6, 1]) { const h = 2 ** (n - 1), want = p > 1 / (1 + h) ? Math.log2(((h + 1) * p + h - 1) / h) : 0; ok = ok && Math.abs(D.analyse(ghz(n, p), Array(n).fill(2), [0], Math.LN2, null).logNeg - want) < 1e-9; }
  check('dm: GHZ-Werner log negativity formula for n = 2, 3, 4 (arXiv 2210.00096)', ok);
  const wst = D.analyse(D.buildState('0, 1, 1, 0, 1, 0, 0, 0', 'ket', 8), [2, 2, 2], [0, 1], 1, null), wr = D.partialTrace(D.buildState('0, 1, 1, 0, 1, 0, 0, 0', 'ket', 8), [2, 2, 2], [0, 1]);
  check('dm: W state pair concurrence 2/3 (arXiv 2505.21961)', Math.abs(D.concurrence(wr) - 2 / 3) < 1e-9 && wst.n === 8);
  let w = true; for (const q of [0.2, 0.5, 0.8, 1]) { const mm = (1 - q) / 4, r = D.buildState(`${q}: 0 1 -1 0\n${mm}: 1 0 0 0\n${mm}: 0 1 1 0\n${mm}: 0 0 0 1\n${mm}: 0 1 -1 0`, 'mix', 4); w = w && Math.abs(D.analyse(r, [2, 2], [1], 1, null).concurrence - 2 * Math.max(0, q / 2 - (1 - q) / 4)) < 1e-9; }
  check('dm: Werner concurrence formula (arXiv 2407.18474)', w);

  // Kalaga, Leonski and Perina Jr (2024), Entropy 26(12): 1107, doi:10.3390/e26121107 (CC BY 4.0):
  // for C001|001> + C010|010> + C100|100>, the Horodecki CHSH parameter of the pair that leaves out P_a is
  // max{(P_a - P_b - P_c)^2 + 4 P_b P_c, 8 P_b P_c}. Checked against M built from the density matrix itself.
  const PL = [D.fromRows([[[0, 0], [1, 0]], [[1, 0], [0, 0]]]), D.fromRows([[[0, 0], [0, -1]], [[0, 1], [0, 0]]]), D.fromRows([[[1, 0], [0, 0]], [[0, 0], [-1, 0]]])];
  const horo = (r2) => {
    const T = PL.map((a) => PL.map((b) => D.trace(D.mul(r2, D.kron(a, b)))));
    const G = [0, 1, 2].map((i) => [0, 1, 2].map((j) => [0, 1, 2].reduce((t, k) => t + T[k][i] * T[k][j], 0)));
    const w = D.eigH(D.fromRows(G.map((r) => r.map((v) => [v, 0])))).values.slice().sort((x, y) => y - x);
    return w[0] + w[1];
  };
  const stW = (p1, p2, p3) => { const a = ['0', '0', '0', '0', '0', '0', '0', '0']; a[1] = String(Math.sqrt(p1)); a[2] = String(Math.sqrt(p2)); a[4] = String(Math.sqrt(p3)); return D.buildState(a.join(' '), 'ket', 8); };
  const pr = (rho, keep) => D.partialTrace(rho, [2, 2, 2], keep);
  const Mf = (a, b, c) => Math.max((a - b - c) ** 2 + 4 * b * c, 8 * b * c);
  // the three closed forms against the density matrices
  let mWorst = 0;
  for (const [p1, p2, p3] of [[1, 0, 0], [0, 1, 0], [0, 0, 1], [1 / 3, 1 / 3, 1 / 3], [2 / 3, 1 / 6, 1 / 6], [0.5, 0.25, 0.25], [0.1, 0.6, 0.3], [0, 0.64, 0.36], [0.2, 0.7, 0.1]]) {
    const r = stW(p1, p2, p3);
    mWorst = Math.max(mWorst, Math.abs(horo(pr(r, [0, 1])) - Mf(p1, p2, p3)), Math.abs(horo(pr(r, [0, 2])) - Mf(p2, p1, p3)), Math.abs(horo(pr(r, [1, 2])) - Mf(p3, p2, p1)));
  }
  hh.near('dm: the Entropy 26: 1107 closed forms equal the Horodecki M of the density matrix (9 states, 3 pairs)', mWorst, 0, 1e-12);
  // the W state pair, every value as a closed form
  const rw = pr(stW(1 / 3, 1 / 3, 1 / 3), [0, 1]);
  hh.near('dm: W-state pair has M = 8/9, so no CHSH violation (Entropy 26: 1107)', horo(rw), 8 / 9, 1e-12);
  hh.near('dm: W-state pair negativity is exactly (sqrt 5 - 1)/6', D.negativity(rw, [2, 2], [0]), (Math.sqrt(5) - 1) / 6, 1e-12);
  hh.near('dm: W-state pair entropy is exactly log2(3) - 2/3 bits', D.entropy(rw) / Math.LN2, Math.log2(3) - 2 / 3, 1e-12);
  hh.near('dm: W state has zero three-tangle', D.threeTangle(stW(1 / 3, 1 / 3, 1 / 3), [2, 2, 2]).tau, 0, 1e-7);
  // the counterexample: equal M(i,k) and M(j,k) is not enough for M(i,j) = 2 - M(j,k)
  const rc = stW(0.5, 0.25, 0.25);
  const c12 = horo(pr(rc, [0, 1])), c13 = horo(pr(rc, [0, 2])), c23 = horo(pr(rc, [1, 2]));
  hh.near('dm: P = (1/2, 1/4, 1/4) gives M(1,3) = 1 exactly', c13, 1, 1e-12);
  hh.near('dm: P = (1/2, 1/4, 1/4) gives M(2,3) = 1 exactly, equal to M(1,3)', c23, 1, 1e-12);
  hh.near('dm: yet M(1,2) = 1/2 there, so 2 - M(j,k) misses by 1/2 (the condition needs a zero population)', c12, 0.5, 1e-12);
  // with one population zero the pair is pure, M = 1 + C^2 and M(i,j) = 2 - M(j,k)
  let pure = 0, eq14 = 0, horoPure = 0;
  for (let i = 0; i <= 20; i++) {
    const q = i / 20, r = stW(0, q, 1 - q), r12 = pr(r, [0, 1]);
    pure = Math.max(pure, D.entropy(r12) / Math.LN2);
    eq14 = Math.max(eq14, Math.abs(horo(r12) - (2 - horo(pr(r, [1, 2])))));
    horoPure = Math.max(horoPure, Math.abs(horo(r12) - (1 + D.concurrence(r12) ** 2)));
  }
  hh.near('dm: a zero population makes the remaining pair pure (entropy 0)', pure, 0, 1e-12);
  hh.near('dm: and then M(i,j) = 2 - M(j,k) holds exactly (Eq. 14 of Entropy 26: 1107)', eq14, 0, 1e-12);
  hh.near('dm: and M = 1 + concurrence^2, the pure-state Horodecki form', horoPure, 0, 1e-7);
  // the symmetric slice: CHSH violation stops exactly at p = 1 - 1/sqrt(2)
  const pth = 1 - Math.SQRT1_2, qth = (1 - pth) / 2, rth = pr(stW(pth, qth, qth), [0, 1]);
  hh.near('dm: on the symmetric slice M = 1 exactly at P(001) = 1 - 1/sqrt(2)', horo(rth), 1, 1e-12);
  hh.near('dm: and the pair concurrence there is exactly 1/sqrt(2)', D.concurrence(rth), Math.SQRT1_2, 1e-8);
  // the peak of the lower boundary: both branches of the max coincide at (2/3, 1/6, 1/6)
  const rp = stW(2 / 3, 1 / 6, 1 / 6);
  hh.near('dm: the lower-boundary peak state (2/3, 1/6, 1/6) has M(1,2) = 2/9 exactly', horo(pr(rp, [0, 1])), 2 / 9, 1e-12);
  hh.near('dm: with M(2,3) = 8/9 exactly', horo(pr(rp, [1, 2])), 8 / 9, 1e-12);
  check('dm: at that state both branches of the published max are equal', Math.abs((2 * (2 / 3) - 1) ** 2 + 4 / 36 - 8 / 36) < 1e-15);
};
