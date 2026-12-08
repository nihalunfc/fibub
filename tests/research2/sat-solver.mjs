// Checks for src/lib/sci/sat-solver.ts: brute-force enumeration on random formulas, exact combinatorial counts
// (n-queens solutions 2, 10, 4, 40, 92; proper 3-colourings of the Petersen graph 120 and of a 5-cycle 30 from the chromatic
// polynomial (k-1)^n + (-1)^n (k-1)), a known sudoku, pigeonhole, cores and DIMACS parsing. Run with `node tests/research2/sat-solver.mjs`.
import * as S from '../../src/lib/sci/sat-solver.ts';
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const brute = (cnf) => { let cnt = 0; const n = cnf.nVars; for (let m = 0; m < 1 << n; m++) if (cnf.clauses.every((c) => c.some((x) => (x > 0) === !!((m >> (Math.abs(x) - 1)) & 1)))) cnt++; return cnt; };
// 1 random formulas against brute force: satisfiability and model count, CDCL and DPLL
{ let agree = 0, total = 0, cntOk = 0; for (let seed = 1; seed <= 60; seed++) { const n = 8 + (seed % 5), m = Math.round(n * (3.2 + (seed % 4) * 0.5)), cnf = S.random3Sat(n, m, seed), b = brute(cnf);
    for (const dpll of [false, true]) { const r = S.solveCnf(cnf, { dpll }); total++; if ((r.status === 'sat') === (b > 0) && (r.status !== 'sat' || S.checkModel(cnf, r.model) === -1)) agree++; }
    const c = S.countModels(cnf, Array.from({ length: n }, (_, i) => i + 1), 1e6); if (c.complete && c.count === b) cntOk++; }
  ok(agree === total, `CDCL and DPLL agree with brute force on ${total} random formulas (${agree} agree), models verified`); ok(cntOk === 60, `model counts equal brute force on 60 formulas (${cntOk} equal)`); }
// 2 n-queens counts
for (const [n, want] of [[4, 2], [5, 10], [6, 4], [7, 40], [8, 92]]) { const c = S.countModels(S.queensCnf(n), Array.from({ length: n * n }, (_, i) => i + 1), 1000); ok(c.complete && c.count === want, `${n}-queens has ${want} solutions (got ${c.count})`); }
ok(S.solveCnf(S.queensCnf(3)).status === 'unsat' && S.solveCnf(S.queensCnf(2)).status === 'unsat' && S.solveCnf(S.queensCnf(1)).status === 'sat', '1-queens fits, 2 and 3 do not');
// 3 colouring counts
{ const pet = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [0, 5], [1, 6], [2, 7], [3, 8], [4, 9], [5, 7], [7, 9], [9, 6], [6, 8], [8, 5]];
  const c = S.countModels(S.colouringCnf(10, pet, 3), Array.from({ length: 30 }, (_, i) => i + 1), 1000); ok(c.complete && c.count === 120, `Petersen graph has 120 proper 3-colourings (got ${c.count})`);
  const c5 = S.countModels(S.colouringCnf(5, [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]], 3), Array.from({ length: 15 }, (_, i) => i + 1), 1000); ok(c5.count === 30, `5-cycle has (k-1)^5 - (k-1) = 30 proper 3-colourings (got ${c5.count})`);
  const k4 = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]]; ok(S.solveCnf(S.colouringCnf(4, k4, 3)).status === 'unsat' && S.countModels(S.colouringCnf(4, k4, 4), Array.from({ length: 16 }, (_, i) => i + 1), 100).count === 24, 'K4 cannot be 3-coloured and has 4! = 24 colourings with 4 colours');
  const r = S.solveCnf(S.colouringCnf(10, pet, 3)), col = S.decodeColours(10, 3, r.model); ok(pet.every(([a, b]) => col[a] !== col[b] && col[a] >= 0), 'decoded colouring of the Petersen graph is proper'); }
// 4 sudoku
{ const g = '53..7....6..195....98....6.8...6...34..8.3..17...2...6.6....28....419..5....8..79', p = S.parseSudoku(g), cnf = S.sudokuCnf(p.n, p.grid), r = S.solveCnf(cnf);
  ok(S.decodeSudoku(9, r.model).join('') === '534678912672195348198342567859761423426853791713924856961537284287419635345286179', 'classic sudoku solved to its known solution');
  const vars = Array.from({ length: 729 }, (_, i) => i + 1); ok(S.countModels(cnf, vars, 3).count === 1, 'that sudoku has exactly one solution');
  const empty = S.sudokuCnf(4, new Array(16).fill(0)); ok(S.countModels(empty, Array.from({ length: 64 }, (_, i) => i + 1), 1e4).count === 288, 'an empty 4 x 4 sudoku has 288 solutions (known count)');
  const bad = S.parseSudoku(g.replace('53', '55')); ok(S.solveCnf(S.sudokuCnf(bad.n, bad.grid)).status === 'unsat', 'two 5s in one row make the sudoku unsatisfiable'); }
// 5 pigeonhole and the shape of the work
{ const u = S.solveCnf(S.pigeonholeCnf(7, 6)), s = S.solveCnf(S.pigeonholeCnf(6, 6)); ok(u.status === 'unsat' && s.status === 'sat', '7 pigeons in 6 holes is unsatisfiable, 6 in 6 fits');
  const d = S.solveCnf(S.pigeonholeCnf(7, 6), { dpll: true }); ok(d.status === 'unsat' && d.stats.conflicts > u.stats.conflicts, `DPLL needs more conflicts (${d.stats.conflicts}) than CDCL (${u.stats.conflicts}) on PHP 7 into 6`); ok(u.stats.learnt === u.stats.conflicts - 0 || u.stats.learnt > 0, 'CDCL learned clauses'); }
// 6 cores
{ const f = { nVars: 4, clauses: [[1, 2], [3], [-1, 4], [-3], [2, 4], [1]] }, c = S.unsatCore(f); ok(c && c.core.join() === '1,3' && c.minimal, 'core of a formula with redundant clauses is the pair (3) and (-3)');
  ok(S.unsatCore({ nVars: 2, clauses: [[1, 2]] }) === null, 'a satisfiable formula has no core'); const e = S.unsatCore({ nVars: 2, clauses: [[1, 2], []] }); ok(e && e.core.join() === '1', 'the empty clause is its own core');
  const h = S.pigeonholeCnf(5, 4), hc = S.unsatCore(h); ok(hc && S.solveCnf({ nVars: h.nVars, clauses: hc.core.map((i) => h.clauses[i]) }).status === 'unsat' && hc.core.length <= h.clauses.length, 'the pigeonhole core is itself unsatisfiable');
  const x = { nVars: 3, clauses: [[1], [-1, 2], [-2], [3], [-3, 1], [2, 3]] }, xc = S.unsatCore(x); ok(xc && xc.core.length === 3 && xc.core.join() === '0,1,2', 'chain core x, x->y, not y (indices 1 to 3)'); }
// 7 DIMACS
{ const p = S.parseDimacs('c hi\np cnf 3 2\n1 -2 0\n2 3\n0\n'); ok(p.cnf && p.cnf.nVars === 3 && p.cnf.clauses.length === 2 && p.cnf.clauses[1].join() === '2,3', 'DIMACS: comments, header and a clause across two lines');
  ok(S.parseDimacs('p cnf 2 1\n1 3 0').error.includes('bigger than the 2 variables'), 'DIMACS: literal beyond the header gives a message'); ok(S.parseDimacs('p cnf 2 1\n1 x 0').error.includes('not a whole number'), 'DIMACS: junk gives a message');
  ok(S.parseDimacs('1 2 0\n-1 0').cnf.nVars === 2, 'DIMACS: no header is fine'); const t = S.toDimacs({ nVars: 2, clauses: [[1, -2]] }); ok(t === 'p cnf 2 1\n1 -2 0\n', 'DIMACS writer'); }
// 8 edge cases
ok(S.solveCnf({ nVars: 0, clauses: [] }).status === 'sat' && S.solveCnf({ nVars: 1, clauses: [[]] }).status === 'unsat' && S.solveCnf({ nVars: 1, clauses: [[1], [-1]] }).status === 'unsat', 'empty formula is satisfiable, an empty clause or x and not x is not');
ok(S.solveCnf({ nVars: 2, clauses: [[1, -1], [2]] }).status === 'sat', 'a tautology clause is ignored');
ok(S.solveCnf(S.random3Sat(150, 800, 5), { maxConflicts: 3 }).status === 'unknown', 'a tiny conflict budget gives "unknown", not a wrong answer');
ok(S.parseEdges('1-2, 2-2').error.includes('cannot be next to itself') && S.parseEdges('a b\nb c').edges.length === 2, 'edge list parsing and its messages');
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
