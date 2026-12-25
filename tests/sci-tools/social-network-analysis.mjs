// #749 Social network analysis: degree, in/out-degree, betweenness, closeness and eigenvector centrality,
// density, reciprocity and components checked against networkx 3.7 (directed and undirected) on the made-up
// friendship survey in src/tools/social-network-analysis/example.csv; Louvain modularity against the best of
// networkx's louvain_communities over 20 seeds, and the modularity function against networkx's.
import { readFileSync } from 'node:fs';
import { buildGraph, pairsFromRows, measures, modularity, betweenness, closeness, layout, drawNetwork, density, reciprocity } from '../../src/lib/sci/sna.ts';
import { svgPainter } from '../../src/lib/sci/plot.ts';
import { parseTable } from '../../src/lib/sci/num.ts';

const R = {"deg":{"Ava":0.2857142857142857,"Finn":0.38095238095238093,"Gita":0.23809523809523808,"Ben":0.2857142857142857,"Cara":0.3333333333333333,"Dev":0.3333333333333333,"Hugo":0.42857142857142855,"Uma":0.19047619047619047,"Ella":0.09523809523809523,"Iris":0.2857142857142857,"Omar":0.2857142857142857,"Lena":0.3333333333333333,"Jon":0.38095238095238093,"Nora":0.3333333333333333,"Milo":0.3333333333333333,"Sam":0.42857142857142855,"Kai":0.23809523809523808,"Vic":0.23809523809523808,"Pia":0.19047619047619047,"Tara":0.3333333333333333,"Quinn":0.3333333333333333,"Rosa":0.19047619047619047},"indeg":{"Ava":0.19047619047619047,"Finn":0.19047619047619047,"Gita":0.14285714285714285,"Ben":0.14285714285714285,"Cara":0.14285714285714285,"Dev":0.09523809523809523,"Hugo":0.2857142857142857,"Uma":0.19047619047619047,"Ella":0,"Iris":0.19047619047619047,"Omar":0.047619047619047616,"Lena":0.19047619047619047,"Jon":0.19047619047619047,"Nora":0.19047619047619047,"Milo":0.14285714285714285,"Sam":0.19047619047619047,"Kai":0.09523809523809523,"Vic":0.23809523809523808,"Pia":0.09523809523809523,"Tara":0.09523809523809523,"Quinn":0.14285714285714285,"Rosa":0.047619047619047616},"outdeg":{"Ava":0.09523809523809523,"Finn":0.19047619047619047,"Gita":0.09523809523809523,"Ben":0.14285714285714285,"Cara":0.19047619047619047,"Dev":0.23809523809523808,"Hugo":0.14285714285714285,"Uma":0,"Ella":0.09523809523809523,"Iris":0.09523809523809523,"Omar":0.23809523809523808,"Lena":0.14285714285714285,"Jon":0.19047619047619047,"Nora":0.14285714285714285,"Milo":0.19047619047619047,"Sam":0.23809523809523808,"Kai":0.14285714285714285,"Vic":0,"Pia":0.09523809523809523,"Tara":0.23809523809523808,"Quinn":0.19047619047619047,"Rosa":0.14285714285714285},"bt":{"Ava":0.011111111111111113,"Finn":0.08531746031746032,"Gita":0.00634920634920635,"Ben":0.011111111111111112,"Cara":0.0488095238095238,"Dev":0.011904761904761906,"Hugo":0.12142857142857143,"Uma":0,"Ella":0,"Iris":0.03412698412698413,"Omar":0.009523809523809523,"Lena":0.1011904761904762,"Jon":0.08888888888888889,"Nora":0.07777777777777778,"Milo":0.010714285714285714,"Sam":0.2373015873015873,"Kai":0.008333333333333335,"Vic":0,"Pia":0.029761904761904764,"Tara":0.11666666666666668,"Quinn":0.10396825396825396,"Rosa":0},"cl":{"Ava":0.2772657450076805,"Finn":0.3657548125633232,"Gita":0.3370681605975724,"Ben":0.2865079365079365,"Cara":0.3305860805860806,"Dev":0.2772657450076805,"Hugo":0.4523809523809524,"Uma":0.4429678848283499,"Ella":0,"Iris":0.2400793650793651,"Omar":0.16946778711484595,"Lena":0.1986863711001642,"Jon":0.2400793650793651,"Nora":0.2880952380952381,"Milo":0.19206349206349205,"Sam":0.32010582010582017,"Kai":0.21340388007054673,"Vic":0.3116883116883116,"Pia":0.2304761904761905,"Tara":0.1800595238095238,"Quinn":0.2400793650793651,"Rosa":0.140534262485482},"ev":{"Ava":0.3337271212564514,"Finn":0.35357259345144765,"Gita":0.39377692062414404,"Ben":0.3387573126040731,"Cara":0.4091347131033672,"Dev":0.23505728797002484,"Hugo":0.47251733085630787,"Uma":0.21881437570784704,"Ella":0,"Iris":0.0002416697913546127,"Omar":0.00008316239110342794,"Lena":0.00022112720128043974,"Jon":0.0002478307848808142,"Nora":0.00018130555748975714,"Milo":0.0001899933396428667,"Sam":0.0001928791921927545,"Kai":0.0001277698132089084,"Vic":0.0001601743301930321,"Pia":0.00010005349386404729,"Tara":0.00006811070537736608,"Quinn":0.00009787611998137597,"Rosa":0.000023437969169309496},"density":0.1471861471861472,"rec":0.35294117647058826,"strong":[12,7,1],"u":{"bt":{"Ava":0.024013605442176872,"Finn":0.12027364792070677,"Gita":0.006258392245787205,"Ben":0.003061224489795918,"Cara":0.03782813980292973,"Dev":0.034653536628326556,"Hugo":0.21203677197374676,"Uma":0.08752201735395013,"Ella":0.0043876439464674765,"Iris":0.004251700680272109,"Omar":0.028960849296983757,"Lena":0.1053021892517691,"Jon":0.10225230263045387,"Nora":0.03524202843530575,"Milo":0.004761904761904762,"Sam":0.42704428780059045,"Kai":0.003061224489795918,"Vic":0.05621708512464815,"Pia":0.011553287981859412,"Tara":0.06807649555548716,"Quinn":0.1280035689489471,"Rosa":0},"cl":{"Ava":0.3620689655172414,"Finn":0.45652173913043476,"Gita":0.3888888888888889,"Ben":0.35,"Cara":0.39622641509433965,"Dev":0.40384615384615385,"Hugo":0.5121951219512195,"Uma":0.4772727272727273,"Ella":0.3620689655172414,"Iris":0.3620689655172414,"Omar":0.39622641509433965,"Lena":0.4666666666666667,"Jon":0.4666666666666667,"Nora":0.40384615384615385,"Milo":0.3559322033898305,"Sam":0.6,"Kai":0.35,"Vic":0.4772727272727273,"Pia":0.45652173913043476,"Tara":0.4883720930232558,"Quinn":0.5121951219512195,"Rosa":0.44680851063829785},"ev":{"Ava":0.1298588559942648,"Finn":0.17340395671235354,"Gita":0.11202638750448003,"Ben":0.10364672808193842,"Cara":0.12558290679493705,"Dev":0.13682884442658744,"Hugo":0.18256330519973782,"Uma":0.15730199986808488,"Ella":0.057244038484747,"Iris":0.21648777516683093,"Omar":0.21411635796582895,"Lena":0.2714198950269845,"Jon":0.2713731823390006,"Nora":0.2138146502756933,"Milo":0.21082670008951024,"Sam":0.39129796393605226,"Kai":0.17725664498880123,"Vic":0.2560580738141871,"Pia":0.20480757200411523,"Tara":0.28772621236405527,"Quinn":0.28146893269144035,"Rosa":0.22290192211483298},"density":0.24242424242424243,"deg":{"Ava":0.2857142857142857,"Finn":0.2857142857142857,"Gita":0.19047619047619047,"Ben":0.19047619047619047,"Cara":0.23809523809523808,"Dev":0.23809523809523808,"Hugo":0.2857142857142857,"Uma":0.19047619047619047,"Ella":0.09523809523809523,"Iris":0.23809523809523808,"Omar":0.23809523809523808,"Lena":0.2857142857142857,"Jon":0.2857142857142857,"Nora":0.23809523809523808,"Milo":0.23809523809523808,"Sam":0.42857142857142855,"Kai":0.19047619047619047,"Vic":0.23809523809523808,"Pia":0.19047619047619047,"Tara":0.2857142857142857,"Quinn":0.2857142857142857,"Rosa":0.19047619047619047}},"louvain_best":0.5235969387755102};

export default async (check, h) => {
  const rows = parseTable(readFileSync(new URL('../../src/tools/social-network-analysis/example.csv', import.meta.url), 'utf8')).slice(1);
  const { pairs, nodes } = pairsFromRows(rows, 'names');
  const g = buildGraph(pairs, true, nodes), M = measures(g);
  const maxDiff = (key, ref) => Math.max(...M.rows.map((r) => Math.abs(r[key] - ref[r.name])));
  check('sna: 22 people, 68 ties from 20 name lists', g.names.length === 22 && g.m === 68 && nodes.length === 20);
  check('sna: degree, in-degree and out-degree centrality match networkx', maxDiff('degreeC', R.deg) < 1e-12 && maxDiff('inC', R.indeg) < 1e-12 && maxDiff('outC', R.outdeg) < 1e-12);
  check('sna: betweenness matches networkx (directed, normalised)', maxDiff('betweenness', R.bt) < 1e-12);
  check('sna: closeness matches networkx (incoming distances, Wasserman-Faust)', maxDiff('closeness', R.cl) < 1e-12);
  check('sna: eigenvector centrality matches networkx (max_iter 1000)', M.eigenConverged && maxDiff('eigenvector', R.ev) < 1e-12);
  check(`sna: density ${M.density.toFixed(4)} and reciprocity ${M.reciprocity.toFixed(4)} match networkx`, Math.abs(M.density - R.density) < 1e-15 && Math.abs(M.reciprocity - R.rec) < 1e-15);
  check('sna: strongly connected components 12, 7, 1 ... and one weak component', M.components.strong.slice(0, 3).map((c) => c.length).join() === R.strong.join() && M.components.weak.length === 1);
  check(`sna: Louvain finds ${M.communities} groups, modularity ${M.modularity.toFixed(4)} = networkx's best`, M.communities === 3 && Math.abs(M.modularity - R.louvain_best) < 1e-12);
  const first = ['Ava', 'Ben', 'Cara', 'Dev', 'Ella', 'Finn', 'Gita', 'Hugo', 'Iris', 'Jon', 'Kai', 'Lena', 'Milo', 'Nora', 'Omar', 'Pia', 'Quinn', 'Rosa', 'Sam', 'Tara', 'Uma', 'Vic'];
  check('sna: modularity of the three made-up classes matches networkx', Math.abs(modularity(g, g.names.map((n) => Math.floor(first.indexOf(n) / 7.34))) - 0.5235969387755102) < 1e-12);
  const u = buildGraph(pairs, false, nodes), MU = measures(u), du = (key, ref) => Math.max(...MU.rows.map((r) => Math.abs(r[key] - ref[r.name])));
  check('sna: undirected degree, betweenness, closeness, eigenvector and density match networkx', du('degreeC', R.u.deg) < 1e-12 && du('betweenness', R.u.bt) < 1e-12 && du('closeness', R.u.cl) < 1e-12 && du('eigenvector', R.u.ev) < 1e-12 && Math.abs(MU.density - R.u.density) < 1e-15 && u.m === 56);
  // Small checks: a directed path 0 → 1 → 2 → 3 (networkx: betweenness 0, 1/3, 1/3, 0; closeness 0, 1/3, 4/9, 1/2).
  const p = buildGraph([['0', '1'], ['1', '2'], ['2', '3']], true);
  const bp = betweenness(p), cp = closeness(p);
  check('sna: directed path betweenness and closeness', [0, 1 / 3, 1 / 3, 0].every((v, i) => Math.abs(bp[i] - v) < 1e-15) && [0, 1 / 3, 4 / 9, 1 / 2].every((v, i) => Math.abs(cp[i] - v) < 1e-15));
  const d = buildGraph([['a', 'b'], ['a', 'b'], ['a', 'a'], ['b', 'a']], true);
  check('sna: repeated ties counted once, self-ties dropped, mutual ties', d.m === 2 && d.duplicates === 1 && d.selfLoops === 1 && reciprocity(d) === 1 && density(d) === 1);
  const e = pairsFromRows([['x', 'y', 'z'], ['y', ''], ['', 'q']], 'edges');
  check('sna: edge list reads source and target only', e.pairs.length === 1 && e.pairs[0].join() === 'x,y' && e.nodes.join() === 'x,y');
  const pos = layout(g, 1), pos2 = layout(g, 1);
  check('sna: layout is seeded and fills the unit square', pos.every((q, i) => q[0] === pos2[i][0] && q[1] === pos2[i][1]) && Math.min(...pos.map((q) => q[0])) === 0 && Math.max(...pos.map((q) => q[1])) === 1);
  const P = svgPainter(600, 500);
  drawNetwork(P, { w: 600, h: 500, g, pos, rows: M.rows, ink: '#000', muted: '#555', line: '#999', labels: true });
  const svg = P.toString();
  check('sna: drawing has 22 nodes, 68 ties with arrowheads and names', (svg.match(/<circle/g) || []).length === 22 && (svg.match(/<polyline/g) || []).length === 68 && (svg.match(/<polygon/g) || []).length === 68 && svg.includes('>Omar<'));

  // --- Identities used in blog/discoveries/brt-stakeholder-network-closeness-betweenness-self-check
  // (Toding et al. 2026, ETASR 16(1), doi:10.48084/etasr.15430, CC BY 4.0). A published centrality table
  // over-determines itself: farness is fixed by degree when the diameter is 2, and the total of
  // unnormalised betweenness is (pairs at distance 2) + 2 x (pairs at distance 3).
  {
    const E = [['A', 'B'], ['A', 'C'], ['A', 'D'], ['A', 'E'], ['A', 'F'], ['A', 'G'], ['A', 'H'], ['A', 'I'], ['A', 'J'],
      ['B', 'C'], ['C', 'D'], ['D', 'E'], ['E', 'F'], ['F', 'G'], ['G', 'H'], ['H', 'I'], ['I', 'J'], ['J', 'B']];
    const g = buildGraph(E, false), n = g.names.length, scale = ((n - 1) * (n - 2)) / 2;
    const bt = betweenness(g), cl = closeness(g), deg = g.names.map((_, i) => g.out[i].length);
    h.near('sna: 10-node hub-and-ring density is 18/45', density(g), 18 / 45, 1e-12);
    check('sna: farness (n-1)/closeness equals 2(n-1) - degree at every node of a diameter-2 graph',
      g.names.every((_, i) => Math.abs((n - 1) / cl[i] - (2 * (n - 1) - deg[i])) < 1e-9));
    h.near('sna: unnormalised betweenness totals the 45 - 18 pairs at distance 2', bt.reduce((s, v) => s + v, 0) * scale, 45 - 18, 1e-9);
    h.near('sna: the hub brokers 22.5 of those 27 pairs', bt[g.names.indexOf('A')] * scale, 22.5, 1e-9);
    // A binary matrix of density p has standard deviation sqrt(p(1-p)) over its off-diagonal cells:
    // the three densities the paper prints give the three standard deviations it prints.
    const pairs = (20 * 19) / 2;
    const sd = (m) => Math.sqrt((m / pairs) * (1 - m / pairs));
    h.near('sna: density 56/190 gives a tie-matrix standard deviation of 0.4559', sd(56), 0.4559, 5e-5);
    h.near('sna: density 96/190 gives 0.5000', sd(96), 0.5, 5e-5);
    h.near('sna: density 112/190 gives 0.4919', sd(112), 0.4919, 5e-5);
  }
};
