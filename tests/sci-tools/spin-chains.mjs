// #spin-chains checked against recent papers (one headline value each).
// Prayaga (arXiv 2607.28471): open transverse-field Ising chain at h = 1, mid-chain entanglement entropy (nats) S = 0.357161 for L = 8.
// Chakraborty and Ramakrishnan (arXiv 2609.06684): spin-1 Heisenberg ring N = 10, gap 16.899 meV over 32.206 meV (J) = 0.5247.
// Spalding (arXiv 2410.01683): the spin-1/2 Heisenberg ring has central charge c = 1 (the fit from L = 16 sits within 8% above it, log corrections).
import { analyse, modelFrom, fromSigma } from '../../src/lib/sci/spin-chains.ts';

export default async (check) => {
  const t = analyse(modelFrom(0.5, 8, false, { Jx: 0, Jy: 0, Jz: -4, hx: -2 }), { ent: true, k: 2 });
  check('spin-chains: TFIM open L=8, h=1, mid-cut entropy 0.357161 nats (Prayaga 2026)', Math.abs(t.ent[3] - 0.357161) < 5e-6);
  const s = analyse(modelFrom(1, 10, true, { Jx: 1, Jy: 1, Jz: 1 }), { k: 4, spinGap: true });
  check('spin-chains: spin-1 Heisenberg ring N=10, gap/J = 0.5247 (Chakraborty and Ramakrishnan 2026)', Math.abs(s.spinGap - 16.899 / 32.206) < 2e-4);
  const h = analyse(modelFrom(0.5, 16, true, { Jx: 1, Jy: 1, Jz: 1 }), { ent: true, k: 2 });
  check('spin-chains: spin-1/2 Heisenberg ring L=16, fitted c within 8% of 1 (Spalding 2024)', h.central.c > 1 && h.central.c < 1.08);
  // added 2026-12-08: the automatic Sz sector follows a uniform field (odd ring, H = sum sigma.sigma + h sum sigma_z, h = 1; same convention as Pankkonen et al., arXiv 2503.20728: -8.47214)
  { const f = analyse(fromSigma(modelFrom(0.5, 5, true, { Jx: 1, Jy: 1, Jz: 1, hz: 1 })), { k: 1 }); check('spin-chains: 5-site Heisenberg ring with a field h = 1 has E0 = -8.47214 (arXiv 2503.20728), found by the automatic sector', Math.abs(f.e0 + 8.47214) < 2e-5); }
};
