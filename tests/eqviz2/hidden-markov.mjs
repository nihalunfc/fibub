// Checks for src/lib/sci/hidden-markov.ts (node tests/eqviz2/hidden-markov.mjs)
import assert from 'node:assert/strict';
import * as H from '../../src/lib/sci/hidden-markov.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m}: got ${a}, want ${b}`);
// 1. Wikipedia's Viterbi example: Healthy/Fever, observations normal, cold, dizzy -> Healthy, Healthy, Fever with probability 0.01512
const hf = { states: ['Healthy', 'Fever'], symbols: ['normal', 'cold', 'dizzy'], pi: [0.6, 0.4], A: [[0.7, 0.3], [0.4, 0.6]], B: [[0.5, 0.4, 0.1], [0.1, 0.3, 0.6]] };
{ const v = H.viterbi(hf, [0, 1, 2]); ok(v.path.join() === '0,0,1', `Viterbi path ${v.path}`); near(Math.exp(v.logp), 0.01512, 1e-12, 'Viterbi probability'); }
ok(JSON.stringify(H.PRESETS.fever.model) === JSON.stringify(hf), 'fever preset is the textbook model');
// 2. forward likelihood equals the sum over all paths, and the scaled log-likelihood equals log of it
{ for (const obs of [[0, 1, 2], [2, 2, 2, 0], [1, 0, 1, 0, 2]]) { const bf = H.bruteForce(hf, obs), f = H.forward(hf, obs); near(f.ll, Math.log(bf), 1e-12, `scaled forward vs brute force ${obs}`); near(H.forwardRaw(hf, obs).p, bf, 1e-15, 'raw forward'); } }
// 3. umbrella world (Russell and Norvig): P(rain on day 2 | umbrella, umbrella) = 0.883, day 1 filtered 0.818 (prior 0.5)
{ const w = H.PRESETS.weather.model, f = H.forward(w, [0, 0]); near(f.alpha[0][0], 0.818, 0.001, 'filtered day 1'); near(f.alpha[1][0], 0.883, 0.001, 'filtered day 2'); }
// 4. smoothing: posteriors sum to 1 at each step; the last posterior equals the filtered one; brute-force check of one smoothed value
{ const obs = [0, 1, 2, 2, 0], p = H.posteriors(hf, obs); ok(p.gamma.every((g) => Math.abs(g[0] + g[1] - 1) < 1e-12), 'posteriors sum to 1'); const f = H.forward(hf, obs); near(p.gamma[4][0], f.alpha[4][0], 1e-12, 'last smoothed = filtered');
  // P(state_2 = Fever | obs) by enumeration
  let num = 0, den = 0; const rec = (t, prev, pr, s2) => { if (t === obs.length) { den += pr; if (s2 === 1) num += pr; return; } for (let j = 0; j < 2; j++) rec(t + 1, j, pr * (t === 0 ? hf.pi[j] : hf.A[prev][j]) * hf.B[j][obs[t]], t === 2 ? j : s2); }; rec(0, 0, 1, -1); near(p.gamma[2][1], num / den, 1e-12, 'smoothed posterior by enumeration'); }
// 5. underflow: 2000 steps of the weather model: raw forward is exactly 0 and says where, the scaled log-likelihood is finite
{ const w = H.PRESETS.weather.model, s = H.simulate(w, 2000, 1), raw = H.forwardRaw(w, s.obs), f = H.forward(w, s.obs); ok(raw.p === 0 && raw.underflowAt > 100 && raw.underflowAt < 2000, `raw forward underflows at step ${raw.underflowAt}`); ok(Number.isFinite(f.ll) && f.ll < -700 && f.ll > -2000, `scaled log-likelihood ${f.ll.toFixed(1)}`); const v = H.viterbi(w, s.obs); ok(Number.isFinite(v.logp), 'Viterbi in log space is finite'); }
// 6. simulation: reproducible, states and symbols in range, long-run symbol frequencies near the stationary prediction (symmetric chain: umbrella 0.55)
{ const w = H.PRESETS.weather.model, a = H.simulate(w, 20000, 3), b = H.simulate(w, 20000, 3); ok(a.obs.join() === b.obs.join(), 'same seed, same sequence'); near(a.obs.filter((o) => o === 0).length / 20000, 0.55, 0.02, 'umbrella frequency'); }
// 7. Viterbi decoding beats chance: on simulated weather it recovers most states; smoothing marginals are at least as accurate per step
{ const w = H.PRESETS.weather.model, s = H.simulate(w, 600, 5), v = H.viterbi(w, s.obs), g = H.posteriors(w, s.obs).gamma; const accV = v.path.filter((x, i) => x === s.states[i]).length / 600, accG = g.filter((x, i) => (x[0] > 0.5 ? 0 : 1) === s.states[i]).length / 600; ok(accV > 0.75 && accG >= accV - 0.03, `Viterbi ${accV.toFixed(2)}, smoothing ${accG.toFixed(2)}`); }
// 8. Baum-Welch: the log-likelihood never decreases, rows stay stochastic, and it recovers a well-separated model
{ const w = { ...H.PRESETS.weather.model, A: [[0.9, 0.1], [0.1, 0.9]], B: [[0.95, 0.05], [0.1, 0.9]] }, s = H.simulate(w, 1500, 2), bw = H.baumWelch(H.randomModel(w, 1), s.obs, 200); ok(bw.lls.every((v, i) => i === 0 || v >= bw.lls[i - 1] - 1e-8), 'EM log-likelihood is non-decreasing'); const m = bw.model; ok(m.A.every((r) => Math.abs(r[0] + r[1] - 1) < 1e-9) && m.B.every((r) => Math.abs(r[0] + r[1] - 1) < 1e-9), 'rows sum to 1'); const mt = H.matchStates(m, w); near(m.B[mt.perm[0]][0], 0.95, 0.06, 'emission recovered'); near(m.A[mt.perm[0]][mt.perm[0]], 0.9, 0.05, 'stay probability recovered'); ok(bw.lls[bw.lls.length - 1] >= H.forward(w, s.obs).ll - 3, 'learned fit at least about as likely as the truth'); }
// 8b. a start that gives both states the same emissions gets stuck on a plateau far below the best fit
{ const w = { ...H.PRESETS.weather.model, A: [[0.9, 0.1], [0.1, 0.9]], B: [[0.95, 0.05], [0.1, 0.9]] }, s = H.simulate(w, 1500, 2), good = H.baumWelch(H.randomModel(w, 1), s.obs, 300), bad = H.baumWelch(H.randomModel(w, 4), s.obs, 300); ok(good.lls.at(-1) - bad.lls.at(-1) > 100, `start 4 stuck ${bad.lls.at(-1).toFixed(1)} vs start 1 ${good.lls.at(-1).toFixed(1)}`); }
// 9. local maxima and label switching: some starts end at different log-likelihoods; some come out with the states swapped
{ const w = H.PRESETS.die.model, s = H.simulate(w, 300, 3); const ends = []; let swapped = 0, swaps = 0; for (let k = 1; k <= 24; k++) { const bw = H.baumWelch(H.randomModel(w, k), s.obs, 150); ends.push(bw.lls[bw.lls.length - 1]); swaps++; if (H.matchStates(bw.model, w).swapped) swapped++; } const spread = Math.max(...ends) - Math.min(...ends); ok(spread > 0.5, `final log-likelihoods differ by ${spread.toFixed(2)} across 24 starts`); ok(swapped > 0 && swapped < swaps, `${swapped} of ${swaps} starts have the states in swapped order`); }
// 10. degenerate input: an impossible symbol gives a log-likelihood of -Infinity, not NaN
{ const m = { ...hf, B: [[1, 0, 0], [1, 0, 0]] }; const f = H.forward(m, [0, 1]); ok(f.ll === -Infinity, 'impossible data'); ok(H.normRows([[0, 0], [2, 2]]).join() === '0.5,0.5,0.5,0.5', 'zero row becomes uniform'); }
console.log('hidden-markov: all checks passed (' + n + ')');
