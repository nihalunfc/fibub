// Checks for src/lib/sci/persistent-homology.ts against an independent Python implementation (plain boundary-matrix reduction over Z/2
// of the full Rips complex, itertools + big-int bit columns), a brute-force bottleneck distance, scipy's linear_sum_assignment
// (Wasserstein), and geometric facts (circle, two clusters, flat torus). Run: node tests/research2/persistent-homology.mjs
import { readFileSync } from 'node:fs';
import * as H from '../../src/lib/sci/persistent-homology.ts';
const ref = JSON.parse(readFileSync(new URL('./persistent-homology.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, m) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${m}`); if (!c) fails++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m} (got ${a}, want ${b})`);
const key = (b) => [b.dim, b.birth, b.death === null || b.death === Infinity ? Infinity : b.death];
const cmpBars = (got, want) => { const g = got.map(key), w = want.map(key); if (g.length !== w.length) return false; const s = (a, b) => a[0] - b[0] || a[1] - b[1] || (a[2] === b[2] ? 0 : a[2] - b[2]); g.sort(s); w.sort(s); return g.every((x, i) => x[0] === w[i][0] && Math.abs(x[1] - w[i][1]) < 1e-10 && (x[2] === w[i][2] || Math.abs(x[2] - w[i][2]) < 1e-10)); };
// 1 diagrams equal the independent implementation (H0, H1, H2) on four small clouds
for (const [name, c] of Object.entries(ref).filter(([k]) => k !== 'dist')) {
  const D = H.distFromPoints(c.points), r = H.computePH(D, c.points.length, { maxDim: c.maxdim ?? c.maxDim });
  const want = c.bars.map((b) => ({ dim: b[0], birth: b[1], death: b[2] })), got = r.bars.filter((b) => b.dim <= c.maxdim);
  ok(cmpBars(got, want), `${name}: all ${want.length} bars (H0 to H${c.maxdim}) equal the independent Python reduction`);
}
// 2 circle
{ const P = H.generate('circle', 120, 0, 1, true), r = H.computePH(H.distFromPoints(P), 120, { maxDim: 1 }), h1 = H.finite(r.bars, 1).sort((a, b) => b.death - b.birth - (a.death - a.birth));
  near(h1[0].death, Math.sqrt(3), 0.01, 'circle of radius 1: the long H1 bar dies at sqrt 3 (equilateral-triangle threshold)'); ok(h1[0].birth < 0.06, `... and is born at the spacing between neighbours (${h1[0].birth.toFixed(4)})`); ok(h1.length === 1 || (h1[1].death - h1[1].birth) < 0.05 * (h1[0].death - h1[0].birth), 'exactly one long H1 bar'); }
{ const P = H.generate('circle', 150, 0.03, 2), r = H.computePH(H.distFromPoints(P), 150, { maxDim: 1 }), h1 = H.finite(r.bars, 1).sort((a, b) => b.death - b.birth - (a.death - a.birth)); ok(h1[0].death - h1[0].birth > 5 * (h1[1].death - h1[1].birth), 'noisy circle: one H1 bar clearly longer than the rest'); }
// 3 two clusters: H0
{ const P = H.generate('clusters', 60, 0, 3), r = H.computePH(H.distFromPoints(P), 60, { maxDim: 0 }), h0 = r.bars.filter((b) => b.dim === 0 && Number.isFinite(b.death)).sort((a, b) => b.death - a.death); ok(r.bars.filter((b) => !Number.isFinite(b.death)).length === 1 && h0[0].death > 2 * h0[2].death && h0[1].death > 2 * h0[2].death, 'three clusters: two long finite H0 bars plus one infinite'); ok(H.bettiAt(r.bars, 0, h0[2].death * 1.01) === 3 && H.bettiAt(r.bars, 0, 0.001) > 30, 'Betti-0 is 3 at the cluster scale'); }
// 4 flat torus: Betti numbers (1, 2, 1) at scale 1
{ const { n, D } = H.flatTorusMatrix(6), r = H.computePH(D, n, { maxDim: 2 }); const b = [0, 1, 2].map((d) => H.bettiAt(r.bars, d, 1)); ok(b.join() === '1,2,1', `6 x 6 flat torus at scale 1: Betti numbers ${b.join(', ')} = (1, 2, 1)`); const b2 = [0, 1, 2].map((d) => H.bettiAt(r.bars, d, 0.5)); ok(b2[0] === 36 && b2[1] === 0, 'below the grid spacing the points are isolated'); }
// 5 sphere in 3D has a persistent H2 class (checked on 60 points)
{ const P = H.generate('sphere', 60, 0, 4), r = H.computePH(H.distFromPoints(P), 60, { maxDim: 2 }), h2 = H.finite(r.bars, 2).sort((a, b) => b.death - b.birth - (a.death - a.birth)); ok(h2.length >= 1 && h2[0].death - h2[0].birth > 0.4, 'sphere: a long H2 bar'); }
// 6 bottleneck and Wasserstein
{ const A = ref.dist.A.map((p) => ({ dim: 1, birth: p[0], death: p[1] })), B = ref.dist.B.map((p) => ({ dim: 1, birth: p[0], death: p[1] }));
  near(H.bottleneck(A, B, 1), ref.dist.bott, 1e-12, 'bottleneck distance equals the brute-force Python value'); near(H.wasserstein(A, B, 1, 1), ref.dist.w1, 1e-10, '1-Wasserstein equals scipy linear_sum_assignment'); near(H.wasserstein(A, B, 1, 2), ref.dist.w2, 1e-10, '2-Wasserstein equals scipy');
  near(H.bottleneck(A, A, 1), 0, 1e-15, 'distance of a diagram to itself is 0'); near(H.bottleneck(A, [], 1), Math.max(...A.map((b) => (b.death - b.birth) / 2)), 1e-12, 'distance to an empty diagram is half the longest bar'); }
// 7 representative cycle, landscape, image, parsing
{ const P = H.generate('circle', 40, 0, 5, true), D = H.distFromPoints(P), r = H.computePH(D, 40, { maxDim: 1 }), bar = H.finite(r.bars, 1).sort((a, b) => b.death - b.birth - (a.death - a.birth))[0], rc = H.representativeCycle(D, 40, bar, r.thresh);
  ok('cycle' in rc && rc.cycle.length >= 40 && rc.cycle.length <= 60, `representative cycle of the circle has ${rc.cycle?.length} edges`); if ('cycle' in rc) { const deg = new Map(); for (const [a, b] of rc.cycle) { deg.set(a, (deg.get(a) ?? 0) + 1); deg.set(b, (deg.get(b) ?? 0) + 1); } ok([...deg.values()].every((d) => d % 2 === 0), 'the cycle has even degree at every vertex (a mod-2 cycle)'); }
  const L = H.landscape(r.bars, 1, 2, [(bar.birth + bar.death) / 2]); near(L[0][0], (bar.death - bar.birth) / 2, 1e-12, 'landscape lambda_1 at the middle of the longest bar is half its length');
  const img = H.persistenceImage(r.bars, 1, 10, 0.1, 2, 2); ok(img.length === 100 && img.some((v) => v > 0), 'persistence image is filled'); }
{ const p = H.parseCloud('x y\n0 0\n1 0\n0 1\n1 1'); ok(p.kind === 'points' && p.n === 4 && p.dim === 2, 'pasted points with a header line are read'); const q = H.parseCloud('0 1 2\n1 0 1\n2 1 0'); ok(q.kind === 'matrix' && q.n === 3, 'a symmetric matrix with zero diagonal is read as distances'); ok(!!H.parseCloud('1 2\n3').error, 'ragged lines give a message'); ok(!!H.parseCloud('').error, 'empty text gives a message'); }
// 8 H3 (4-simplices) and graph (edge list) input, against the same Python reduction and scipy shortest paths (persistent-homology.h3.ref.json)
{ const r3 = JSON.parse(readFileSync(new URL('./persistent-homology.h3.ref.json', import.meta.url), 'utf8')), want = (c) => c.bars.map((b) => ({ dim: b[0], birth: b[1], death: b[2] }));
  for (const k of ['s3_12', 'cross4']) { const c = r3[k], r = H.computePH(H.distFromPoints(c.points), c.points.length, { maxDim: 3 }); ok(cmpBars(r.bars.filter((b) => b.dim <= 3), want(c)), `${k}: all ${c.bars.length} bars (H0 to H3) equal the independent Python reduction`); }
  { const r = H.computePH(H.distFromPoints(r3.cross4.points), 8, { maxDim: 3 }), b3 = r.bars.filter((b) => b.dim === 3); ok(b3.length === 1 && Math.abs(b3[0].birth - Math.SQRT2) < 1e-12 && Math.abs(b3[0].death - 2) < 1e-12, 'the 16-cell (cross-polytope) is a 3-sphere between sqrt 2 and 2: one H3 bar'); }
  const pe = r3.petersen, g = H.parseGraph(pe.edges.map((e) => e.join(' ')).join('\n')); ok(g.n === 10 && g.edges === 15, 'Petersen edge list: 10 vertices, 15 edges');
  near(Math.max(...g.D.map((x, i) => Math.abs(x - pe.D.flat()[i]))), 0, 1e-12, 'graph distances equal scipy shortest_path (unweighted)');
  { const r = H.computePH(g.D, g.n, { maxDim: 3 }); ok(cmpBars(r.bars, want(pe)), 'Petersen graph: all bars (H0 to H3) equal the independent reduction (six 1-cycles die at 2)'); }
  const we = r3.weighted, gw = H.parseGraph(we.edges.map((e) => e.join(' ')).join('\n')); near(Math.max(...gw.D.map((x, i) => Math.abs(x - we.D.flat()[i]))), 0, 1e-12, 'weighted graph distances equal scipy shortest_path (Dijkstra)');
  { const r = H.computePH(gw.D, gw.n, { maxDim: 2 }); ok(cmpBars(r.bars, want(we)), 'weighted graph: bars equal the independent reduction'); }
  const disc = H.parseGraph('1 2\n2 3\n3 1\n4 5\n5 6\n6 4'), rd = H.computePH(disc.D, disc.n, { maxDim: 1 }); ok(rd.bars.filter((b) => b.dim === 0 && !Number.isFinite(b.death)).length === 2 && Number.isFinite(rd.thresh), 'two components: two infinite H0 bars and a finite largest scale');
  ok(!!H.parseGraph('a b c d').error && !!H.parseGraph('a b\nb c\nc d x').error && !!H.parseGraph('a b').error, 'bad edge lists give messages'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); process.exit(fails ? 1 : 0);
