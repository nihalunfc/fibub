// #T1679 Spherical triangles. Reference values are closed forms: the octant triangle (three right angles, excess
// exactly pi/2, area one eighth of the sphere), one degree of great circle = pi R/180, the law of sines, and the
// published great-circle distances of Baskar (2021), ITM Web of Conferences 37: 01001 (CC BY 4.0), with that
// paper's own Earth radius of 6371.009 km. Added with
// /blog/discoveries/great-circle-facility-location-optimal-point-distances/.
import { triangle, solveSSS, solveAAA, sineRatios, gcDistance, arc, fromLonLat, toLonLat, unit, dot, norm, R_EARTH } from '../../src/lib/sci/spherical-trigonometry.ts';

export default async (check, h) => {
  const R = 6371.009;              // the paper's radius
  const dms = (d, m, s, sg) => sg * (d + m / 60 + s / 3600);

  // ---- the octant triangle: three mutually perpendicular vertices.
  {
    const t = triangle([1, 0, 0], [0, 1, 0], [0, 0, 1]);
    h.near('spherical-trigonometry: octant triangle, every side = pi/2', Math.max(t.a, t.b, t.c), Math.PI / 2, 1e-12);
    h.near('spherical-trigonometry: octant triangle, every angle = pi/2', Math.min(t.A, t.B, t.C), Math.PI / 2, 1e-12);
    h.near('spherical-trigonometry: octant triangle, spherical excess = pi/2 (Girard)', t.excess, Math.PI / 2, 1e-12);
    h.near("spherical-trigonometry: octant triangle, L'Huilier excess from the sides alone = pi/2", t.lhuilier, Math.PI / 2, 1e-12);
    // Girard: area on the unit sphere is the excess, and the whole sphere is 4 pi, so this is exactly one eighth.
    h.near('spherical-trigonometry: octant triangle area is exactly 1/8 of the sphere', t.excess / (4 * Math.PI), 1 / 8, 1e-15);
    const s = solveSSS(Math.PI / 2, Math.PI / 2, Math.PI / 2);
    check('spherical-trigonometry: solveSSS solves the octant triangle', s.ok === true);
    h.near('spherical-trigonometry: solveSSS octant, angle = pi/2', s.A, Math.PI / 2, 1e-12);
    const q = solveAAA(Math.PI / 2, Math.PI / 2, Math.PI / 2);
    h.near('spherical-trigonometry: solveAAA octant, side = pi/2', q.a, Math.PI / 2, 1e-12);
  }

  // ---- a pole plus two equator points 60 degrees apart: excess exactly 60 degrees = pi/3.
  {
    const t = triangle(fromLonLat(0, 90), fromLonLat(0, 0), fromLonLat(60, 0));
    h.near('spherical-trigonometry: pole plus two equator points 60 deg apart, excess = pi/3', t.excess, Math.PI / 3, 1e-12);
    const r = sineRatios(t);
    h.near('spherical-trigonometry: law of sines, the three ratios agree', Math.max(...r) - Math.min(...r), 0, 1e-12);
  }

  // ---- one degree of great circle is exactly pi R / 180.
  h.near('spherical-trigonometry: 1 degree of great circle = pi R/180 km', gcDistance(0, 0, 0, 1, R_EARTH), (Math.PI * R_EARTH) / 180, 1e-9);
  h.near('spherical-trigonometry: a quarter great circle = pi R/2 km', gcDistance(0, 0, 90, 0, R_EARTH), (Math.PI * R_EARTH) / 2, 1e-9);
  h.near('spherical-trigonometry: arc of two antipodal points = pi', arc(fromLonLat(17, 23), fromLonLat(-163, -23)), Math.PI, 1e-12);

  // ---- Baskar (2021), Tables 5 and 6: four published distances between pairs of printed centres.
  // Budget: one unit in the last printed place of each coordinate, carried to the distance. Four decimals of a
  // degree is 11 m of arc, three decimals is 111 m, and two endpoints contribute, so 0.03 km and 0.3 km.
  {
    const pairs = [
      ['Table 5, 2001 against 2011 population centre', 23.5216, 80.1738, 23.7061, 80.2158, 20.953, 0.03],
      ['Table 5, 2004-05 against 2014-15 GDP centre', 21.8824, 78.3004, 21.6968, 77.9165, 44.689, 0.03],
      ['Table 6, states against districts, equal weights', 22.298, 81.943, 23.788, 80.785, 203.71, 0.3],
      ['Table 6, states against districts, 2011 population', 23.706, 80.216, 23.391, 80.303, 36.173, 0.3],
    ];
    for (const [name, la1, lo1, la2, lo2, want, tol] of pairs) h.near('spherical-trigonometry: Baskar 2021 ' + name, gcDistance(la1, lo1, la2, lo2, R), want, tol);
  }

  // ---- Baskar (2021), Tables 1 and 2: the eight sites, their weights, and the printed optimal supply point.
  {
    const S = [
      [dms(5, 30, 45, 1), dms(15, 30, 30, 1), 2, 7.8343],
      [dms(15, 15, 15, -1), dms(5, 30, 45, 1), 1, 2553.6],
      [dms(40, 15, 45, 1), dms(35, 15, 45, -1), 1, 6362.2],
      [dms(25, 30, 45, -1), dms(25, 15, 30, 1), 1, 3599.3],
      [dms(35, 45, 45, -1), dms(10, 45, 45, 1), 1, 4609.7],
      [dms(20, 30, 30, 1), dms(40, 30, 15, 1), 2, 3172.5],
      [dms(10, 45, 30, 1), dms(30, 30, 30, 1), 1, 1749.5],
      [dms(30, 30, 30, -1), dms(20, 30, 30, -1), 1, 5539.6],
    ];
    const OPT = [0.095125 * (180 / Math.PI), 0.271249 * (180 / Math.PI)];
    let worst = 0, unweighted = 0, weighted = 0;
    for (const [la, lo, w, want] of S) {
      const d = gcDistance(OPT[0], OPT[1], la, lo, R);
      worst = Math.max(worst, Math.abs(d - want));
      unweighted += d; weighted += w * d;
    }
    check(`spherical-trigonometry: all eight Baskar 2021 Table 2 distances reproduce within 0.05 km (worst ${worst.toFixed(4)} km)`, worst < 0.05);
    h.near('spherical-trigonometry: Baskar 2021 printed total 27594.32 km is the UNWEIGHTED sum', unweighted, 27594.32, 0.05);
    check(`spherical-trigonometry: the weighted sum is a different number (${weighted.toFixed(1)} km), so the printed total is not it`, weighted > 30770 && weighted < 30780);

    // The weighted optimum is site 1 itself: the tangent pull of the other seven is below site 1's weight of 2,
    // and would be above a weight of 1. Both sides of that comparison are pinned.
    const v1 = fromLonLat(S[0][1], S[0][0]);
    let g = [0, 0, 0], g1 = [0, 0, 0];
    for (let i = 1; i < S.length; i++) {
      const vi = fromLonLat(S[i][1], S[i][0]), p = dot(vi, v1);
      const t = unit([vi[0] - p * v1[0], vi[1] - p * v1[1], vi[2] - p * v1[2]]);
      g = [g[0] + S[i][2] * t[0], g[1] + S[i][2] * t[1], g[2] + S[i][2] * t[2]];
      g1 = [g1[0] + t[0], g1[1] + t[1], g1[2] + t[2]];
    }
    h.near('spherical-trigonometry: Baskar 2021, weighted tangent pull at site 1 = 1.7333 (below its weight 2)', norm(g), 1.7333, 1e-3);
    h.near('spherical-trigonometry: Baskar 2021, equal-weight pull at site 1 = 1.9928 (above a weight of 1)', norm(g1), 1.9928, 1e-3);
    check('spherical-trigonometry: so the weighted optimum is the site itself and the unweighted one is not', norm(g) < 2 && norm(g1) > 1);
    h.near('spherical-trigonometry: the printed optimal point is 7.83 km from site 1 (Table 2 row 1)', gcDistance(OPT[0], OPT[1], S[0][0], S[0][1], R), 7.83, 0.02);

    // The printed "mass centre" is the plain mean of the printed radian column, not the weighted one.
    const rad = [[0.0962, 0.2707], [-0.2662, 0.0962], [0.7027, -0.6155], [-0.4453, 0.4408], [-0.6242, 0.1878], [0.3579, 0.7069], [0.1878, 0.53254], [-0.5325, -0.3579]];
    h.near('spherical-trigonometry: Baskar 2021 mass centre latitude is the unweighted mean of radians', rad.reduce((s, r) => s + r[0], 0) / 8, -0.06545, 2e-5);
    h.near('spherical-trigonometry: Baskar 2021 mass centre longitude is the unweighted mean of radians', rad.reduce((s, r) => s + r[1], 0) / 8, 0.1576925, 2e-5);
    const wl = rad.reduce((s, r, i) => s + S[i][2] * r[0], 0) / 10;
    check(`spherical-trigonometry: the weighted mean of the radian column is a different latitude (${wl.toFixed(5)} rad)`, Math.abs(wl - (-0.06545)) > 0.05);
  }

  // ---- toLonLat is the inverse of fromLonLat, on a point with no symmetry.
  {
    const p = toLonLat(fromLonLat(-73.9654, 40.7829));
    h.near('spherical-trigonometry: toLonLat inverts fromLonLat (latitude)', p.lat, 40.7829, 1e-11);
    h.near('spherical-trigonometry: toLonLat inverts fromLonLat (longitude)', p.lon, -73.9654, 1e-11);
  }
};
