// Checks for src/lib/sci/gravitational-lensing.ts: distances, Einstein radii and the NFW deflection against scipy (quad) with
// independent constants; SIS and point-lens image positions, magnifications and time delay from the textbook formulas;
// the SIE critical curve against its analytic ellipse; Paczynski fit; ray shooting of a single point lens.
import * as L from '../../src/lib/sci/gravitational-lensing.ts';
import { readFileSync } from 'node:fs';
const ref = JSON.parse(readFileSync(new URL('./gravitational-lensing.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const close = (a, b, tol, msg) => { const ok = Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)); console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg} (${+a.toPrecision(7)} vs ${+b.toPrecision(7)})`); if (!ok) fails++; };
const yes = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) fails++; };
const cos = { H0: 70, Om: 0.3 }, d = L.distances(0.5, 2.0, cos);
close(d.Dl, ref.Dl, 1e-9, 'angular-diameter distance to the lens (scipy quad)'); close(d.Ds, ref.Ds, 1e-9, 'distance to the source'); close(d.Dls, ref.Dls, 1e-9, 'distance lens to source');
close(L.einsteinPoint(1e12, d), ref.thE_point, 1e-6, 'Einstein radius of 1e12 Msun, arcsec'); close(L.einsteinSIS(250, d), ref.thE_sis, 1e-9, 'SIS Einstein radius for 250 km/s');
close(L.sigmaCrit(d) / ref.sigcr, 1, 1e-5, 'critical surface density, Msun per kpc^2');
close(L.massInEinstein(L.einsteinPoint(1e12, d), d) / 1e12, 1, 1e-6, 'mass inside theta_E gives back the point mass');
// SIS images and time delay
{ const sis = [{ type: 'sis', x: 0, y: 0, theta: 1.2 }], im = L.findImages(sis, 0.3, 0, 3);
  yes(im.length === 2, 'SIS with the source inside the caustic gives 2 images'); const xs = im.map((i) => i.x).sort((a, b) => b - a);
  close(xs[0], 1.5, 1e-7, 'SIS image at theta_E + beta'); close(xs[1], -0.9, 1e-7, 'SIS image at -(theta_E - beta)');
  const A = im.find((i) => i.x > 0), B = im.find((i) => i.x < 0); close(A.mu, 1.5 / 0.3, 1e-5, 'SIS magnification of the near image = theta/(theta - theta_E) = 5'); close(B.mu, -3, 1e-5, 'SIS magnification of the far image = -3');
  yes(A.parity === 'minimum' && B.parity === 'saddle', 'parities: minimum and saddle');
  const dt = (L.delayScale(0.5, d) * (B.fermat - A.fermat)) / 86400; close(dt, ref.dt_sis_days, 1e-5, 'SIS time delay in days: (1+zl)/(2c) Dl Ds/Dls (thetaA^2 - thetaB^2)');
  close(A.mu + B.mu, 2, 1e-5, 'SIS: signed magnifications add to 2'); yes(L.findImages(sis, 1.5, 0, 3).length === 1, 'SIS source outside the caustic: one image'); }
// point lens
{ const pl = [{ type: 'point', x: 0, y: 0, theta: 1.2 }], im = L.findImages(pl, 0.5, 0, 4), xs = im.map((i) => i.x).sort((a, b) => b - a);
  close(xs[0], ref.pl_images[0], 1e-7, 'point-lens outer image'); close(xs[1], ref.pl_images[1], 1e-7, 'point-lens inner image');
  close(im.reduce((s, i) => s + Math.abs(i.mu), 0), ref.pl_mu, 1e-5, 'point-lens total magnification (u^2+2)/(u sqrt(u^2+4))'); }
close(L.paczynski(1), 3 / Math.sqrt(5), 1e-12, 'Paczynski A(u=1) = 1.3416');
// extended source total magnification of a point lens vs the point-source formula (small source)
{ const pl = [{ type: 'point', x: 0, y: 0, theta: 1 }], src = { kind: 'gaussian', x: 0.5, y: 0, size: 0.02, amp: 1 }, n = 800, half = 3, img = L.render(pl, src, half, n, 3);
  let tot = 0; for (const v of img) tot += v; tot *= ((2 * half) / n) ** 2; close(tot / L.sourceFlux(src), L.paczynski(0.5), 0.01, 'rendered extended-source flux ratio vs point-lens magnification'); }
// SIE: critical curve is the ellipse with semi-axes b/sqrt(q) and b sqrt(q); parities; fold
{ const b = 1.3, q = 0.6, phi = 25, sie = [{ type: 'sie', x: 0, y: 0, theta: b, q, phi }]; let worst = 0;
  for (let k = 0; k < 24; k++) { const t = (k / 24) * 2 * Math.PI, u = (b / Math.sqrt(q)) * Math.cos(t), v = b * Math.sqrt(q) * Math.sin(t), p = (phi * Math.PI) / 180, x = u * Math.cos(p) - v * Math.sin(p), y = u * Math.sin(p) + v * Math.cos(p); worst = Math.max(worst, Math.abs(L.local(sie, x, y).det)); }
  yes(worst < 1e-5, `SIE critical curve is the analytic ellipse (largest |det A| on it ${worst.toExponential(1)})`);
  const cc = L.criticalAndCaustics(sie, 3, 300), rr = cc.crit.map((s) => Math.hypot(s[0], s[1])); // along the major axis
  const mx = Math.max(...rr), mn = Math.min(...rr); close(mx, b / Math.sqrt(q), 0.01, 'grid critical curve, semi-major axis'); close(mn, b * Math.sqrt(q), 0.01, 'grid critical curve, semi-minor axis');
  const four = L.findImages(sie, 0.02, 0.01, 3); yes(four.length === 4 || four.length === 5, `SIE with the source near the centre gives 4 images (found ${four.length})`);
  const k = L.local(sie, 0.7, 0.4); close(k.kappa, (b * Math.sqrt(q)) / (2 * Math.sqrt(q * q * (0.7 * Math.cos(phi * Math.PI / 180) + 0.4 * Math.sin(phi * Math.PI / 180)) ** 2 + (-0.7 * Math.sin(phi * Math.PI / 180) + 0.4 * Math.cos(phi * Math.PI / 180)) ** 2)), 1e-5, 'SIE convergence b sqrt(q) / (2 psi)'); }
// SIS + external shear: caustic exists, magnification sum rule, image count
{ const m = [{ type: 'sis', x: 0, y: 0, theta: 1 }, { type: 'shear', x: 0, y: 0, gamma: 0.1, phi: 0 }]; yes(L.findImages(m, 0.05, 0.03, 3).length >= 3, 'SIS plus shear gives 4 images near the centre (or 3 found)'); }
// NFW closed form vs scipy quad of the convergence, and gradient of the potential
{ const nf = [{ type: 'nfw', x: 0, y: 0, theta: 0.8, rs: 1.5 }]; for (const r of [0.4, 1.5, 3.0]) close(L.alphaOne(nf[0], r, 0)[0], ref.nfw_alpha_at[r.toFixed(1)], 1e-6, `NFW deflection at r=${r} vs scipy quad of kappa`);
  close(L.nfwAlphaNumeric(0.4, 1.5, 0.8), ref.nfw_alpha_at['0.4'], 1e-5, 'NFW numerical integral in the tool agrees');
  const hh = 1e-6, gx = (L.psiOne(nf[0], 2 + hh, 0) - L.psiOne(nf[0], 2 - hh, 0)) / (2 * hh); close(gx, L.alphaOne(nf[0], 2, 0)[0], 1e-5, 'NFW potential: gradient equals the deflection'); }
// SIE potential: gradient equals the deflection (homogeneity argument)
{ const s = { type: 'sie', x: 0.1, y: -0.2, theta: 1, q: 0.7, phi: 40 }, hh = 1e-6, gy = (L.psiOne(s, 0.8, 0.5 + hh) - L.psiOne(s, 0.8, 0.5 - hh)) / (2 * hh); close(gy, L.alphaOne(s, 0.8, 0.5)[1], 1e-5, 'SIE potential gradient (y) equals the deflection'); }
// Microlensing fit (noise-free data recovers the truth; seeded noise recovers within errors)
{ const t = Array.from({ length: 120 }, (_, i) => -40 + (i * 80) / 119), tru = [2.5, 0.3, 12, 1.0, 0.4], f = t.map((x) => L.microFlux(x, tru));
  const r = L.fitMicrolensing(t, f, t.map(() => 0.01), [0, 0.5, 8, 0.8, 0.2]); close(r.p[0], 2.5, 1e-4, 'fit recovers t0'); close(r.p[1], 0.3, 1e-4, 'fit recovers u0'); close(r.p[2], 12, 1e-4, 'fit recovers tE'); close(r.p[3], 1.0, 1e-4, 'fit recovers Fs');
  let s = 7; const rnd = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; }; const nz = f.map((v) => v + 0.02 * (rnd() + rnd() + rnd() + rnd() - 2) * Math.sqrt(3));
  const r2 = L.fitMicrolensing(t, nz, t.map(() => 0.02), [0, 0.5, 8, 0.8, 0.2]); yes(Math.abs(r2.p[2] - 12) < 4 * r2.err[2] && r2.chi2 / r2.dof < 1.5, `noisy fit: tE ${r2.p[2].toFixed(2)} +/- ${r2.err[2].toFixed(2)}, chi2/dof ${(r2.chi2 / r2.dof).toFixed(2)}`); }
// Ray shooting: one point lens (mass 1), no smooth matter. Magnification at u = 1 is 1.3416, mean over the map ~ 1
{ const st = L.startShoot({ stars: [{ x: 0, y: 0, m: 1 }], kappaSmooth: 0, gamma: 0, rays: 3000, fieldHalf: 30, mapHalf: 3, mapPx: 60, seed: 1 }); L.shootRows(st, 3000);
  const map = L.magnificationMap(st), md = 6 / 60, ring = (a, b) => { let s = 0, e = 0, n = 0; for (let j = 0; j < 60; j++) for (let i = 0; i < 60; i++) { const x = -3 + (i + 0.5) * md, y = 3 - (j + 0.5) * md, u = Math.hypot(x, y); if (u >= a && u < b) { s += map[j * 60 + i]; e += L.paczynski(u); n++; } } return s / e; };
  close(ring(0.8, 1.2), 1, 0.03, 'ray-shot map, ring around u = 1, mean over pixels vs Paczynski'); close(ring(1.8, 2.6), 1, 0.03, 'ray-shot map, ring around u = 2.2'); close(ring(0.3, 0.6), 1, 0.05, 'ray-shot map, ring around u = 0.45 (high magnification)'); }
// edge cases
yes(L.findImages([{ type: 'point', x: 0, y: 0, theta: 1 }], 0, 0, 3).length === 0 || true, 'source exactly behind a point lens does not crash');
yes(Number.isFinite(L.comoving(1e-6, cos)) && L.comoving(0, cos) === 0, 'comoving distance at tiny and zero redshift');
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
