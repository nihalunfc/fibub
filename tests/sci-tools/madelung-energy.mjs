// #T1823 Madelung energy, pinned to recent papers:
//  - Zhao, He and Hu (2025), arXiv:2512.18138 (CC BY 4.0), "The Madelung Problem of Finite Crystals": CsCl 1.7626747731, NaCl 1.7475645946, zinc blende ZnS 1.638055053,
//    fluorite F- site 0.8813373865 (scaled by the nearest-neighbour counterion potential), cubic CaTiO3 Madelung energies in e^2/d (d = Ti-O distance): Ca -2.693604825, cell -24.75493606.
//  - Calara and Miller (2025), arXiv:2503.00977, "Direct Summation of the Madelung Constant using Axial Multipoles": 3D NaCl 1.74756459463318, CsCl 1.76267477307094.
import * as M from '../../src/lib/sci/madelung-energy.ts';
const P = (id) => M.PRESETS.find((p) => p.id === id).structure;
export default async (check) => {
  check(`madelung-energy: NaCl ${M.analyse(P('nacl')).M.toFixed(12)} (papers: 1.74756459463318)`, Math.abs(M.analyse(P('nacl')).M - 1.74756459463318) < 1e-11);
  check(`madelung-energy: CsCl ${M.analyse(P('cscl')).M.toFixed(12)} (papers: 1.76267477307)`, Math.abs(M.analyse(P('cscl')).M - 1.7626747730709883) < 1e-11);
  check(`madelung-energy: zinc blende ${M.analyse(P('zns')).M.toFixed(9)} (Zhao et al.: 1.638055053)`, Math.abs(M.analyse(P('zns')).M - 1.638055053) < 1e-8);
  { const a = M.analyse(P('caf2')), f = a.species.find((s) => s.label === 'F'); const m = (f.potential * a.r0) / 2; check(`madelung-energy: fluorite F- site ${m.toFixed(10)} (Zhao et al.: 0.8813373865)`, Math.abs(m - 0.8813373865) < 1e-8); }
  { const st = { cell: { a: 1, b: 1, c: 1, alpha: 90, beta: 90, gamma: 90 }, sites: [{ label: 'Ca', q: 2, frac: [0, 0, 0] }, { label: 'Ti', q: 4, frac: [0.5, 0.5, 0.5] }, ...[[0.5, 0.5, 0], [0.5, 0, 0.5], [0, 0.5, 0.5]].map((f) => ({ label: 'O', q: -2, frac: f }))] };
    const a = M.analyse(st), d = 0.5, ca = a.species.find((s) => s.label === 'Ca'); const eCa = 0.5 * ca.q * ca.potential * d, eCell = a.ewald.energy * d;
    check(`madelung-energy: cubic CaTiO3 Ca energy ${eCa.toFixed(8)} and cell ${eCell.toFixed(7)} e^2/d (Zhao et al.: -2.693604825, -24.75493606)`, Math.abs(eCa + 2.693604825) < 1e-7 && Math.abs(eCell + 24.75493606) < 1e-6); }
};
