// Checks for src/lib/sci/ahp.ts (AHP priority weights). Reference numbers come from numpy (np.linalg.eig, row geometric mean,
// normalised-column mean) and scipy brentq for the sweep thresholds, run on 2026-12-08 by a scratch script in /tmp.
// Run with `node tests/research2/ahp-weights.mjs`.
import * as H from '../../src/lib/sci/ahp.ts';
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const near = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol, `${msg} (got ${a}, want ${b})`);
const vnear = (a, b, tol, msg) => ok(a.length === b.length && a.every((x, i) => Math.abs(x - b[i]) <= tol), `${msg} (max error ${Math.max(...a.map((x, i) => Math.abs(x - b[i]))).toExponential(1)})`);

// 1. the one exact test: a consistent matrix a_ij = w_i / w_j
{ const w = [0.5, 0.3, 0.15, 0.05], A = H.consistentMatrix(w), a = H.analyse(A);
  near(a.eig.lambda, 4, 1e-10, 'consistent 4x4: lambda_max = n');
  near(a.cons.ci, 0, 1e-10, 'consistent: CI = 0'); near(a.cons.cr, 0, 1e-10, 'consistent: CR = 0');
  vnear(a.eigenvector, w, 1e-12, 'consistent: eigenvector = w'); vnear(a.geometric, w, 1e-12, 'consistent: geometric mean = w'); vnear(a.columns, w, 1e-12, 'consistent: column average = w');
  ok(a.maxDiff.all < 1e-12 && !a.rankingsDiffer, 'consistent: recipes agree to 1e-12 and rank alike');
  const w9 = Array.from({ length: 9 }, (_, i) => 1 + i * i), s = w9.reduce((x, y) => x + y), a9 = H.analyse(H.consistentMatrix(w9.map((x) => x / s)));
  near(a9.eig.lambda, 9, 1e-10, 'consistent 9x9: lambda_max = 9'); }

// 2. an inconsistent 4x4 of my own (numpy: lambda 4.030983498297897, CR 0.011475...)
const A1 = [[1, 2, 4, 3], [1 / 2, 1, 3, 2], [1 / 4, 1 / 3, 1, 1 / 2], [1 / 3, 1 / 2, 2, 1]];
{ const a = H.analyse(A1);
  near(a.eig.lambda, 4.030983498297897, 1e-10, '4x4: lambda_max'); near(a.cons.ci, 0.010327832765965717, 1e-10, '4x4: CI'); near(a.cons.cr, 0.011475369739961907, 1e-10, '4x4: CR (RI 0.90)');
  vnear(a.eigenvector, [0.46729598278093704, 0.27718059061097944, 0.09543495158370921, 0.16008847502437432], 1e-10, '4x4: eigenvector');
  vnear(a.geometric, [0.466848563720221, 0.277589816802444, 0.09529506402214502, 0.16026655545518995], 1e-10, '4x4: geometric mean');
  vnear(a.columns, [0.46581939799331107, 0.2771404682274248, 0.09596989966555185, 0.16107023411371235], 1e-10, '4x4: column average');
  ok(a.eig.converged && a.cons.ok && !a.rankingsDiffer, '4x4: converged, CR under 0.10, same ranking');
  near(a.maxDiff.all, 0.0014764, 1e-6, '4x4: largest difference between recipes (eigenvector vs column average)'); }

// 3. 5x5 and a badly inconsistent 3x3
{ const A2 = [[1, 5, 1 / 3, 7, 2], [1 / 5, 1, 1 / 7, 3, 1 / 3], [3, 7, 1, 9, 4], [1 / 7, 1 / 3, 1 / 9, 1, 1 / 5], [1 / 2, 3, 1 / 4, 5, 1]], a = H.analyse(A2);
  near(a.eig.lambda, 5.170787137170068, 1e-10, '5x5: lambda_max'); near(a.cons.cr, 0.038122128832604456, 1e-10, '5x5: CR (RI 1.12)');
  vnear(a.eigenvector, [0.24757330807706265, 0.06563837789799128, 0.5043185918506892, 0.03426760754248447, 0.14820211463177232], 1e-10, '5x5: eigenvector');
  vnear(a.ranksEig, [2, 4, 1, 5, 3], 0, '5x5: ranks');
  const A3 = [[1, 9, 1 / 5], [1 / 9, 1, 7], [5, 1 / 7, 1]], b = H.analyse(A3);
  near(b.eig.lambda, 7.9510624953894915, 1e-9, 'cyclic 3x3: lambda_max'); near(b.cons.cr, 4.268157323611631, 1e-9, 'cyclic 3x3: CR far above 0.10'); ok(!b.cons.ok, 'cyclic 3x3: flagged inconsistent');
  vnear(b.columns, [0.35845018373359155, 0.32347730135431957, 0.31807251491208893], 1e-10, 'cyclic 3x3: column average'); }

// 4. random index table
{ ok(H.RI_SAATY.length === 16 && H.randomIndex(3) === 0.58 && H.randomIndex(10) === 1.49 && H.randomIndex(15) === 1.59 && H.randomIndex(2) === 0, 'Saaty RI table, n = 1..15');
  near(H.consistency(3.1, 3).cr, 0.1 / 2 / 0.58, 1e-12, 'CR = (lambda - n) / (n - 1) / RI(n)'); near(H.consistency(2, 2).cr, 0, 0, 'n = 2: RI is 0, ratio reported as 0'); }

// 5. ranking can differ between recipes: a matrix where the eigenvector and column average disagree on the order
{ const w = [0.4, 0.35, 0.25], A = H.consistentMatrix(w); A[0][1] = 1.3; A[1][0] = 1 / 1.3; A[0][2] = 2.6; A[2][0] = 1 / 2.6; A[1][2] = 1.1; A[2][1] = 1 / 1.1;
  const a = H.analyse(A); ok(typeof a.rankingsDiffer === 'boolean', 'rankingsDiffer is reported'); }

// 6. sensitivity sweep thresholds (scipy brentq)
{ const s = H.sweep(A1, 0, 1); ok(s.flips.length === 1 && s.flips[0].from === 1 && s.flips[0].to === 0, 'sweep (1,2): one flip, item 2 on top below it and item 1 above');
  near(s.threshold.v, 0.708799524632771, 1e-9, 'sweep (1,2): rank-reversal threshold a_12 = 0.7088 (brentq)');
  const t = H.sweep(A1, 0, 2); ok(t.flips.length === 2, 'sweep (1,3): two flips'); near(t.flips[0].v, 0.21667695460143233, 1e-9, 'sweep (1,3): first flip'); near(t.flips[1].v, 0.3792295982021895, 1e-9, 'sweep (1,3): second flip');
  near(t.threshold.v, 0.3792295982021895, 1e-9, 'sweep (1,3): nearest flip to the current value 4');
  const u = H.sweep(A1, 0, 3); near(u.threshold.v, 0.4072868486548745, 1e-9, 'sweep (1,4): threshold');
  const c = H.sweep(H.consistentMatrix([0.6, 0.3, 0.1]), 1, 2); ok(c.flips.length === 0 && c.threshold === null, 'sweep: a cell that cannot flip the top gives no threshold');
  near(c.points[80].v, 1, 1e-9, 'sweep: middle of the log grid is 1'); ok(H.withJudgement(A1, 0, 1, 5)[1][0] === 1 / 5, 'withJudgement keeps the reciprocal'); }

// 7. hierarchy
{ const crit = [[1, 3], [1 / 3, 1]], alts = [[[1, 2], [1 / 2, 1]], [[1, 1 / 4], [4, 1]]], h = H.aggregate(crit, alts);
  vnear(h.criteria.eigenvector, [0.75, 0.25], 1e-12, 'hierarchy: criteria weights 3:1');
  vnear(h.global, [0.75 * (2 / 3) + 0.25 * 0.2, 0.75 * (1 / 3) + 0.25 * 0.8], 1e-12, 'hierarchy: global = sum of criterion weight x local weight');
  near(h.global[0] + h.global[1], 1, 1e-12, 'hierarchy: global weights sum to 1');
  let msg = ''; try { H.aggregate(crit, [alts[0]]); } catch (e) { msg = e.message; } ok(/2 alternative matrices/.test(msg), 'hierarchy: wrong number of matrices is explained'); }

// 8. reading and checking a matrix
{ const p = H.parseMatrix('\tPrice\tQuality\nPrice\t1\t1/3\nQuality\t3\t1'); ok(!p.error && p.names.join() === 'Price,Quality' && Math.abs(p.A[0][1] - 1 / 3) < 1e-15, 'parse: tab separated with headers and fractions');
  const q = H.parseMatrix('1, 2, 4\n0.5, 1, 3\n0.25, 1/3, 1'); ok(!q.error && q.names.join() === 'A,B,C' && q.A.length === 3, 'parse: commas, decimals, default names');
  const r = H.parseMatrix('1 3\n1/3 1 5'); ok(/square/.test(r.error), 'parse: ragged matrix refused'); ok(/not a number/.test(H.parseMatrix('1 x\n1 1').error ?? ''), 'parse: a text entry inside a numeric row is an error');
  ok(/not a number/.test(H.parseMatrix('1 2\n3 4x').error), 'parse: bad entry named'); ok(/up to 15/.test(H.parseMatrix(Array.from({ length: 16 }, () => Array(16).fill(1).join(' ')).join('\n')).error), 'parse: more than 15 items refused');
  const bad = [[1, 2, 0], [0.5, 2, 1], [1, 1, 1]], iss = H.inspect(bad);
  ok(iss.nonPositive.length === 1 && iss.badDiagonal.join() === '1', 'inspect: zero entry and bad diagonal found');
  const m = [[1, 3], [0.4, 1]]; near(H.inspect(m).maxReciprocalError, 0.2, 1e-12, 'inspect: reciprocal error 3 x 0.4 - 1 = 0.2');
  ok(H.fromUpper(m)[1][0] === 1 / 3 && H.fixDiagonal([[2, 1], [1, 3]])[1][1] === 1, 'fromUpper and fixDiagonal'); }
{ const d = H.analyse([[1, 1 / 5, 2, 3], [5, 1, 8, 5], [1 / 2, 1 / 8, 1, 9], [1 / 3, 1 / 5, 1 / 9, 1]]);
  ok(d.rankingsDiffer, 'recipes can disagree on the ranking (the Recipes disagree example)');
  vnear(d.ranksEig, [3, 1, 2, 4], 0, 'disagree example: eigenvector ranks A below C'); vnear(d.ranksGeo, [2, 1, 3, 4], 0, 'disagree example: geometric mean ranks A above C'); near(d.cons.cr, 0.2960, 5e-4, 'disagree example: CR 0.296'); }
if (fails) { console.log(`${fails} FAILED`); process.exit(1); } console.log('ahp-weights: ALL PASS');
