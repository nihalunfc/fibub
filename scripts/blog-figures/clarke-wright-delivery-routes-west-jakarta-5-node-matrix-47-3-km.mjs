// Figures for src/blog/discoveries/clarke-wright-delivery-routes-west-jakarta-5-node-matrix-47-3-km.md, made with the maths of the
// Vehicle routing tool (src/lib/sci/vrp.ts: exact, heuristic, savings, routeLength).
// Run: node scripts/blog-figures/clarke-wright-delivery-routes-west-jakarta-5-node-matrix-47-3-km.mjs
import fs from 'node:fs';
import * as V from '../../src/lib/sci/vrp.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/clarke-wright-delivery-routes-west-jakarta-5-node-matrix-47-3-km.md', import.meta.url);

// Table 1 of Nurcahyo, Irawan and Kristanti (2023), E3S Web of Conferences 426: 01107, doi:10.1051/e3sconf/202342601107 (CC BY 4.0):
// distances in km between the depot A0 and four stops A1 to A4 in West Jakarta.
const d = [[0, 19, 15.7, 14.1, 17], [19, 0, 8.8, 6.3, 3.4], [15.7, 8.8, 0, 12.3, 13.1], [14.1, 6.3, 12.3, 0, 5.3], [17, 3.4, 13.1, 5.3, 0]];
// One vehicle, one unit of demand per stop, capacity large enough to hold all four (OUR ASSUMPTION: the paper prints no demands or capacity for this route).
const inst = { names: ['A0', 'A1', 'A2', 'A3', 'A4'], d, demand: [0, 1, 1, 1, 1], cap: 100, vehicles: 1 };
const ex = V.exact(inst), h = V.heuristic(inst);
const perms = (a) => (a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])));
const all = perms([1, 2, 3, 4]).map((p) => ({ p, len: V.routeLength(d, p) })).sort((a, b) => a.len - b.len);
const paperRoute = [2, 1, 4, 3]; // A0-A2-A1-A4-A3-A0, the paper's Table 3
const initial = [1, 2, 3, 4]; // A0-A1-A2-A3-A4-A0, the order the paper's Table 8 lists
const sum = (a) => +a.reduce((x, y) => x + y, 0).toFixed(1);
const T2 = [57.3, 53, 66.7, 81.6, 93.8, 120], T8 = [47.3, 47.7, 53.1, 67.5, 80.4, 113.5], T4 = [40.5, 72.1, 40.3, 67.5, 76.4, 77.7];
const out = {
  exact: ex.routes[0].join(''), exactLen: +ex.length.toFixed(1), improved: h.improved.routes[0].join(''), improvedLen: +h.improved.length.toFixed(1), savingsLen: +h.savings.length.toFixed(1), savingsRoute: h.savings.routes[0].join(''),
  paperRouteLen: +V.routeLength(d, paperRoute).toFixed(1), initialLen: +V.routeLength(d, initial).toFixed(1), orders: all.length, bestCount: all.filter((o) => Math.abs(o.len - all[0].len) < 1e-9).length,
  worst: +all[all.length - 1].len.toFixed(1), table: all.map((o) => o.p.join('') + ':' + o.len.toFixed(1)).join(' '),
  sums: { T2: sum(T2), T8: sum(T8), T4: sum(T4) }, saveVsT2: +(sum(T2) - sum(T4)).toFixed(1), saveVsT8: +(sum(T8) - sum(T4)).toFixed(1), perArea: +((sum(T2) - sum(T4)) / 6).toFixed(1),
  saveRealRoute: +(V.routeLength(d, initial) - ex.length).toFixed(1), pct: +(100 * (V.routeLength(d, initial) - ex.length) / V.routeLength(d, initial)).toFixed(1),
};
console.log(JSON.stringify(out));

const fig1 = chart({
  title: 'Length of every order of the four stops', xLabel: 'Order, shortest to longest (24 in all)', yLabel: 'Route length (km)',
  series: [{ name: '', noLegend: true, kind: 'dots', x: all.map((_, i) => i + 1), y: all.map((o) => o.len), size: 3.5 }],
  xDomain: [0, 25], yDomain: [40, 70], xTicks: [1, 5, 10, 15, 20, 24], hlines: [{ y: ex.length, text: 'optimum 47.3 km' }],
  desc: `Lengths of all 24 visiting orders of the four stops, from ${all[0].len.toFixed(1)} km up to ${all[all.length - 1].len.toFixed(1)} km. Only the order the paper chose, and its reverse, reaches ${ex.length.toFixed(1)} km.`,
});
const fig2 = chart({
  title: 'Totals over the six areas as printed (km)', xLabel: 'Table (0 Table 2 before, 1 Table 8 before, 2 after)', yLabel: 'Total distance (km)',
  series: [{ name: '', noLegend: true, kind: 'dots', x: [0, 1, 2], y: [sum(T2), sum(T8), sum(T4)], size: 5 }],
  xDomain: [-0.5, 2.5], yDomain: [300, 500], xTicks: [0, 1, 2],
  desc: `The before total is ${sum(T2)} km in one table and ${sum(T8)} km in another; the after total is ${sum(T4)} km. The saving is ${(sum(T2) - sum(T4)).toFixed(1)} km against the first and ${(sum(T8) - sum(T4)).toFixed(1)} km against the second.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'orders', figure(fig1, 'Figure 1. Length of all 24 orders of the four stops, from the vehicle routing tool\'s distance table. The dashed line is the shortest.'));
  md = inject(md, 'totals', figure(fig2, 'Figure 2. The three totals the paper prints for the six areas, summed from its own rows.'));
  fs.writeFileSync(ART, md);
}
