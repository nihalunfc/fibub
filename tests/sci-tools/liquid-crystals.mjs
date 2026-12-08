// Pinned headline values from recent papers (see /mnt/project-files/fibub/ideas/paper-tests/liquid-crystals.md).
import * as L from '../../src/lib/sci/liquid-crystals.ts';
export default async (check) => {
  // arXiv 2410.04718 (Dec 2024, nCB atomistic study): the Maier-Saupe comparison gives S of about 0.4295 at T_NI
  check('liquid-crystals: Maier-Saupe order at T_NI is 0.429 (paper 0.4295, arXiv 2410.04718)', Math.abs(L.maierSaupe().sNI - 0.4295) < 1e-3);
  // arXiv 2503.24101 (2025): Landau-de Gennes with a0 = 1, b = 1/2, c = 1 has T_NI = 0.611 and S_NI = 2b/(3c) = 1/3; T* = 5/9 (the paper writes 0.9 T_NI)
  { const t = L.ldgTransition({ a: 1, B: 0.5, C: 1, Tstar: 5 / 9 }); check('liquid-crystals: Landau-de Gennes T_NI = 0.611 and S_NI = 1/3 for b = 1/2 (arXiv 2503.24101)', Math.abs(t.TNI - 0.611) < 5e-4 && Math.abs(t.SNI - 1 / 3) < 1e-12 && Math.abs(t.Tss - (5 / 9 + 0.0625)) < 1e-12); }
};
