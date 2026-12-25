// #T2113 Nuclear pairing. Critical BCS couplings of the equally spaced pairing model (Hamiltonian with the diagonal terms, BCS with
// self-energy) as quoted by Dutta, Gao, Khamoshi, Henderson and Scuseria (2023), arXiv:2310.20076: G_c = 0.3709 for 8 levels with 4 pairs
// and 0.2866 for 16 levels with 8 pairs. The same model without the diagonal terms (Aychet-Claisse, Lacroix, Soma and Zhang, arXiv:2509.02272)
// has g_c = 0.298 for 8 levels and 8 particles (the plain BCS form, "self-energy" unticked).
import { equalLevels, criticalG } from '../../src/lib/sci/nuclear-pairing.ts';

export default async (check) => {
  check('pairing: G_c(8 levels, 4 pairs) = 0.3709 (Dutta et al. 2023)', Math.abs(criticalG(equalLevels(8, 1), 8, 3, true) - 0.3709) < 2e-4);
  check('pairing: G_c(16 levels, 8 pairs) = 0.2866 (Dutta et al. 2023)', Math.abs(criticalG(equalLevels(16, 1), 16, 3, true) - 0.2866) < 2e-4);
  check('pairing: g_c(8 levels, 8 particles, no diagonal terms) = 0.298 (Aychet-Claisse et al. 2025)', Math.abs(criticalG(equalLevels(8, 1), 8, 3, false) - 0.298) < 5e-4);
};
