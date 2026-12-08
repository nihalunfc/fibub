// Checks for src/lib/sci/iterated-dilemma.ts (node tests/eqviz2/iterated-dilemma.mjs)
import assert from 'node:assert/strict';
import * as D from '../../src/lib/sci/iterated-dilemma.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m}: got ${a}, want ${b}`);
const S = Object.fromEntries(D.strategies().map((s) => [s.id, s])), O = (rounds, noise = 0, w = 0, pay = D.AXELROD) => ({ rounds, noise, w, pay }), r = D.rng(7);
// 1. Axelrod payoffs T, R, P, S = 5, 3, 1, 0 are a dilemma; bad payoffs are refused with a reason
ok(D.checkPay(D.AXELROD) === null, 'Axelrod payoffs accepted'); ok(D.checkPay({ T: 3, R: 5, P: 1, S: 0 }) !== null, 'T below R refused'); ok(D.checkPay({ T: 9, R: 3, P: 1, S: 0 }) !== null, '2R > T + S fails for T = 9'); ok(D.checkPay({ T: 5, R: 3, P: 0, S: 0 }) !== null && D.checkPay({ T: 5, R: 3, P: 0, S: 0 }, true) === null, 'P = S only allowed in the weak form'); ok(D.checkPay({ T: NaN, R: 3, P: 1, S: 0 }) !== null, 'NaN refused');
// 2. exact matches with fixed scores (Axelrod 1980 style)
{ const m = D.play(S.tft, S.alld, O(10), r); ok(m.a === 9 && m.b === 14, `TFT vs ALLD over 10 rounds: 0 + 9 x 1 = 9 and 5 + 9 x 1 = 14 (${m.a}, ${m.b})`); }
{ const m = D.play(S.allc, S.alld, O(20), r); ok(m.a === 0 && m.b === 100, 'ALLC vs ALLD: 0 and 5 per round'); }
for (const id of ['tft', 'pavlov', 'grim', 'tf2t', 'gtft', 'allc']) { const m = D.play(S[id], S[id], O(50), r); ok(m.a === 150 && m.b === 150, `${id} against itself cooperates for ever (3 per round)`); }
{ const m = D.play(S.grim, S.alld, O(10), r); ok(m.a === 9 && m.b === 14, 'grim vs ALLD like TFT: 0 then punish'); }
{ const m = D.play(S.tf2t, S.alld, O(10), r); ok(m.a === 8 && m.ma.slice(0, 3).join() === '1,1,0', 'TF2T forgives two defections: 0 + 0 + 8 x 1 = 8'); }
{ const m = D.play(S.pavlov, S.alld, O(6), r); ok(m.ma.join() === '1,0,1,0,1,0', 'Pavlov against ALLD alternates C, D, C, D'); }
{ const m = D.play(S.tft, S.pavlov, O(6), r); ok(m.a === 18 && m.b === 18, 'TFT and Pavlov cooperate without noise'); }
// 3. the tournament table: nice strategies beat nasty ones in a field with TFT, grim, ALLC and ALLD only when they meet each other
{ const t = D.tournament([S.tft, S.alld, S.allc, S.grim], O(200), 5, r), M = t.M; near(M[0][0], 3, 1e-9, 'TFT vs TFT per round'); near(M[1][2], 5, 1e-9, 'ALLD vs ALLC per round'); near(M[0][1], 199 / 200, 1e-9, 'TFT vs ALLD per round'); near(M[1][0], (5 + 199) / 200, 1e-9, 'ALLD vs TFT per round');
  ok(t.order[0] !== 1 && t.mean[0] > t.mean[1], 'TFT scores more than ALLD in this field'); }
{ const t = D.tournament(D.strategies(), O(200), 10, r); ok(t.mean[t.order[0]] > 2.4 && t.mean.every((v) => v > 1.5 && v < 4), 'default tournament averages are plausible'); }
// 4. noise: two TFT players fall into retaliation; exact long-run average (R + S + T + P) / 4 = 2.25
{ const tft = S.tft.mem1; near(D.longRun(tft, tft, D.AXELROD, 0.05).x, 2.25, 0.02, 'TFT vs TFT with noise: 2.25 per round');
  const gt = S.gtft.mem1, pv = S.pavlov.mem1; ok(D.longRun(gt, gt, D.AXELROD, 0.05).x > D.longRun(tft, tft, D.AXELROD, 0.05).x + 0.2, 'GTFT pairs earn more than TFT pairs under noise'); ok(D.longRun(pv, pv, D.AXELROD, 0.05).x > 2.6, 'Pavlov pairs recover from mistakes');
  near(D.longRun(tft, tft, D.AXELROD, 0).x, 3, 1e-9, 'without noise TFT vs TFT earns 3'); }
{ let a = 0; const N = 400; for (let i = 0; i < N; i++) a += D.play(S.tft, S.tft, O(200, 0.05), r).a; near(a / N / 200, 2.25, 0.2, 'simulated TFT vs TFT with noise'); }
// 5. exact finite-horizon values agree with simulation
{ const x = S.pavlov.mem1, y = S.random.mem1, ex = D.exactMem1(x, y, D.AXELROD, { rounds: 100, noise: 0.02 }); let a = 0; const N = 600; for (let i = 0; i < N; i++) a += D.play(S.pavlov, S.random, O(100, 0.02), r).a / 100; near(a / N, ex.x, 0.1, 'exact vs simulated Pavlov against random'); }
near(D.exactMem1(S.tft.mem1, S.alld.mem1, D.AXELROD, { rounds: 10, noise: 0 }).x, 0.9, 1e-12, 'exact TFT vs ALLD over 10 rounds');
// 6. shadow of the future: w* = (T - R) / (T - P) = 1/2 for 5, 3, 1, 0
near(D.criticalW(D.AXELROD), 0.5, 1e-15, 'critical continuation probability'); { const f = D.futureTotals(D.AXELROD, 0.5); near(f.tftTft, f.alldVsTft, 1e-12, 'at w* TFT cooperation and defecting against it tie'); const lo = D.futureTotals(D.AXELROD, 0.3), hi = D.futureTotals(D.AXELROD, 0.7); ok(lo.alldVsTft > lo.tftTft && hi.alldVsTft < hi.tftTft, 'defection pays below w*, cooperation above'); near(hi.meanRounds, 1 / 0.3, 1e-12, 'mean game length 1 / (1 - w)'); }
near(D.criticalW({ T: 7, R: 4, P: 2, S: 0 }), 3 / 5, 1e-15, 'critical w for T, R, P, S = 7, 4, 2, 0');
{ let tot = 0, rr = 0; const N = 20000; for (let i = 0; i < N; i++) { const m = D.play(S.allc, S.allc, O(1, 0, 0.8), r); rr += m.rounds; tot += m.a; } near(rr / N, 5, 0.15, 'mean number of rounds at w = 0.8'); }
{ // in a long random game TFT does better than ALLD against TFT only above w*
  const avg = (w, a, b) => { let s = 0; const N = 6000; for (let i = 0; i < N; i++) s += D.play(a, b, O(1, 0, w), r).a; return s / N; };
  ok(avg(0.7, S.alld, S.tft) < avg(0.7, S.tft, S.tft), 'w = 0.7: ALLD does worse against TFT than TFT does'); ok(avg(0.3, S.alld, S.tft) > avg(0.3, S.tft, S.tft), 'w = 0.3: ALLD does better'); }
// 7. zero-determinant extortion (Press and Dyson 2012): X - P = chi (Y - P) whatever Y does
{ const z = D.zdExtort(D.AXELROD, 3); ok(z && z.p[3] === 0 && z.p.every((v) => v >= 0 && v <= 1), 'extortion strategy is a valid probability vector'); near(z.p[0], 9 / 13, 1e-12, 'p1 = 9/13'); near(z.p[2], 7 / 13, 1e-12, 'p3 = 7/13');
  for (const q of [[0.9, 0.2, 0.7, 0.3], [0.1, 0.8, 0.4, 0.6], [0.5, 0.5, 0.5, 0.5], [1, 1, 1, 1]]) { const lr = D.longRun({ first: 1, p: z.p }, { first: 1, p: q }, D.AXELROD, 0); near(lr.x - 1, 3 * (lr.y - 1), 0.02, `extortion relation against ${q}`); ok(lr.x >= lr.y - 1e-9, 'the extortioner never earns less'); }
  ok(D.zdExtort(D.AXELROD, 0.5) === null, 'chi below 1 gives no extortion strategy'); }
// 8. backward induction: with a known last round the only equilibrium is to defect from round 1
{ for (const N of [2, 3, 5, 10]) { const L = D.ladder(N, D.AXELROD), eq = D.ladderEquilibria(L); ok(eq.length === 1 && eq[0][0] === 1 && eq[0][1] === 1, `N = ${N}: only (defect from round 1, defect from round 1)`); }
  const L = D.ladder(5, D.AXELROD); near(L[0][0], 5, 1e-12, 'both defect from round 1: 5 x 1 = 5'); near(L[5][5], 15, 1e-12, 'both cooperate to the end: 5 x 3 = 15'); ok(L[4][5] > L[5][5], 'defecting in the last round beats cooperating to the end (17 against 15)'); near(L[4][5], 12 + 5, 1e-12, 'defect only in round 5 against a cooperator: 4 x 3 + 5'); }
// 9. replicator dynamics
{ const M = [[3, 0], [5, 1]], tr = D.replicator(M, [0.9, 0.1], 100); ok(tr[100][1] > 0.99, 'always-defect takes over from always-cooperate'); near(tr[7].reduce((a, b) => a + b, 0), 1, 1e-12, 'shares add to 1');
  const M2 = [[3, 0, 3], [5, 1, 5], [3, 0.5, 3]]; ok(D.replicator(M2, [0.3, 0.3, 0.4], 3)[0].length === 3, 'three strategies'); }
// 10. Nowak and May (1992): a lone defector among cooperators at b = 1.9 builds a symmetric pattern; cooperators never die out at b = 1.9
{ const pay = { T: 1.9, R: 1, P: 0, S: 0 }; let g = D.newGrid(41, 'centre', r); ok(D.checkPay(pay, true) === null, 'weak payoffs allowed'); const shares = [];
  for (let i = 0; i < 40; i++) { g = D.spatialStep(g, pay); shares.push(D.coopShare(g)); if (i === 9) { const L = 41, at = (x, y) => g.cur[y * L + x]; let sym = true; for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) { const cx = x - 20, cy = y - 20; if (at(x, y) !== at(20 - cy, 20 + cx) || at(x, y) !== at(20 - cx, y)) sym = false; } ok(sym, 'pattern is symmetric under rotation and reflection'); } }
  ok(shares.every((s) => s > 0.05 && s < 0.995), `cooperators persist (${shares.slice(-3).map((v) => v.toFixed(2))})`); }
{ let g = D.newGrid(30, 'centre', r), all = D.newGrid(30, 'random', r, 0); for (let i = 0; i < 5; i++) all = D.spatialStep(all, { T: 3, R: 1, P: 0, S: 0 }); ok(D.coopShare(all) === 1, 'all cooperators stay cooperators'); for (let i = 0; i < 60; i++) g = D.spatialStep(g, { T: 2.5, R: 1, P: 0, S: 0 }); ok(D.coopShare(g) < 0.5, 'b = 2.5: defection spreads'); }
// 11. generosity
near(D.generosity(D.AXELROD), 1 / 3, 1e-12, 'GTFT generosity for 5, 3, 1, 0 is 1/3');
console.log(`iterated-dilemma: ${n} checks passed`);
