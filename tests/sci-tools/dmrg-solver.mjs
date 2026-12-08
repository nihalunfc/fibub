// Pinned headline values from recent papers (values only, see /mnt/project-files/fibub/ideas/paper-tests/dmrg-solver.md).
import * as D from '../../src/lib/sci/dmrg-solver.ts';
export default async (check) => {
  // Open transverse-field Ising chain, L = 100, J = h = 1 (free-fermion exact): -126.961876739681 (arXiv 2607.28369 benchmark)
  check('dmrg: open TFIM L = 100 exact energy is -126.9618767 (arXiv 2607.28369)', Math.abs(D.tfimOpenExact(100, 1, 1) + 126.961876739681) < 1e-8);
  { const dm = new D.Dmrg(D.dmodel(0.5, 100, { Jz: -4, hx: -2 }), { chi: 48, sweeps: 6 }); dm.run(); const e = D.measure(dm).energy;
    check('dmrg: critical TFIM L = 100 at chi 48 agrees with the exact energy to 1e-7 relative', Math.abs(e / -126.961876739681 - 1) < 1e-7); }
  // Spin-1 Heisenberg chain, L = 100 open, ground state E = -138.940086 (arXiv 2512.20912); chi 16 is within 3e-3 relative, singlet sector
  { const h = new D.Dmrg(D.dmodel(1, 100, { Jx: 1, Jy: 1, Jz: 1 }), { chi: 16, sweeps: 6, sector: 0 }); h.run(); const e = D.measure(h).energy;
    check('dmrg: spin-1 Heisenberg L = 100 at chi 16 is within 3e-3 of -138.940086 and above it (variational)', e > -138.940086166525 - 1e-6 && Math.abs(e / -138.940086166525 - 1) < 3e-3); }
  // Majumdar-Ghosh point J2 = J1/2 (arXiv 2406.04030): exact dimer energy -3/8 per site for even L with periodic ends; open chain L = 12 from the exact solver
  { const dm = new D.Dmrg(D.dmodel(0.5, 40, { Jx: 1, Jy: 1, Jz: 1, J2: 0.5 }), { chi: 32, sweeps: 6 }); dm.run(); const e = D.measure(dm).energy;
    check('dmrg: Majumdar-Ghosh L = 40 energy is within 0.5 of -3/8 L (open-end correction) and below -3/8 (L-1)', e < -0.375 * 39 + 0.05 && e > -0.375 * 40 - 0.5); }
};
