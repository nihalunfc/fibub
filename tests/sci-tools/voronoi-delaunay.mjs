// #T1629 voronoi-delaunay: the triangulation counts, the empty-circle property, the graph containments and the cell
// areas, pinned to closed forms and to the seven-gauge network of
// src/blog/discoveries/rain-gauge-network-convex-hull-covers-18-per-cent.md.
import { delaunay, hull, cells, polyArea, edgesOf, mst, nearestNeighbourEdges, edgeSubset, emptyCircle, rng, dedupe, circumcircle } from '../../src/lib/sci/voronoi-delaunay.ts';
import { lonLatToKm } from '../../src/lib/sci/thiessen.ts';

const dms = (d, m, s) => d + m / 60 + s / 3600;
// Table 1 of Sammen et al. (2018), MATEC Web Conf. 162: 03012 (CC BY 4.0): longitude, latitude of seven rain gauges.
const GAUGES = [
  [dms(101, 25, 56), dms(5, 25, 32)], [dms(101, 32, 54), dms(5, 36, 20)], [dms(101, 26, 38), dms(5, 41, 38)],
  [dms(101, 21, 13), dms(5, 33, 6)], [dms(101, 21, 43), dms(5, 19, 37)], [dms(101, 17, 38), dms(5, 24, 23)],
  [dms(101, 23, 18), dms(5, 44, 51)],
];

export default async (check, h) => {
  // Four corners of the unit square: each cell is a quarter of the square, exactly.
  const sq = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }];
  const qc = cells(sq, [0, 0, 1, 1]);
  qc.forEach((c, i) => h.near(`voronoi: corner ${i + 1} of the unit square takes exactly a quarter`, Math.abs(polyArea(c)), 0.25, 1e-15));
  // The four corners are cocircular, so the triangulation is a tie; the diagram is not.
  check('voronoi: a square of four points gives two triangles and five edges', delaunay(sq).length === 2 && edgesOf(delaunay(sq)).length === 5);
  // A circumcircle of an equilateral triangle of side 1 has radius 1/sqrt 3.
  const cc = circumcircle({ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0.5, y: Math.sqrt(3) / 2 });
  h.rel('voronoi: circumradius of a unit equilateral triangle is 1/sqrt 3', cc.r, 1 / Math.sqrt(3), 1e-14);

  // Euler for a planar triangulation of points in general position: 2n - 2 - h triangles, 3n - 3 - h edges.
  const r = rng(20261208);
  let countsOk = true, emptyOk = true, chainOk = true;
  for (let t = 0; t < 30; t++) {
    const n = 4 + Math.floor(r() * 17);
    const pts = dedupe(Array.from({ length: n }, () => ({ x: r() * 100, y: r() * 100 }))).pts;
    const tris = delaunay(pts), eds = edgesOf(tris), hu = hull(pts), m = pts.length, hn = hu.length;
    if (tris.length !== 2 * m - 2 - hn || eds.length !== 3 * m - 3 - hn) countsOk = false;
    if (emptyCircle(pts, tris).violations !== 0) emptyOk = false;
    const tree = mst(pts);
    if (!edgeSubset(nearestNeighbourEdges(pts), tree.edges) || !edgeSubset(tree.edges, eds)) chainOk = false;
  }
  check('voronoi: 30 random sets give 2n-2-h triangles and 3n-3-h edges', countsOk);
  check('voronoi: no circumcircle of a Delaunay triangle contains another point, on 30 random sets', emptyOk);
  check('voronoi: nearest-neighbour graph inside the minimum spanning tree inside the Delaunay edges, on 30 random sets', chainOk);

  // The published gauge network: the structure the article's audit rests on.
  const pts = lonLatToKm(GAUGES).pts.map(([x, y]) => ({ x, y }));
  const tris = delaunay(pts), eds = edgesOf(tris), hu = hull(pts);
  check('voronoi: the seven gauges give 7 triangles, 13 edges and a 5-corner hull', tris.length === 7 && eds.length === 13 && hu.length === 5);
  check('voronoi: the two gauges inside the hull are the third and fourth of the table', JSON.stringify([0, 1, 2, 3, 4, 5, 6].filter((i) => !hu.includes(i))) === '[2,3]');
  h.rel('voronoi: the hull of the seven gauges is 630.7 km²', Math.abs(polyArea(hu.map((i) => [pts[i].x, pts[i].y]))), 630.67, 2e-3);
  const big = cells(pts, [-600, -600, 600, 600]);
  h.rel('voronoi: the bounded cell of station 9120 is 1182.3 km²', Math.abs(polyArea(big[2])), 1182.31, 2e-3);
  h.rel('voronoi: the bounded cell of station 9187 is 1056.7 km²', Math.abs(polyArea(big[3])), 1056.73, 2e-3);
  check('voronoi: the two bounded areas do not move when the clipping window grows tenfold', [2, 3].every((i) => Math.abs(Math.abs(polyArea(cells(pts, [-6000, -6000, 6000, 6000])[i])) - Math.abs(polyArea(big[i]))) < 1e-6));
  h.rel('voronoi: the minimum spanning tree of the seven gauges is 83.74 km long', mst(pts).length, 83.744, 1e-3);
};
