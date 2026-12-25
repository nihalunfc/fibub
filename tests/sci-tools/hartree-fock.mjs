// #T Hartree-Fock paper checks (STO-3G, no tables copied; one headline value per paper).
// arXiv 2509.21555 (2025): H2O RHF/STO-3G -74.9619 Ha at the geometry O(0,0,0.1125) H(0,+-0.7938,-0.4500) angstrom.
// arXiv 2605.01016 (2026): H8 chain RHF/STO-3G -4.1382 Ha (2.0 bohr spacing) and -3.5723 Ha (3.0 bohr).
// arXiv 2603.09862 (2026): H2 at 0.977 angstrom, exact STO-3G full CI -1.1059333523 Ha (2x2 CI built from the tool's own integrals).
import * as F from '../../src/lib/sci/hartree-fock.ts';
const rhf = (xyz, u = 'angstrom') => F.calculate(F.parseXYZ(xyz, u), 0, 1, { method: 'RHF', mp2: false, frozenCore: false, breakSymmetry: false }).scf.energy;
function fciH2(R) {
  const at = F.parseXYZ(`H 0 0 0\nH 0 0 ${R}`), I = F.integrals(at), r = F.scf(I, F.makeMolecule(at, 0, 1), 'RHF'), n = 2, C = r.Ca;
  const mo = (p, q, s, t) => { let v = 0; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) for (let c = 0; c < n; c++) for (let d = 0; d < n; d++) v += C[a * n + p] * C[b * n + q] * C[c * n + s] * C[d * n + t] * I.eri[((a * n + b) * n + c) * n + d]; return v; };
  const h = (p) => { let v = 0; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) v += C[a * n + p] * C[b * n + p] * (I.one.T[a * n + b] + I.one.V[a * n + b]); return v; };
  const E0 = 2 * h(0) + mo(0, 0, 0, 0), E1 = 2 * h(1) + mo(1, 1, 1, 1), K = mo(0, 1, 0, 1);
  return (E0 + E1) / 2 - Math.sqrt(((E0 - E1) / 2) ** 2 + K * K) + I.enuc;
}
export default async (check) => {
  check('hf: H2O RHF/STO-3G -74.9619 (arXiv 2509.21555)', Math.abs(rhf('O 0 0 0.1125\nH 0 0.7938 -0.45\nH 0 -0.7938 -0.45') + 74.9619) < 5e-5);
  const chain = (d) => Array.from({ length: 8 }, (_, i) => `H 0 0 ${i * d}`).join('\n');
  check('hf: H8 chain 2.0 bohr -4.1382 (arXiv 2605.01016)', Math.abs(rhf(chain(2), 'bohr') + 4.1382) < 5e-5);
  check('hf: H8 chain 3.0 bohr -3.5723 (arXiv 2605.01016)', Math.abs(rhf(chain(3), 'bohr') + 3.5723) < 5e-5);
  check('hf: H2 0.977 A full CI -1.1059333523 (arXiv 2603.09862)', Math.abs(fciH2(0.977) + 1.1059333523) < 1e-8);
  check('hf: H2 0.74 A full CI -1.1373 (arXiv 2310.07650)', Math.abs(fciH2(0.74) + 1.1373) < 5e-5);
};
