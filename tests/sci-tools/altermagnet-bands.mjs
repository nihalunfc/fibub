// #145 Altermagnet band explorer, pinned to the d_xy model and the MnF2 cell used in
// /blog/discoveries/mnf2-altermagnet-dxy-spin-splitting-no-hall-along-c/
// (a = b = 4.8736 Å, c = 3.3000 Å, Mn at (0,0,0) and (1/2,1/2,1/2), from Scientific Reports 16, 14058,
// doi:10.1038/s41598-026-43686-3; the fluorine 4f parameter is not in the paper, so the verdicts are also
// checked for u from 0.28 to 0.32). The model-versus-NumPy checks live in the #145 block of tests/sci.mjs.
import * as AMB from '../../src/lib/sci/amband.ts';
import * as ALT from '../../src/lib/sci/altermagnet.ts';
import * as AHE from '../../src/lib/sci/ahe.ts';
import { findPointGroup } from '../../src/lib/sci/pointgroup.ts';

const cellOf = (u) => `cell 4.8736 4.8736 3.3 90 90 90
Mn 0 0 0 up
Mn 1/2 1/2 1/2 down
F ${u} ${u} 0
F ${1 - u} ${1 - u} 0
F ${0.5 + u} ${0.5 - u} 1/2
F ${0.5 - u} ${0.5 + u} 1/2`;
const PI = Math.PI;

export default async (check, h) => {
  // --- the d_xy one-band model: splitting exactly 2J on the diagonals, exactly zero on the nodal planes ---
  const J = 0.5, m = { kind: 'one', t: 1, tp: 0, J, mu: 0, form: 'dxy' };
  const split = (kx, ky) => AMB.bands(m, kx, ky, 1)[0] - AMB.bands(m, kx, ky, -1)[0];
  for (const [name, kx, ky, want] of [['Γ', 0, 0, 0], ['X', PI, 0, 0], ['Y', 0, PI, 0], ['M', PI, PI, 0],
    ['(π/2, π/2)', PI / 2, PI / 2, 1], ['(π/2, −π/2)', PI / 2, -PI / 2, -1], ['(−π/2, −π/2)', -PI / 2, -PI / 2, 1]])
    h.near(`amband-mnf2: d_xy splitting at ${name} is ${want}`, split(kx, ky), want, 1e-12);
  for (const k of [0.3, 1.1, 2.4, 3.0]) {
    h.near(`amband-mnf2: nodal plane kx = 0 at ky = ${k}`, split(0, k), 0, 1e-12);
    h.near(`amband-mnf2: nodal plane ky = 0 at kx = ${k}`, split(k, 0), 0, 1e-12);
  }
  const ms = AMB.maxSplit(m, 240)[0];
  h.near('amband-mnf2: largest d_xy splitting is 2J = 1', Math.abs(ms.d), 2 * J, 1e-12);
  h.near('amband-mnf2: it happens at |kx| = π/2', Math.abs(ms.kx), PI / 2, 1e-9);
  h.near('amband-mnf2: it happens at |ky| = π/2', Math.abs(ms.ky), PI / 2, 1e-9);
  // Energies at the two diagonal points, as the article prints them.
  h.near('amband-mnf2: E↑ at (π/2, π/2) is +0.5', AMB.bands(m, PI / 2, PI / 2, 1)[0], 0.5, 1e-12);
  h.near('amband-mnf2: E↓ at (π/2, π/2) is −0.5', AMB.bands(m, PI / 2, PI / 2, -1)[0], -0.5, 1e-12);
  h.near('amband-mnf2: E at Γ is −4t for both spins', AMB.bands(m, 0, 0, 1)[0], -4, 1e-12);

  // The two spin channels must be identical: no net moment from a split band structure.
  const g = AMB.grid(m, 200), d = AMB.dos(g, 200, 90), fill = AMB.filling(g, 200);
  check('amband-mnf2: the two spins have identical densities of states', d.e.every((_, i) => d.up[i] === d.dn[i]));
  h.near('amband-mnf2: spin up holds 0.5 electrons per cell', fill[0], 0.5, 1e-12);
  h.near('amband-mnf2: spin down holds 0.5 electrons per cell', fill[1], 0.5, 1e-12);
  // The form functions themselves.
  h.near('amband-mnf2: FORMS.dxy is sin kx sin ky', AMB.FORMS.dxy.f(PI / 2, PI / 2), 1, 1e-12);
  h.near('amband-mnf2: FORMS.g has a node on the diagonal', AMB.FORMS.g.f(PI / 2, PI / 2), 0, 1e-12);

  // --- the MnF2 structure: the form, the swapping operation, the Hall verdict and the two octahedra ---
  const cr = ALT.parseCrystal(cellOf(0.305)).crystal;
  const cl = ALT.classify(cr);
  check('amband-mnf2: MnF2 is a d-wave altermagnet with Δ ∝ kx·ky', cl.kind === 'altermagnet' && cl.wave === 'd' && cl.degree === 2 && cl.form === 'kxky');
  check('amband-mnf2: 16 operations, 8 keeping and 8 swapping the spins', cl.ops.length === 16 && cl.keep.length === 8 && cl.swap.length === 8);
  check('amband-mnf2: the spins are swapped by a 4-fold screw with translation (1/2, 1/2, 1/2)', /^4-fold screw .*about \[0 0 1\] with translation \(1\/2, 1\/2, 1\/2\)/.test(cl.byOp.name));
  const pre = AHE.prepare(cr), r001 = AHE.hall(pre, AHE.latticeDir(cr.cell, [0, 0, 1]));
  check('amband-mnf2: moments along c forbid the anomalous Hall effect', r001.rank === 0 && r001.ops.length === 16 && r001.ops.filter((o) => o.T).length === 8);
  check('amband-mnf2: inversion survives without time reversal', !!r001.ops.find((o) => o.T === false && [0, 1, 2].every((i) => [0, 1, 2].every((j) => Math.abs(o.R[i][j] - (i === j ? -1 : 0)) < 1e-9))));
  check('amband-mnf2: moments along [100] allow σzx only', AHE.components(AHE.hall(pre, AHE.latticeDir(cr.cell, [1, 0, 0])).basis).join() === 'σzx (Hall vector along y)');
  for (const u of [0.28, 0.295, 0.32]) {
    const c2 = ALT.parseCrystal(cellOf(u)).crystal, z = ALT.classify(c2);
    check(`amband-mnf2: u = ${u} still gives a d-wave kxky altermagnet with no Hall effect along c`,
      z.kind === 'altermagnet' && z.form === 'kxky' && AHE.hall(AHE.prepare(c2), AHE.latticeDir(c2.cell, [0, 0, 1])).rank === 0);
  }

  // The two MnF6 octahedra: same group and bond lengths, short axes 90° apart.
  const A = ALT.latticeMatrix(cr.cell), mv = (M, v) => [0, 1, 2].map((i) => M[i][0] * v[0] + M[i][1] * v[1] + M[i][2] * v[2]);
  const shell = (centre) => {
    const C = mv(A, centre), out = [];
    for (const at of cr.atoms.filter((x) => x.el === 'F'))
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) {
        const p = mv(A, [at.f[0] + i, at.f[1] + j, at.f[2] + k]).map((x, q) => x - C[q]);
        out.push({ p, dd: Math.hypot(...p) });
      }
    return out.sort((x, y) => x.dd - y.dd).slice(0, 6);
  };
  const oct = [[0, 0, 0], [0.5, 0.5, 0.5]].map(shell);
  for (const [i, s] of oct.entries()) {
    const pg = findPointGroup([{ el: 'Mn', p: [0, 0, 0] }, ...s.map((x) => ({ el: 'F', p: x.p }))], 0.05);
    check(`amband-mnf2: MnF6 octahedron ${i + 1} is D2h of order 8 with a centre of inversion`, pg.group === 'D2h' && pg.order === 8 && pg.elements.includes('i'));
    h.near(`amband-mnf2: octahedron ${i + 1} short Mn-F bond 2.1022 Å`, s[0].dd, 2.1022, 5e-4);
    h.near(`amband-mnf2: octahedron ${i + 1} long Mn-F bond 2.1281 Å`, s[5].dd, 2.1281, 5e-4);
  }
  const shortAx = oct.map((s) => s[0].p.map((x) => x / s[0].dd));
  h.near('amband-mnf2: the two short axes are 90° apart', Math.abs(shortAx[0][0] * shortAx[1][0] + shortAx[0][1] * shortAx[1][1] + shortAx[0][2] * shortAx[1][2]), 0, 1e-9);
};
