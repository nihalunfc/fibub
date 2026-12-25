// #T1296 Cluster heatmap: z-scores, the three distances, the four linkages and the tree it builds.
// The linkage heights are pinned to closed forms worked out by hand from the Lance-Williams recurrence
// (three points on a line), not to printed decimals. The melon block is the published case re-run in
// src/blog/discoveries/melon-strain-clustering-reproduced-from-trait-means.md.
import * as CH from '../../src/lib/sci/cluster-heatmap.ts';
import { cutTree } from '../../src/lib/sci/ordination.ts';
export default async (check, h) => {
  // Three points at 0, 2 and 6 on one axis: distances 2, 6 and 4.
  const line = [[0], [2], [6]];
  const D = CH.distanceMatrix(line, 'euclidean');
  check('cluster-heatmap: 1-D Euclidean distances', D[0][1] === 2 && D[0][2] === 6 && D[1][2] === 4);
  const first = { single: 4, complete: 6, average: 5, ward: 10 / Math.sqrt(3) };
  for (const m of ['single', 'complete', 'average', 'ward']) {
    const Z = CH.linkage(line, 'euclidean', m);
    h.near(`cluster-heatmap: ${m} linkage joins the pair at exactly 2`, Z[0][2], 2, 1e-12);
    h.near(`cluster-heatmap: ${m} linkage second merge is the hand-worked value`, Z[1][2], first[m], 1e-12);
    check(`cluster-heatmap: ${m} linkage merges 0 with 1 first, then the cluster with 2`, Z[0][0] === 0 && Z[0][1] === 1 && Z[1][0] === 2 && Z[1][1] === 3 && Z[1][3] === 3);
  }
  // Manhattan on the same points, and the correlation distance at its two exact ends.
  check('cluster-heatmap: Manhattan on one axis equals the gap', CH.distanceMatrix(line, 'manhattan')[0][2] === 6);
  const C = CH.distanceMatrix([[1, 2], [2, 4], [2, 1]], 'correlation');
  h.near('cluster-heatmap: perfectly correlated rows are at distance 0', C[0][1], 0, 1e-12);
  h.near('cluster-heatmap: mirror-image rows are at distance 2', C[0][2], 2, 1e-12);
  const z = CH.zScore([[1, 2, 3]], 'row')[0];
  check('cluster-heatmap: z-score of 1, 2, 3 is -1, 0, 1', z[0] === -1 && z[1] === 0 && z[2] === 1);
  const zc = CH.zScore([[1], [2], [3]], 'col').map((r) => r[0]);
  check('cluster-heatmap: z-score by column does the same down a column', zc[0] === -1 && zc[1] === 0 && zc[2] === 1);
  const flat = CH.zScore([[5, 5, 5]], 'row')[0];
  check('cluster-heatmap: a constant row z-scores to zeros, not NaN', flat.every((v) => v === 0));
  const { M: filled, filled: n } = CH.fillBlanks([[1, NaN, 3], [2, 2, 2]]);
  check('cluster-heatmap: a blank cell takes its row mean', n === 1 && filled[0][1] === 2);
  // Tree, leaf order and dendrogram elbows.
  const Zw = CH.linkage(line, 'euclidean', 'ward');
  const root = CH.tree(Zw, 3), order = CH.leafOrder(root);
  check('cluster-heatmap: tree size and leaf order', root.size === 3 && order.length === 3 && new Set(order).size === 3);
  h.near('cluster-heatmap: the root elbow sits at the last merge height', CH.dendrogramSegments(root, order).at(-1).x, 10 / Math.sqrt(3), 1e-12);
  check('cluster-heatmap: cutting three points in two separates the far one', cutTree(Zw, 3, 2).join() === '1,1,2');

  // Published case: nine melon strains, twelve trait means (Supriyanta et al. 2023, BIO Web Conf. 69: 01027,
  // doi:10.1051/bioconf/20236901027, CC BY 4.0), standardised by trait, Euclidean distance, Ward linkage.
  const melon = [
    [29.08, 140.07, 200.68, 25.11, 5.52, 28.00, 37.00, 69.22, 8.73, 1.97, 393.16, 9.07],
    [34.43, 137.62, 187.07, 25.00, 6.24, 27.00, 37.33, 69.78, 8.99, 2.25, 400.58, 8.62],
    [17.68, 132.74, 184.12, 25.67, 5.79, 28.00, 36.67, 70.44, 9.53, 2.52, 448.14, 9.64],
    [20.22, 122.81, 175.06, 21.44, 5.11, 34.00, 41.67, 69.89, 8.47, 2.41, 362.44, 8.89],
    [40.06, 142.60, 191.84, 29.44, 5.23, 29.67, 40.33, 64.89, 7.67, 2.13, 315.59, 8.67],
    [27.81, 164.60, 239.50, 28.67, 4.88, 32.67, 42.67, 67.00, 7.98, 1.88, 296.79, 8.11],
    [44.76, 159.44, 195.58, 28.56, 5.45, 33.33, 42.67, 64.67, 7.76, 1.94, 291.16, 11.44],
    [36.28, 136.88, 195.24, 21.89, 5.40, 30.33, 38.67, 66.00, 8.62, 2.20, 368.91, 12.00],
    [35.08, 152.98, 200.78, 24.44, 5.26, 30.33, 38.67, 65.33, 8.52, 2.55, 352.66, 13.11],
  ];
  const Zm = CH.linkage(CH.zScore(melon, 'col'), 'euclidean', 'ward');
  const want = [2.246, 2.449, 2.945, 3.363, 4.420, 5.072, 5.997, 8.930];
  want.forEach((w, i) => h.near(`cluster-heatmap: melon merge ${i + 1} height`, Zm[i][2], w, 0.0006));
  check('cluster-heatmap: melon three-way cut gives the published clusters', cutTree(Zm, 9, 3).join() === '1,1,1,2,3,3,3,2,2');
  check('cluster-heatmap: melon clustering as printed does NOT give them', cutTree(CH.linkage(melon, 'euclidean', 'ward'), 9, 3).join() !== '1,1,1,2,3,3,3,2,2');
  const share = (() => { const n = melon.length, mu = melon[0].map((_, j) => melon.reduce((s, r) => s + r[j], 0) / n);
    const v = mu.map((m, j) => melon.reduce((s, r) => s + (r[j] - m) ** 2, 0) / (n - 1)); return v[10] / v.reduce((a, b) => a + b, 0); })();
  h.rel('cluster-heatmap: fruit weight carries 81.3 % of the raw squared distance', share, 0.8133, 2e-3);
};
