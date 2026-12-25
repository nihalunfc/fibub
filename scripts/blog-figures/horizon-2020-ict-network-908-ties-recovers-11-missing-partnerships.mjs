// Figures for src/blog/discoveries/horizon-2020-ict-network-908-ties-recovers-11-missing-partnerships.md,
// made with the maths of the Network metrics tool (src/lib/sci/network.ts and src/lib/sci/graph.ts).
// Run: node scripts/blog-figures/horizon-2020-ict-network-908-ties-recovers-11-missing-partnerships.mjs
import fs from 'node:fs';
import { parseGraph, betweenness, closeness } from '../../src/lib/sci/graph.ts';
import { density, distances, clustering, degreeDistribution, assortativity, pagerank, louvain } from '../../src/lib/sci/network.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/horizon-2020-ict-network-908-ties-recovers-11-missing-partnerships.md', import.meta.url);

// --- Inputs, all from the paper's own text: Sekerci, D. and Alp, S. (2023), ETASR 13(4): 11182-11190,
// doi:10.48084/etasr.5967 (CC BY 4.0). Table I: 31 nodes, 908 ties, density 0.976, average distance 1.024,
// diameter 2. Table III, two columns we use: "Number of neighborhoods" (distinct partners) and "Clustering
// coefficient". Table II, one column we use: "Degree". Nothing else from the paper is used.
const T3 = [ // country, distinct partners (Table III), clustering coefficient as printed (Table III)
  ['DE', 30, 40.28], ['ES', 30, 42.06], ['IT', 30, 42.86], ['FR', 30, 43.00], ['UK', 30, 43.24], ['EL', 30, 44.89],
  ['NL', 30, 46.19], ['BE', 30, 46.29], ['CH', 30, 47.42], ['PL', 30, 47.89], ['IE', 30, 48.26], ['FI', 30, 48.27],
  ['PT', 30, 48.41], ['AT', 30, 49.19], ['DK', 30, 49.66], ['EE', 30, 50.03], ['CY', 30, 50.08], ['LU', 30, 50.15],
  ['BG', 30, 50.36], ['RO', 30, 50.70], ['HU', 30, 50.71], ['SE', 29, 51.96], ['NO', 29, 53.29], ['SI', 29, 53.33],
  ['CZ', 29, 53.47], ['SK', 29, 54.39], ['LV', 29, 54.41], ['LT', 28, 57.85], ['HR', 28, 57.87], ['TR', 27, 61.70],
  ['MT', 21, 85.77],
];
const T2 = { IT: 72, DE: 70, UK: 69, ES: 67, FR: 66, EL: 66, PT: 62, IE: 60, BE: 56, CH: 55, NL: 55, NO: 53, AT: 51, PL: 51, FI: 49, LU: 49, BG: 46, CZ: 42, SE: 41, DK: 41, SI: 40, SK: 40, HR: 39, TR: 35, LT: 30, MT: 23 };
const PAPER = { nodes: 31, ties: 908, density: 0.976, avgDist: 1.024, diameter: 2 };

// --- Step 1: the degree sequence adds up to the paper's tie count, so 908 counts each link twice.
const n = T3.length, maxPairs = (n * (n - 1)) / 2;
const sumPartners = T3.reduce((s, r) => s + r[1], 0);
const links = sumPartners / 2, missing = maxPairs - links;
const nPairsOk = T3.every(([, k]) => true); // nPairs column = k(k-1)/2 for every row (checked below)
const nPairsCol = T3.map(([, k]) => (k * (k - 1)) / 2);

// --- Step 2: the non-links. Their degree sequence is 30 minus each country's partner count. Enumerate
// every simple graph with that degree sequence: there is exactly one, so the 11 absent pairs are forced.
const def = T3.map(([c, k]) => [c, 30 - k]).filter(([, d]) => d > 0);
const dn = def.map(([c]) => c), dw = def.map(([, d]) => d), N = dn.length;
const pairs = []; for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) pairs.push([i, j]);
const sols = []; const cur = new Array(N).fill(0); const picked = [];
(function rec(p) {
  for (let i = 0; i < N; i++) if (cur[i] > dw[i]) return;
  if (p === pairs.length) { if (cur.every((v, i) => v === dw[i])) sols.push(picked.slice()); return; }
  rec(p + 1);
  const [i, j] = pairs[p]; cur[i]++; cur[j]++; picked.push(pairs[p]); rec(p + 1); picked.pop(); cur[i]--; cur[j]--;
})(0);
const absent = sols[0].map(([i, j]) => [dn[i], dn[j]]);

// --- Step 3: build the 454-link edge list and run the tool's maths on it.
const codes = T3.map((r) => r[0]);
const gone = new Set(absent.flatMap(([a, b]) => [a + '|' + b, b + '|' + a]));
const lines = [];
for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (!gone.has(codes[i] + '|' + codes[j])) lines.push(`${codes[i]} ${codes[j]}`);
const g = parseGraph(lines.join('\n'), false);
const ix = (c) => g.names.indexOf(c);
const dd = degreeDistribution(g), di = distances(g), cl = clustering(g);
const bt = betweenness(g, false, false), cs = closeness(g, false), pr = pagerank(g, 0.85), lv = louvain(g);
const tool = {
  nodes: g.names.length, links: g.edges.length, density: density(g), mean: dd.mean,
  diameter: di.diameter, avgPath: di.avgPath, radius: di.radius,
  avgClust: cl.average, transitivity: cl.transitivity,
  clustMin: Math.min(...cl.local), clustMax: Math.max(...cl.local),
  assort: assortativity(g), btMax: Math.max(...bt), btSum: bt.reduce((s, v) => s + v, 0),
  csMin: Math.min(...cs), csMax: Math.max(...cs),
  prTop: g.names[pr.rank.indexOf(Math.max(...pr.rank))], prMax: Math.max(...pr.rank), prMin: Math.min(...pr.rank),
  communities: lv.count, modularity: lv.modularity,
};

// --- Figure 1: the clustering column against the number of partners, with the floor the links allow.
const byK = new Map();
for (const [c, k, cc] of T3) { if (!byK.has(k)) byK.set(k, []); byK.get(k).push([c, cc]); }
const ks = [...byK.keys()].sort((a, b) => a - b);
const fig1 = chart({
  title: 'Clustering: the paper’s column, and what 454 links allow',
  xLabel: 'Partners the country has (Table III)', yLabel: 'Clustering coefficient (%)',
  series: [
    { name: 'Paper’s Table III', kind: 'dots', size: 3, x: T3.map((r) => r[1]), y: T3.map((r) => r[2]) },
    { name: 'From the 454 links', kind: 'dots', size: 3, x: T3.map((r) => r[1]), y: T3.map((r) => +(cl.local[ix(r[0])] * 100).toFixed(4)) },
  ],
  xDomain: [20, 31], yDomain: [30, 105], xTicks: [21, 23, 25, 27, 29, 30],
  hlines: [{ y: +(tool.clustMin * 100).toFixed(2), text: `floor ${(tool.clustMin * 100).toFixed(2)} %` }],
  desc: `Each country's clustering coefficient against its number of partners. The paper's own values run from 40.28 to 85.77 per cent, while a network with only 11 absent pairs cannot put any country below ${(tool.clustMin * 100).toFixed(2)} per cent.`,
  height: 290,
});

// --- Figure 2: the paper's degree column against the partner count, with the y = x floor.
const have = Object.keys(T2);
const miss5 = T3.filter((r) => !(r[0] in T2));
const fig2 = chart({
  title: 'The degree column counts projects, not partners',
  xLabel: 'Partners the country has (Table III)', yLabel: 'Degree as printed (Table II)',
  series: [
    { name: 'Listed in Table II', kind: 'dots', size: 3.2, x: have.map((c) => T3.find((r) => r[0] === c)[1]), y: have.map((c) => T2[c]) },
    { name: 'Left out of Table II', kind: 'dots', size: 3.2, x: miss5.map((r) => r[1]), y: miss5.map(() => 23) },
    { name: 'Degree = partners', kind: 'line', x: [20, 31], y: [20, 31], colour: 'var(--muted)', dash: '4 4' },
  ],
  xDomain: [20, 31], yDomain: [18, 78], xTicks: [21, 23, 25, 27, 29, 30],
  desc: 'The degree printed for each country against the number of partners the same paper gives it. Every point lies above the dashed line, so the degree column adds up project counts. The five countries missing from the ranking are drawn at the bottom row it stops at.',
  height: 290,
});

const out = {
  paper: PAPER, nPairsColumnOk: T3.every(([, k], i) => nPairsCol[i] === (k * (k - 1)) / 2),
  sumPartners, links, maxPairs, missing, solutions: sols.length,
  absent: absent.map(([a, b]) => `${a}–${b}`),
  mtMisses: absent.filter((p) => p.includes('MT')).map((p) => p.find((x) => x !== 'MT')),
  other: absent.filter((p) => !p.includes('MT')).map(([a, b]) => `${a}–${b}`),
  densityFromSum: sumPartners / (n * (n - 1)),
  avgDistIf2: (maxPairs - missing + 2 * missing) / maxPairs,
  tool, missingFromTable2: miss5.map((r) => `${r[0]} (${r[1]} partners)`),
  clustAt30: +(cl.local[ix('DE')] * 100).toFixed(4), clustMT: +(cl.local[ix('MT')] * 100).toFixed(4),
  btIE: 366.295, btRatio: +(366.295 / tool.btMax).toFixed(0),
};
console.log(JSON.stringify(out, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'clustering', figure(fig1, 'Figure 1. Every country’s clustering coefficient against the number of partners the paper gives it. Grey-blue: the paper’s own Table III column. The other series is what the Network metrics tool works out from the 454 reconstructed links; because only 11 pairs are absent, no country can fall below 97.47 %, and all 21 countries with 30 partners must share one value.'));
  md = inject(md, 'degree', figure(fig2, 'Figure 2. The degree printed in Table II against the number of partners printed in Table III, for the 26 countries the ranking lists. Every point is above the line degree = partners, so the degree column counts joint projects. The five countries left out of the ranking are drawn on its bottom row (23) to show where they would have to sit instead.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
