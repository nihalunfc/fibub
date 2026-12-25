// Checks for src/lib/sci/aperture-photometry.ts. References: scipy.integrate.quad for circle/rectangle overlaps, a numpy
// implementation of the same photometry steps (centre-in-annulus sky with sigma clipping, aperture sums with 200 x 200
// sub-pixels, the CCD equation) run on the same image, analytic Gaussian enclosed flux, and Python's datetime for the Julian date.
// Run: node tests/research2/aperture-photometry.mjs
import * as A from '../../src/lib/sci/aperture-photometry.ts';
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS' : 'FAIL') + '  ' + m); if (!c) fails++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m} (got ${+a.toPrecision(7)}, want ${+b.toPrecision(7)})`);
const rel = (a, b, tol, m) => ok(Math.abs(a - b) <= tol * Math.abs(b), `${m} (got ${+a.toPrecision(7)}, want ${+b.toPrecision(7)})`);

// 1. exact circle / pixel overlap vs scipy quad
{ let worst = 0;
  for (const [a, b, c, d, r, want] of [[-0.5, 0.5, -0.5, 0.5, 0.3, 0.2827433388230816], [-0.5, 0.5, -0.5, 0.5, 0.5, 0.7853981633974495], [-0.5, 0.5, -0.5, 0.5, 0.6, 0.9509111307851081], [0.2, 1.2, -0.3, 0.7, 1.0, 0.7330859505246171], [1.5, 2.5, 0.5, 1.5, 2.0, 0.21382832541752533], [-3, 3, -3, 3, 2.0, 12.566370614359192], [0, 1, 0, 1, 1, 0.7853981633974482], [2, 3, -0.5, 0.5, 2.4, 0.38252407086391954]]) worst = Math.max(worst, Math.abs(A.circleRectArea(a, b, c, d, r) - want));
  ok(worst < 1e-10, `circle-rectangle overlap area vs scipy at 8 cases (worst ${worst.toExponential(1)})`); }
// 2. aperture area of a whole aperture = pi r^2
{ const img = { w: 41, h: 41, data: new Float32Array(41 * 41).fill(1) }; for (const r of [2.3, 5, 7.77]) rel(A.apertureSum(img, 20.4, 19.7, r).area, Math.PI * r * r, 1e-12, `aperture area for r = ${r} is pi r^2 (flat image sums to the area)`); }
// 3. Gaussian star: enclosed flux vs the analytic 1 - exp(-r^2 / 2 sigma^2) (a broad star, so pixelation is negligible)
{ const fw = 9.4, s = fw / 2.3548, img = { w: 101, h: 101, data: new Float32Array(101 * 101) }; A.addGaussianStar(img, 50.43, 50.71, 10000, fw);
  for (const r of [4, 6, 9, 14]) { const got = A.apertureSum(img, 50.43, 50.71, r).sum; near(got / 10000, 1 - Math.exp(-r * r / (2 * s * s)), 4e-3, `Gaussian enclosed flux for r = ${r} equals 1 - exp(-r^2/2 sigma^2)`); }
  near(A.apertureSum(img, 50.43, 50.71, 24).sum, 10000, 1, 'total flux of the Gaussian is recovered (r = 24)');
  near(A.fwhmFromGrowth(img, 50.43, 50.71, 0, 26), fw, 0.06, 'FWHM from the curve of growth (2 x half-light radius) = input FWHM 9.4');
  const sm = { w: 61, h: 61, data: new Float32Array(61 * 61) }; A.addGaussianStar(sm, 30.43, 30.71, 10000, 4); near(A.fwhmFromGrowth(sm, 30.43, 30.71, 0, 14), 4, 0.12, 'FWHM of a 4 px star (pixel smoothing adds about 1 %)'); }
// 4. sigma-clipped sky vs numpy (same algorithm: clip at 3 std about the median, repeat)
{ const v = [100.2, 99.8, 100.5, 99.1, 100.9, 100.1, 99.7, 100.3, 99.9, 100.0, 100.4, 99.6, 100.2, 99.5, 100.6, 350.0, 100.1, 99.9, 120.0, 100.0], c = A.sigmaClip(v);
  near(c.median, 100.05, 1e-12, 'sigma-clipped median'); near(c.std, 0.4273340368903095, 1e-9, 'sigma-clipped standard deviation'); ok(c.n === 18, 'two outliers clipped (350 and 120)');
  ok(Math.abs(A.median(v) - 100.1) < 0.2 && c.n < v.length, 'the plain median is also near 100; clipping removes the outliers'); }
// 5. photometry of the same image as numpy: sky, flux and CCD-equation SNR (photutils-style steps, 200 x 200 sub-pixels)
{ const d = JSON.parse((await import('node:fs')).readFileSync(new URL('./aperture-photometry.img.json', import.meta.url), 'utf8')); const img = { w: d.w, h: d.h, data: Float32Array.from(d.data) };
  const REF = [{ sky: 499.9737548828125, skystd: 8.16883428981471, nsky: 487, area: 113.09770000000002, flux: 20517.437978041853, snr: 81.67657081781545 }, { sky: 499.66058349609375, skystd: 7.991202451407611, nsky: 490, area: 113.09770000000002, flux: 6042.987975742311, snr: 26.158538436554867 }];
  const p = { r: 6, rin: 10, rout: 16, gain: 1.5, readNoise: 6, dark: 0.4, exptime: 30, zeroPoint: 25, saturation: 60000 };
  [[30.37, 35.81], [55.6, 20.2]].forEach(([x, y], k) => { const m = A.measure(img, x, y, p), r = REF[k];
    near(m.sky, r.sky, 1e-6, `star ${k + 1}: sky (sigma-clipped annulus median)`); ok(m.nsky === r.nsky, `star ${k + 1}: ${m.nsky} sky pixels kept (numpy ${r.nsky})`);
    rel(m.npix, r.area, 2e-4, `star ${k + 1}: aperture area`); rel(m.flux, r.flux, 5e-5, `star ${k + 1}: flux = sum - area x sky`); rel(m.snr, r.snr, 5e-4, `star ${k + 1}: CCD-equation SNR`); }); }
// 6. SNR formula by hand: bright star, no noise terms except photon noise
{ const img = { w: 60, h: 60, data: new Float32Array(3600).fill(0) }; A.addGaussianStar(img, 30, 30, 1e6, 3); const m = A.measure(img, 30, 30, { r: 10, rin: 12, rout: 20, gain: 2, readNoise: 0, dark: 0, exptime: 1, zeroPoint: 25, saturation: 1e9 });
  rel(m.snr, Math.sqrt(1e6 * 2), 1e-6, 'SNR of a background-free star = sqrt(electrons)'); rel(m.fluxErr, Math.sqrt(1e6 * 2) / 2, 1e-6, 'flux error in ADU = sqrt(N) / gain');
  near(m.mag, 25 - 2.5 * Math.log10(1e6), 1e-6, 'magnitude zero point: m = zp - 2.5 log10(flux)'); near(m.magErr, 1.0857 / m.snr, 1e-12, 'magnitude error = 1.0857 / SNR');
  const m2 = A.measure(img, 30, 30, { r: 10, rin: 12, rout: 20, gain: 2, readNoise: 0, dark: 0, exptime: 50, zeroPoint: 25, saturation: 1e9 }); near(m2.mag - m.mag, 2.5 * Math.log10(50), 1e-6, 'magnitude is per second of exposure'); }
// 7. centroid accuracy
{ const fw = 4, img = { w: 100, h: 100, data: new Float32Array(1e4) }; A.addGaussianStar(img, 50.37, 40.81, 8000, fw);
  const c = A.centroid(img, 49, 42, { fwhm: fw, box: 6, sky: 0 }); near(c.x, 50.37, 0.01, 'noise-free centroid x'); near(c.y, 40.81, 0.01, 'noise-free centroid y');
  const R = A.rng(9); let ex = 0, ey = 0; const n = 40;
  for (let k = 0; k < n; k++) { const im = { w: 100, h: 100, data: new Float32Array(1e4) }; for (let i = 0; i < 1e4; i++) im.data[i] = 100 + 5 * R.n(); A.addGaussianStar(im, 50.37, 40.81, 8000, fw); const cc = A.centroid(im, 49, 42, { fwhm: fw, box: 6 }); ex += (cc.x - 50.37) ** 2; ey += (cc.y - 40.81) ** 2; }
  const rms = Math.sqrt((ex + ey) / (2 * n)); ok(rms < 0.04, `centroid error with noise (SNR about 150): rms ${rms.toFixed(3)} px per axis`); }
// 8. saturation, edge and bad-size warnings
{ const img = { w: 60, h: 60, data: new Float32Array(3600).fill(100) }; A.addGaussianStar(img, 30, 30, 1e6, 3);
  const m = A.measure(img, 30, 30, { r: 6, rin: 8, rout: 14, gain: 1, readNoise: 5, dark: 0, exptime: 1, zeroPoint: 25, saturation: 50000 }); ok(m.saturated && m.note.includes('Saturated'), 'saturated star is flagged');
  const e = A.measure(img, 3, 30, { r: 6, rin: 8, rout: 14, gain: 1, readNoise: 5, dark: 0, exptime: 1, zeroPoint: 25, saturation: 1e9 }); ok(e.edge && !e.ok, 'star near the edge is flagged');
  const b = A.measure(img, 30, 30, { r: 9, rin: 8, rout: 14, gain: 1, readNoise: 5, dark: 0, exptime: 1, zeroPoint: 25, saturation: 1e9 }); ok(!b.ok && b.note.includes('Sizes'), 'aperture larger than the sky ring gives a message'); }
// 9. time: JD from DATE-OBS plus half the exposure (Python datetime), MJD-OBS, and missing time
{ const h = (o) => ({ get: (k) => (k in o ? String(o[k]) : undefined), num: (k) => (typeof o[k] === 'number' ? o[k] : undefined) });
  near(A.frameInfo(h({ 'DATE-OBS': '2026-11-14T01:30:00', EXPTIME: 60 })).jd, 2461358.562847222, 1e-9, 'mid-exposure JD from DATE-OBS + EXPTIME/2');
  near(A.isoToJd('2020-02-29T23:59:30'), 2458909.499652778, 1e-9, 'JD of a leap-day time');
  near(A.frameInfo(h({ 'MJD-OBS': 59000.5, EXPTIME: 100 })).jd, 2459001 + 50 / 86400, 1e-9, 'JD from MJD-OBS');
  ok(Number.isNaN(A.frameInfo(h({})).jd), 'no time keywords gives NaN (the tool then uses frame numbers)'); }
// 10. detection and tracking on the synthetic run
{ const D = A.makeDemo(11, 20, 192), f0 = D.frames[0], f9 = D.frames[19]; const s0 = A.detectStars(f0.img, { fwhm: 3.6, saturation: 60000 }), s9 = A.detectStars(f9.img, { fwhm: 3.6, saturation: 60000 });
  ok(s0.length === 9 && s9.length === 9, `all 9 synthetic stars detected in the first and last frame (${s0.length}, ${s9.length})`);
  let worst = 0; for (const t of f0.truth) { const m = s0.reduce((a, s) => (Math.hypot(s.x - t.x, s.y - t.y) < Math.hypot(a.x - t.x, a.y - t.y) ? s : a)); worst = Math.max(worst, Math.hypot(m.x - t.x, m.y - t.y)); } ok(worst < 0.2, `detected centres within 0.2 px of the truth (worst ${worst.toFixed(3)})`);
  const sh = A.estimateShift(s0, s9), tr = { dx: f9.truth[0].x - f0.truth[0].x, dy: f9.truth[0].y - f0.truth[0].y }; ok(sh && Math.hypot(sh.dx - tr.dx, sh.dy - tr.dy) < 0.1 && sh.n >= 8, `frame shift (${sh?.dx.toFixed(2)}, ${sh?.dy.toFixed(2)}) vs true (${tr.dx.toFixed(2)}, ${tr.dy.toFixed(2)})`); }
// 11. differential photometry removes the common transparency and finds the injected dip
{ const D = A.makeDemo(11, 80, 192), p = { r: 7, rin: 12, rout: 18, gain: 1.5, readNoise: 6, dark: 0, exptime: 60, zeroPoint: 25, saturation: 60000 };
  const fl = D.frames.map((f) => ({ target: A.measure(f.img, f.truth[0].x, f.truth[0].y, p), comps: [1, 2, 3, 4].map((k) => A.measure(f.img, f.truth[k].x, f.truth[k].y, p)) }));
  const dp = fl.map(A.differential), rel0 = dp.slice(0, 8).reduce((a, b) => a + b.rel, 0) / 8, mid = dp.slice(36, 44).reduce((a, b) => a + b.rel, 0) / 8;
  const raw0 = fl[0].target.flux, rawN = fl[79].target.flux;
  ok(Math.abs(rawN / raw0 - 1) > 0.04, `raw flux changes by ${(100 * (rawN / raw0 - 1)).toFixed(1)} % over the run (transparency)`);
  near(mid / rel0, 1 - D.truth.depth, 0.0035, `differential flux shows the injected ${100 * D.truth.depth} % dip (${(mid / rel0).toFixed(4)})`);
  const out = dp.filter((_, i) => i < 25 || i > 60).map((d) => d.rel / rel0), sd = Math.sqrt(out.reduce((a, b) => a + (b - 1) ** 2, 0) / out.length), pred = dp[0].relErr / dp[0].rel;
  ok(sd < 1.4 * pred && sd > 0.7 * pred, `out-of-transit scatter ${(sd * 1e4).toFixed(1)} x 1e-4 agrees with the predicted error ${(pred * 1e4).toFixed(1)} x 1e-4`);
  const ck = A.checkStars(fl); ok(ck.length === 4 && ck.every((c) => c.rms < 4 * c.expected), 'comparison stars are steady (no variable among them)'); }
// 12. detrending and edge cases
{ const x = Array.from({ length: 50 }, (_, i) => i), y = x.map((t) => (1 + 0.003 * t - 0.00002 * t * t)), d = A.detrend(x, y, 2); ok(Math.max(...d.y.map((v) => Math.abs(v - 1))) < 1e-9, 'a quadratic trend is removed exactly');
  const mask = x.map((t) => t < 10 || t > 40), y2 = x.map((t, i) => (1 + 0.002 * t) * (t > 20 && t < 30 ? 0.98 : 1)); const d2 = A.detrend(x, y2, 1, mask); near(d2.y[25], 0.98, 5e-4, 'trend fitted outside the dip keeps the dip depth');
  const bad = A.differential({ target: { ok: false }, comps: [] }); ok(!bad.ok && Number.isNaN(bad.rel), 'no comparison stars gives no differential value (not NaN on screen: the tool shows a message)'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
