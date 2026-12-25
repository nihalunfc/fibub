// #spin-chains checked against recent papers (one headline value each).
// Prayaga (arXiv 2607.28471): open transverse-field Ising chain at h = 1, mid-chain entanglement entropy (nats) S = 0.357161 for L = 8.
// Chakraborty and Ramakrishnan (arXiv 2609.06684): spin-1 Heisenberg ring N = 10, gap 16.899 meV over 32.206 meV (J) = 0.5247.
// Spalding (arXiv 2410.01683): the spin-1/2 Heisenberg ring has central charge c = 1 (the fit from L = 16 sits within 8% above it, log corrections).
import { analyse, modelFrom, fromSigma } from '../../src/lib/sci/spin-chains.ts';

export default async (check, h2) => {
  const t = analyse(modelFrom(0.5, 8, false, { Jx: 0, Jy: 0, Jz: -4, hx: -2 }), { ent: true, k: 2 });
  check('spin-chains: TFIM open L=8, h=1, mid-cut entropy 0.357161 nats (Prayaga 2026)', Math.abs(t.ent[3] - 0.357161) < 5e-6);
  const s = analyse(modelFrom(1, 10, true, { Jx: 1, Jy: 1, Jz: 1 }), { k: 4, spinGap: true });
  check('spin-chains: spin-1 Heisenberg ring N=10, gap/J = 0.5247 (Chakraborty and Ramakrishnan 2026)', Math.abs(s.spinGap - 16.899 / 32.206) < 2e-4);
  const h = analyse(modelFrom(0.5, 16, true, { Jx: 1, Jy: 1, Jz: 1 }), { ent: true, k: 2 });
  check('spin-chains: spin-1/2 Heisenberg ring L=16, fitted c within 8% of 1 (Spalding 2024)', h.central.c > 1 && h.central.c < 1.08);
  // added 2026-12-08: the automatic Sz sector follows a uniform field (odd ring, H = sum sigma.sigma + h sum sigma_z, h = 1; same convention as Pankkonen et al., arXiv 2503.20728: -8.47214)
  { const f = analyse(fromSigma(modelFrom(0.5, 5, true, { Jx: 1, Jy: 1, Jz: 1, hz: 1 })), { k: 1 }); check('spin-chains: 5-site Heisenberg ring with a field h = 1 has E0 = -8.47214 (arXiv 2503.20728), found by the automatic sector', Math.abs(f.e0 + 8.47214) < 2e-5); }
  // New with src/blog/discoveries/heisenberg-ring-cluster-hartree-fock-energies-reproduced.md:
  // Ghassemi Tabrizi and Jimenez-Hoyos (2023), Condensed Matter 8(1), 18 (CC BY 4.0) quote cluster Hartree-Fock
  // energies of -(3/4)Q and -2.4936Q for 2- and 6-spin clusters, which are the exact open-chain energies, and
  // -1.1284Q for 3 spins, which is not (the odd cluster must break spin symmetry). Closed forms where they exist.
  {
    const e = (L, periodic) => analyse(modelFrom(0.5, L, periodic, { Jx: 1, Jy: 1, Jz: 1 }), { k: 1 }).e0;
    h2.near('spin-chains: open 2-spin Heisenberg chain is exactly -3/4', e(2, false), -3 / 4, 1e-10);
    h2.near('spin-chains: open 3-spin Heisenberg chain is exactly -1 (total-spin algebra)', e(3, false), -1, 1e-10);
    h2.near("spin-chains: open 6-spin chain is the paper's 6-spin cluster energy -2.4936", e(6, false), -2.493577, 5e-6);
    h2.near('spin-chains: 12-site Heisenberg ring ground-state energy -5.387391', e(12, true), -5.387391, 5e-6);
    const per16 = e(16, true) / 16, bethe = 0.25 - Math.log(2);
    check(`spin-chains: 16-site ring per site ${per16.toFixed(6)} sits below 1/4 - ln 2 and within 0.8 % of it`, per16 < bethe && (bethe - per16) / Math.abs(bethe) < 0.008);
  }
};
