// Checks for src/lib/sci/deconvolution-3d.ts (3-D z-stack deconvolution) against numpy / scipy. The references (image-deconvolution-3d.ref.json) and the
// two small TIFF fixtures were made by image-deconvolution-3d.ref.py with numpy.fft.fftn, scipy.ndimage.convolve (mirrored edges), scipy.special.j0/j1,
// scipy.integrate.quad and tifffile. Run: node tests/research2/image-deconvolution-3d.mjs
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import * as D from '../../src/lib/sci/deconvolution-3d.ts';
import { readStack } from '../../src/lib/sci/microscopy-stack.ts';
const R = JSON.parse(readFileSync(new URL('./image-deconvolution-3d.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS' : 'FAIL') + '  ' + m); if (!c) fails++; };
const maxrel = (a, b) => { let m = 0, s = 0; for (let i = 0; i < b.length; i++) s = Math.max(s, Math.abs(b[i])); for (let i = 0; i < b.length; i++) m = Math.max(m, Math.abs(a[i] - b[i])); return m / s; };
const vol = (w, h, d, a) => ({ w, h, d, data: Float32Array.from(a) });
const fx = (p) => new URL(`../fixtures/${p}`, import.meta.url);
const buf = (p) => { const b = readFileSync(fx(p)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); };

// 1. 3-D FFT vs numpy.fft.fftn, and back
{ const f = R.fft, re = Float64Array.from(f.re), im = Float64Array.from(f.im); D.fft3(re, im, f.W, f.H, f.D);
  let m = 0; for (let i = 0; i < re.length; i++) m = Math.max(m, Math.abs(re[i] - f.Fre[i]), Math.abs(im[i] - f.Fim[i]));
  ok(m < 1e-11, `3-D FFT of 8 x 4 x 4 numbers equals numpy.fft.fftn (worst ${m.toExponential(1)})`);
  D.fft3(re, im, f.W, f.H, f.D, true); let r = 0; for (let i = 0; i < re.length; i++) r = Math.max(r, Math.abs(re[i] - f.re[i]), Math.abs(im[i] - f.im[i])); ok(r < 1e-12, 'the inverse 3-D FFT returns the numbers'); }
// 2. 3-D convolution with an asymmetric PSF equals scipy.ndimage.convolve with mirrored edges
{ const c = R.conv, b = D.blur3(vol(c.w, c.h, c.d, c.v), vol(c.pw, c.ph, c.pd, c.p)); ok(maxrel(b.data, c.ref) < 1e-6, `3-D FFT convolution (mirrored edges, asymmetric 5 x 3 x 3 PSF) equals scipy.ndimage.convolve (worst ${maxrel(b.data, c.ref).toExponential(1)})`); }
// 3. Gaussian PSF: separate xy and z sigma, normalised, widths, anisotropy
{ const g = R.gauss, p = D.gaussianPsf3(g.sxy, g.sz); ok(p.w === g.w && p.d === g.d && maxrel(p.data, g.data) < 1e-6, `Gaussian 3-D PSF (sigma xy 1.3, z 0.8 voxels) has the numpy shape ${p.w} x ${p.h} x ${p.d} and values`);
  const q = D.gaussianPsf3(2, 4), s = q.data.reduce((a, b) => a + b, 0), f = D.psfFwhm3(q); ok(Math.abs(s - 1) < 1e-6 && Math.abs(f.x - 2.3548 * 2) < 0.2 && Math.abs(f.y - f.x) < 1e-9 && Math.abs(f.z - 2.3548 * 4) < 0.3, `PSF sums to 1 and its widths are 2.355 sigma in each direction (x ${f.x.toFixed(2)}, z ${f.z.toFixed(2)})`); }
// 4. voxel anisotropy: the same optics in voxels of different size
{ const sxy = D.sigmaXYFromNA(520, 1.2), sz = D.sigmaZFromNA(520, 1.2, 1.33), z0 = D.axialZero(520, 1.2, 1.33);
  const a = D.gaussianPsf3(sxy / 65, sz / 50), b = D.gaussianPsf3(sxy / 65, sz / 100), fa = D.psfFwhm3(a), fb = D.psfFwhm3(b);
  ok(Math.abs(sxy - 91) < 1e-9 && Math.abs(z0 - 520 / (1.33 - Math.sqrt(1.33 ** 2 - 1.2 ** 2))) < 1e-9 && Math.abs(sz - 0.376 * z0) < 1e-9, `sigma xy = 0.21 lambda / NA = ${sxy.toFixed(1)} nm, axial zero ${z0.toFixed(0)} nm, sigma z ${sz.toFixed(0)} nm`);
  ok(Math.abs(fa.z / fb.z - 2) < 0.1 && Math.abs(fa.x - fb.x) < 1e-4 && Math.abs(D.zScaleOf(65, 200) - 0.325) < 1e-12 && D.zScaleOf(0, 5) === 1, `halving the z step doubles the PSF's width in slices and leaves xy alone (ratio ${(fa.z / fb.z).toFixed(2)})`); }
// 5. Bessel J0, Born-Wolf integral vs scipy.integrate.quad, the Airy and sinc limits
{ let m = 0; for (const [x, v] of R.j0) m = Math.max(m, Math.abs(D.besselJ0(x) - v)); ok(m < 2e-7, `Bessel J0 at 10 points (small, large and negative) equals scipy.special.j0 (worst ${m.toExponential(1)})`);
  let w = 0; for (const [v, u, h] of R.bw) w = Math.max(w, Math.abs(D.bornWolf(v, u) - h)); ok(w < 2e-5, `Born-Wolf intensity at 9 (v, u) points equals scipy.integrate.quad (worst ${w.toExponential(1)})`);
  let a = 0; for (const [v, h] of R.airy) a = Math.max(a, Math.abs(D.bornWolf(v, 0) - h)); ok(a < 2e-5, `at focus the Born-Wolf pattern is the Airy pattern (2 J1(v) / v)^2 (worst ${a.toExponential(1)})`);
  let s = 0; for (const u of [1, 3, 8, 12.5663706]) s = Math.max(s, Math.abs(D.bornWolf(0, u) - (Math.sin(u / 4) / (u / 4)) ** 2)); ok(s < 3e-5, `on the axis it is sinc^2(u / 4), with its first zero at 2 n lambda / NA^2 (worst ${s.toExponential(1)})`); }
{ const p = D.bornWolfPsf(520, 1.2, 1.33, 65, 200), c = (p.w - 1) / 2, cz = (p.d - 1) / 2, at = (x, y, z) => p.data[(z * p.h + y) * p.w + x];
  const sum = p.data.reduce((a, b) => a + b, 0); ok(Math.abs(sum - 1) < 1e-6 && p.w % 2 === 1 && p.d % 2 === 1 && at(c, c, cz) === Math.max(...p.data), `Born-Wolf PSF is odd-sized (${p.w} x ${p.h} x ${p.d}), sums to 1 and peaks in the centre`);
  ok(Math.abs(at(c + 3, c, cz) - at(c, c + 3, cz)) < 1e-9 && Math.abs(at(c, c, cz + 2) - at(c, c, cz - 2)) < 1e-9 && at(c, c, cz + 1) > at(c, c, cz + 4), 'it is symmetric in x, y and z and falls off with defocus'); }
// 6. Richardson-Lucy, Wiener, Tikhonov on an anisotropic stack vs the numpy versions (same padding, same FFTs)
{ const s = R.solve, v = vol(s.w, s.h, s.d, s.v), p = D.gaussianPsf3(s.sxy, s.sz);
  const rl = D.richardsonLucy3(v, p, { iterations: 6 }); ok(maxrel(rl.data, s.rl6) < 1e-4, `3-D Richardson-Lucy after 6 iterations equals the numpy implementation (worst ${maxrel(rl.data, s.rl6).toExponential(1)})`);
  const tv = D.richardsonLucy3(v, p, { iterations: 6, tv: 0.01, zScale: s.zs }); ok(maxrel(tv.data, s.rltv) < 1e-4, `3-D Richardson-Lucy with total variation (weight 0.01, z scale 2.5) equals numpy (worst ${maxrel(tv.data, s.rltv).toExponential(1)})`);
  ok(maxrel(D.wiener3(v, p, 0.02).data, s.wiener) < 1e-4, '3-D Wiener filter equals the numpy filter (K = 0.02)');
  ok(maxrel(D.tikhonov3(v, p, 0.05, s.tikzs).data, s.tik) < 1e-4, '3-D Tikhonov filter with z weight 3 equals the numpy filter (lambda = 0.05)');
  let calls = 0; D.richardsonLucy3(v, p, { iterations: 20, onIter: (k) => { calls++; return k < 2; } }); ok(calls === 2, 'a callback that returns false stops the iterations'); }
// 7. Round trip: a known object, blurred, comes back sharper (noise-free, then with the example's noise)
{ const e = D.exampleBeads3(), tr = D.blur3(e.truth, D.gaussianPsf3(0.8, 0.8)), t = D.blur3(tr, e.psf); for (let i = 0; i < t.data.length; i++) t.data[i] += 0.2;
  const at = (v, x, y, z) => v.data[(z * v.h + y) * v.w + x], dz = (v) => at(v, 16, 16, 9) / Math.min(at(v, 16, 16, 7), at(v, 16, 16, 11)), dx = (v) => at(v, 47, 14, 12) / Math.min(at(v, 44, 14, 12), at(v, 50, 14, 12));
  const rl = D.richardsonLucy3(t, e.psf, { iterations: 80 });
  ok(dz(t) > 0.95 && dz(rl) < 0.65 && Math.abs(dz(tr) - 0.5) < 0.6, `known object, blurred then deconvolved (80 iterations): the dip between two beads 4 slices apart in z goes from ${(100 * dz(t)).toFixed(0)} % to ${(100 * dz(rl)).toFixed(0)} % of the lower bead`);
  ok(dx(rl) < 0.4 * dx(t) && at(rl, 32, 32, 12) > 3.5 * at(t, 32, 32, 12), `and the dip between two beads 6 pixels apart in x goes from ${(100 * dx(t)).toFixed(0)} % to ${(100 * dx(rl)).toFixed(0)} %, the lone bead's peak rises ${(at(rl, 32, 32, 12) / at(t, 32, 32, 12)).toFixed(1)} times`);
  const err = (a) => { let s = 0, u = 0; for (let i = 0; i < a.length; i++) { s += (a[i] - tr.data[i]) ** 2; u += tr.data[i] ** 2; } return Math.sqrt(s / u); }; ok(err(rl.data) < err(t.data), `the result is closer to the known object than the blurred stack (distance ${err(t.data).toFixed(2)} to ${err(rl.data).toFixed(2)})`);
  const n = D.exampleBeads3(), r2 = D.richardsonLucy3(n.data, n.psf, { iterations: 30 }); let neg = 0; for (const q of r2.data) if (q < 0) neg++;
  ok(neg === 0 && at(r2, 32, 32, 12) > 1.6 * at(n.data, 32, 32, 12) && dz(r2) < dz(n.data), 'noisy example: RL never makes a negative value, sharpens the isolated bead (peak at least 1.6 times higher) and deepens the z dip'); }
// 8. Measured PSF from a bead stack
{ const w = 21, d = 15, base = new Float32Array(w * w * d).fill(12); base[(7 * w + 10) * w + 10] = 2000; const bead = D.blur3(vol(w, w, d, base), D.gaussianPsf3(1.5, 1.2)), m = D.measuredPsf3(bead), f = D.psfFwhm3(m);
  ok(Math.abs(m.data.reduce((a, b) => a + b, 0) - 1) < 1e-6 && m.w % 2 === 1 && m.d % 2 === 1 && Math.abs(f.x - 2.3548 * 1.5) < 0.4 && Math.abs(f.z - 2.3548 * 1.2) < 0.4, `a measured bead stack gives a normalised PSF of the right widths (FWHM x ${f.x.toFixed(2)} vs ${(2.3548 * 1.5).toFixed(2)}, z ${f.z.toFixed(2)} vs ${(2.3548 * 1.2).toFixed(2)})`); }
// 9. views
{ const q = R.views, v = vol(q.w, q.h, q.d, q.v); ok(maxrel(D.mip(v, 'z').data, q.mipz) < 1e-6 && maxrel(D.mip(v, 'y').data, q.mipy) < 1e-6 && maxrel(D.mip(v, 'x').data, q.mipx) < 1e-6 && maxrel(D.slice3(v, 'y', 2).data, q.sy) < 1e-6 && maxrel(D.slice3(v, 'x', 3).data, q.sx) < 1e-6, 'maximum-intensity projections along x, y, z and the XZ and YZ slices equal numpy'); }
// 10. TIFF stacks: read the fixtures written by tifffile, write our own and read it back
{ const a = readStack(buf('dec3d-imagej.tif')); ok(a.w === 14 && a.h === 12 && a.planes.length === 5 && a.slices === 5 && Math.abs(a.cal.zSpacing - 0.25) < 1e-12 && Math.abs(a.cal.pixelSize - 0.065) < 1e-4 && maxrel(a.planes.flatMap((p) => Array.from(p.data)), R.tif.ij) === 0, 'an ImageJ TIFF z-stack written by tifffile reads with its 5 slices, z spacing 0.25 and pixel size 0.065 um');
  const h = readStack(buf('dec3d-hyper.tif')), p0 = D.pickZ(h, 1, 1), p1 = D.pickZ(h), want = (c, t) => { const o = []; for (let z = 0; z < 3; z++) for (let i = 0; i < 30; i++) o.push(R.hyper.v[((t * 3 + z) * 2 + c) * 30 + i]); return o; };
  ok(h.channels === 2 && h.slices === 3 && h.frames === 2 && p0.vol.d === 3 && maxrel(p0.vol.data, want(1, 1)) === 0 && maxrel(p1.vol.data, want(0, 0)) === 0 && p0.channels === 2 && p0.frames === 2, 'a 2-channel, 3-slice, 2-time-point ImageJ hyperstack gives the right z-stack for each channel and time point (plane order c, z, t)');
  ok(D.pickZ(a).vol.d === 5 && D.pickZ(a).vol.data.length === 14 * 12 * 5, 'a plain stack is one z-stack');
  const b = readStack(buf('dec3d-plain.tif')); ok(b.planes.length === 4 && maxrel(b.planes.flatMap((p) => Array.from(p.data)), R.tif.plain) === 0, 'a plain multi-page float TIFF (4 pages) reads value for value');
  const v = vol(10, 8, 4, Array.from({ length: 320 }, (_, i) => Math.sin(i / 7) * 500 + 600)), w16 = D.writeStackTiff({ ...v, data: v.data.map(Math.round) }, 16, 0.08, 0.3), w32 = D.writeStackTiff(v, 32, 0.08, 0.3);
  const r16 = readStack(w16.buffer.slice(0)), r32 = readStack(w32.buffer.slice(0)), flat = (s) => s.planes.flatMap((p) => Array.from(p.data));
  ok(r16.planes.length === 4 && r16.w === 10 && r16.h === 8 && Math.abs(r16.cal.zSpacing - 0.3) < 1e-12 && Math.abs(r16.cal.pixelSize - 0.08) < 1e-6 && maxrel(flat(r16), Array.from(v.data, Math.round)) === 0 && maxrel(flat(r32), Array.from(v.data)) === 0, 'our multi-page TIFF writer (16-bit and 32-bit float) reads back exactly, with z spacing and pixel size');
  const fixture = fx('dec3d-written.tif'); if (!existsSync(fixture)) writeFileSync(fixture, w32);
  ok(Buffer.compare(Buffer.from(w32), readFileSync(fixture)) === 0, 'the 32-bit TIFF we write is byte for byte the file that tifffile was checked to read (dec3d-written.tif)'); }
// 11. limits, slices from several images, bad input
{ const small = D.gaussianPsf3(1, 1), c = D.costOf(256, 256, 40, D.gaussianPsf3(2, 2), 30);
  ok(c.voxels === 512 * 512 * 64 && c.tooBig && !D.costOf(128, 128, 32, small, 10).tooBig && D.costOf(128, 128, 32, small, 20).seconds > D.costOf(128, 128, 32, small, 10).seconds, `size cap and time estimate: 256 x 256 x 40 pads to ${c.voxels} voxels and is refused; a 128 x 128 x 32 stack is allowed`);
  const s = D.stackFrom([{ w: 3, h: 2, data: new Float32Array(6).fill(1) }, { w: 3, h: 2, data: new Float32Array(6).fill(2) }]); let msg = ''; try { D.stackFrom([{ w: 3, h: 2, data: new Float32Array(6) }, { w: 4, h: 2, data: new Float32Array(8) }]); } catch (e) { msg = e.message; }
  ok(s.d === 2 && s.data[6] === 2 && /Image 2 is 4 × 2 but the first is 3 × 2/.test(msg), 'images joined into a stack keep their order; a different-sized image gives a clear message');
  ok(D.checkOptics(520, 1.4, 1.33).includes('smaller than the refractive index') && D.checkOptics(520, 1.2, 1.33) === '' && D.checkOptics(0, 1, 1.3) !== '', 'NA, wavelength and refractive index are checked with plain messages');
  let bad = ''; try { readStack(new Uint8Array(40).buffer); } catch (e) { bad = e.message; } ok(bad.length > 0, 'a file that is not a TIFF is refused with a message'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
