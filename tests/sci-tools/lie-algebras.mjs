// #T1313 Lie algebras: headline values from recent papers (checked 2026-12-07).
// Babu, Bajc and Susic (2023), arXiv 2305.16398: E6 dimensions 27, 78, 351, 351', 650, 2430; 27 x 27 = 27bar + 351' + 351; 27 x 27bar = 1 + 78 + 650;
// 78 under SU(3)^3 = (8,1,1)+(1,8,1)+(1,1,8)+(3,3bar,3bar)+(3bar,3,3). Their Dynkin index D2 is half of the Slansky index used here (78: 12 vs 24).
// Saad and Susic (2026), arXiv 2604.04021: 16 x 16 = 10 + 120 + 126 of SO(10); 126 under SU(4) x SU(2) x SU(2) = (15,2,2)+(6,1,1)+(10,3,1)+(10bar,1,3).
// Toma (2025), arXiv 2412.19660: the 200 of SU(5) under SU(3) x SU(2). Milagre and Lavoura (2024), arXiv 2403.12914: SU(3) dimensions and Casimirs (theirs are half of ours).
import * as L from '../../src/lib/sci/lie-algebras.ts';
export default async (check) => {
  const A = (s) => L.parseAlgebra(s).alg;
  const E6 = A('E6'), SO10 = A('SO(10)'), SU5 = A('SU(5)'), SU3 = A('SU(3)');
  const r = (alg, t) => L.parseIrrep(alg, t);
  check('lie: E6 dimensions 27, 78, 351, 351\', 650, 2430 and Slansky indices 6, 24, 150, 168, 300, 1620', [['27', 27n, 6], ['78', 78n, 24], ['351', 351n, 150], ["351'", 351n, 168], ['650', 650n, 300], ['2430', 2430n, 1620]].every(([n, d, i]) => { const l = r(E6, n); return L.dimension(E6, l) === d && L.fracText(L.dynkinIndex(E6, l)) === String(i); }));
  check('lie: E6 27 x 27 = 27bar + 351\' + 351 and 27 x 27bar = 1 + 78 + 650', L.decompText(E6, L.tensor(E6, r(E6, '27'), r(E6, '27'))) === "351' ⊕ 351 ⊕ 27̄" && L.decompText(E6, L.tensor(E6, r(E6, '27'), r(E6, '27bar'))) === '650 ⊕ 78 ⊕ 1');
  { const sub = L.regularSubalgebras(E6).find((s) => /node 4 of the extended/.test(s.name)); const b = L.branch(E6, r(E6, '78'), sub);
    check('lie: E6 78 under SU(3)^3 has 5 pieces (8,1,1)+(1,8,1)+(1,1,8)+(3,3bar,3bar)+(3bar,3,3)', b.terms.length === 5 && b.terms.filter((t) => t.reps.map((x, i) => L.dimension(b.components[i].alg, x)).join() === '8,1,1' || t.reps.map((x, i) => L.dimension(b.components[i].alg, x)).join() === '1,8,1' || t.reps.map((x, i) => L.dimension(b.components[i].alg, x)).join() === '1,1,8').length === 3); }
  { const s16 = L.symmetricSquare(SO10, r(SO10, '16')); check('lie: SO(10) 16 x 16 = 10 + 120 + 126 (126 + 10 symmetric, 120 antisymmetric)', L.decompText(SO10, s16.sym) === '126 ⊕ 10' && L.decompText(SO10, s16.alt) === '120'); }
  { const sub = L.regularSubalgebras(SO10).find((s) => /node 3 of the extended/.test(s.name)); const b = L.branch(SO10, r(SO10, '126'), sub);
    check('lie: SO(10) 126 under SU(4)xSU(2)xSU(2) = (15,2,2)+(6,1,1)+(10,3,1)+(10bar,1,3)', b.terms.length === 4 && L.decompText(SO10, [{ w: r(SO10, '126'), mult: 1 }]) === '126' && b.terms.map((t) => t.reps.map((x, i) => L.dimension(b.components[i].alg, x)).join('x')).sort().join() === '10x1x3,10x3x1,15x2x2,6x1x1'); }
  { const sub = L.regularSubalgebras(SU5).find((s) => /node 3 of the Dynkin/.test(s.name)); const l = L.irrepsUpToDim(SU5, 200n, 200n)[0]; const b = L.branch(SU5, l, sub);
    check('lie: SU(5) 200 under SU(3)xSU(2) has 14 pieces with the dimensions listed by Toma 2025', L.irrepName(SU5, l) === '200' && b.terms.length === 14 && b.terms.map((t) => t.reps.map((x, i) => L.dimension(b.components[i].alg, x)).join('x')).sort().join() === ['15x2', '15x2', '27x1', '8x3', '6x3', '6x3', '3x4', '3x4', '8x1', '3x2', '3x2', '1x5', '1x3', '1x1'].sort().join()); }
  check('lie: SU(3) Casimirs of 3, 6, 8, 10, 15, 15\', 21, 24 are 2 x (4/3, 10/3, 3, 6, 16/3, 28/3, 40/3, 25/3) in this tool (Milagre and Lavoura use C(adj) = h)', [[[1, 0], '8/3'], [[0, 2], '20/3'], [[1, 1], '6'], [[3, 0], '12'], [[2, 1], '32/3'], [[4, 0], '56/3'], [[0, 5], '80/3'], [[1, 3], '50/3']].every(([l, c]) => L.fracText(L.casimir(SU3, l)) === c));
};
