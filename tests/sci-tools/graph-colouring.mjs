// #graph-colouring: the DIMACS benchmark families rebuilt from their definitions, pinned against
// Chemaa, Kout, Djelloul and Harrag (2024), ETASR 14(5):17317-17323, CC BY 4.0, Table I.
// See src/blog/discoveries/dimacs-colouring-benchmarks-rebuilt-from-definitions.md
// (The tool's older checks - K5, cycles, Petersen, Grötzsch, chromatic polynomials - live in tests/eqviz2/graph-colouring.mjs.)
import { makeGraph, edgesOf, chromatic, cliqueNumber, dsatur, colourCount, chromaticPolynomial, evalPoly, parseGraph, grotzschText } from '../../src/lib/sci/graph-colouring.ts';

const cycle = (n) => makeGraph(Array.from({ length: n }, (_, i) => 'c' + (i + 1)), Array.from({ length: n }, (_, i) => [i, (i + 1) % n]));
function mycielskian(g) {
  const n = g.names.length, names = [];
  for (let i = 0; i < n; i++) names.push('v' + (i + 1));
  for (let i = 0; i < n; i++) names.push('u' + (i + 1));
  names.push('w');
  const E = [...edgesOf(g)];
  for (let i = 0; i < n; i++) for (const j of g.adj[i]) E.push([i, n + j]);
  for (let i = 0; i < n; i++) E.push([n + i, 2 * n]);
  return makeGraph(names, E);
}
function queen(n) {
  const names = [], idx = (r, c) => r * n + c;
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) names.push(`${r + 1}:${c + 1}`);
  const E = [];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) for (let r2 = r; r2 < n; r2++) for (let c2 = 0; c2 < n; c2++) {
    if (r2 === r && c2 <= c) continue;
    if (r2 === r || c2 === c || Math.abs(r2 - r) === Math.abs(c2 - c)) E.push([idx(r, c), idx(r2, c2)]);
  }
  return makeGraph(names, E);
}

export default async (check) => {
  const myc = []; let m = cycle(5);
  for (let k = 3; k <= 6; k++) { m = mycielskian(m); myc.push(m); }
  const size = (g) => [g.names.length, edgesOf(g).length].join('/');
  check('colouring: Mycielski from C5 gives the DIMACS myciel3-6 sizes 11/20, 23/71, 47/236, 95/755 (ETASR 14(5) Table I)',
    myc.map(size).join(' ') === '11/20 23/71 47/236 95/755');
  const qs = [5, 6, 7, 8].map(queen);
  check('colouring: queen boards 5 to 8 give the DIMACS sizes 25/160, 36/290, 49/476, 64/728 (ETASR 14(5) Table I)',
    qs.map(size).join(' ') === '25/160 36/290 49/476 64/728');
  check('colouring: the Mycielski graphs are triangle-free, so the clique bound is 2 however many colours they need',
    myc.every((g) => cliqueNumber(g, 2_000_000).omega === 2));
  check('colouring: a row of an n x n board is a clique of n, so queen5_5 to queen8_8 have clique number 5, 6, 7, 8',
    qs.map((g) => cliqueNumber(g, 2_000_000).omega).join(',') === '5,6,7,8');
  const exact = (g, budget = 3_000_000) => chromatic(g, budget);
  const r3 = exact(myc[0]), r4 = exact(myc[1]), r5 = exact(myc[2]);
  check('colouring: exact chi of myciel3, myciel4, myciel5 is 4, 5, 6, all proved (ETASR 14(5) Table I)',
    r3.chi === 4 && r3.exact && r4.chi === 5 && r4.exact && r5.chi === 6 && r5.exact);
  const q5 = exact(qs[0]), q6 = exact(qs[1]), q7 = exact(qs[2]);
  check('colouring: exact chi of queen5_5, queen6_6, queen7_7 is 5, 7, 7, all proved (ETASR 14(5) Table I)',
    q5.chi === 5 && q5.exact && q6.chi === 7 && q6.exact && q7.chi === 7 && q7.exact);
  check('colouring: DSatur alone reaches chi on the Mycielski graphs but is 2 to 4 colours high on the queens',
    myc.slice(0, 3).map((g) => colourCount(dsatur(g))).join(',') === '4,5,6' && qs.map((g) => colourCount(dsatur(g))).join(',') === '5,9,10,13');
  const pg = parseGraph(grotzschText());
  const pA = chromaticPolynomial(myc[0], 200_000), pB = pg.ok ? chromaticPolynomial(pg.graph, 200_000) : null;
  check('colouring: the tool\'s Grötzsch preset is the same graph as myciel3 (same chromatic polynomial)',
    !!pA && !!pB && pA.join(',') === pB.join(','));
  check('colouring: myciel3 has no 3-colouring and exactly 12480 proper 4-colourings',
    !!pA && evalPoly(pA, 3) === 0n && evalPoly(pA, 4) === 12480n && evalPoly(pA, 5) === 574200n);
  check('colouring: myciel5 is beyond the tool page search budget of 300000 nodes but inside the library default',
    chromatic(myc[2], 300_000).exact === false && r5.nodes > 300_000 && r5.nodes < 3_000_000);
};
