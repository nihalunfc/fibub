// Aperiodic tilings: the one-dimensional (Fibonacci chain) side of the tool.
// Added 2026-12-08 with /blog/discoveries/photonic-quasicrystal-lempel-ziv-complexity-hyperbola/
// (Monzon, Felipe and Sanchez-Soto 2017, Crystals 7(7) 183, doi:10.3390/cryst7070183).
// The two-dimensional tilings are pinned in tests/eqviz2/aperiodic-tilings.mjs; these checks cover the
// chain, and everything is pinned to a closed form (Fibonacci numbers, 1 + 1/phi^2, the golden ratio).
import { fibonacciWord, chainPoints, diffraction1D, approximantWord, PHI } from '../../src/lib/sci/aperiodic-tilings.ts';

export default async (check, hh) => {
  const F = [1, 1]; while (F.length < 24) F.push(F[F.length - 1] + F[F.length - 2]);  // F[0] = F[1] = 1
  // Word length is a Fibonacci number and the two letter counts are the two before it.
  { let bad = 0;
    for (let k = 1; k <= 15; k++) { const w = fibonacciWord(k), L = (w.match(/L/g) || []).length, S = w.length - L;
      if (w.length !== F[k + 1] || L !== F[k] || S !== F[k - 1]) bad++; }
    check('aperiodic: Fibonacci word length and letter counts are consecutive Fibonacci numbers (k = 1..15)', bad === 0); }
  // The generation the paper draws for its golden-mean stack: 34 letters, 21 long, 13 short.
  { const w = fibonacciWord(7);
    check('aperiodic: step 7 gives the 34-letter word, 21 long and 13 short', w.length === 34 && (w.match(/L/g) || []).length === 21 && w.length - (w.match(/L/g) || []).length === 13); }
  // Mean spacing of the chain with segment lengths phi and 1 tends to 1 + 1/phi^2 exactly.
  { const w = fibonacciWord(16), xs = chainPoints(w);
    hh.near('aperiodic: mean spacing of the Fibonacci chain is 1 + 1/phi^2', (xs[xs.length - 1] - xs[0]) / (xs.length - 1), 1 + 1 / (PHI * PHI), 2e-6); }
  // Diffraction peaks of the chain are spaced by the golden ratio, and two of them add to the third.
  { const xs = chainPoints(fibonacciWord(13)), KMAX = 60, N = 1201;
    const D = diffraction1D(xs, 0, KMAX, N), ks = [];
    for (let i = 1; i < N - 1; i++) if (D[i] > D[i - 1] && D[i] > D[i + 1]) ks.push([(KMAX * i) / (N - 1), D[i]]);
    ks.sort((a, b) => b[1] - a[1]);
    const top = ks.slice(0, 3).map((p) => p[0]).sort((a, b) => a - b);
    // The three strongest peaks of the golden-mean chain are a Bragg module: k1 + k2 = k3, k2/k1 = phi^2.
    hh.rel('aperiodic: the two lower peak positions add to the strongest-three third', top[0] + top[1], top[2], 2e-3);
    hh.rel('aperiodic: the peak-position ratio is phi squared', top[1] / top[0], PHI * PHI, 2e-2);
    hh.rel('aperiodic: the next ratio is 1 + 1/phi^2', top[2] / top[1], 1 + 1 / (PHI * PHI), 2e-2); }
  // The rational approximant really is periodic: 8/5 repeats every 13 letters.
  { const w = approximantWord(8, 5, 20), p = w.slice(0, 13);
    let ok = w.length === 260; for (let i = 0; i < w.length; i += 13) if (w.slice(i, i + 13) !== p) ok = false;
    check('aperiodic: the 8/5 approximant word repeats exactly every 13 letters', ok);
    const g = fibonacciWord(13), gp = g.slice(0, 13); let per = true;
    for (let i = 0; i + 13 <= g.length; i += 13) if (g.slice(i, i + 13) !== gp) { per = false; break; }
    check('aperiodic: the 610-letter golden-mean word is not periodic with period 13', per === false); }
};
