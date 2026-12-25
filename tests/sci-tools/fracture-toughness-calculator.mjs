// #848 fracture toughness calculator: checked against SciPy (brentq for the critical crack, integrate.quad for the
// Paris-law life) for every geometry, and against the closed-form Paris life for constant Y.
import { GEOMETRY, geometryFactor, stressIntensity, criticalStress, criticalCrack, maxCrack, planeStrainSize, plasticZone, parisLife, parisClosed } from '../../src/lib/sci/fracture.ts';

export default async (check, h) => {
  const near = (a, b, rel) => Math.abs(a / b - 1) <= rel;
  const W = 0.1, s = 200, K = 60, a0 = 0.005;
  // SciPy: [Y(a0), critical stress at a0, critical crack, Paris life a0 → critical crack] with Δσ 180, C 5e-12, m 3.
  const want = {
    'centre-inf': [1, 478.73073648171925, 0.028647889756541155, 101420.60928831754],
    'centre-secant': [1.0062132605904193, 475.7746247558025, 0.02204674048911509, 82779.61931667772],
    'centre-tada': [1.0059677445548352, 475.89074209687413, 0.022119501195205508, 83111.73545306142],
    'edge-inf': [1.1215, 426.8664614192771, 0.022776871985576895, 65631.61547487293],
    'edge-finite': [1.1322999375000002, 422.7949862283898, 0.016895681602969816, 48792.303070814494],
    'double-edge': [1.121872812757509, 426.7246082067202, 0.021406720133473816, 62937.38761245706],
    penny: [0.6366197723675814, 751.9884823893002, 0.07068583470577036, 495576.9779207831],
    custom: [1.5, 319.15382432114615, 0.012732395447351622, 19269.33915461434],
  };
  for (const [g, [Y, sc, ac, N]] of Object.entries(want)) {
    const a = criticalCrack(g, K, s, W, 1.5), L = parisLife(g, { a0, af: a, dSigma: 180, C: 5e-12, m: 3, W, custom: 1.5 });
    check(`fracture: ${g} Y, critical stress, critical crack and Paris life match scipy`, near(geometryFactor(g, a0, W, 1.5), Y, 1e-12) && near(criticalStress(g, K, a0, W, 1.5), sc, 1e-12) && near(a, ac, 1e-9) && near(L.N, N, 1e-8));
  }
  check('fracture: K = Yσ√(πa) for a centre crack', near(stressIntensity('centre-inf', 200, 0.005), 25.066282746310005, 1e-14));
  check('fracture: finite-width factors start at the wide-plate values', near(geometryFactor('centre-secant', 1e-9, W), 1, 1e-9) && near(geometryFactor('edge-finite', 0, W), 1.12, 1e-12) && near(geometryFactor('double-edge', 0, W), 1.122, 1e-12));
  check('fracture: secant and Tada centre-crack factors agree within 1 % to a/W = 0.35', [0.05, 0.15, 0.25, 0.35].every((r) => near(geometryFactor('centre-secant', r * W, W), geometryFactor('centre-tada', r * W, W), 0.01)));
  check('fracture: no critical crack inside a finite plate when the stress is tiny', criticalCrack('edge-finite', 60, 1, W) === null && maxCrack('edge-finite', W) === 0.06 && maxCrack('centre-inf', W) === Infinity);
  check('fracture: E399 size 2.5 (K/σy)²', near(planeStrainSize(60, 600), 0.025, 1e-12));
  check('fracture: Irwin plastic zone', near(plasticZone(60, 600, false), 0.01 / (2 * Math.PI), 1e-12) && near(plasticZone(60, 600, true), 0.01 / (6 * Math.PI), 1e-12));
  check('fracture: Simpson Paris life equals the closed form for constant Y', near(parisLife('edge-inf', { a0: 0.001, af: 0.02, dSigma: 100, C: 1e-11, m: 3.5 }).N, parisClosed(1.1215, { a0: 0.001, af: 0.02, dSigma: 100, C: 1e-11, m: 3.5 }), 1e-9));
  check('fracture: Paris closed form for m = 2', near(parisClosed(1, { a0: 0.001, af: 0.01, dSigma: 100, C: 1e-10, m: 2 }), Math.log(10) / (1e-10 * 1e4 * Math.PI), 1e-12));
  { const L = parisLife('centre-inf', { a0: 0.005, af: 0.02, dSigma: 180, C: 5e-12, m: 3 }); check('fracture: a-N curve runs from a0 to af', L.curve.a[0] === 0.005 && near(L.curve.a[L.curve.a.length - 1], 0.02, 1e-12) && L.curve.N[L.curve.N.length - 1] === L.N); }
  check('fracture: every geometry has a name and a formula', Object.values(GEOMETRY).every((x) => x.name && x.formula));

  // New with the article on S235, S355 and an old crane-way steel (MATEC Web Conf 310, 00034, doi:10.1051/matecconf/202031000034).
  // Paris constants from its Table 3, with C quoted for da/dN in MILLIMETRES per cycle and delta-K in MPa root-metre.
  {
    const P = { s235: { Cmm: 2.0e-9, m: 3.26 }, s355: { Cmm: 1.0e-8, m: 2.71 }, crane: { Cmm: 5.0e-10, m: 3.59 } };
    const rate = (p, dK) => p.Cmm * dK ** p.m;
    const crossAt = (a, b) => 10 ** (-(Math.log10(a.Cmm) - Math.log10(b.Cmm)) / (a.m - b.m));
    // The C ratios are exactly 5 and 20 and the exponents differ by exactly 11/20 and 22/25, so the crossings
    // are exact powers: 5^(20/11) and 20^(25/22) MPa root-metre. Pinned to the closed forms, not to decimals.
    h.rel('fracture: S235/S355 Paris laws cross at 5^(20/11) MPa root-m', crossAt(P.s235, P.s355), 5 ** (20 / 11), 1e-12);
    h.rel('fracture: S355/crane Paris laws cross at 20^(25/22) MPa root-m', crossAt(P.s355, P.crane), 20 ** (25 / 22), 1e-12);
    check('fracture: the growth-rate ranking of S235 and S355 reverses across their crossing',
      rate(P.s355, 10) > rate(P.s235, 10) && rate(P.s235, 20) > rate(P.s355, 20));
    check('fracture: S355 is the slowest of the three above its crossing with the crane steel',
      rate(P.s355, 40) < rate(P.s235, 40) && rate(P.s355, 40) < rate(P.crane, 40));
    // Leaving C in mm/cycle shortens the Paris life by exactly 1000, because C enters the integral linearly.
    const o = { a0: 0.002, af: 0.025, dSigma: 90, m: P.s235.m, W: 0.1 };
    const metres = parisLife('edge-finite', { ...o, C: P.s235.Cmm / 1000 }).N;
    const millim = parisLife('edge-finite', { ...o, C: P.s235.Cmm }).N;
    h.rel('fracture: a mm/cycle C left unconverted costs exactly a factor of 1000 in life', metres / millim, 1000, 1e-12);
    // The same three constants on one geometry: the life ratio of the two grades passes through 1.
    const lifeOf = (p, ds) => parisLife('edge-finite', { a0: 0.002, af: 0.025, dSigma: ds, C: p.Cmm / 1000, m: p.m, W: 0.1 }).N;
    check('fracture: S235 outlasts S355 at 45 MPa and no longer does at 135 MPa',
      lifeOf(P.s235, 45) / lifeOf(P.s355, 45) > 1.7 && lifeOf(P.s235, 135) / lifeOf(P.s355, 135) < 1);
  }
};
