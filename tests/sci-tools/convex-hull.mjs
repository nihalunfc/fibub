// #T1961 Convex hull. Checks of the stored expected-output-size laws, agreement between the five algorithms,
// the orientation-test counters, the degenerate inputs and the floating-point orientation test.
import { expectedHull, meanHullSize, randomPoints, hullOf, dedupe, naiveScan, ALGOS, kettnerGrid, orientExact, area, perimeter } from '../../src/lib/sci/convex-hull.ts';

const key = (hull) => hull.map((p) => p.join(',')).sort().join(' ');

export default async (check, h) => {
  // Added 2026-12-08 with /blog/discoveries/convex-hull-expected-output-size/ (Gamby and Katajainen 2018,
  // Algorithms 11(12): 195, doi:10.3390/a11120195).
  // The three leading terms, pinned to their closed forms so a refactor cannot move a constant.
  h.rel('ch: square law is (8/3) ln n', expectedHull('square', 10000), (8 / 3) * Math.log(10000), 1e-12);
  h.rel('ch: disc law is (2 pi)^(2/3) n^(1/3)', expectedHull('disc', 10000), (2 * Math.PI) ** (2 / 3) * Math.cbrt(10000), 1e-12);
  h.rel('ch: Gaussian law is 2 sqrt(2 pi ln n)', expectedHull('gauss', 10000), 2 * Math.sqrt(2 * Math.PI * Math.log(10000)), 1e-12);
  check('ch: every point on a circle is a hull corner', expectedHull('circle', 500) === 500 && expectedHull('line', 500) === null);

  // The measured sizes stay near the laws for a square and a disc, and well under it for a bell cloud.
  const ratioAt = (kind, n) => meanHullSize(kind, n, 60, 1) / expectedHull(kind, n);
  h.near('ch: measured square hull size / law at n = 10000', ratioAt('square', 10000), 1, 0.06);
  h.near('ch: measured disc hull size / law at n = 10000', ratioAt('disc', 10000), 1, 0.06);
  check('ch: measured bell hull size is at least 5 % below its law at n = 10000', ratioAt('gauss', 10000) < 0.95);

  // All five algorithms must return the same hull, on well-behaved and on degenerate input.
  for (const kind of ['square', 'disc', 'circle', 'line', 'dupes']) {
    const P = randomPoints(kind, kind === 'square' ? 2000 : 300, 7);
    const got = Object.values(ALGOS).map((A) => key(A.run(P, false).hull));
    check(`ch: the five algorithms agree on the ${kind} set`, got.every((k) => k === got[0]));
  }

  // The orientation-test counters, against the bounds they are there to show.
  const C = randomPoints('circle', 400, 3);
  check('ch: gift wrapping does exactly h(n-2) tests, which is n(n-2) when every point is on the hull', ALGOS.jarvis.run(C, false).tests === 400 * 398);
  check('ch: the monotone chain stays near three tests per point on the same set', ALGOS.monotone.run(C, false).tests < 4 * 400);
  check('ch: Chan does more work than the monotone chain on a circle, despite its better bound', ALGOS.chan.run(C, false).tests > 10 * ALGOS.monotone.run(C, false).tests);

  // The careless scan must stay careless: it is the tool's teaching example.
  for (const kind of ['line', 'dupes']) {
    const P = randomPoints(kind, 60, 5);
    check(`ch: the careless scan over-reports on the ${kind} set`, naiveScan(P).hull.length === 118 && hullOf(P).length < 10);
  }
  const L = randomPoints('line', 60, 5);
  check('ch: collinear points give a two-point hull with no area', hullOf(L).length === 2 && area(hullOf(L)) === 0 && perimeter(hullOf(L)) > 0);
  check('ch: the duplicate set has only six distinct points', dedupe(randomPoints('dupes', 60, 5)).length === 6);

  // The floating-point orientation test: exact arithmetic follows the row-against-column rule everywhere, and
  // plain doubles get a large share of the grid wrong.
  const k32 = kettnerGrid(32);
  let ruleBad = 0;
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const want = y > x ? 1 : y < x ? -1 : 0; if (k32.ex[y * 32 + x] !== want) ruleBad++; }
  check('ch: exact orientation follows the row-against-column rule on the whole grid', ruleBad === 0);
  check('ch: plain doubles get between 30 % and 80 % of the grid wrong', [16, 32, 64].every((s) => { const g = kettnerGrid(s); return g.wrong / (s * s) > 0.3 && g.wrong / (s * s) < 0.8; }));
  check('ch: orientExact is exact on an easy triangle', orientExact([0, 0], [1, 0], [0, 1]) === 1 && orientExact([0, 0], [1, 0], [0, -1]) === -1 && orientExact([0, 0], [1, 1], [2, 2]) === 0);
};
