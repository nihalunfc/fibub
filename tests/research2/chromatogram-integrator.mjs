// Checks for src/lib/sci/chromatogram-integrator.ts. References (chromatogram-integrator.ref.json) come from scipy 1.18:
// signal.savgol_filter, special.erfc, stats.linregress, and a dense-grid (0.002) numpy measurement of an exponentially modified Gaussian
// peak (width at half height, USP tailing at 5 %, asymmetry at 10 %, plates). Areas of Gaussians are checked against the exact A = h sigma sqrt(2 pi).
// Run: node tests/research2/chromatogram-integrator.mjs
import { readFileSync } from 'node:fs';
import { savgol } from '../../src/lib/sci/signal-smoother.ts';
import * as I from '../../src/lib/sci/chromatogram-integrator.ts';
const R = JSON.parse(readFileSync(new URL('./chromatogram-integrator.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS' : 'FAIL') + '  ' + m); if (!c) fails++; };
const rel = (a, b, tol, m) => ok(Math.abs(a - b) <= tol * Math.abs(b), `${m} (got ${+a.toPrecision(6)}, want ${+b.toPrecision(6)})`);
const grid = (n, step) => Array.from({ length: n }, (_, i) => +(i * step).toFixed(9));
const gauss = (t, A, mu, s) => (A / (s * Math.sqrt(2 * Math.PI))) * Math.exp(-((t - mu) ** 2) / (2 * s * s));
const NOB = { ...I.DEFAULTS, baseline: 'none', window: 9, minHeight: 0 };

// 1. Savitzky-Golay (smoothing and derivative, edges included) vs scipy
{ const f = savgol(R.sg.y, 11, 3), d = savgol(R.sg.y, 11, 3, 1, 0.25); let m = 0, md = 0; f.forEach((v, i) => { m = Math.max(m, Math.abs(v - R.sg.f[i])); md = Math.max(md, Math.abs(d[i] - R.sg.d[i])); });
  ok(m < 1e-9 && md < 1e-9, `Savitzky-Golay smoothing and first derivative equal scipy over 60 points, ends included (worst ${Math.max(m, md).toExponential(1)})`); }
// 2. erfc and the EMG model
{ let m = 0; for (const [x, v] of R.erfc) m = Math.max(m, Math.abs(I.erfc(x) - v)); ok(m < 2e-7, `erfc equals scipy.special.erfc (worst ${m.toExponential(1)})`);
  const e = R.emg, t = grid(5000, 0.002); let a = 0, prev = I.emg(0, e.A, e.mu, e.s, e.tau); for (let i = 1; i < t.length; i++) { const v = I.emg(t[i], e.A, e.mu, e.s, e.tau); a += 0.5 * (v + prev) * 0.002; prev = v; } rel(a, e.trapz, 1e-4, 'EMG peak model integrates to its area A'); }
// 3. a clean Gaussian on a sloping baseline: area, USP measures, with every baseline
{ const t = grid(1201, 0.01), s = 0.1, y = t.map((x) => 5 + 0.8 * x + gauss(x, 30, 6, s));
  for (const b of ['als', 'linear', 'rolling']) { const r = I.integrate(t, y, { ...I.DEFAULTS, baseline: b, minHeight: 1 }); rel(r.peaks[0].area, 30, 0.02, `Gaussian area A = h sigma sqrt(2 pi) = 30 with the ${b} baseline on a sloping floor`); ok(r.peaks.length === 1, `exactly one peak found (${b})`); }
  const p = I.integrate(t, y, { ...I.DEFAULTS, baseline: 'als', minHeight: 1 }).peaks[0];
  rel(p.w50, 2.35482 * s, 0.01, 'width at half height = 2.3548 sigma'); rel(p.tailing, 1, 0.02, 'USP tailing of a symmetric peak is 1'); rel(p.asymmetry, 1, 0.02, 'asymmetry at 10 % of a symmetric peak is 1'); rel(p.plates, 5.545 * (6 / (2.35482 * s)) ** 2, 0.02, 'USP half-height plate count = 5.545 (tR / w)^2'); rel(p.t, 6, 0.001, 'retention time is the apex (parabolic refinement)'); }
// 4. tailing EMG peak vs the dense numpy measurement
{ const e = R.emg, t = grid(1001, 0.01), y = t.map((x) => I.emg(x, e.A, e.mu, e.s, e.tau)), p = I.integrate(t, y, { ...NOB, window: 7 }).peaks[0];
  rel(p.w50, e.w50, 0.03, 'EMG width at half height vs numpy'); rel(p.tailing, e.tailing, 0.03, 'EMG USP tailing factor (5 %) vs numpy'); rel(p.asymmetry, e.asym, 0.04, 'EMG asymmetry factor (10 %) vs numpy'); rel(p.plates, e.plates, 0.06, 'EMG plate count vs numpy'); rel(p.area, e.A, 0.03, 'EMG area A recovered'); }
// 5. resolution, area %, and drop-line split of two overlapping Gaussians
{ const t = grid(1001, 0.01), y = t.map((x) => gauss(x, 40, 4, 0.1) + gauss(x, 20, 4.45, 0.1)), r = I.integrate(t, y, { ...NOB, mode: 'drop' }), [a, b] = r.peaks;
  ok(r.peaks.length === 2, 'two overlapping peaks found'); const w = 2.35482 * 0.1; rel(b.resolution, (1.18 * 0.45) / (2 * w), 0.03, 'resolution Rs = 1.18 (t2 - t1) / (w1 + w2)');
  let va = 0, vb = 0; const v = a.end; for (let i = 0; i < t.length - 1; i++) { const q = 0.5 * (y[i] + y[i + 1]) * 0.01; if (i >= a.start && i < v) va += q; if (i >= b.start && i < b.end) vb += q; }
  rel(a.area, va, 1e-9, 'drop-line area equals the trapezoid sum to the valley (numpy-style)'); rel(a.areaPct + b.areaPct, 100, 1e-12, 'area % adds to 100'); ok(a.fusedRight && b.fusedLeft, 'the two peaks share a valley'); }
// 6. valley-to-valley and tangent skim: the rider and its parent
{ const t = grid(1001, 0.01), y = t.map((x) => I.emg(x, 100, 3, 0.08, 0.12) + gauss(x, 5, 3.55, 0.07)), P = { ...NOB, riderRatio: 0.2 };
  const d = I.integrate(t, y, { ...P, mode: 'drop' }).peaks, tg = I.integrate(t, y, { ...P, mode: 'tangent' }).peaks, vv = I.integrate(t, y, { ...P, mode: 'valley' }).peaks;
  ok(d.length === 2 && tg.length === 2 && tg[1].skim === 'rider' && tg[0].skim === 'parent', 'the small peak on the big one is treated as a rider');
  rel(tg[0].area + tg[1].area, d[0].area + d[1].area, 1e-9, 'tangent skim moves area between parent and rider but keeps the total'); ok(tg[1].area < d[1].area && tg[1].area > 0, `the rider's skimmed area is smaller than its drop-line area (${tg[1].area.toFixed(2)} < ${d[1].area.toFixed(2)})`);
  ok(vv[0].area < d[0].area || vv[1].area < d[1].area, 'valley-to-valley lifts the baseline to the valley, so areas are smaller than with drop-lines'); }
// 7. calibration vs scipy.stats.linregress
{ const c = I.calibrate(R.cal.x, R.cal.y); rel(c.slope, R.cal.slope, 1e-9, 'slope'); rel(c.intercept, R.cal.intercept, 1e-9, 'intercept'); rel(c.r2, R.cal.r2, 1e-9, 'R squared'); rel(c.seSlope, R.cal.se, 1e-9, 'standard error of the slope'); rel(c.seIntercept, R.cal.seI, 1e-9, 'standard error of the intercept');
  rel(c.lod, R.cal.lod, 1e-9, 'LOD = 3.3 s / slope'); rel(c.loq, R.cal.loq, 1e-9, 'LOQ = 10 s / slope'); rel(I.quantify(c, c.intercept + c.slope * 7), 7, 1e-12, 'an area on the line gives back its amount');
  const z = I.calibrate(R.cal.x, R.cal.y, true); rel(z.slope, R.cal.slope0, 1e-9, 'slope through the origin'); rel(z.sdResidual, R.cal.s0, 1e-9, 'residual SD through the origin (n - 1 degrees of freedom)'); }
// 8. manual edits
{ const e = I.exampleChromatogram({ noise: 0.05 }), P = { ...I.DEFAULTS, minHeight: 1 }, base = I.integrate(e.t, e.y, P);
  const rm = I.integrate(e.t, e.y, P, { add: [], remove: [base.peaks[0].t], split: [] }); ok(rm.peaks.length === base.peaks.length - 1 && !rm.peaks.some((p) => Math.abs(p.t - base.peaks[0].t) < 0.1), 'Remove peak drops the one clicked');
  const hi = I.integrate(e.t, e.y, { ...P, minHeight: 250 }), ad = I.integrate(e.t, e.y, { ...P, minHeight: 250 }, { add: [2.14], remove: [], split: [] }); ok(ad.peaks.length === hi.peaks.length + 1 && ad.peaks.some((p) => p.manual && Math.abs(p.t - 2.14) < 0.1), 'Add peak finds the small peak the height filter had skipped');
  const big = base.peaks.find((p) => Math.abs(p.t - 9.1) < 0.2), sp = I.integrate(e.t, e.y, P, { add: [], remove: [], split: [9.05] }); ok(sp.peaks.length === base.peaks.length + 1, 'Split peak cuts one peak into two at the clicked time'); void big; }
// 9. edge cases
{ const t = grid(500, 0.02), flat = I.integrate(t, t.map(() => 3), I.DEFAULTS); ok(flat.peaks.length === 0, 'a flat trace has no peaks');
  let threw = false; try { I.integrate([1, 2, 3], [1, 2, 3]); } catch { threw = true; } ok(threw, 'fewer than 5 points gives a clear error');
  const tu = grid(400, 0.02).map((x, i) => x + 0.004 * Math.sin(i)), y = tu.map((x) => gauss(x, 20, 4, 0.1)), r = I.integrate(tu, y, { ...NOB });
  ok(r.resampled && r.peaks.length === 1 && Math.abs(r.peaks[0].area - 20) < 0.5, 'unevenly spaced times are resampled and still integrate correctly');
  const tl = grid(300, 0.02), edge = I.integrate(tl, tl.map((x) => gauss(x, 5, 5.9, 0.1)), NOB); ok(edge.peaks.length === 1, 'a peak cut off by the end of the run does not crash'); }
// 10. weighted calibration vs statsmodels WLS (weights 1/x and 1/x^2; standards 0.5, 1, 2, 5, 10, 50, 100), and S/N limits
{ const x = [0.5, 1, 2, 5, 10, 50, 100], a = [21.0, 40.2, 83.5, 198.0, 410.5, 1985.0, 4090.0];
  const W = { '1/x': { slope: 40.505413721692605, intercept: 0.43396969925634465, r2: 0.9997704488245953, seS: 0.2744844100763121, seI: 1.82061555285558, s: 3.425080066526279, slope0: 40.523442136498495, r20: 0.9997856551373501 }, '1/x2': { slope: 40.35739928503296, intercept: 0.7044921683470946, r2: 0.9994474035965734, seS: 0.4243871489787475, seI: 0.48770007792548214, s: 0.8730979535829192, slope0: 40.74285714285715, r20: 0.9995353101321008 } };
  for (const [k, w] of Object.entries(W)) { const c = I.calibrate(x, a, false, k), mean = x.reduce((u, v) => u + (k === '1/x' ? 1 / v : 1 / (v * v)), 0) / x.length;
    rel(c.slope, w.slope, 1e-9, `weighted ${k}: slope equals statsmodels WLS`); rel(c.intercept, w.intercept, 1e-9, `weighted ${k}: intercept`); rel(c.r2, w.r2, 1e-9, `weighted ${k}: weighted R squared`); rel(c.seSlope, w.seS, 1e-9, `weighted ${k}: SE of the slope`); rel(c.seIntercept, w.seI, 1e-9, `weighted ${k}: SE of the intercept`);
    rel(c.sdResidual, w.s / Math.sqrt(mean), 1e-9, `weighted ${k}: residual SD (weights scaled to average 1)`); const z = I.calibrate(x, a, true, k); rel(z.slope, w.slope0, 1e-9, `weighted ${k}: slope through zero`); rel(z.r2, w.r20, 1e-9, `weighted ${k}: R squared through zero`); }
  const u = I.calibrate(x, a), n = I.calibrate(x, a, false, 'none'); rel(u.slope, n.slope, 1e-15, 'default weighting is none (today\'s behaviour)');
  let thr = false; try { I.calibrate([0, 1, 2], [1, 2, 3], false, '1/x'); } catch { thr = true; } ok(thr, 'weighting with an amount of zero gives a clear error');
  const cal = I.calibrate(R.cal.x, R.cal.y), lim = I.snLimits(cal, 0.24472522982274486, 39.971 / 219.232); rel(lim.lod, 3 * 0.24472522982274486 * (39.971 / 219.232) / cal.slope, 1e-12, 'S/N 3 limit = 3 noise (area/height) / slope'); rel(lim.loq / lim.lod, 10 / 3, 1e-12, 'S/N 10 limit is 10/3 of the S/N 3 limit');
  rel(I.snLimits(cal, 1, 1, { ptp: true }).lod, 1.5 / cal.slope, 1e-12, 'peak-to-peak noise uses S/N = 2H/h'); }
// 11. noise and S/N from the raw trace vs scipy (savgol window 11 order 3 then robust SD of the residual 0.244725229822...)
{ const e = I.exampleChromatogram(), r = I.integrate(e.t, e.y, { ...I.DEFAULTS, minHeight: 5 }); rel(r.noiseRaw, 0.24472522982274486, 1e-6, 'raw noise = 1.4826 MAD of (data - Savitzky-Golay) equals scipy'); rel(r.peaks[0].sn, r.peaks[0].height / r.noiseRaw, 1e-12, 'S/N = height / noise'); }
// 12. plate counts: Gaussian (all three equal (tR / sigma)^2), EMG moments (exact (mu + tau)^2 / (sigma^2 + tau^2)) and tangent (dense numpy measurement)
{ const t = grid(1201, 0.01), g = I.integrate(t, t.map((x) => gauss(x, 30, 6, 0.1)), NOB).peaks[0];
  rel(g.plates, 3600, 0.02, 'Gaussian half-height plates = (tR / sigma)^2'); rel(g.platesTangent, 3600, 0.03, 'Gaussian tangent plates = 16 (tR / Wb)^2 = (tR / sigma)^2'); rel(g.platesMoment, 3600, 0.03, 'Gaussian moment plates = (tR / sigma)^2');
  const t2 = grid(801, 0.01), e = I.integrate(t2, t2.map((x) => I.emg(x, 100, 3, 0.08, 0.12)), { ...NOB, window: 7 }).peaks[0];
  rel(e.platesMoment, 468, 0.08, 'EMG moment plates = (mu + tau)^2 / (sigma^2 + tau^2) = 468 (within 8 %: the peak is cut where it falls to 0.5 % of its height)'); rel(e.platesTangent, 765.8, 0.05, 'EMG tangent plates vs numpy dense measurement (765.8)'); ok(e.plates > e.platesMoment && e.platesTangent > e.platesMoment, 'a tailing peak gives fewer moment plates than half-height or tangent plates'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
