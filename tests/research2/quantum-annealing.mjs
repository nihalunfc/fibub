// Checks for src/lib/sci/quantum-annealing.ts against quantum-annealing.ref.json: brute-force optima of max-cut, number partitioning,
// graph colouring and vertex cover written directly from their definitions in numpy; exact-diagonalisation spectra of the
// transverse-field Ising Hamiltonian (numpy eigvalsh, global-flip-even sector); and expm time evolution (scipy.linalg.expm).
// Run with `node tests/research2/quantum-annealing.mjs`.
import { readFileSync } from 'node:fs';
import * as Q from '../../src/lib/sci/quantum-annealing.ts';
const REF = JSON.parse(readFileSync(new URL('./quantum-annealing.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const rel = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol * Math.max(Math.abs(b), 1e-12), `${msg} (got ${a}, want ${b})`);
const G = Q.PRESET_GRAPHS;
// 1 problem builders: optimum value and degeneracy
for (const [name, [n, e, deg]] of Object.entries(REF.maxcut)) { const ex = Q.enumerate(Q.maxCut(G[name])); ok(ex.n === n && Math.abs(ex.emin - e) < 1e-9 && ex.degeneracy === deg, `max-cut ${name}: optimum cut ${-ex.emin}, ${ex.degeneracy} optimal assignments (want ${-e}, ${deg})`); }
{ const ex = Q.enumerate(Q.numberPartition([4, 5, 6, 7, 8, 9])); ok(Math.abs(ex.emin - REF.part[0]) < 1e-9 && ex.degeneracy === REF.part[1], 'number partitioning {4..9}: smallest squared difference 1, 6 assignments'); }
{ const ex = Q.enumerate(Q.numberPartition([3, 1, 1, 2, 2, 1])); ok(Math.abs(ex.emin) < 1e-9 && ex.degeneracy === REF.part2[1], 'number partitioning {3,1,1,2,2,1}: perfect split, 10 assignments'); }
{ const c3 = Q.enumerate(Q.graphColouring(G.c5, 3)), c2 = Q.enumerate(Q.graphColouring(G.c5, 2)); ok(Math.abs(c3.emin) < 1e-9 && c3.degeneracy === REF.col[0][1], '5-cycle with 3 colours: proper colourings, energy 0, 30 of them'); ok(Math.abs(c2.emin - 1) < 1e-9 && c2.degeneracy === REF.col[1][1], '5-cycle with 2 colours: impossible, best energy 1'); }
{ const p = Q.enumerate(Q.vertexCover(G.petersen)), c = Q.enumerate(Q.vertexCover(G.c5)); ok(p.emin === REF.vc[0][0] && p.degeneracy === REF.vc[0][1], 'vertex cover of the Petersen graph: 6 vertices'); ok(c.emin === 3 && c.degeneracy === 5, 'vertex cover of the 5-cycle: 3 vertices, 5 ways'); }
// 2 QUBO <-> Ising conversion keeps every energy
{ const q = Q.maxCut(G.petersen), m = Q.toIsing(q); let worst = 0; for (let k = 0; k < 1024; k += 7) { const x = Array.from({ length: 10 }, (_, i) => (k >> i) & 1), s = x.map((v) => 2 * v - 1); worst = Math.max(worst, Math.abs(Q.quboEnergy(q, x) - Q.isingEnergy(m, s))); } ok(worst < 1e-9, `QUBO and Ising energies agree on sampled states (max difference ${worst})`); }
{ const M = [[1, -2, 0], [0, -1, 3], [1, 0, 2]], q = Q.fromMatrix(M, 'qubo'); ok(Math.abs(Q.quboEnergy(q, [1, 1, 0]) - (1 - 2 - 1)) < 1e-9 && Math.abs(Q.quboEnergy(q, [1, 1, 1]) - (1 - 1 + 2 - 2 + 3 + 1)) < 1e-9, 'a pasted matrix is read as x^T M x'); }
// 3 spectrum against numpy eigvalsh (even sector, distinct levels)
for (const r of REF.spec) { const q = Q.maxCut(G[r.name]), sch = { gamma: 1, kappa: 1 }, d = Q.problemDiagonal(q);
  for (const [s, e0, e1, e2] of r.pts) { const lv = Q.lowestLevels(r.n, d.d, 1 - s, s, 3).sort((a, b) => a - b); const e = d.scale * 0 + 0; void e;
    rel(lv[0], e0, 1e-8, `${r.name} s = ${s}: ground energy`); rel(lv[1], e1, 1e-6, `${r.name} s = ${s}: first excited level`); } }
{ const r = REF.spec[1], sp = Q.spectrum(Q.maxCut(G.cube), { gamma: 1, kappa: 1 }, 41, 4, 0.9); rel(sp.minGap, r.mingap, 2e-3, 'cube graph: minimum gap'); ok(Math.abs(sp.sMin - r.smin) < 0.01, `cube graph: gap closest at s = ${sp.sMin.toFixed(3)} (want ${r.smin})`); }
// 4 time evolution against matrix exponentials
for (const [T, want] of REF.evol) { const o = Q.evolve(Q.maxCut(G.c5), { gamma: 1, kappa: 1 }, T, Math.max(400, Math.ceil(T * 60))); rel(o.pGround, want, 2e-3, `5-cycle max-cut, anneal time T = ${T}: ground-state probability`); ok(Math.abs(o.probs.reduce((a, b) => a + b, 0) - 1) < 1e-9, `T = ${T}: the state stays normalised`); }
// 5 Landau-Zener fit recovers a synthetic avoided crossing
{ const D = 0.12, k = 2.5, s0 = 0.4, s = Array.from({ length: 61 }, (_, i) => i / 60), gap = s.map((x) => Math.sqrt(D * D + k * k * (x - s0) ** 2)), lz = Q.landauZener({ s, levels: [], gap, minGap: D, sMin: s0 }, { gamma: 1, kappa: 1 });
  rel(lz.delta, D, 2e-3, 'Landau-Zener fit: minimum gap'); rel(lz.k, k, 2e-3, 'Landau-Zener fit: slope'); rel(lz.s0, s0, 5e-3, 'Landau-Zener fit: position'); rel(lz.success(20), 1 - Math.exp(-Math.PI * D * D * 20 / (2 * k)), 5e-3, 'Landau-Zener success probability 1 - exp(-pi D^2 T / 2k)'); }
// 6 heuristics find the exact optimum of a small problem, with a seed, and a random graph stays reproducible
{ const q = Q.maxCut(G.petersen), ex = Q.enumerate(q), m = Q.toIsing(q);
  const sa = Q.simulatedAnnealing(m, { reads: 200, sweeps: 200, seed: 1 }, ex.emin), pt = Q.parallelTempering(m, { reads: 20, sweeps: 100, replicas: 8, seed: 2 }, ex.emin);
  ok(Math.abs(sa.best - ex.emin) < 1e-9 && sa.success > 0.5, `simulated annealing reaches the exact max-cut (success ${sa.success})`); ok(Math.abs(pt.best - ex.emin) < 1e-9 && pt.success > 0.5, `parallel tempering reaches the exact max-cut (success ${pt.success})`);
  const quick = Q.simulatedAnnealing(m, { reads: 300, sweeps: 1, seed: 3 }, ex.emin); ok(quick.success < sa.success, 'one sweep is worse than 200 sweeps'); }
{ const a = Q.randomGraph(12, 0.3, 5), b = Q.randomGraph(12, 0.3, 5); ok(JSON.stringify(a) === JSON.stringify(b) && a.edges.length > 0, 'a seeded random graph is reproducible'); }
// 7 edge cases and friendly parsing
ok(typeof Q.parseEdges('0 1\n1 x') === 'string' && typeof Q.parseMatrix('1 2\n3') === 'string' && typeof Q.parseEdges('3 3') === 'string', 'bad edge lists and matrices give messages, not crashes');
{ const g = Q.parseEdges('1 2\n2 3 5\n3 1'); ok(g.n === 3 && g.edges[1][2] === 5, 'edge lists may be 1-based and weighted'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
