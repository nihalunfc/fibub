// Checks for src/lib/sci/beam-propagation.ts: Gaussian beam spreading, the Airy pattern (values from scipy.special.j1), the Poisson spot,
// the Talbot effect, energy conservation, angular spectrum against Fresnel, Strehl ratio of defocus (exact sinc^2), the diffraction-limited
// MTF and encircled energy, M^2 of Hermite-Gauss beams, Kolmogorov phase screens, and sampling warnings.
import * as B from '../../src/lib/sci/beam-propagation.ts';
let fails = 0;
const close = (a, b, tol, msg) => { const ok = Math.abs(a - b) <= tol; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg} (${+a.toPrecision(6)} vs ${+b.toPrecision(6)}, tol ${tol})`); if (!ok) fails++; };
const yes = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) fails++; };
const lam = 633e-9, AS = (z, o = {}) => ({ type: 'propagate', method: 'as', z, ...o });

// Gaussian beam: w(z) = w0 sqrt(1 + (z/zR)^2)
{ const n = 256, L = 16e-3, w0 = 1e-3, zR = Math.PI * w0 * w0 / lam, f = B.makeSource(n, L / n, lam, { type: 'gaussian', w0 }), p0 = B.power(f);
  for (const k of [0.5, 1, 2]) { const r = B.propagate(f, AS(k * zR)), m = B.moments(B.intensity(r.field), n, L / n); close(m.wx / (w0 * Math.sqrt(1 + k * k)), 1, 1e-4, `Gaussian beam radius at z = ${k} zR`); }
  close(B.power(B.propagate(f, AS(zR)).field) / p0, 1, 1e-6, 'angular spectrum conserves power (smooth beam)'); }
// Airy pattern (Fourier transform of a circular aperture, lens focal plane)
{ const n = 1024, L = 8e-3, D = 2e-3, F = 0.5, f = B.makeSource(n, L / n, lam, { type: 'plane' }); B.applyElement(f, { type: 'circ', r: D / 2 }); B.applyElement(f, { type: 'lens', f: F });
  const r = B.propagate(f, AS(F)), I = B.intensity(r.field), c = n / 2, I0 = I[c * n + c], dx = L / n;
  for (const [k, ref] of [[12, 0.39087], [24, 0.000575], [38, 0.010106], [50, 0.002466]]) close(I[c * n + c + k] / I0, ref, 0.004, `Airy pattern at ${(k * dx * 1e6).toFixed(0)} µm from the axis, (2 J1(v)/v)^2 from scipy`);
  const r2 = B.propagate(f, { type: 'propagate', method: 'two-step', z: F, pitch: dx }), I2 = B.intensity(r2.field); close(I2[c * n + c] / I[c * n + c], 1, 1e-3, 'two-step Fresnel agrees with the angular spectrum at the focus');
  close(B.power(r.field) / B.power(f), 1, 0.02, 'focusing keeps the power to 2 percent (the band limit trims the aperture edge diffraction)'); }
// Poisson (Arago) spot: on-axis intensity behind an opaque disk equals the unobstructed intensity
{ const n = 512, L = 8e-3, f = B.makeSource(n, L / n, lam, { type: 'plane' }); B.applyElement(f, { type: 'obstacle', r: 1e-3 }); const r = B.propagate(f, AS(1.0)), I = B.intensity(r.field); close(I[(n / 2) * n + n / 2], 1, 0.06, 'Arago spot: on-axis intensity behind a 1 mm disk at 1 m is 1'); }
// Talbot effect: grating of period d images itself at 2 d^2 / lambda (exact: lambda / (1 - sqrt(1 - lambda^2/d^2)))
{ const n = 512, d = 100e-6, L = 64 * d, dx = L / n, f = B.makeSource(n, dx, lam, { type: 'plane' }); B.applyElement(f, { type: 'grating', pitch: d, kind: 'sine' });
  const zT = lam / (1 - Math.sqrt(1 - (lam / d) ** 2)), I0 = B.intensity(f), IT = B.intensity(B.propagate(f, AS(zT)).field), IH = B.intensity(B.propagate(f, AS(zT / 2)).field);
  let e = 0, s = 0; for (let i = 0; i < I0.length; i++) { e += (IT[i] - I0[i]) ** 2; s += I0[i] ** 2; } close(Math.sqrt(e / s), 0, 1e-3, `Talbot self-image at z = 2 d²/λ = ${(zT * 1e3).toFixed(2)} mm (relative error)`);
  close(zT / (2 * d * d / lam), 1, 1e-4, 'exact Talbot length equals the paraxial 2 d²/λ for d >> λ');
  // half-Talbot distance: the pattern is shifted by half a period (4 pixels of 8)
  let e2 = 0; const w = n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = IH[j * n + i], b = I0[j * n + ((i + 4) % w)]; e2 += (a - b) ** 2; } close(Math.sqrt(e2 / s), 0, 2e-3, 'half Talbot distance: image shifted by half a period'); }
// angular spectrum vs Fresnel transfer function vs one-FFT Fresnel for a paraxial beam
{ const n = 256, L = 8e-3, f = B.makeSource(n, L / n, lam, { type: 'gaussian', w0: 0.5e-3 }); B.applyElement(f, { type: 'circ', r: 1.5e-3 });
  const a = B.intensity(B.propagate(f, AS(0.2)).field), t = B.intensity(B.propagate(f, { type: 'propagate', method: 'fresnel-tf', z: 0.2 }).field);
  let e = 0, s = 0; for (let i = 0; i < a.length; i++) { e += (a[i] - t[i]) ** 2; s += a[i] ** 2; } close(Math.sqrt(e / s), 0, 1e-5, 'angular spectrum and Fresnel transfer function agree in the paraxial range');
  const big = B.propagate(f, { type: 'propagate', method: 'fresnel-fft', z: 2 }); close(big.field.dx / (lam * 2 / (n * L / n)), 1, 1e-12, 'one-FFT Fresnel output pitch is λ z / (N dx)');
  const ref = B.propagate(f, AS(2)).field, m1 = B.moments(B.intensity(ref), n, ref.dx), m2 = B.moments(B.intensity(big.field), n, big.field.dx); close(m2.wx / m1.wx, 1, 0.02, 'one-FFT Fresnel and angular spectrum give the same beam size at 2 m'); }
// Fresnel FFT keeps power
{ const n = 256, L = 4e-3, f = B.makeSource(n, L / n, lam, { type: 'gaussian', w0: 0.3e-3 }), r = B.propagate(f, { type: 'propagate', method: 'fresnel-fft', z: 10 }); close(B.power(r.field) / B.power(f), 1, 1e-6, 'one-FFT Fresnel conserves power'); }
// Strehl ratio of defocus: exact (sin a / a)^2 with a = 2 pi c sqrt(3)
{ const n = 256, dx = 1e-5, f = B.makeSource(n, dx, lam, { type: 'plane' }); B.applyElement(f, { type: 'circ', r: 1e-3 }); B.applyElement(f, { type: 'zernike', j: 4, c: 0.1, r: 1e-3 });
  close(B.strehl(f), 0.66255, 0.004, 'Strehl ratio of 0.1 wave RMS defocus = (sin a / a)^2 (pixelised pupil)'); close(Math.exp(-((2 * Math.PI * 0.1) ** 2)), 0.674, 0.001, 'Maréchal approximation exp(-(2 pi sigma)^2) is within 2 percent');
  const g = B.makeSource(n, dx, lam, { type: 'plane' }); B.applyElement(g, { type: 'circ', r: 1e-3 }); close(B.strehl(g), 1, 1e-12, 'Strehl ratio of a flat pupil is 1'); }
// Zernike normalisation: unit RMS over the disk
{ for (const j of [2, 4, 7, 11]) { let s = 0, c = 0; const m = 400; for (let a = 0; a < m; a++) for (let b = 0; b < m; b++) { const x = (a + 0.5) / m * 2 - 1, y = (b + 0.5) / m * 2 - 1, r = Math.hypot(x, y); if (r <= 1) { const z = B.zernike(j, r, Math.atan2(y, x)); s += z * z; c++; } } close(Math.sqrt(s / c), 1, 0.01, `Zernike Noll ${j} has unit RMS`); } }
// diffraction-limited MTF and encircled energy
{ const n = 512, D = 128, dx = 1e-5, f = B.makeSource(n, dx, lam, { type: 'plane' }); B.applyElement(f, { type: 'circ', r: (D / 2) * dx }); const P = B.psf(f), M = B.mtfX(P.I, n);
  close(M.m[D / 2], 0.3910, 0.01, 'diffraction-limited MTF at half the cutoff frequency = 0.391'); close(M.m[D], 0, 0.01, 'MTF is zero at the cutoff frequency D/(λ f)');
  const ee = B.encircled(P.I, n, 'peak'), v0 = 1.22 * n / D; const at = ee.ee[Math.round(v0 - 0.5)]; close(at, 0.8378, 0.012, 'encircled energy inside the first dark ring = 83.8 percent'); }
// M^2 of Hermite-Gauss beams: 2m + 1
{ const n = 256, L = 16e-3, w0 = 1e-3; for (const [m, nn, ex, ey] of [[0, 0, 1, 1], [1, 0, 3, 1], [2, 1, 5, 3]]) { const f = B.makeSource(n, L / n, lam, { type: 'hg', m, n: nn, w0 }), r = B.m2Fit(f, 2 * Math.PI * w0 * w0 / lam); close(r.x.m2, ex, 0.03 * ex, `M² x of HG(${m},${nn}) = ${ex}`); close(r.y.m2, ey, 0.03 * ey, `M² y of HG(${m},${nn}) = ${ey}`); } }
// Laguerre-Gauss ring radius grows with l (peak of |E| at r = w0 sqrt(l/2) for p = 0)
{ const n = 256, L = 8e-3, w0 = 1e-3, f = B.makeSource(n, L / n, lam, { type: 'lg', p: 0, l: 2, w0 }), I = B.intensity(f), c = n / 2; let b = 0, bi = 0; for (let i = c; i < n; i++) if (I[c * n + i] > b) { b = I[c * n + i]; bi = i; } close(((bi - c) * L) / n / (w0 * Math.sqrt(1)), 1, 0.05, 'LG(0,2) intensity ring at r = w0 sqrt(l/2)'); close(I[c * n + c], 0, 1e-9, 'LG beams have a dark centre'); }
// Kolmogorov phase screen: D(r) = 6.88 (r/r0)^(5/3) at small separations
{ const n = 256, L = 0.5, dx = L / n, r0 = 0.05, scr = []; for (let s = 0; s < 60; s++) { const f = B.makeSource(n, dx, lam, { type: 'plane' }); B.applyElement(f, { type: 'screen', r0, seed: 100 + s }); scr.push(f); }
  const lag = 4, D = B.phaseStructure(scr, lag), ref = 6.88 * Math.pow((lag * dx) / r0, 5 / 3); close(D / ref, 1, 0.3, `phase screen structure function at r = ${(lag * dx * 100).toFixed(1)} cm vs 6.88 (r/r0)^(5/3)`); }
// warnings
{ const n = 128, L = 2e-3, f = B.makeSource(n, L / n, lam, { type: 'plane' }); const a = B.applyElement(f, { type: 'lens', f: 0.01 }); yes(!!a.warn, 'a very strong lens on a coarse grid warns about undersampling');
  const r = B.propagate(B.makeSource(n, L / n, lam, { type: 'gaussian', w0: 0.2e-3 }), { type: 'propagate', method: 'fresnel-tf', z: 5 }); yes(r.warnings.some((w) => w.includes('undersampled')), 'Fresnel transfer function warns beyond N dx²/λ');
  const q = B.propagate(B.makeSource(n, L / n, lam, { type: 'plane' }), AS(0.5)); yes(q.warnings.length > 0, 'a plane wave in a small window reaches the edge and warns about wrap-around'); }
// edge cases
yes(typeof B.runPipeline(100, 1e-3, lam, { type: 'plane' }, []) === 'string', 'a grid size that is not a power of two gives a message');
{ const r = B.runPipeline(64, 1e-3, lam, { type: 'gaussian', w0: 1e-4 }, [{ type: 'propagate', method: 'as', z: 0 }]); yes(typeof r !== 'string' && r.warnings[0].includes('Distance 0'), 'zero distance is reported, not computed'); }
process.exit(fails ? 1 : 0);
