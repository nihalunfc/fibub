// Density matrix paper checks (no tables copied).
// arXiv 2412.17027 (2024): state (sin^2 a /2)|10+01><10+01| + cos^2 a |00><00| with concurrence 0.515241: their negativity (trace norm of the partial transpose minus 1) 0.222676, entanglement of formation 0.371412 bits.
// arXiv 2210.00096 (2022 preprint, cited for the formula): GHZ-Werner n-qubit log negativity log2(((2^(n-1)+1)p + 2^(n-1) - 1)/2^(n-1)) for one qubit vs the rest.
// arXiv 2407.18474 (2024): two-qubit Werner concurrence 2 max(0, |q|/2 - |1-q|/4).
// arXiv 2505.21961 (2025): the two-qubit reduced state of the 3-qubit W state has concurrence 2/3.
import * as D from '../../src/lib/sci/density-matrices.ts';
export default async (check) => {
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
};
