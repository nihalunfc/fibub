// #583 transportation and assignment solver: src/lib/sci/transport.ts against scipy 1.x (optimize.linprog with HiGHS
// for transportation optima, optimize.linear_sum_assignment for assignment). The reference numbers below came from
// scipy on the made-up examples; the northwest-corner start (2145) was also worked by hand. During the build the lib
// was compared with scipy on 150 random transportation problems (balanced, unbalanced, degenerate, forbidden routes,
// minimise and maximise; all three starting methods) and 150 random assignment tables (square and rectangular,
// forbidden pairs, min and max): 1110 checks, all equal.
import * as T from '../../src/lib/sci/transport.ts';

export default async (check) => {
  const c = [[12, 18, 25, 9], [22, 14, 16, 28], [15, 27, 11, 19]], s = [40, 55, 45], d = [30, 35, 40, 35];
  const nw = T.solveTransport(c, s, d, 'nw'), lc = T.solveTransport(c, s, d, 'least'), vg = T.solveTransport(c, s, d, 'vogel');
  check('transport: starting costs NW 2145 (by hand), least cost 1820, Vogel 1780', nw.startValue === 2145 && lc.startValue === 1820 && vg.startValue === 1780);
  check('transport: every method reaches the optimum 1780 (scipy linprog)', [nw, lc, vg].every((r) => r.value === 1780 && r.end.optimal));
  check('transport: optimal plan as scipy: F1→W1 5, F1→W4 35, F2→W2 35, F2→W3 20, F3→W1 25, F3→W3 20', JSON.stringify(vg.end.x) === '[[5,0,0,35],[0,35,20,0],[25,0,20,0]]');
  check('transport: MODI needs 2 steps from NW, 1 from least cost, 0 from Vogel', nw.end.steps.length === 2 && lc.end.steps.length === 1 && vg.end.steps.length === 0);
  { const st = nw.end.steps[0]; check('transport: each MODI step lowers the cost by |reduced cost| × θ', nw.end.steps.every((x, k) => Math.abs((k ? nw.end.steps[k - 1].cost : nw.start.cost) - x.cost + x.delta * x.theta) < 1e-9) && st.loop.length % 2 === 0 && st.loop.length >= 4); }
  { const { u, v } = T.potentials(vg.problem.cost, vg.end.basis);
    check('transport: at the optimum c = u + v on basic routes and c − u − v ≥ 0 elsewhere', vg.end.basis.every(([i, j]) => Math.abs(c[i][j] - u[i] - v[j]) < 1e-9) && c.every((r, i) => r.every((x, j) => x - u[i] - v[j] > -1e-9))); }
  { const r = T.solveTransport(c, [40, 55, 60], d, 'vogel');
    check('transport: unbalanced (supply 155 > demand 140): dummy destination of 15, optimum 1705 (scipy)', r.problem.dummy === 'destination' && r.problem.demand[4] === 15 && r.value === 1705); }
  { const r = T.solveTransport(c, s, [30, 35, 40, 50], 'nw');
    check('transport: short supply adds a dummy source', r.problem.dummy === 'source' && r.problem.supply[3] === 15 && r.end.optimal); }
  { const r = T.solveTransport([[1, null], [null, 1]], [5, 5], [5, 5], 'vogel'), bad = T.solveTransport([[1, null], [null, 1]], [10, 0], [5, 5], 'nw');
    check('transport: forbidden routes are avoided, and flagged when unavoidable', r.value === 10 && !r.usesForbidden && bad.usesForbidden); }
  { const r = T.solveTransport([[4, 6], [5, 3]], [10, 10], [10, 10], 'nw', true);
    check('transport: maximise profit [[4,6],[5,3]] → 110 (6×10 + 5×10)', r.value === 110); }
  { const r = T.solveTransport([[3, 1], [2, 4]], [5, 5], [5, 5], 'nw');
    check('transport: degenerate start (row and column used up together) keeps a full basis', r.start.basis.length === 3 && r.value === 15); }
  const a = [[14, 22, 9, 17], [18, 11, 20, 15], [10, 16, 13, 21], [19, 12, 17, 8]];
  { const h = T.hungarian(a); check('assignment: minimum 38: Asha→3, Ben→2, Chen→1, Dara→4 (scipy linear_sum_assignment)', h.total === 38 && h.rowTo.join() === '2,1,0,3'); }
  { const h = T.hungarian(a, true); check('assignment: maximum 82 (scipy, maximize=True)', h.total === 82 && h.rowTo.join() === '1,2,3,0'); }
  { const h = T.hungarian([[4, 1, 3], [2, 0, 5]]), w = T.hungarian([[4, 2], [1, 0], [3, 5]]);
    check('assignment: rectangular tables (more columns: 3; more rows: one row left out)', h.total === 3 && w.total === 3 && w.rowTo.filter((j) => j < 0).length === 1); }
  { const h = T.hungarian([[1, null], [null, 1]]); check('assignment: forbidden pairs avoided', h.total === 2 && !h.forbidden); }
  check('assignment: reading cells: numbers, x and - for not allowed, junk rejected', T.readCost(' 12.5 ') === 12.5 && T.readCost('x') === null && T.readCost('-') === null && T.readCost('M') === null && T.readCost('abc') === undefined && T.readCost('−3') === -3);
  check('transport: mismatched supply count is refused', (() => { try { T.solveTransport([[1, 2]], [1, 2], [1, 2]); return false; } catch (e) { return /one supply per row/.test(e.message); } })());
  // New with the ETASR 2026 cost-supply-method article (doi:10.48084/etasr.16468): its printed 4 x 5 example N32.
  { const c = [[4, 4, 9, 10, 13], [7, 9, 8, 10, 4], [9, 3, 7, 10, 6], [11, 4, 10, 6, 9]], s = [100, 90, 80, 70], d = [60, 40, 90, 70, 80];
    const nw = T.solveTransport(c, s, d, 'nw'), lc = T.solveTransport(c, s, d, 'least'), vg = T.solveTransport(c, s, d, 'vogel');
    check('transport: paper N32 starts NW 2510, least cost 1820, Vogel 1820; all reach 1780', nw.startValue === 2510 && lc.startValue === 1820 && vg.startValue === 1820 && [nw, lc, vg].every((r) => r.value === 1780));
    check('transport: paper N32 MODI steps 5, 1, 1 and the allocation of its Table VI', nw.end.steps.length === 5 && lc.end.steps.length === 1 && vg.end.steps.length === 1 && JSON.stringify(vg.end.x) === '[[60,40,0,0,0],[0,0,10,0,80],[0,0,80,0,0],[0,0,0,70,0]]');
    const { u, v } = T.potentials(vg.problem.cost, vg.end.basis), basic = new Set(vg.end.basis.map(([i, j]) => i + ',' + j));
    check('transport: paper N32 reduced cost of S2-D4 is 0 off the basis (a tied optimum)', !basic.has('1,3') && Math.abs(c[1][3] - u[1] - v[3]) < 1e-9);
    check('transport: the paper\'s printed sum (4x60)+(4x40)+(8x10)+(7x80)+(6x70) is 1460, 320 short of 1780', 4 * 60 + 4 * 40 + 8 * 10 + 7 * 80 + 6 * 70 === 1460 && 1780 - 1460 === 4 * 80); }
  // New with the E3S 2023 profit-maximisation article (doi:10.1051/e3sconf/202343001267): its two examples.
  { const p1 = [[12, 15, 6, 25], [8, 7, 10, 15], [12, 6, 10, 20]], s1 = [200, 500, 300], d1 = [180, 320, 100, 400];
    const nw = T.solveTransport(p1, s1, d1, 'nw', true), lc = T.solveTransport(p1, s1, d1, 'least', true), vg = T.solveTransport(p1, s1, d1, 'vogel', true);
    check('transport: paper example 1 (maximise) starts NW 13060, least cost 14080, Vogel 14080', nw.startValue === 13060 && lc.startValue === 14080 && vg.startValue === 14080);
    check('transport: paper example 1 optimum 14080 from every start, 3 MODI steps from NW', [nw, lc, vg].every((r) => r.value === 14080) && nw.end.steps.length === 3 && lc.end.steps.length === 0 && vg.end.steps.length === 0);
    check('transport: paper example 1 lowest-profit feasible plan is 10380, so the printed 10720 is no plan of the NW rule', T.solveTransport(p1, s1, d1, 'vogel').value === 10380);
    // Example 2 in the paper's own loss matrix (34 - profit in paise, dummy plant of 150 kg at a loss of 34).
    const l2 = [[7, 9, 6, 7], [2, 5, 1, 3], [4, 6, 0, 5], [34, 34, 34, 34]], s2 = [300, 200, 500, 150], d2 = [400, 250, 350, 150];
    const n2 = T.solveTransport(l2, s2, d2, 'nw'), v2 = T.solveTransport(l2, s2, d2, 'vogel'), c2 = T.solveTransport(l2, s2, d2, 'least');
    const rupees = (loss) => (34 * 1150 - loss) / 100;
    check('transport: paper example 2 optimum is Rs 307.00 and Vogel starts there (printed 306.5)', [n2, v2, c2].every((r) => rupees(r.value) === 307) && rupees(v2.startValue) === 307 && rupees(c2.startValue) === 307);
    check('transport: paper example 2 north-west start is Rs 303.00, improved in 3 steps', rupees(n2.startValue) === 303 && n2.end.steps.length === 3);
    check('transport: paper example 2 has a tied optimum, and the two starts end on different plans', v2.ties && JSON.stringify(v2.end.x) !== JSON.stringify(n2.end.x)); }
};
