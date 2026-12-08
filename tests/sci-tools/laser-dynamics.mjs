// Paper checks for src/lib/sci/laser-dynamics.ts (tested 2026-12-08, paper-tests/laser-dynamics.md).
import * as L from '../../src/lib/sci/laser-dynamics.ts';
export default async (check) => {
  // Capmany, "Time-frequency distributions of optical sources (I): directly modulated semiconductor lasers", arXiv 2610.06143, Table 1 DFB-1550:
  // g0 = vg a = 2.08e-12 m3/s, Ntr 1e24, tauP 2 ps, tauN 1 ns, Gamma 0.3, beta 1e-4, eps 1.5e-23 m3. Paper: Ith 28.9 mA, fR 3.76, 6.46, 8.27 GHz at 1.5, 2.5, 3.5 Ith.
  // The volume is not in the text read; V = 1e-16 m3 (an assumption) gives Ith; fR does not depend on V or vg.
  const vg = 299792458 / 3.5, p = { a: 2.08e-12 / vg, Ntr: 1e24, Gamma: 0.3, vg, tauP: 2e-12, tauN: 1e-9, beta: 1e-4, eps: 1.5e-23, V: 1e-16 }, th = L.semiThreshold(p);
  check('laser-dynamics paper: Capmany DFB-1550 Nth = 1.80e24 and Ith 28.9 mA (arXiv 2610.06143)', Math.abs(th.Nth / 1.80e24 - 1) < 3e-3 && Math.abs(th.Ith * 1e3 - 28.9) < 0.1);
  const f = [1.5, 2.5, 3.5].map((m) => L.semiSmallSignal(p, m * th.Ith).fN / 1e9);
  check(`laser-dynamics paper: natural frequency ${f.map((x) => x.toFixed(2)).join(', ')} GHz vs 3.76, 6.46, 8.27 (arXiv 2610.06143)`, [3.76, 6.46, 8.27].every((v, i) => Math.abs(f[i] - v) < 0.02));
  // Guo et al. (2023), "Mode-locked laser in nanophotonic lithium niobate", arXiv 2306.05314: 10.17 GHz spacing, 0.35 nm at 1064.9 nm = 92.5 GHz, Gaussian pulse 4.81 ps (time-bandwidth 0.445; transform limit 0.441).
  // The tool's Gaussian always spans N modes = 3 spectral widths, which truncates the tails and makes the pulse 3.6 % wider than the ideal 4.82 ps (4.996 ps for 9 modes of width), so 5 % is the tolerance.
  const df = 10.17e9, N = 27, n = 40000, T = 1 / df, ts = Array.from({ length: n }, (_, i) => (-0.5 + i / n) * T);
  const fw = L.pulseStats(ts, L.modeIntensity({ N, df, envelope: 'gaussian', phases: 'locked' }, ts)).fwhm;
  check(`laser-dynamics paper: Gaussian-envelope pulse FWHM ${(fw * 1e12).toFixed(2)} ps for a 91.5 GHz Gaussian vs 4.81 ps measured (4.82 ps ideal; the tool's truncated Gaussian gives 4.996) (arXiv 2306.05314)`, Math.abs(fw / 4.81e-12 - 1) < 0.05);
};
