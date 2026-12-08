// #T2219 BCS-BEC crossover, pinned to recent papers:
//  - Hellerman et al. (2023), "The unitary Fermi gas at large charge and large N", arXiv:2311.14793: at N = infinity (mean field) the Bertsch
//    parameter is 0.5906 and the gap profile y0 = Delta/mu = 1.1622.
//  - Link et al. (2023), "Machine-learning the phase diagram of a strongly-interacting Fermi gas", arXiv:2310.16006: the Li-6 |1>-|2> scattering
//    length crosses zero at 534 G (resonance at 834 G).
import { meanField, scatteringLength, RESONANCES } from '../../src/lib/sci/bcs-bec-crossover.ts';

export default async (check) => {
  const m = meanField(0);
  check(`bcs-bec-crossover: unitarity mean field xi = ${m.mu.toFixed(4)}, Delta/mu = ${(m.Delta / m.mu).toFixed(4)} (paper: 0.5906, 1.1622)`, Math.abs(m.mu - 0.5906) < 1e-4 && Math.abs(m.Delta / m.mu - 1.1622) < 1e-4);
  const li = RESONANCES[0], z = li.B0 - li.Delta;
  check(`bcs-bec-crossover: Li-6 a(B) crosses zero at ${z.toFixed(1)} G (paper: 534 G), a(534.149 G) = ${scatteringLength(li, z).toFixed(3)} a0`, Math.abs(z - 534) < 0.5 && Math.abs(scatteringLength(li, z)) < 1e-9);
};
