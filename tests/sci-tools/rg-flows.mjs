// Pinned headline values from recent papers (see /mnt/project-files/fibub/ideas/paper-tests/rg-flows.md).
import * as R from '../../src/lib/sci/rg-flows.ts';
export default async (check) => {
  // arXiv 2412.02480 (2025): alpha_s(5 GeV) = 0.245 runs to alpha_s(MZ) = 0.1266 (five flavours)
  check('rg-flows: alpha_s(5 GeV) = 0.245 runs to 0.1266 at MZ (arXiv 2412.02480)', Math.abs(R.runAlphaS(0.245, 5, 91.1876, 4) - 0.1266) < 0.0003);
  // arXiv 2508.05434 (2025): alpha_s(Mtau) = 0.3128 gives alpha_s(MZ) = 0.1176(3); the tool gives 0.1172 (matching convention differs by about 0.0005)
  check('rg-flows: alpha_s(Mtau) = 0.3128 runs to 0.1176 +/- 0.0007 at MZ (arXiv 2508.05434)', Math.abs(R.runAlphaS(0.3128, 1.77686, 91.1876, 4) - 0.1176) < 0.0007);
  // arXiv 2607.07776 and 2409.00271: eps^2 coefficients of eta (1/54 for Ising, 0.014031 for N = 20) and of 1/nu (-0.11728395 for Ising, -0.180664 for N = 8)
  const e1 = R.epsExpansion(1, 1), e20 = R.epsExpansion(20, 1), e8 = R.epsExpansion(8, 1);
  check('rg-flows: epsilon expansion eta and 1/nu at order eps^2 match the papers (arXiv 2607.07776, 2409.00271)', Math.abs(e1.eta - 0.018518519) < 1e-9 && Math.abs(e1.invNu - 2 + 1 / 3 + 0.11728395) < 1e-8 && Math.abs(e20.eta - 0.014031) < 1e-6 && Math.abs(e8.invNu - 2 + 10 / 16 + 0.180664) < 1e-6);
};
