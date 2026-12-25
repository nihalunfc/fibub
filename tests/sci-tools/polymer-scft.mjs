// #T2032 Polymer SCFT, pinned from recent open-access papers (see paper-tests/polymer-scft.md).
// Petrov et al. (arXiv 2402.18760, 2024): mean-field ODT chi N = 10.495; disordered free energy chi N / 4.
// Semiflexible-chain SCFT paper (arXiv 2503.00906, 2025): flexible-chain ODT 10.49.
// Strong-stretching brush (arXiv 2404.07069, 2024): h = (4/pi^2)^(1/3) N a (sigma v / a)^(1/3).
import * as P from '../../src/lib/sci/polymer-scft.ts';

export default async (check, h) => {
  const s = P.spinodal(0.5);
  check('polymer paper: Leibler ODT chi N = 10.495 at f = 0.5', Math.abs(s.chiN - 10.495) < 1e-3);
  check('polymer paper: flexible-chain transition 10.49 (rounded)', Math.abs(s.chiN - 10.49) < 0.01);
  const sol = P.lamellar({ f: 0.5, chiN: 12, D: 3.4, M: 48, Ns: 100 }, {});
  check('polymer paper: disordered free energy chi N / 4 = 3 kT per chain', typeof sol !== 'string' && Math.abs(sol.Fhom - 12 / 4) < 1e-12);
  // N = 100, a = 1, sigma = 1, v = 1: paper gives h = 0.7400 N a (sigma v / a)^(1/3) = 74.0 a
  const N = 100, Rg = Math.sqrt(N / 6), Sigma = 1 * Rg * Rg, v = (1 * N * N) / Rg ** 3;
  const H = P.brushHeightSST(Sigma, v) * Rg;
  check('polymer paper: strong-stretching height for N = 100, sigma v = 1 is 74.0 a', Math.abs(H / (Math.cbrt(4 / Math.PI ** 2) * N) - 1) < 1e-12 && Math.abs(H - 74) < 0.1);
};
