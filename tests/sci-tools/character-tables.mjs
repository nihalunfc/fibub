// #T2038 Character tables, pinned to recent papers (see /mnt/project-files/fibub/ideas/paper-tests/character-tables.md):
//  - arXiv:2611.07511, Table I: vibrations of coronene (D6h, 36 atoms, 102 internal modes) as 6A1g 5A2g 2B1g 4B2g 5E1g 12E2g 2A1u 3A2u 6B1u 6B2u 11E1u 6E2u (coordinate counts divided by dimension);
//    benzene as 2A1g A2g 2B2g E1g 4E2g A2u 2B1u 2B2u 3E1u 2E2u; Appendix B: Gamma_trans = E1u + A2u, Gamma_rot = E1g + A2g (D6h) and T2, T1 (Td).
//  - arXiv:2407.03398 (NO3 radical, D3h): normal modes a1', a2'', e', e'.
import * as C from '../../src/lib/sci/character-tables.ts';
const vib = (g, text) => { const pt = C.pointTable(g), a = C.parseAtoms(text).atoms, p = C.atomPermutations(pt, a), v = C.vibrations(pt, C.unshiftedCounts(pt, p.perms), a.length); return { pt, v, s: pt.labels.map((l, i) => (v.mult[i] ? `${v.mult[i]}${l}` : '')).filter(Boolean).join(' ') }; };
export default async (check) => {
  const d = Math.PI / 180; let s = '';
  for (let k = 0; k < 6; k++) { const a = 60 * k * d; s += `C ${1.42 * Math.cos(a)} ${1.42 * Math.sin(a)} 0\nC ${2.84 * Math.cos(a)} ${2.84 * Math.sin(a)} 0\n`; for (const e of [-12, 12]) { const c = (60 * k + 30 + e) * d; s += `C ${2.9 * Math.cos(c)} ${2.9 * Math.sin(c)} 0\nH ${3.95 * Math.cos(c)} ${3.95 * Math.sin(c)} 0\n`; } }
  const r = vib('D6h', s), want = '6A₁g 5A₂g 2B₁g 4B₂g 5E₁g 12E₂g 2A₁u 3A₂u 6B₁u 6B₂u 11E₁u 6E₂u';
  check(`character-tables: coronene Gamma_vib = ${r.s} (paper Table I: ${want})`, r.v.ok && r.v.modes === 102 && r.s === want);
  const no3 = vib('D3h', 'N 0 0 0\nO 1.24 0 0\nO -0.62 1.0738 0\nO -0.62 -1.0738 0');
  check(`character-tables: NO3 Gamma_vib = ${no3.s} (paper: a1', a2'', e', e')`, no3.s === '1A₁′ 2E′ 1A₂″');
  const pt = C.pointTable('D6h'), lab = (l) => pt.labels.indexOf(l), rot = pt.table.classes.map((c) => { const m = pt.mats[c[0]]; return (m[0] * (m[4] * m[8] - m[5] * m[7]) - m[1] * (m[3] * m[8] - m[5] * m[6]) + m[2] * (m[3] * m[7] - m[4] * m[6])) * (m[0] + m[4] + m[8]); });
  const mr = C.reduce(pt.table, rot);
  check(`character-tables: D6h Gamma_rot = ${pt.labels.filter((_, i) => mr[i]).join(' + ')} (paper: E1g + A2g)`, mr[lab('E₁g')] === 1 && mr[lab('A₂g')] === 1 && mr.reduce((a, b) => a + b, 0) === 2);
  const tmr = C.reduce(pt.table, pt.table.classes.map((c) => { const m = pt.mats[c[0]]; return m[0] + m[4] + m[8]; }));
  check('character-tables: D6h Gamma_trans = E1u + A2u (paper Appendix B)', tmr[lab('E₁u')] === 1 && tmr[lab('A₂u')] === 1 && tmr.reduce((a, b) => a + b, 0) === 2);
};
