// #132 Traverse calculator: closure, the Bowditch and transit rules, area and coordinate geometry.
// Hand-worked plane surveying, plus the printed tables of one published case study (see the last block).
import { parseAngle, fmtDMS, fmtQuadrant, norm360, norm180, walk, close, area, inverse, bearingBearing, anglesToAzimuths } from '../../src/lib/sci/traverse.ts';

const ad = (a, b, t) => Math.abs(a - b) <= t;

export default async (check) => {
  // A 100 m square, walked from its own bearings, closes exactly.
  const sq = [0, 90, 180, 270].map((az) => ({ az, d: 100 }));
  { const c = close(sq, { E: 1000, N: 2000 }, null, 'bowditch');
    check('traverse: a 100 m square closes exactly, area 10,000 m², precision infinite', ad(c.f, 0, 1e-9) && ad(area(c.adj.slice(0, 4)), 10000, 1e-6) && c.precision === Infinity); }
  // One leg 0.1 m too long: the misclosure is 0.1 m and the precision is 1 : 4001.
  { const bad = [{ az: 0, d: 100.1 }, { az: 90, d: 100 }, { az: 180, d: 100 }, { az: 270, d: 100 }];
    const c = close(bad, { E: 0, N: 0 }, null, 'bowditch');
    check('traverse: one leg 0.1 m long gives a 0.1 m misclosure and 1 : 4001', ad(c.f, 0.1, 1e-9) && ad(c.precision, 400.1 / 0.1, 1e-6) && ad(c.dir, 0, 1e-9)); }
  // Both adjustment rules force the loop closed, and Bowditch shares the error in proportion to leg length.
  { const legs = [{ az: 30, d: 120 }, { az: 115, d: 90.5 }, { az: 205, d: 118 }, { az: 300, d: 95 }];
    const b = close(legs, { E: 0, N: 0 }, null, 'bowditch'), t = close(legs, { E: 0, N: 0 }, null, 'transit');
    const last = (c) => c.adj[c.adj.length - 1];
    check('traverse: Bowditch and transit both close the loop on the start point', ad(last(b).E, 0, 1e-9) && ad(last(b).N, 0, 1e-9) && ad(last(t).E, 0, 1e-9) && ad(last(t).N, 0, 1e-9));
    check('traverse: Bowditch corrections are in proportion to leg length', ad(b.cE[0] / b.cE[2], 120 / 118, 1e-9) && ad(b.cN[1] / b.cN[3], 90.5 / 95, 1e-9));
    check('traverse: the transit rule weights each leg by its own |dE| and |dN|', Math.abs(t.cE[0] - b.cE[0]) > 1e-6); }
  // Angles written in several ways read the same, and bad angles refuse.
  check('traverse: DMS, symbols and quadrant bearings all read the same', ['45 30 15', '45-30-15', '45°30′15"', '45d30m15s'].every((s) => ad(parseAngle(s), 45.504166666, 1e-8)) && ad(parseAngle('N 45 30 15 E'), 45.504166666, 1e-8) && ad(parseAngle('S45 W'), 225, 1e-9) && ad(parseAngle('100', 'gon'), 100, 1e-12));
  check('traverse: bad angles give NaN', ['45 61 00', 'abc', '1 2 3 4'].every((s) => Number.isNaN(parseAngle(s))));
  check('traverse: formatting round trips', fmtDMS(45.504166666, 0) === '45°30′15″' && fmtQuadrant(135) === 'S 45°00′00″ E' && norm360(-10) === 350 && norm180(350) === -10);
  // Coordinate geometry.
  { const p = bearingBearing({ E: 0, N: 0 }, 45, { E: 100, N: 0 }, 315);
    check('traverse: two bearings cross where they should', ad(p.E, 50, 1e-9) && ad(p.N, 50, 1e-9));
    const r = inverse({ E: 0, N: 0 }, { E: 30, N: 40 });
    check('traverse: inverse of (30, 40) is 36.8699° and 50 m', ad(r.d, 50, 1e-12) && ad(r.az, 36.86989765, 1e-7)); }
  // Angular misclosure is shared equally among the angles of a loop.
  { const r = anglesToAzimuths([90, 90, 90, 90.04], 0);
    check('traverse: a 0.04° angular misclosure is shared as -0.01° per angle', ad(r.misclosure, 0.04, 1e-9) && ad(r.perAngle, -0.01, 1e-9) && r.interior === 360); }

  // New with the ICCEAS 2025 case-study article (Varur, Shah and Singh 2025, E3S Web Conf. 648, 01002, CC BY 4.0):
  // nine total-station control points and the nine legs printed for the same loop. The area must come back exactly,
  // the printed bearings must fail to close because one of them is the previous leg's back bearing, and replacing
  // that one bearing with the one the coordinates give must close the loop to 58 mm.
  { const TS = { 1: [421256.977, 1841404.441], 2: [421273.346, 1841449.536], 3: [421215.241, 1841487.095], 4: [421227.204, 1841554.544], 5: [421309.381, 1841570.870], 6: [421443.345, 1841415.190], 7: [421464.147, 1841323.410], 8: [421302.450, 1841281.963], 9: [421295.040, 1841378.914], 10: [421261.914, 1841490.002] };
    const P = (n) => ({ E: TS[n][0], N: TS[n][1] }), dd = ([d, m, s]) => d + m / 60 + s / 3600;
    const T3 = [[19, 57, 10], [302, 52, 43], [10, 3, 27], [78, 45, 48], [139, 17, 16], [167, 13, 47], [347, 13, 47], [355, 37, 46], [303, 50, 42]];
    const DIST = [47.974, 69.187, 68.502, 83.841, 205.384, 94.108, 166.925, 97.234, 45.830];
    check('traverse: the nine printed stations enclose 39,680.020 m², the paper’s own figure', ad(area([1, 2, 3, 4, 5, 6, 7, 8, 9].map(P)), 39680.02, 0.005));
    const legs = T3.map((b, i) => ({ az: dd(b), d: DIST[i] }));
    const asPrinted = close(legs, P(1), null, 'bowditch');
    check('traverse: the printed bearings and distances miss the start by 239.39 m, precision 1 : 4', ad(asPrinted.f, 239.391, 0.002) && ad(asPrinted.precision, 3.672, 0.01) && ad(asPrinted.length, 878.985, 1e-9));
    check('traverse: the printed HCP 7 to 8 bearing is the previous leg’s plus 180 degrees', ad(dd(T3[6]), norm360(dd(T3[5]) + 180), 1e-12));
    const fixed = legs.map((l, i) => (i === 6 ? { az: inverse(P(7), P(8)).az, d: l.d } : l));
    const asFixed = close(fixed, P(1), null, 'bowditch');
    check('traverse: with that one bearing from the coordinates the loop closes to 0.058 m, 1 : 15,199', ad(asFixed.f, 0.058, 0.001) && ad(asFixed.precision, 15199, 20) && ad(inverse(P(7), P(8)).az, 255.62319, 1e-4));
    const last = inverse(P(9), P(1)), notTen = inverse(P(9), P(10));
    check('traverse: the row labelled "HCP 9 - 10" is really HCP 9 to HCP 1 (45.830 m, 303°50′)', ad(last.d, 45.830, 0.001) && ad(last.az, dd([303, 50, 42]), 0.005) && ad(notTen.d, 115.922, 0.001));
    check('traverse: the HCP 4 to 5 printed distance is 58 mm longer than the coordinates allow', ad(inverse(P(4), P(5)).d, 83.783, 0.001) && ad(DIST[3] - inverse(P(4), P(5)).d, 0.058, 0.001));
  }
};
