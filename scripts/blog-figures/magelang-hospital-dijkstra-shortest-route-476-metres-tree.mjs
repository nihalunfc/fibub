// Figures for src/blog/discoveries/magelang-hospital-dijkstra-shortest-route-476-metres-tree.md, made with the
// maths of the Graph algorithms tool (src/lib/sci/graph.ts: parseGraph, dijkstra, pathTo, kruskal, closeness).
// Run: node scripts/blog-figures/magelang-hospital-dijkstra-shortest-route-476-metres-tree.mjs
import fs from 'node:fs';
import * as G from '../../src/lib/sci/graph.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/magelang-hospital-dijkstra-shortest-route-476-metres-tree.md', import.meta.url);

// Inputs from the paper: Kurniawan, Widyanto and Sukmasetya (2024), E3S Web of Conferences 500: 01004,
// doi:10.1051/e3sconf/202450001004 (CC BY 4.0). The six road lengths stated in its text, in kilometres,
// and its reported route A → B → E → H totalling 0.476 km. Node A is the start, H the hospital.
const EDGES = [['A', 'B', 0.133], ['B', 'C', 0.182], ['C', 'D', 0.183], ['D', 'E', 0.082], ['B', 'E', 0.245], ['E', 'H', 0.098]];
const text = (edges) => edges.map((e) => e.join(' ')).join('\n');
const g = G.parseGraph(text(EDGES), false);
const S = g.names.indexOf('A'), T = g.names.indexOf('H');
const p = G.dijkstra(g, S);
const mst = G.kruskal(g);
const name = (i) => g.names[i];

// The two routes from A to H that the printed roads allow.
const viaBE = ['A', 'B', 'E', 'H'], viaCD = ['A', 'B', 'C', 'D', 'E', 'H'];
const w = Object.fromEntries(EDGES.map(([u, v, x]) => [`${u}${v}`, x]).concat(EDGES.map(([u, v, x]) => [`${v}${u}`, x])));
const cum = (route) => route.reduce((a, n, i) => (i ? [...a, +(a[i - 1] + w[route[i - 1] + n]).toFixed(3)] : [0]), []);
const cBE = cum(viaBE), cCD = cum(viaCD);

const fig1 = chart({
  title: 'The only two routes the printed roads allow', xLabel: 'Roads travelled', yLabel: 'Distance from the start (km)',
  series: [
    { name: 'A – B – E – H (0.476 km)', kind: 'step', x: cBE.map((_, i) => i), y: cBE },
    { name: 'A – B – C – D – E – H (0.678 km)', kind: 'step', x: cCD.map((_, i) => i), y: cCD },
  ],
  xDomain: [0, 5], yDomain: [0, 0.72], xTicks: [0, 1, 2, 3, 4, 5], height: 270,
  desc: 'Cumulative distance along the two possible routes from the start to the hospital. The published route reaches the hospital after three roads and 0.476 km; the only alternative takes five roads and 0.678 km.',
});

// How long the B-E link would have to be before the route changes.
const scan = Array.from({ length: 61 }, (_, i) => +(i * 0.01).toFixed(2));
const best = scan.map((x) => {
  const gg = G.parseGraph(text(EDGES.map((e) => (e[0] === 'B' && e[1] === 'E' ? ['B', 'E', x] : e))), false);
  return +G.dijkstra(gg, gg.names.indexOf('A')).dist[gg.names.indexOf('H')].toFixed(4);
});
const fig2 = chart({
  title: 'Where the answer would change', xLabel: 'Length of the B–E road (km)', yLabel: 'Shortest distance A to H (km)',
  series: [{ name: '', noLegend: true, kind: 'line', x: scan, y: best }],
  xDomain: [0, 0.6], yDomain: [0.2, 0.72],
  vlines: [{ x: 0.245, text: 'as published', left: true }, { x: 0.447, text: 'route switches' }],
  hlines: [{ y: 0.678, text: 'the long way round' }], height: 280,
  desc: 'The shortest distance from the start to the hospital as the length of the direct B to E road is varied. It rises with that road until 0.447 km, after which the five-road route takes over and the answer stops changing.',
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'routes', figure(fig1, 'Figure 1. Cumulative distance along the two routes the printed road lengths allow. The published route reaches the hospital after three roads and 0.476 km; the only alternative needs five roads and 0.678 km, 42.4 % further.'));
md = inject(md, 'switch', figure(fig2, 'Figure 2. How far the answer is from changing. Lengthening the direct B–E road moves the shortest distance up along the sloping line until 0.447 km, where the five-road route takes over. The published 0.245 km sits 0.202 km inside that margin.'));
fs.writeFileSync(ART, md);

console.log('nodes', g.names.join(' '), '| edges', g.edges.length, '| total road', g.edges.reduce((a, e) => a + e.w, 0).toFixed(3));
g.names.forEach((n, i) => console.log(' label', n, p.dist[i].toFixed(3), 'via', p.prev[i] >= 0 ? name(p.prev[i]) : '-', G.pathTo(p, S, i).map(name).join(' → ')));
console.log('shortest A->H', p.dist[T].toFixed(3), G.pathTo(p, S, T).map(name).join(' → '));
console.log('long way', cCD.at(-1), 'ratio', (cCD.at(-1) / p.dist[T]).toFixed(4));
console.log('MST', mst.total.toFixed(3), mst.edges.map((e) => `${name(e.u)}-${name(e.v)}:${e.w}`).join(' '));
let spt = 0; g.names.forEach((_, i) => { if (p.prevEdge[i] >= 0) spt += g.edges[p.prevEdge[i]].w; });
console.log('shortest-path tree weight', spt.toFixed(3));
console.log('switch point for B-E:', scan.find((x, i) => best[i] >= 0.678 - 1e-9), '(exactly 0.678 - 0.231 =', (0.678 - 0.231).toFixed(3) + ')');
const g2 = G.parseGraph(text(EDGES.map((e) => (e[0] === 'E' && e[1] === 'H' ? ['E', 'H', 0.98] : e))), false);
const p2 = G.dijkstra(g2, g2.names.indexOf('A'));
console.log('with E-H = 0.98 km:', G.pathTo(p2, g2.names.indexOf('A'), g2.names.indexOf('H')).map((i) => g2.names[i]).join(' → '), p2.dist[g2.names.indexOf('H')].toFixed(3));
console.log('mean printed road', (g.edges.reduce((a, e) => a + e.w, 0) / g.edges.length).toFixed(4), 'two of them', (2 * g.edges.reduce((a, e) => a + e.w, 0) / g.edges.length).toFixed(4));
console.log('closeness', G.closeness(g).map((x, i) => `${name(i)}:${x.toFixed(3)}`).join(' '));
console.log('fig sizes', fig1.length, fig2.length);
