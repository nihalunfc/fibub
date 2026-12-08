// #T1366 Groebner bases: headline results from recent papers (checked 2026-12-07).
// Solving Polynomial Systems (arXiv 2509.03346, 2025): Ex. 1.23 over F101 in DegRevLex, {x^2+x+1, xy-x} -> {x^2+x+1, y-1}; Ex. 1.36 over F101 in DegLex x > y,
// {x^2+xy+x+1, xy-x} -> {x^2+2x+1, y-1}; Ex. 1.11 over Q in Lex, y^3 lies in (x^2+y^2, xy) but not in (x^2, xy).
// Groebner.jl (arXiv 2304.06935, 2023): the illustrative basis of {x^2 y + 2 y^3, x y^2 + 3 z} has 4 elements.
// Jacobian-conjecture system (arXiv 2506.05697, 2025): E_k = coefficient of x^-k in (x + sum C_-i x^-i)^3, reduced basis C_-(k+2) + R_k(C_-1, C_-2):
// C3 + C1^2, C4 + 2 C1 C2, C5 + C2^2 - 5/3 C1^3, C6 - 5 C1^2 C2, C7 + 10/3 C1^4 - 5 C1 C2^2.
import * as G from '../../src/lib/sci/groebner-bases.ts';
const canon = (R, p) => p.map((t) => t.e.join(',') + ':' + R.F.str(t.c)).sort().join(' ');
export default async (check) => {
  // Ex 1.23
  { const R = G.makeRing(['x', 'y'], G.PField(101), 'grevlex'), gb = G.groebner(R, G.parseEquations(R, 'x^2+x+1\nx*y-x')).basis;
    const want = G.parseEquations(R, 'x^2+x+1\ny-1').map((p) => G.monic(R, p)), got = gb.map((p) => G.monic(R, p));
    const key = (L) => L.map((p) => canon(R, p)).sort().join("|");
    check('groebner: arXiv 2509.03346 Ex. 1.23 over F101 (DegRevLex): {x^2+x+1, xy-x} gives {x^2+x+1, y-1}', key(got) === key(want)); }
  // Ex 1.36
  { const R = G.makeRing(['x', 'y'], G.PField(101), 'grlex'), gb = G.groebner(R, G.parseEquations(R, 'x^2+x*y+x+1\nx*y-x')).basis;
    const want = G.parseEquations(R, 'x^2+2*x+1\ny-1').map((p) => G.monic(R, p)), got = gb.map((p) => G.monic(R, p));
    const key = (L) => L.map((p) => canon(R, p)).sort().join('|');
    check('groebner: arXiv 2509.03346 Ex. 1.36 over F101 (DegLex): basis {x^2+2x+1, y-1} (ideal not radical)', key(got) === key(want)); }
  // Ex 1.11: y^3 in (x^2+y^2, xy), not in (x^2, xy)
  { const R = G.makeRing(['x', 'y'], G.QField, 'lex'), I = G.groebner(R, G.parseEquations(R, 'x^2+y^2\nx*y')).basis, J = G.groebner(R, G.parseEquations(R, 'x^2\nx*y')).basis, y3 = G.parsePoly(R, 'y^3');
    check('groebner: arXiv 2509.03346 Ex. 1.11: y^3 is in (x^2+y^2, xy) but not in (x^2, xy)', G.member(R, I, y3) && !G.member(R, J, y3)); }
  // Groebner.jl illustrative example: 4 elements
  { const R = G.makeRing(['x', 'y', 'z'], G.QField, 'grevlex'), gb = G.reduceBasis(R, G.groebner(R, G.parseEquations(R, 'x^2*y+2*y^3\nx*y^2+3*z')).basis);
    check(`groebner: Groebner.jl paper (arXiv 2304.06935) example has a reduced basis of 4 elements (found ${gb.length})`, gb.length === 4); }
  // Jacobian conjecture system, m = 6
  { const R = G.makeRing(['c7', 'c6', 'c5', 'c4', 'c3', 'c2', 'c1'], G.QField, 'lex');
    const E = ['3*c1^2 + 3*c3', '6*c1*c2 + 3*c4', 'c1^3 + 6*c1*c3 + 3*c2^2 + 3*c5', '3*c1^2*c2 + 6*c1*c4 + 6*c2*c3 + 3*c6', '3*c1^2*c3 + 3*c1*c2^2 + 6*c1*c5 + 6*c2*c4 + 3*c3^2 + 3*c7'];
    const gb = G.reduceBasis(R, G.groebner(R, G.parseEquations(R, E.join('\n'))).basis);
    const want = G.parseEquations(R, ['c3 + c1^2', 'c4 + 2*c1*c2', 'c5 + c2^2 - 5/3*c1^3', 'c6 - 5*c1^2*c2', 'c7 + 10/3*c1^4 - 5*c1*c2^2'].join('\n')).map((p) => G.monic(R, p));
    const key = (L) => L.map((p) => canon(R, G.monic(R, p))).sort().join('|');
    check('groebner: arXiv 2506.05697 (Jacobian conjecture system, m = 6): reduced basis equals the paper\'s C3..C7 expressions', key(gb) === key(want)); }
};
