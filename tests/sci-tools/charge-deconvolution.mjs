// #T1522 Charge deconvolution. m/z values for the made-up protein (M = 16951.49) and the pairwise charge formula
// were recomputed in Python with plain arithmetic; spectra are synthetic with 15 ppm random m/z error.
import * as C from '../../src/lib/sci/charge-deconvolution.ts';

export default async (check) => {
  const near = (a, b, t) => Math.abs(a - b) <= t, M = 16951.49;
  check('chargedeconv: m/z of z = 10, 17, 25 for M = 16951.49', near(C.mzOf(M, 10), 1696.156276, 1e-6) && near(C.mzOf(M, 17), 998.153747, 1e-6) && near(C.mzOf(M, 25), 679.066876, 1e-6));
  const a = C.mzOf(M, 17), b = C.mzOf(M, 16);
  check('chargedeconv: pairwise formula z = (m2 - H) / (m2 - m1) gives 17', near((b - C.PROTON) / (b - a), 17, 1e-6));
  check('chargedeconv: negative mode m/z = (M - zH) / z', near(C.mzOf(2000, 3, -C.PROTON), 665.659391, 1e-6));

  const p = C.syntheticPeaks(M, { zLow: 10, zHigh: 25, centre: 17, jitterPpm: 15 }), r = C.findSeries(p);
  const s = r.series[0];
  check('chargedeconv: one series, mass within 10 ppm, charges 10 to 25 all found', r.series.length === 1 && Math.abs(s.mass - M) / M * 1e6 < 10 && s.zLow === 10 && s.zHigh === 25 && s.matches.length === 16);
  check('chargedeconv: scatter between charge states below 20 ppm', s.sdPpm < 20 && s.matches.every((m) => Math.abs(m.ppm) < 40));

  const mix = [...C.syntheticPeaks(12359.0, { zLow: 9, zHigh: 20, centre: 13, jitterPpm: 15, seed: 3 }), ...C.syntheticPeaks(M, { zLow: 10, zHigh: 25, centre: 17, jitterPpm: 15, seed: 5, scale: 600 })].sort((x, y) => x.mz - y.mz);
  const rm = C.findSeries(mix).series.map((x) => x.mass).sort((x, y) => x - y);
  check('chargedeconv: two overlapping series both found within 15 ppm', rm.length === 2 && Math.abs(rm[0] - 12359.0) / 12359 * 1e6 < 15 && Math.abs(rm[1] - M) / M * 1e6 < 15);

  const prof = C.toProfile(p, 20000, 0.01, 600, 1800), pk = C.pickProfile(prof, 0.01);
  check('chargedeconv: a 20,000-resolving-power profile is recognised and centroided to 16 peaks', C.looksLikeProfile(prof) && pk.length === 16 && Math.abs(C.findSeries(pk).series[0].mass - M) / M * 1e6 < 20);
  const d = C.deconvolve(pk, { zMin: 5, zMax: 40, h: C.PROTON, mMin: 16000, mMax: 18000, step: 0.5, resolving: 20000 }), top = C.pickMasses(d.m, d.y, 0.5);
  check('chargedeconv: zero-charge spectrum has its tallest peak at the true mass', top.length === 1 && Math.abs(top[0].mass - M) < 1.0);

  const neg = C.syntheticPeaks(M, { zLow: 12, zHigh: 24, centre: 18, jitterPpm: 10, h: -C.PROTON }), rn = C.findSeries(neg, { h: -C.PROTON });
  check('chargedeconv: negative mode with h = -1.007276', rn.series.length === 1 && Math.abs(rn.series[0].mass - M) / M * 1e6 < 10);
  check('chargedeconv: too few peaks or noise gives no series, not an error', C.findSeries([{ mz: 500, i: 1 }, { mz: 700, i: 1 }]).series.length === 0 && C.findSeries([]).series.length === 0 && C.findSeries(C.syntheticPeaks(M, { zLow: 10, zHigh: 12 })).series.length === 0);

  const env = (m0, z, I) => [1, 2.1, 2.6, 2.0, 1.1, 0.5, 0.2].map((f, k) => ({ mz: (m0 + k * 1.00235) / z + C.PROTON, i: I * f }));
  const hr = [...env(8000.5, 8, 500), ...env(8000.5, 7, 300), ...env(5000.3, 5, 200)].sort((x, y) => x.mz - y.mz), ev = C.findEnvelopes(hr);
  check('chargedeconv: isotope spacing gives z = 8, 7 and 5 with fitted charge within 0.01', ev.length === 3 && [8, 7, 5].every((z) => ev.some((e) => e.z === z && Math.abs(e.zFit - z) < 0.01)));
  check('chargedeconv: lowest isotope peak of the z = 8 envelope gives 8000.500', near(ev.find((e) => e.z === 8).lowMass, 8000.5, 1e-3));
  check('chargedeconv: parsePairs reads two columns and skips text', C.parsePairs('mz int\n500.1 20\n300.2,10\n').map((q) => q.mz).join() === '300.2,500.1');
};
