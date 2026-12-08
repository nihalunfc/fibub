// Markov chains: checks against numpy / scipy (linalg.expm, solve, matrix_power, eig); reference numbers written by a scratch script.
import { readFileSync } from 'node:fs';
import { parseChain, classesOf, stationaryDistributions, absorption, passageTimes, exactPower, toF, expmGenerator, simulate, PRESETS, normaliseRows, MarkovError, qText, kemenyConstant, chainFromGraph } from '../../src/lib/sci/markov-chains.ts';
const REF = JSON.parse(readFileSync(new URL('./markov-chains.ref.json', import.meta.url), 'utf8'));
let fails = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const maxdiff = (A, B) => Math.max(...A.flat().map((x, i) => Math.abs(x - B.flat()[i])));
const preset = (id) => { const p = PRESETS.find((x) => x.id === id); return parseChain(p.states, p.matrix, p.continuous); };
const num = (q) => q.toNumber();
const wx = preset('weather');
{ const st = stationaryDistributions(wx, classesOf(wx)); check(st.length === 1 && maxdiff([st[0].pi.map(num)], [REF.weather.pi]) < 1e-14 && qText(st[0].pi[0]) === '21/46', `weather stationary 21/46, 13/46, 6/23 (${st[0].pi.map(qText)})`); }
check(maxdiff(toF(exactPower(wx.P, 5)), REF.weather.P5) < 1e-14, 'weather P^5');
check(maxdiff(toF(exactPower(wx.P, 50)), REF.weather.P50) < 1e-13, 'weather P^50 (exact fractions, then decimals)');
{ const m = passageTimes(wx); check(Math.abs(num(m[0][2]) - REF.weather.mfpt_to_Rainy[0]) < 1e-12 && Math.abs(num(m[1][2]) - REF.weather.mfpt_to_Rainy[1]) < 1e-12, 'weather mean first passage to Rainy'); check([0, 1, 2].every((j) => Math.abs(num(m[j][j]) - REF.weather.ret[j]) < 1e-12), 'weather mean return times = 1/π'); }
{ const g = preset('gambler'), cl = classesOf(g), ab = absorption(g, cl, stationaryDistributions(g, cl));
  check(cl.length === 3 && cl.filter((c) => c.closed).length === 2 && ab.transient.length === 4, "gambler's ruin: 2 absorbing states, 4 transient");
  check(maxdiff(ab.N.map((r) => r.map(num)), REF.gambler.N) < 1e-12 && maxdiff([ab.steps.map(num)], [REF.gambler.t]) < 1e-12 && maxdiff(ab.probs.map((r) => r.map(num)), REF.gambler.B) < 1e-12, "gambler's ruin N, steps, absorption probabilities"); }
{ const c = preset('cycle'), cl = classesOf(c); check(cl.length === 1 && cl[0].period === 2, 'cycle of 6 has period 2'); check(maxdiff(toF(exactPower(c.P, 7)), REF.cycle.P7) < 1e-15 && maxdiff(toF(exactPower(c.P, 8)), REF.cycle.P8) < 1e-15, 'cycle P^7 and P^8'); const st = stationaryDistributions(c, cl); check(st[0].pi.every((x) => qText(x) === '1/6'), 'cycle stationary is uniform 1/6'); }
{ const c = preset('pagerank'), st = stationaryDistributions(c, classesOf(c)); check(maxdiff([st[0].pi.map(num)], [REF.pagerank.pi]) < 1e-13, `PageRank stationary vs numpy eig`); }
{ const c = preset('queue'); for (const t of [0.5, 3, 40, 2000]) check(maxdiff(expmGenerator(toF(c.P), t), REF.queue['P_t=' + t.toFixed(1)]) < 1e-12, `expm(Qt) at t = ${t} vs scipy.linalg.expm`);
  const st = stationaryDistributions(c, classesOf(c)); check(maxdiff([st[0].pi.map(num)], [REF.queue.pi]) < 1e-14 && qText(st[0].pi[0]) === '16/31', 'queue stationary 16/31 ...');
  const m = passageTimes(c); check(maxdiff([[1, 2, 3, 4].map((i) => num(m[i][0]))], [REF.queue.mfpt_to_0]) < 1e-12, 'queue mean time to empty (generator)'); }
{ const R = parseChain('a,b,c,d,e', '0 1/2 1/4 0 1/4\n1/4 0 1/4 1/4 1/4\n0 0 0 1 0\n0 0 1 0 0\n0 0 0 0 1', false), cl = classesOf(R), ab = absorption(R, cl, stationaryDistributions(R, cl));
  check(cl.length === 3 && cl.some((c) => c.closed && c.period === 2) && cl.some((c) => c.states.length === 2 && !c.closed), 'reducible chain: a transient class, a period-2 closed class, one absorbing state');
  check(maxdiff(ab.N.map((r) => r.map(num)), REF.reducible.N) < 1e-13 && maxdiff(ab.probs.map((r) => r.map(num)), REF.reducible.B) < 1e-13 && maxdiff([ab.variance.map(num)], [REF.reducible.var]) < 1e-12, 'reducible chain: N, absorption into closed classes, variance of steps');
  const m = passageTimes(R); check(m[0][4] === null && m[2][0] === null && m[2][3] !== null, 'first passage is infinite when the target may never be reached'); }
// Edge cases
try { parseChain('', '1/2 1/3\n1/2 1/2', false); check(false, 'rows not summing to 1 rejected'); } catch (e) { check(e instanceof MarkovError && e.message.includes('adds to 5/6'), `rows not summing to 1 give a friendly message: ${e.message}`); }
check(normaliseRows('1 1\n1 3').split('\n')[1] === '1/4 3/4', 'normalise rows');
try { parseChain('', '-1 2\n0 0', true); check(false, 'generator rows must sum to 0'); } catch (e) { check(e instanceof MarkovError, 'generator with row sum ≠ 0 rejected'); }
{ const s1 = simulate(wx, 0, 200000, 7), s2 = simulate(wx, 0, 200000, 7); check(s1.path.every((v, i) => v === s2.path[i]) && Math.abs(s1.freq[0] - 21 / 46) < 0.01, `simulation is repeatable with a seed; frequencies near 21/46 (${s1.freq[0].toFixed(4)})`); }
// Kemeny's constant and chains from graphs (reference: numpy, K = trace(Z) - 1 with Z = (I - P + 1 pi)^-1, and the sum of 1/(1 - lambda) over the other eigenvalues)
const kem = (c) => { const st = stationaryDistributions(c, classesOf(c)); return kemenyConstant(c, st, passageTimes(c)); };
{ const K = kem(wx); check(qText(K) === '70/23' && Math.abs(K.toNumber() - 3.0434782608695645) < 1e-13, 'Kemeny constant of the weather chain = 70/23 (numpy trace and eigenvalue formulas)'); }
{ const g = chainFromGraph('A B\nB C\nC D\nD E\nE A\nA C'), c = parseChain(g.names.join(','), g.matrix, false), K = kem(c); check(qText(K) === '245/66' && Math.abs(K.toNumber() - 3.712121212121212) < 1e-13, 'Kemeny constant of a 5-cycle with one chord = 245/66 = 3.71212 (numpy; Kooij and Dubbeldam 2025)'); }
{ const g = chainFromGraph('A B 2\nB C 1\nC D 3'), c = parseChain(g.names.join(','), g.matrix, false), P = toF(c.P);
  check(maxdiff(P, [[0, 1, 0, 0], [2 / 3, 0, 1 / 3, 0], [0, 0.25, 0, 0.75], [0, 0, 1, 0]]) < 1e-15 && qText(kem(c)) === '9/2', 'weighted path graph: random-walk matrix and K = 9/2 (numpy 4.5)');
  const gl = chainFromGraph('A B 2\nB C 1\nC D 3', { lazy: true }), cl = parseChain(gl.names.join(','), gl.matrix, false);
  check(qText(kem(cl)) === '9' && classesOf(cl)[0].period === 1, 'lazy walk: K doubles to 9 and the chain becomes aperiodic'); }
{ const g = chainFromGraph('A -> B\nB -> C 2\nC -> A\nC -> B', { directed: true }), c = parseChain(g.names.join(','), g.matrix, false); check(g.matrix.split('\n')[2] === '1/2 1/2 0' && classesOf(c).length === 1, 'directed edges, "->" and weights read'); }
{ const g = chainFromGraph('# comment\nx y\ny x\nx x'), c = parseChain(g.names.join(','), g.matrix, false); check(g.matrix.split('\n')[0] === '1/3 2/3' && c.names.join() === 'x,y', 'duplicate edges add up, loops count once, comments skipped'); }
{ const q = PRESETS.find((x) => x.id === 'queue'), c = parseChain(q.states, q.matrix, true); check(Math.abs(kem(c).toNumber() - 2.3225806451612896) < 1e-13, 'Kemeny constant of the continuous-time queue = 2.32258 (numpy eigenvalues of Q)'); }
{ const g = parseChain('', '1 0\n0 1', false); check(kem(g) === null, 'Kemeny constant is undefined for a chain that is not irreducible (returns null)'); }
for (const [txt, want] of [['A B\nC', 'two node names'], ['A B -2', 'above 0'], ['A B x', 'not a number'], ['', 'Type the edges']]) { let m = ''; try { chainFromGraph(txt); } catch (e) { m = e.message; } check(m.includes(want), `graph input "${txt.replace('\n', ' / ')}" gives a friendly message`); }
{ let m = ''; try { chainFromGraph('A B', { directed: true }); } catch (e) { m = e.message; } check(m.includes('B has no edge leading out'), 'directed dead end is explained'); }
console.log(fails ? `${fails} of ${n} FAILED` : `${n}/${n} checks pass`);
process.exit(fails ? 1 : 0);
