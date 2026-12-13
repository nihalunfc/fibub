// Checks for src/lib/sci/clustering.ts (node tests/eqviz2/clustering.mjs)
import assert from 'node:assert/strict';
import * as C from '../../src/lib/sci/clustering.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m}: got ${a}, want ${b}`);
const P = (arr) => arr.map(([x, y]) => ({ x, y }));
// 1. adjusted Rand index: scikit-learn documentation values
near(C.ari([0, 0, 1, 1], [0, 0, 1, 1]), 1, 1e-12, 'ARI identical'); near(C.ari([0, 0, 1, 1], [1, 1, 0, 0]), 1, 1e-12, 'ARI relabelled');
near(C.ari([0, 0, 1, 1], [0, 0, 1, 2]), 0.5714285714285714, 1e-12, 'ARI sklearn example'); near(C.ari([0, 0, 0, 0], [0, 1, 2, 3]), 0, 1e-12, 'ARI all-vs-singletons');
// 2. DBSCAN: scikit-learn documentation example (eps 3, min_samples 2)
{ const r = C.dbscan(P([[1, 2], [2, 2], [2, 3], [8, 7], [8, 8], [25, 80]]), 3, 2); ok(r.labels.join() === '0,0,0,1,1,-1', `DBSCAN labels ${r.labels}`); ok(r.clusters === 2 && r.noise === 1, 'two clusters, one noise point'); ok(r.kind[5] === 'noise' && r.kind[0] === 'core', 'point kinds'); }
{ // a border point: reachable from a core point but not core itself
  const r = C.dbscan(P([[0, 0], [0.4, 0], [0.8, 0], [1.2, 0], [2.5, 0]]), 0.9, 4); ok(r.kind.join() === 'border,core,core,border,noise' && r.labels.join() === '0,0,0,0,-1', `border/core/noise: ${r.kind}`); }
// 3. silhouette of two tight 1-D clusters {0,1} and {10,11}: (10.5-1)/10.5 and (9.5-1)/9.5 averaged
{ const s = C.silhouette(P([[0, 0], [1, 0], [10, 0], [11, 0]]), [0, 0, 1, 1]); near(s, (2 * (9.5 / 10.5) + 2 * (8.5 / 9.5)) / 4, 1e-12, 'silhouette by hand'); ok(Number.isNaN(C.silhouette(P([[0, 0], [1, 1]]), [0, 0])), 'one cluster has no silhouette'); }
// 4. k-means: 1,2,3 and 10,11,12 -> centres 2 and 11, inertia 4; inertia never rises between frames; k-means++ seeds are distinct points
{ const pts = P([[1, 0], [2, 0], [3, 0], [10, 0], [11, 0], [12, 0]]); const r = C.kmeans(pts, 2, 1, 'plusplus'); const cs = r.centers.map((c) => c.x).sort((a, b) => a - b); near(cs[0], 2, 1e-12, 'centre 1'); near(cs[1], 11, 1e-12, 'centre 2'); near(r.inertia, 4, 1e-12, 'inertia'); ok(r.converged && r.frames[0].phase === 'seed', 'converged, first frame is the seeds');
  const f = r.frames.filter((x) => x.phase !== 'seed').map((x) => x.inertia); ok(f.every((v, i) => i === 0 || v <= f[i - 1] + 1e-9), 'inertia is non-increasing'); }
{ const d = C.dataset('blobs', 150, 0.3, 1); const s = C.seeds(d.pts, 3, 4, 'plusplus'); ok(new Set(s.map((p) => p.x + ',' + p.y)).size === 3, 'distinct seeds'); const r = C.kmeans(d.pts, 3, 1, 'plusplus'); ok(C.ari(d.truth, r.labels) > 0.95, `k-means recovers three blobs (ARI ${C.ari(d.truth, r.labels).toFixed(3)})`); }
// 5. elbow: inertia falls as k grows (best of several starts), and k = n gives 0
{ const d = C.dataset('blobs', 90, 0.3, 2), e = C.elbow(d.pts, 6); ok(e.inertia.every((v, i) => i === 0 || v < e.inertia[i - 1]), 'inertia strictly decreasing in k'); const drop = (a, b) => e.inertia[a] - e.inertia[b]; ok(drop(0, 2) > 5 * drop(2, 5), 'elbow at k = 3'); ok(e.sil.indexOf(Math.max(...e.sil.slice(1))) === 2, 'silhouette peaks at k = 3'); }
// 6. one Gaussian by EM = the maximum-likelihood fit: LL = -n/2 (2 ln 2pi + ln|S| + 2)
{ const d = C.dataset('aniso', 200, 0.3, 3).pts, g = C.gmm(d, 1, 1, 'plusplus'), c = g.comps[0]; const det = c.sxx * c.syy - c.sxy ** 2, want = -(d.length / 2) * (2 * Math.log(2 * Math.PI) + Math.log(det) + 2); near(g.ll, want, 0.5, 'single-Gaussian log-likelihood'); }
// 7. EM: log-likelihood never decreases, and two separated blobs are recovered
{ const d = C.dataset('blobs', 150, 0.3, 4), g = C.gmm(d.pts, 3, 1, 'random'); const ll = g.frames.map((f) => f.ll); ok(ll.every((v, i) => i === 0 || v >= ll[i - 1] - 1e-6), 'EM log-likelihood is non-decreasing'); ok(C.ari(d.truth, g.labels) > 0.9, `GMM ARI on blobs ${C.ari(d.truth, g.labels).toFixed(3)}`); near(g.comps.reduce((s, c) => s + c.w, 0), 1, 1e-9, 'weights sum to 1'); const ell = C.ellipse({ w: 1, mx: 0, my: 0, sxx: 4, sxy: 0, syy: 1 }, 1); near(ell.a, 2, 1e-12, 'ellipse long radius'); near(ell.b, 1, 1e-12, 'ellipse short radius'); }
// 8. linkage by hand on points 0, 1, 3 (a line): single 1 then 2, complete 1 then 3, average 1 then 2.5, Ward 1 then sqrt(2*2*1/3)*2.5
{ const pts = P([[0, 0], [1, 0], [3, 0]]); const h = (l) => C.agglomerate(pts, l).map((m) => m.h);
  ok(h('single').join() === '1,2', 'single'); ok(h('complete').join() === '1,3', 'complete'); ok(h('average').join() === '1,2.5', 'average'); const w = h('ward'); near(w[0], 1, 1e-12, 'Ward first'); near(w[1], Math.sqrt((2 * 2 * 1) / 3) * 2.5, 1e-12, 'Ward second (SciPy formula)'); ok(C.agglomerate(pts, 'single')[1].size === 3, 'root has all 3 points'); }
// 9. cutting the tree: k clusters; k = n gives singletons, k = 1 one group; dendrogram order is a permutation
{ const pts = P([[0, 0], [0.1, 0], [5, 0], [5.1, 0], [9, 0]]), m = C.agglomerate(pts, 'average'); const l3 = C.cutTree(5, m, 3); ok(l3[0] === l3[1] && l3[2] === l3[3] && l3[4] !== l3[0] && new Set(l3).size === 3, `cut 3: ${l3}`); ok(new Set(C.cutTree(5, m, 5)).size === 5 && new Set(C.cutTree(5, m, 1)).size === 1, 'k = n and k = 1'); const dg = C.dendrogram(5, m); ok([...dg.order].sort().join() === '0,1,2,3,4', 'dendrogram order covers each leaf once'); }
// 10. the broken cases, measured
{ const mo = C.dataset('moons', 200, 0.3, 1), km = C.kmeans(mo.pts, 2, 1, 'plusplus'), db = C.dbscan(mo.pts, 0.35, 5), sp = C.spectral(mo.pts, 2, 5, 1);
  ok(C.ari(mo.truth, km.labels) < 0.6, `k-means splits moons wrongly (ARI ${C.ari(mo.truth, km.labels).toFixed(2)})`); ok(C.ari(mo.truth, db.labels) > 0.9, `DBSCAN follows moons (ARI ${C.ari(mo.truth, db.labels).toFixed(2)})`); ok(C.ari(mo.truth, sp.labels) > 0.9, `spectral follows moons (ARI ${C.ari(mo.truth, sp.labels).toFixed(2)})`);
  const rg = C.dataset('rings', 240, 0.3, 1), kr = C.kmeans(rg.pts, 2, 1, 'plusplus'), sr = C.spectral(rg.pts, 2, 8, 1), sg = C.cutTree(240, C.agglomerate(rg.pts, 'single'), 2); ok(C.ari(rg.truth, kr.labels) < 0.2, `k-means on rings ARI ${C.ari(rg.truth, kr.labels).toFixed(2)}`); ok(C.ari(rg.truth, sr.labels) > 0.9, `spectral on rings ARI ${C.ari(rg.truth, sr.labels).toFixed(2)}`); ok(C.ari(rg.truth, sg) > 0.9, 'single linkage follows rings');
  const nz = C.dataset('noise', 200, 0.3, 1); const single = C.cutTree(200, C.agglomerate(nz.pts, 'single'), 3), ward = C.cutTree(200, C.agglomerate(nz.pts, 'ward'), 3); ok(C.ari(nz.truth, single) < C.ari(nz.truth, ward) - 0.2, `single linkage chains through noise (ARI ${C.ari(nz.truth, single).toFixed(2)} vs Ward ${C.ari(nz.truth, ward).toFixed(2)})`);
  const de = C.dataset('density', 240, 0.3, 1); let good = 0, bestAri = 0; for (const eps of [0.05, 0.08, 0.1, 0.15, 0.2, 0.25, 0.3, 0.4, 0.5, 0.7, 1]) { const r = C.dbscan(de.pts, eps, 5), a = C.ari(de.truth, r.labels); bestAri = Math.max(bestAri, a); if (r.clusters === 3 && r.noise <= 12) good++; } const gm = C.gmm(de.pts, 3, 1, 'plusplus');
  ok(good === 0, `no single eps gives DBSCAN three clean clusters of different densities (tested 11 values)`); ok(C.ari(de.truth, gm.labels) > 0.95, `GMM copes with the same data (ARI ${C.ari(de.truth, gm.labels).toFixed(2)})`); }
console.log("clustering: all checks passed");
{ // stretched blobs: k-means cuts across the ellipses, a Gaussian mixture follows them; uneven sizes: k-means splits the big group
  const a = C.dataset('aniso', 240, 0.3, 1), ka = C.ari(a.truth, C.kmeans(a.pts, 3, 1, 'plusplus').labels), ga = C.ari(a.truth, C.gmm(a.pts, 3, 1, 'plusplus').labels); if (!(ga > 0.85 && ka < 0.6)) throw new Error(`aniso: k-means ${ka}, GMM ${ga}`);
  const u = C.dataset('uneven', 200, 0.6, 1), ku = C.ari(u.truth, C.kmeans(u.pts, 3, 1, 'plusplus').labels), gu = C.ari(u.truth, C.gmm(u.pts, 3, 1, 'plusplus').labels); if (!(gu > 0.95 && ku < 0.7)) throw new Error(`uneven: k-means ${ku}, GMM ${gu}`);
  // a bad random start is a local minimum: start 7 on the blobs example has several times the inertia of start 1
  const b = C.dataset('blobs', 200, 0.3, 1), bad = C.kmeans(b.pts, 3, 7, 'random'), good = C.kmeans(b.pts, 3, 1, 'random'); if (!(bad.inertia > 4 * good.inertia)) throw new Error('bad start not worse'); }
