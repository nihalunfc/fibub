// Figures for src/blog/discoveries/tunnel-mav-planner-comparison-one-distance-behind-twelve-rows.md,
// made with the maths of the Path planning visualiser (src/lib/sci/pathplan.ts: A*, Dijkstra and RRT
// on an occupancy grid).
// Run: node scripts/blog-figures/tunnel-mav-planner-comparison-one-distance-behind-twelve-rows.mjs
import fs from 'node:fs';
import { makeGrid, astar, rrt } from '../../src/lib/sci/pathplan.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/tunnel-mav-planner-comparison-one-distance-behind-twelve-rows.md', import.meta.url);

// ---------------------------------------------------------------------------
// 1. Table 1 of the paper: mean speed (m/s) and completion time (s), twelve rows.
//    MATEC Web of Conferences 427, 02005 (2026), doi:10.1051/matecconf/202642702005 (CC BY 4.0).
//    Only these two columns plus the success and collision rates are used; nothing is copied.
const ROWS = [
  ['Easy, dynamic', 'A*', 61, 31, 2.71, 44.3], ['Easy, dynamic', 'RRT', 54, 37, 2.58, 46.5], ['Easy, dynamic', 'RRT*', 58, 34, 2.65, 45.3],
  ['Medium, dynamic', 'A*', 47, 43, 2.63, 45.6], ['Medium, dynamic', 'RRT', 38, 52, 2.44, 49.2], ['Medium, dynamic', 'RRT*', 42, 48, 2.52, 47.6],
  ['Hard, static', 'A*', 50, 40, 2.66, 45.1], ['Hard, static', 'RRT', 41, 49, 2.46, 48.8], ['Hard, static', 'RRT*', 45, 45, 2.54, 47.2],
  ['Hard, dynamic', 'A*', 38, 46, 2.68, 44.8], ['Hard, dynamic', 'RRT', 28, 55, 2.42, 49.6], ['Hard, dynamic', 'RRT*', 35, 49, 2.55, 47.1],
];
const dists = ROWS.map(([, , , , v, t]) => v * t);
// One unit in the last printed place of each column, carried through the product.
const budget = ROWS.map(([, , , , v, t]) => 0.005 * t + 0.05 * v);
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const D = mean(dists), SD = Math.sqrt(dists.reduce((a, b) => a + (b - D) ** 2, 0) / (dists.length - 1));

const fig1 = chart({
  title: 'Mean speed × completion time, for each of the paper’s twelve rows',
  xLabel: 'Row of the paper’s Table 1 (four maps × three planners)', yLabel: 'Implied flight distance (m)',
  xDomain: [0.5, 12.5], yDomain: [119.4, 120.6], xTicks: ROWS.map((_, i) => i + 1),
  series: [
    { name: 'Rounding budget', x: ROWS.map((_, i) => i + 1).concat(ROWS.map((_, i) => 12 - i)), y: budget.map((b) => 120 + b).concat(budget.map((b) => 120 - b).reverse()), kind: 'line', colour: 'var(--muted)', dash: '3 3' },
    { name: 'Speed × time', x: ROWS.map((_, i) => i + 1), y: dists, kind: 'dots' },
  ],
  hlines: [{ y: 120, text: '120.0 m (60 m out and 60 m back)' }],
  desc: 'All twelve rows of the paper’s Table 1 give a speed-times-time product within 0.11 m of 120 m, well inside the rounding budget of the two printed columns.',
});

// ---------------------------------------------------------------------------
// 2. The same tunnel, planned three ways with the tool's own maths.
//    Geometry from the paper's text: a 60 m straight tunnel, cross-sections 3.5 / 2.5 / 1.8 m,
//    A* on a 0.5 m occupancy grid, RRT step 0.5 m with 20 % goal bias.
//    The obstacle field (a blocked cross-section every 6 m with one free cell, alternately at each
//    wall) is OUR assumption: the paper does not print where its obstacles were.
const CELL = 0.5, LEN = 121; // 121 cells = 120 steps of 0.5 m = exactly 60 m
const widths = [['3.5 m (easy)', 7], ['2.5 m (medium)', 5], ['1.8 m (hard)', 3]];
function field(wc, spacing) {
  const g = makeGrid(LEN, wc); let k = 0;
  for (let x = spacing; x < LEN - 2; x += spacing) { k++; const gap = k % 2 ? 0 : wc - 1; for (let y = 0; y < wc; y++) if (y !== gap) g.wall[y * LEN + x] = 1; }
  return g;
}
const plan = widths.map(([label, wc]) => {
  const g = field(wc, 12), mid = Math.floor(wc / 2), s = [0, mid], t = [LEN - 1, mid];
  const oct = astar(g, s, t, true), four = astar(g, s, t, false), dij = astar(g, s, t, true, false);
  const sm = [], raw = [];
  for (let seed = 1; seed <= 40; seed++) { const r = rrt(g, s, t, { step: 1, iters: 400000, bias: 0.2, tol: 1, seed, smooth: true }); if (r.found) { sm.push(r.length * CELL); raw.push(r.rawLength * CELL); } }
  return { label, wc, oct: oct.length * CELL, octExp: oct.expanded, four: four.length * CELL, fourExp: four.expanded, dijExp: dij.expanded, smMean: mean(sm), smLo: Math.min(...sm), smHi: Math.max(...sm), rawMean: mean(raw), n: sm.length };
});
const xs = plan.map((p) => p.wc * CELL);
const fig2 = chart({
  title: 'One tunnel, four planners: the path lengths are not the same',
  xLabel: 'Tunnel cross-section (m)', yLabel: 'Path length, one way (m)',
  xDomain: [1.5, 3.8], xTicks: xs,
  series: [
    { name: 'A*, 4 directions', x: xs, y: plan.map((p) => p.four), kind: 'dots', colour: 'var(--ink)' },
    { name: 'RRT, unsmoothed', x: xs, y: plan.map((p) => p.rawMean), kind: 'dots', colour: 'var(--muted)' },
    { name: 'A*, 8 directions', x: xs, y: plan.map((p) => p.oct), kind: 'dots' },
    { name: 'RRT, shortcut-smoothed', x: xs, y: plan.map((p) => p.smMean), kind: 'dots', colour: 'var(--c-tools)' },
  ],
  hlines: [{ y: 60, text: 'the straight 60 m tunnel' }, { y: 62, text: 'the paper’s one printed path length, 62.0 m' }],
  desc: 'In each of the three tunnels the four planners return path lengths spread over several metres, with the unsmoothed RRT longest and the shortcut-smoothed RRT shortest.',
});

// ---------------------------------------------------------------------------
// 3. What the heuristic actually saves: cells expanded, A* against Dijkstra, in two obstacle fields.
function openField(Lm, wc) { const L = Lm * 2 + 1, g = makeGrid(L, wc), mid = Math.floor(wc / 2); for (let x = 12; x < L - 2; x += 12) g.wall[mid * L + x] = 1; return { g, L, mid }; }
function mazeField(Lm, wc) { const L = Lm * 2 + 1, g = makeGrid(L, wc); let k = 0; for (let x = 12; x < L - 2; x += 12) { k++; const gap = k % 2 ? 0 : wc - 1; for (let y = 0; y < wc; y++) if (y !== gap) g.wall[y * L + x] = 1; } return { g, L, mid: Math.floor(wc / 2) }; }
const LENGTHS = [10, 20, 30, 40, 60, 80, 120, 160, 240];
const scaling = { open: [], maze: [] };
for (const [kind, mk] of [['open', openField], ['maze', mazeField]]) for (const Lm of LENGTHS) {
  const { g, L, mid } = mk(Lm, 5);
  let freeN = 0; for (let i = 0; i < g.wall.length; i++) if (!g.wall[i]) freeN++;
  const a = astar(g, [0, mid], [L - 1, mid], true), d = astar(g, [0, mid], [L - 1, mid], true, false);
  scaling[kind].push({ Lm, freeN, a: a.expanded, d: d.expanded });
}
const slope = (rows, key) => {
  const x = rows.map((r) => Math.log(r.freeN)), y = rows.map((r) => Math.log(r[key]));
  const mx = mean(x), my = mean(y); let sxy = 0, sxx = 0;
  for (let i = 0; i < x.length; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2; }
  return sxy / sxx;
};
const slopes = { aOpen: slope(scaling.open, 'a'), dOpen: slope(scaling.open, 'd'), aMaze: slope(scaling.maze, 'a'), dMaze: slope(scaling.maze, 'd') };
const fig3 = chart({
  title: 'Cells the search opens, as the tunnel gets longer',
  xLabel: 'Tunnel length (m)', yLabel: 'A* cells opened ÷ Dijkstra cells opened',
  yDomain: [0, 1.05],
  series: [
    { name: 'Obstacles on the centre line', x: scaling.open.map((r) => r.Lm), y: scaling.open.map((r) => r.a / r.d), kind: 'line' },
    { name: 'Gaps alternating at the walls', x: scaling.maze.map((r) => r.Lm), y: scaling.maze.map((r) => r.a / r.d), kind: 'line', colour: 'var(--c-tools)' },
  ],
  hlines: [{ y: 1, text: 'no saving at all' }],
  desc: 'The share of Dijkstra’s work that A* still has to do settles near 0.36 when the obstacles sit on the centre line, but near 0.97 when the gaps alternate from wall to wall.',
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'distance', figure(fig1, 'Figure 1. Mean speed multiplied by completion time, for each of the twelve rows of the paper’s Table 1. The dashed band is one unit in the last printed place of each column, carried through the product. Every row lands on 120.0 m.'));
md = inject(md, 'lengths', figure(fig2, 'Figure 2. Path lengths from the Path planning visualiser’s own A*, Dijkstra and RRT, run on a 0.5 m occupancy grid built to the paper’s stated tunnel. The obstacle field is our assumption; the planner settings are the paper’s. RRT values are the mean over 40 seeds.'));
md = inject(md, 'expanded', figure(fig3, 'Figure 3. How much work the A* heuristic saves over Dijkstra on the same two maps, as the tunnel is made longer. The saving is a property of the map, not of the algorithm.'));
fs.writeFileSync(ART, md);

console.log('distance: mean', D.toFixed(4), 'sd', SD.toFixed(4), 'min', Math.min(...dists).toFixed(3), 'max', Math.max(...dists).toFixed(3));
console.log('worst deviation from 120 m:', Math.max(...dists.map((d) => Math.abs(d - 120))).toFixed(3), 'smallest budget', Math.min(...budget).toFixed(3));
for (const p of plan) console.log(p.label, 'A*8', p.oct.toFixed(4), '(exp', p.octExp + ')', 'A*4', p.four.toFixed(4), '(exp', p.fourExp + ')', 'Dijkstra exp', p.dijExp, 'RRT raw', p.rawMean.toFixed(4), 'RRT smoothed', p.smMean.toFixed(4), '[' + p.smLo.toFixed(3) + ',' + p.smHi.toFixed(3) + ']', 'n=' + p.n);
console.log('spread, medium tunnel:', (plan[1].rawMean / plan[1].smLo).toFixed(4), 'times');
console.log('slopes (log expanded vs log free cells):', JSON.stringify(Object.fromEntries(Object.entries(slopes).map(([k, v]) => [k, +v.toFixed(4)]))));
console.log('A*/Dijkstra ratio, longest run: open', (scaling.open.at(-1).a / scaling.open.at(-1).d).toFixed(4), 'maze', (scaling.maze.at(-1).a / scaling.maze.at(-1).d).toFixed(4));
console.log('round trip at 62.0 m one way:', (124 / 2.68).toFixed(2), 's for A* hard/dynamic (printed 44.8 s)');
console.log('RRT hard/dynamic implied time at the tool ratio', (plan[1].rawMean / plan[1].oct).toFixed(4), ':', (124 * (plan[1].rawMean / plan[1].oct) / 2.42).toFixed(1), 's (printed 49.6 s)');
