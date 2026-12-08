// Checks for src/lib/sci/graph-spectra.ts (node tests/eqviz2/graph-spectra.mjs)
import assert from 'node:assert/strict';
import * as G from '../../src/lib/sci/graph-spectra.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${m}: got ${a}, want ${b}`);
const rep = (vals, x) => vals.filter((v) => Math.abs(v - x) < 1e-8).length;

// 1. Path P7 adjacency eigenvalues are 2 cos(k pi / 8)
{ const a = G.analyse(G.pathGraph(7)); const ex = [1, 2, 3, 4, 5, 6, 7].map((k) => 2 * Math.cos((k * Math.PI) / 8)).sort((x, y) => x - y); ex.forEach((x, i) => near(a.adjVals[i], x, 1e-12, 'P7 adjacency ' + i)); }
// 2. Cycle C9 Laplacian eigenvalues 2 - 2 cos(2 pi k / 9); algebraic connectivity 2 - 2 cos(2 pi / 9) (double)
{ const a = G.analyse(G.cycleGraph(9)); near(a.lambda2, 2 - 2 * Math.cos((2 * Math.PI) / 9), 1e-12, 'C9 lambda2'); ok(rep(a.lapVals, a.lambda2) === 2, 'C9 lambda2 is a double eigenvalue'); near(a.spanningTrees, 9, 1e-9, 'C9 has 9 spanning trees'); }
// 3. Complete graph K6: Laplacian 0 and 6 (x5); adjacency 5 and -1 (x5); Cayley: 6^4 = 1296 spanning trees
{ const a = G.analyse(G.completeGraph(6)); ok(rep(a.lapVals, 6) === 5 && rep(a.lapVals, 0) === 1, 'K6 Laplacian'); ok(rep(a.adjVals, -1) === 5, 'K6 adjacency'); near(a.adjVals[5], 5, 1e-12, 'K6 top'); ok(a.spanningTrees === 1296, 'K6 spanning trees ' + a.spanningTrees); }
// 4. Petersen graph: adjacency 3, 1 (x5), -2 (x4); Laplacian 0, 2 (x5), 5 (x4); 2000 spanning trees; edge expansion 1
{ const g = G.petersenGraph(); const a = G.analyse(g); ok(g.n === 10 && g.edges.length === 15, 'Petersen size'); ok(rep(a.adjVals, 1) === 5 && rep(a.adjVals, -2) === 4 && rep(a.adjVals, 3) === 1, 'Petersen adjacency'); ok(rep(a.lapVals, 2) === 5 && rep(a.lapVals, 5) === 4, 'Petersen Laplacian'); ok(a.spanningTrees === 2000, 'Petersen trees ' + a.spanningTrees); near(a.cheeger.exact, 1, 1e-12, 'Petersen h'); }
// 5. Star K1,7: Laplacian 0, 1 (x6), 8; adjacency +-sqrt(7)
{ const a = G.analyse(G.starGraph(8)); ok(rep(a.lapVals, 1) === 6 && rep(a.lapVals, 8) === 1, 'star Laplacian'); near(a.adjVals[7], Math.sqrt(7), 1e-12, 'star top adjacency'); near(a.adjVals[0], -Math.sqrt(7), 1e-12, 'star bottom adjacency'); }
// 6. Disconnected graph: two triangles => lambda2 = 0, two components, no spanning tree count, Cheeger constant 0, Fiedler vector separates them
{ const g = G.disjointUnion(G.completeGraph(3), G.completeGraph(3)); const a = G.analyse(g); ok(a.comps === 2 && Math.abs(a.lambda2) < 1e-10, 'two triangles: lambda2 = 0'); ok(a.spanningTrees === null, 'no spanning trees when disconnected'); ok(a.cheeger.exact === 0, 'h = 0'); ok(a.cheeger.cut === 0, 'spectral cut cuts nothing'); }
// 7. Cheeger inequality lambda2/2 <= h <= sqrt(lambda2 (2 dmax - lambda2)) on a few graphs, with h from brute force
{ const gs = [G.pathGraph(8), G.cycleGraph(10), G.barbellGraph(5), G.gridGraph(3, 4), G.petersenGraph(), G.randomGraph(12, 0.3, 7)]; for (const g of gs) { const a = G.analyse(g); if (a.comps > 1) continue; ok(a.cheeger.lower <= a.cheeger.exact + 1e-9 && a.cheeger.exact <= a.cheeger.upper + 1e-9, 'Cheeger bounds hold for n=' + g.n + ': ' + a.cheeger.lower + ' <= ' + a.cheeger.exact + ' <= ' + a.cheeger.upper); ok(a.cheeger.sweep >= a.cheeger.exact - 1e-9, 'a sweep cut cannot beat the best cut'); } }
// 8. Path P8: h = 1/4 (cut the middle edge, 4 vertices a side); the barbell's spectral cut is its bridge (1 edge)
{ near(G.analyse(G.pathGraph(8)).cheeger.exact, 0.25, 1e-12, 'P8 h'); const a = G.analyse(G.barbellGraph(5)); ok(a.cheeger.cut === 1 && a.cheeger.set.length === 5, 'barbell cut = the bridge'); }
// 9. Grid 3x4 Laplacian = sums of path eigenvalues (Cartesian product): lambda2 = 2 - 2 cos(pi/4)
{ const a = G.analyse(G.gridGraph(3, 4)); near(a.lambda2, 2 - 2 * Math.cos(Math.PI / 4), 1e-12, 'grid lambda2'); const p3 = G.analyse(G.pathGraph(3)).lapVals, p4 = G.analyse(G.pathGraph(4)).lapVals; const sums = []; for (const x of p3) for (const y of p4) sums.push(x + y); sums.sort((x, y) => x - y); sums.forEach((x, i) => near(a.lapVals[i], x, 1e-10, 'grid eigenvalue ' + i)); }
// 10. Cospectral pairs: same adjacency spectrum, not isomorphic, different Laplacian spectrum
{ for (const [A, B] of [[G.COSPECTRAL_A(), G.COSPECTRAL_B()], [G.COSPECTRAL6_A(), G.COSPECTRAL6_B()]]) { const a = G.analyse(A), b = G.analyse(B); ok(G.sameSpectrum(a.adjVals, b.adjVals), 'same adjacency eigenvalues'); ok(!G.isIsomorphic(A, B), 'not isomorphic'); ok(!G.sameSpectrum(a.lapVals, b.lapVals), 'Laplacian eigenvalues differ'); } near(G.analyse(G.COSPECTRAL_A()).adjVals[4], 2, 1e-12, 'K1,4 top eigenvalue is 2'); ok(G.isIsomorphic(G.cycleGraph(5), G.cycleGraph(5)), 'a graph is isomorphic to itself'); }
// 11. Heat diffusion conserves the total and tends to the mean; the lazy walk conserves probability and tends to degree / (2m)
{ const g = G.petersenGraph(); const a = G.analyse(g); const u0 = new Array(10).fill(0); u0[0] = 1; const u = G.heat(a.lapVals, a.lapVecs, u0, 0.7); near(u.reduce((s, x) => s + x, 0), 1, 1e-10, 'heat keeps the total'); const far = G.heat(a.lapVals, a.lapVecs, u0, 50); far.forEach((x) => near(x, 0.1, 1e-8, 'heat tends to the mean')); ok(Math.abs(G.heat(a.lapVals, a.lapVecs, u0, 0)[0] - 1) < 1e-10, 'heat at t=0 is the start');
  let p = u0.slice(); for (let t = 0; t < 400; t++) p = G.walkStep(g, p); near(p.reduce((s, x) => s + x, 0), 1, 1e-12, 'walk keeps probability'); p.forEach((x) => near(x, 0.1, 1e-6, 'walk tends to degree/(2m) = 0.1'));
  const s = G.starGraph(5); let q = [1, 0, 0, 0, 0]; for (let t = 0; t < 300; t++) q = G.walkStep(s, q); near(q[0], 0.5, 1e-6, 'star walk: the hub holds half the probability'); }
// 12. Edge-list reader
{ const r = G.parseEdgeList('1-2, 2-3\n3 1, 4'); ok(r.graph.n === 4 && r.graph.edges.length === 3, 'reads edges and a lone vertex'); ok(G.parseEdgeList('1-1').graph === null, 'self loop gets a message'); ok(G.parseEdgeList('a-b, b-c').graph.names.join() === 'a,b,c', 'names are kept'); ok(G.parseEdgeList('1-2-3').error.length > 0, 'three vertices on one line is an error'); const g = G.parseEdgeList('1-2,2-3,3-1').graph; ok(G.edgesToText(g) === '1-2, 2-3, 1-3', 'text round trip: ' + G.edgesToText(g)); }
console.log(`graph-spectra: ${n} checks passed`);
