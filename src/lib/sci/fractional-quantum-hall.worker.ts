// Runs the exact diagonalisation of the fractional quantum Hall tool off the page, so the page never freezes.
import { diagonalise, laughlinED, overlap, densityCorrect, type Interaction } from './fractional-quantum-hall.ts';

self.onmessage = (e: MessageEvent<{ id: number; N: number; S2: number; inter: Interaction; k: number; nu: number; laughlinM: 0 | 3 | 5 }>) => {
  const { id, N, S2, inter, k, nu, laughlinM } = e.data;
  try {
    const r = diagonalise(N, S2, inter, k);
    let ov = NaN;
    if (laughlinM && S2 === laughlinM * (N - 1)) { const L = laughlinED(N, laughlinM); ov = overlap(L.psi, r.psi0); }
    (self as unknown as Worker).postMessage({ id, dim: r.dim, levels: r.levels, E0: r.E0, gsL: r.gsL, perParticle: r.perParticle, corrected: densityCorrect(r.perParticle, N, S2, nu), overlap: ov, lanczos: r.lanczos });
  } catch (err) {
    (self as unknown as Worker).postMessage({ id, error: err instanceof Error ? err.message : String(err) });
  }
};
