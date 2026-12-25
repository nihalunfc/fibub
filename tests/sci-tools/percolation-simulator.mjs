// #percolation-simulator checked against recent papers (one headline value each).
// Gao and Bharadwaj (arXiv 2604.21165): square-lattice site threshold 0.592746 (their own runs: CI 0.592549 to 0.593266) and triangular bond threshold 2 sin(pi/18) = 0.347296.
// Bhowmik, Mitra, Ziff and Sensharma (arXiv 2602.15163): simple cubic bond threshold 0.2488 with nu = 0.8762.
// do Amaral, Soares and Ziff (arXiv 2508.01320): square lattice site threshold 0.592746, nu = 4/3, tau = 187/91.
import { buildLattice, curveOf, nzSweep, crossing, threshold, EXPONENTS } from '../../src/lib/sci/percolation-simulator.ts';

const est = (kind, mode, Ls, runs, seed, lo, hi) => {
  const grid = Array.from({ length: 1201 }, (_, i) => lo + ((hi - lo) * i) / 1200);
  return crossing(Ls.map((L, i) => { const lat = buildLattice(kind, mode, L); return curveOf(lat, nzSweep(lat, runs, seed + i), grid); })).mean;
};
export default async (check) => {
  check('percolation: square site crossing of spanning curves 0.5927 within 1.5e-3 (Gao and Bharadwaj 2025)', Math.abs(est('square', 'site', [32, 64, 128], 1000, 3, 0.5, 0.7) - 0.592746) < 1.5e-3);
  check('percolation: triangular bond crossing within 3e-3 of 0.347296 (Gao and Bharadwaj 2025)', Math.abs(est('triangular', 'bond', [32, 64, 128], 1000, 9, 0.3, 0.4) - 0.347296) < 3e-3);
  check('percolation: cubic bond p_c 0.2488 and nu 0.8765 against 0.8762 (Bhowmik et al. 2026)', threshold('cubic', 'bond').pc === 0.2488 && Math.abs(EXPONENTS.nu3 - 0.8762) < 5e-4);
  check('percolation: 2D exponents nu = 4/3 and tau = 187/91 (do Amaral et al. 2025)', EXPONENTS.nu2 === 4 / 3 && EXPONENTS.tau2 === 187 / 91);
};
