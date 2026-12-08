// Checks for src/lib/sci/reinforcement-learning.ts: the AIMA 4x3 utilities (Russell and Norvig, Artificial Intelligence: A Modern Approach,
// fig. 17.3), cliff walking (Sutton and Barto, example 6.6), Lai-Robbins bound and the bandit regret behaviour. Run: node tests/eqviz2/reinforcement-learning.mjs
import assert from 'node:assert/strict';
import * as R from '../../src/lib/sci/reinforcement-learning.ts';
let fails = 0; const ok = (c, m) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${m}`); if (!c) fails++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m} (got ${a}, want ${b})`);
// 1 AIMA 4x3 world, r = -0.04, gamma = 1, slip 0.2. AIMA's U(s) includes the reward of the cell you stand on, ours does not: U = V - 0.04
const aima = R.build({ rows: ['...G', '.#.X', 'S...'], stepR: -0.04, goalR: 1, pitR: -1, cliffR: -100, slip: 0.2, gamma: 1 });
const vi = R.valueIteration(aima);
ok(vi.converged && vi.iterations < 100, `AIMA value iteration converges (${vi.iterations} sweeps)`);
const U = (x, y) => vi.V[y * 4 + x] - 0.04;
for (const [x, y, want] of [[0, 2, 0.705], [1, 2, 0.655], [2, 2, 0.611], [3, 2, 0.388], [0, 1, 0.762], [2, 1, 0.660], [0, 0, 0.812], [1, 0, 0.868], [2, 0, 0.918]]) near(U(x, y), want, 0.0011, `AIMA utility at (${x},${y})`);
// 2 AIMA optimal policy: up from the start, then right along the top; at (2,1) go up, at (3,2) go left (away from the pit)
const pol = Array.from({ length: aima.S }, (_, s) => R.bestAction(aima, vi.V, s));
ok(pol[8] === 0 && pol[4] === 0 && pol[0] === 1 && pol[1] === 1 && pol[2] === 1 && pol[6] === 0 && pol[11] === 3, 'AIMA optimal policy: up, up, then right along the top; left at (3,2) (away from the pit)');
// 3 policy iteration reaches the same values
const pi = R.policyIteration(aima);
let dmax = 0; for (let s = 0; s < aima.S; s++) dmax = Math.max(dmax, Math.abs(pi.V[s] - vi.V[s]));
ok(dmax < 1e-6 && pi.iterations <= 10, `policy iteration agrees with value iteration (max difference ${dmax.toExponential(1)}, ${pi.iterations} rounds)`);
// 4 cliff walking: optimal return -13 (1 up, 11 right, 1 down)
const cliffRows = ['............', '............', '............', 'SCCCCCCCCCCG'];
const cliff = R.build({ rows: cliffRows, stepR: -1, goalR: -1, pitR: -100, cliffR: -100, slip: 0, gamma: 1 });
const cv = R.valueIteration(cliff);
near(cv.V[cliff.start], -13, 1e-9, 'cliff walking optimal value from the start is -13');
const cpol = Array.from({ length: cliff.S }, (_, s) => R.bestAction(cliff, cv.V, s));
near(R.sampleLen(R.greedyPath(cliff, cpol).path), 13, 0, 'optimal cliff path has 13 steps');
// 5 Q-learning learns the cliff-edge path, SARSA a longer, safer one (Sutton and Barto example 6.6)
const q = new R.Agent(cliff, 'q', 0.1, 0.1, R.rng(7)); q.runEpisodes(5000);
const sa = new R.Agent(cliff, 'sarsa', 0.1, 0.1, R.rng(7)); sa.runEpisodes(5000);
const gq = R.greedyPath(cliff, q.policy()), gs = R.greedyPath(cliff, sa.policy());
ok(gq.ended && R.sampleLen(gq.path) === 13, `Q-learning greedy path is the 13-step cliff-edge path (${R.sampleLen(gq.path)})`);
ok(gs.ended && R.sampleLen(gs.path) > 13, `SARSA greedy path is longer and safer (${R.sampleLen(gs.path)} steps)`);
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
ok(mean(sa.returns.slice(-500)) > mean(q.returns.slice(-500)), `during learning SARSA earns more than Q-learning (${mean(sa.returns.slice(-500)).toFixed(1)} vs ${mean(q.returns.slice(-500)).toFixed(1)})`);
// 6 broken: gamma = 1 with no end state never settles; gamma < 1 does
const noEnd = R.build({ rows: ['....', '.S..', '....'], stepR: 1, goalR: 0, pitR: 0, cliffR: 0, slip: 0, gamma: 1 });
const gr = R.growthPerSweep(noEnd, 500);
ok(gr.delta > 0.99 && gr.maxAbs > 499, `gamma = 1, no end state: values grow by ${gr.delta.toFixed(2)} every sweep (max ${gr.maxAbs})`);
const noEnd9 = R.build({ rows: ['....', '.S..', '....'], stepR: 1, goalR: 0, pitR: 0, cliffR: 0, slip: 0, gamma: 0.9 });
near(R.valueIteration(noEnd9).V[5], 10, 1e-6, 'gamma = 0.9, reward 1 per step forever: value = 1/(1 - 0.9) = 10');
// 7 bandits
near(R.klBern(0.5, 0.25), 0.5 * Math.log(2) + 0.5 * Math.log(0.5 / 0.75), 1e-12, 'Bernoulli KL(0.5 || 0.25)');
near(R.laiRobbins([0.4, 0.6]), 0.2 / R.klBern(0.4, 0.6), 1e-12, 'Lai-Robbins constant for two arms');
const means = [0.3, 0.7];
const gre = R.avgRegret('greedy', means, 5000, 40, 3), ucb = R.avgRegret('ucb1', means, 5000, 40, 3), th = R.avgRegret('thompson', means, 5000, 40, 3), eg = R.avgRegret('egreedy', means, 5000, 40, 3, 0.1);
ok(ucb.regret[4999] < eg.regret[4999] && th.regret[4999] < eg.regret[4999], `UCB1 (${ucb.regret[4999].toFixed(1)}) and Thompson (${th.regret[4999].toFixed(1)}) beat epsilon 0.1 (${eg.regret[4999].toFixed(1)})`);
near(eg.regret[4999] / eg.regret[999], 5, 1.2, 'epsilon-greedy regret grows linearly (x5 from t=1000 to 5000)');
ok(ucb.regret[4999] / ucb.regret[499] < 2.6 && th.regret[4999] / th.regret[499] < 2.6, `UCB1 and Thompson regret grow like log t (ratio t=5000 over t=500: ${(ucb.regret[4999] / ucb.regret[499]).toFixed(2)}, ${(th.regret[4999] / th.regret[499]).toFixed(2)})`);
ok(gre.regret[4999] > 5 * th.regret[4999], `pure greedy locks onto a bad arm in some runs and its regret is far larger (${gre.regret[4999].toFixed(0)} vs ${th.regret[4999].toFixed(1)})`);
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
