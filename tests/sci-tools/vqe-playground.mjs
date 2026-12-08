// #T vqe-playground: exact ground energies quoted in recent papers.
// Pankkonen, Ylinen, Raasakka and Tittonen (arXiv:2503.20728, 2025): Heisenberg models with J = h = 1 (Hamiltonian sum of sigma.sigma plus a uniform field h sum Z; an odd number of spins gains -h from Sz = -1/2):
//   5-qubit ring -8.47213, 6-qubit ring -11.21110, 2x3 open lattice -12.51754, 3x3 open lattice -19.99730.
// Larrucea, Oliv and Lorenz (arXiv:2604.11478, 2026): H2 STO-3G at 0.735 A, exact qubit-Hamiltonian energy -1.85727503 (the 2-qubit reduced Hamiltonian below is the standard textbook one, not printed in the paper).
import * as V from '../../src/lib/sci/vqe-playground.ts';
export default async (check) => {
  const lat = (R, C) => { const n = R * C, terms = [], op = (a, b, P) => { const s = Array(n).fill('I'); s[a] = P; s[b] = P; return s.join(''); };
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { const i = r * C + c; for (const j of [c + 1 < C ? i + 1 : -1, r + 1 < R ? i + C : -1]) if (j >= 0) for (const P of 'XYZ') terms.push({ c: 1, p: op(i, j, P) }); } return { n, terms }; };
  const field = (h) => ({ n: h.n, terms: [...h.terms, ...Array.from({ length: h.n }, (_, i) => ({ c: 1, p: 'I'.repeat(i) + 'Z' + 'I'.repeat(h.n - i - 1) }))] });
  const e0 = (h) => V.exactGround(h).e0;
  check('Heisenberg 5-qubit ring with field h = 1: -8.47213 (arXiv:2503.20728)', Math.abs(e0(field(V.heisenberg(5, 1, true))) + 8.47213) < 2e-5);
  check('Heisenberg 6-qubit ring: -11.21110 (arXiv:2503.20728)', Math.abs(e0(V.heisenberg(6, 1, true)) + 11.2111) < 2e-5);
  check('Heisenberg 2x3 open lattice: -12.51754 (arXiv:2503.20728)', Math.abs(e0(lat(2, 3)) + 12.51754) < 2e-5);
  check('Heisenberg 3x3 open lattice with field h = 1: -19.99730 (arXiv:2503.20728)', Math.abs(e0(field(lat(3, 3))) + 19.9973) < 2e-5);
  check('H2 at 0.735 A: -1.857275 from the 2-qubit reduced Hamiltonian (arXiv:2604.11478: -1.85727503)', Math.abs(e0(V.parseHam('-1.0523732 II + 0.39793742 ZI - 0.39793742 IZ - 0.0112801 ZZ + 0.18093119 XX')) + 1.85727503) < 2e-7);
  check('Heisenberg 5-qubit ring with field hz = 1 (built-in option): -8.47214 (arXiv:2503.20728)', Math.abs(V.exactGround(V.heisenberg(5, 1, true, 1)).e0 + 8.47214) < 2e-5);
};
