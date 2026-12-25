// Checks for src/lib/sci/genetic-algorithms.ts (node tests/eqviz2/genetic-algorithms.mjs)
import assert from 'node:assert/strict';
import * as G from '../../src/lib/sci/genetic-algorithms.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m}: got ${a}, want ${b}`);
const P0 = { pop: 60, selection: 'tournament', tourn: 3, crossover: 'uniform', pc: 0.8, pm: 0.02, elite: 2, seed: 1 };

// 1. OneMax and the trap function: block scores 5 (all ones), 4 (none), 0 (four ones), 3 (one 1)
{ const o = G.makeOneMax(32); ok(o.fit(new Float64Array(32).fill(1)) === 32 && o.fit(new Float64Array(32)) === 0 && o.best === 32, 'OneMax ends');
  const t = G.makeTrap(1, 5), f = (a) => t.fit(Float64Array.from(a));
  ok(f([1, 1, 1, 1, 1]) === 5 && f([0, 0, 0, 0, 0]) === 4 && f([1, 1, 1, 1, 0]) === 0 && f([1, 0, 0, 0, 0]) === 3, 'trap block scores');
  const t10 = G.makeTrap(10, 5); ok(t10.fit(new Float64Array(50)) === 40 && t10.fit(new Float64Array(50).fill(1)) === 50, 'trap: all zeros 40, all ones 50'); }
// 2. Knapsack dynamic programme on the textbook instance (weights 1,3,4,5, values 1,4,5,7, capacity 7 -> 9)
ok(G.knapsackBest([1, 3, 4, 5], [1, 4, 5, 7], 7) === 9, 'knapsack DP = 9');
{ const k = G.makeKnapsack(30, 7); ok(k.best > 0 && k.fit(new Float64Array(30)) === 0, 'knapsack instance builds'); ok(k.fit(new Float64Array(30).fill(1)) < k.best, 'taking everything is penalised below the optimum'); }
// 3. Selection weights: roulette [1,3] -> 0.25, 0.75; rank [10,20,30] -> 1/6, 2/6, 3/6; negative fitness is shifted
{ const r = G.selectionWeights([1, 3], 'roulette'); near(r[0], 0.25, 1e-15, 'roulette 1'); near(r[1], 0.75, 1e-15, 'roulette 2');
  const k = G.selectionWeights([10, 20, 30], 'rank'); near(k[0], 1 / 6, 1e-15, 'rank 1'); near(k[2], 0.5, 1e-15, 'rank 3');
  const s = G.selectionWeights([-2, 0, 2], 'roulette'); near(s[0], 0, 1e-15, 'shifted worst gets 0'); near(s[2], 4 / 6, 1e-15, 'shifted best'); }
// 4. Tournament: best of N=10 wins a size-2 tournament with prob 1-(0.9)^2 = 0.19 (formula and a simulation)
{ near(G.tournamentBestProb(10, 2), 0.19, 1e-15, 'formula'); const u = G.rng(3); let w = 0; const T = 200000; for (let i = 0; i < T; i++) { const a = Math.floor(u() * 10), b = Math.floor(u() * 10); if (a === 0 || b === 0) w++; } near(w / T, 0.19, 0.004, 'simulated tournament'); }
// 5. Holland's schema theorem bound: 10 * (1.2/1) * (1 - 0.7*3/9 - 2*0.01) = 10.8 * ... = 12 * 0.7466666
near(G.hollandBound(10, 1.2, 1, 0.7, 0.01, 3, 2, 10), 12 * (1 - 0.7 * 3 / 9 - 0.02), 1e-12, 'Holland bound');
{ const pop = [Float64Array.from([1, 1, 0]), Float64Array.from([1, 0, 0]), Float64Array.from([0, 1, 1])], s = G.schemaStats(pop, [3, 2, 1], '1**'); ok(s.count === 2 && s.mean === 2.5 && s.order === 1 && s.defLen === 0, 'schema 1**'); const s2 = G.schemaStats(pop, [3, 2, 1], '1*0'); ok(s2.count === 2 && s2.order === 2 && s2.defLen === 2, 'schema 1*0'); }
// 6. Weasel: blind guessing a 28-letter phrase over 27 symbols has chance 27^-28 = 10^-40.07
near(G.phraseLog10(28), -28 * Math.log10(27), 1e-12, 'log10 chance'); near(G.phraseLog10(28), -40.0782, 5e-4, 'about 10^-40');
{ const p = G.makePhrase('methinks it is  like a weasel!'); ok(!p.error && p.len === 28 && p.fit(Float64Array.from(p.target)) === 28, 'phrase cleans and matches itself'); ok(G.makePhrase('123').error, 'no letters gives an error'); }
// 7. Typed function: Himmelblau (negated) peaks at 0 on four points; Rastrigin (negated) at the origin; bad variable reported; undefined points get a floor
{ const h = G.makeFunction('-((x^2+y-11)^2+(x+y^2-7)^2)', -5, 5, -5, 5); ok(!h.error, 'builds'); near(h.best, 0, 1e-6, 'Himmelblau best 0'); near(h.fit([3, 2]), 0, 1e-12, 'Himmelblau at (3,2)');
  const r = G.makeFunction('-(20+x^2-10cos(2pi x)+y^2-10cos(2pi y))', -5.12, 5.12, -5.12, 5.12); near(r.best, 0, 1e-9, 'Rastrigin best 0'); near(r.bestAt[0], 0, 1e-3, 'Rastrigin at origin');
  ok(G.makeFunction('x+z', 0, 1, 0, 1).error.includes('"z"'), 'unknown name'); ok(G.makeFunction('x+', 0, 1, 0, 1).error, 'syntax error'); ok(G.makeFunction('x', 1, 0, 0, 1).error, 'reversed box');
  const l = G.makeFunction('ln(x)', -1, 1, 0, 1); ok(Number.isFinite(l.fit([-0.5, 0])) && l.fit([-0.5, 0]) < l.best, 'undefined points are the worst value, not NaN'); }
// 8. Seeds: same seed same history, different seed differs; diversity of identical bit-strings is 0 and of random ones near 1
{ const pr = G.makeOneMax(32), a = new G.GA(pr, P0), b = new G.GA(pr, P0), c = new G.GA(pr, { ...P0, seed: 2 }); for (let i = 0; i < 10; i++) { a.step(); b.step(); c.step(); }
  ok(JSON.stringify(a.history) === JSON.stringify(b.history), 'same seed same run'); ok(JSON.stringify(a.history) !== JSON.stringify(c.history), 'different seed differs');
  ok(G.diversity(pr, Array.from({ length: 10 }, () => new Float64Array(32))) === 0, 'identical diversity 0'); const u = G.rng(5); ok(G.diversity(pr, Array.from({ length: 400 }, () => G.randomGenome(pr, u))) > 0.95, 'random diversity near 1'); }
// 9. The GA solves OneMax(32), and keeps its best (elitism makes best-ever never fall)
{ const ga = new G.GA(G.makeOneMax(32), P0); for (let i = 0; i < 80; i++) ga.step(); ok(ga.solved(), 'solved OneMax 32'); let prev = -1, mono = true; for (const h of ga.history) { if (h.best < prev) mono = false; prev = h.best; } ok(mono, 'best never falls with elitism'); ok(ga.evals === 60 + 80 * 58, `evaluations ${ga.evals}`); }
// 10. Same budget: GA and annealing beat random search on OneMax(64); curve axes line up
{ const c = G.compare(G.makeOneMax(64), { ...P0, pop: 40, pm: 1 / 64 }, 60, 10); ok(G.meanOf(c.finals.ga) > G.meanOf(c.finals.rnd) + 8 && G.meanOf(c.finals.sa) > G.meanOf(c.finals.rnd) + 8, `GA ${G.meanOf(c.finals.ga)} SA ${G.meanOf(c.finals.sa)} random ${G.meanOf(c.finals.rnd)}`); ok(c.budget === 40 + 60 * 38 && c.axis[99] === c.budget, 'budget'); ok(c.wins.ga + c.wins.sa + c.wins.rnd + c.wins.ties === 10, 'wins add up'); }
// 11. Broken: the deceptive trap fools the GA (nearly all runs end on the all-zeros attractor, 40 of 50), while a tiny population with strong selection lands on the wrong peak
{ const t = G.makeTrap(10, 5); let stuck = 0; for (let s = 1; s <= 20; s++) { const ga = new G.GA(t, { ...P0, seed: s, pop: 100, pm: 0.01, crossover: 'uniform' }); for (let i = 0; i < 100; i++) ga.step(); if (ga.everBest < 50) stuck++; } ok(stuck >= 15, `trap: ${stuck} of 20 runs miss the optimum`);
  const f = G.makeFunction('1.2*exp(-((x-3)^2+(y-3)^2)/0.18)+exp(-((x+3)^2+(y+3)^2)/4.5)', -5, 5, -5, 5); near(f.best, 1.2, 1e-3, 'narrow peak is the best'); let wrong = 0; for (let s = 1; s <= 30; s++) { const ga = new G.GA(f, { pop: 12, selection: 'tournament', tourn: 8, crossover: 'blend', pc: 0.9, pm: 0.02, elite: 2, seed: s }); for (let i = 0; i < 60; i++) ga.step(); if (!ga.solved()) wrong++; } ok(wrong >= 18, `premature: ${wrong} of 30 runs on the wrong peak`); }
console.log(`genetic-algorithms: ${n} checks passed`);
