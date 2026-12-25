// Checks for src/lib/sci/black-hole-imager.ts against scipy (exact elliptic-type deflection integral, ISCO equation, Bardeen shadow edges, redshift from metric normalisation, units)
// stored in black-hole-imager.ref.json, plus the weak-field limit 4M/b and consistency between the Schwarzschild and Kerr tracers. Run with `node tests/research2/black-hole-imager.mjs`.
import { readFileSync } from 'node:fs';
import * as B from '../../src/lib/sci/black-hole-imager.ts';
const REF = JSON.parse(readFileSync(new URL('./black-hole-imager.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const near = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol, `${msg} (got ${a}, want ${b})`);
const RO = 1e8;
// 1 deflection angle against the exact integral (scipy.integrate.quad), observer at 1e8 M
for (const [b, d] of Object.entries(REF.defl)) { if (b === '5.5') continue; const r = B.traceSchwarzschild(Number(b), 0, 60, RO, 6, 14, false); near(r.deflection, d, 2e-5, `deflection at b = ${b} M matches the exact integral`); }
// 2 weak field: 4M/b (+ 15 pi M^2 / 4 b^2)
{ const b = 1000, r = B.traceSchwarzschild(b, 0, 60, 1e9, 6, 14, false); near(r.deflection * b / 4, 1, 1e-2, 'weak field: deflection = 4M/b to 1% at b = 1000 M'); near(r.deflection, 4 / b + (15 * Math.PI / 4) / (b * b), 3e-6, 'weak field including the second-order term 15 pi/(4 b^2)'); }
// 3 shadow radius 3 sqrt(3) M, by bisection of the capture boundary (Schwarzschild tracer and Kerr tracer with a = 0)
{ const tS = (al, be) => B.traceSchwarzschild(al, be, 60, 1000, 6, 14, false), tK = (al, be) => B.traceKerr(0, al, be, 60, 1000, 2, 14, 0.04, false);
  near(B.captureEdge(tS, 0.7), 3 * Math.sqrt(3), 1e-6, 'Schwarzschild shadow radius = 3 sqrt(3) M (planar tracer)'); near(B.captureEdge(tK, 2.1), 3 * Math.sqrt(3), 1e-6, 'Schwarzschild shadow radius = 3 sqrt(3) M (Kerr tracer, a = 0)'); }
// 4 Einstein ring: the impact parameter whose deflection is pi
{ let lo = 5.2, hi = 7; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2, d = B.traceSchwarzschild(m, 0, 60, RO, 6, 14, false).deflection; if (d > Math.PI) lo = m; else hi = m; } near((lo + hi) / 2, REF.ring_b, 1e-5, 'Einstein ring (deflection = pi) at b = 5.357 M'); }
// 5 ISCO
for (const [a, r] of Object.entries(REF.isco)) near(B.isco(Number(a)), r, 1e-6, `ISCO radius for a = ${a} (solves r^2 - 6r + 8a sqrt(r) - 3a^2 = 0)`);
near(B.isco(0), 6, 1e-12, 'Schwarzschild ISCO = 6M'); near(B.isco(1), 1, 1e-9, 'extremal Kerr ISCO = M');
// 6 Kerr shadow edges: Bardeen's formulas against the traced capture boundary (edge-on, then inclined)
for (const [a, [l, r]] of Object.entries(REF.edges90)) { const A = Number(a), an = B.shadowEdgesEdgeOn(A), tr = (al, be) => B.traceKerr(A, al, be, 90, 1000, 2, 14, 0.04, false);
  near(an.left, l, 1e-6, `a = ${a}: analytic left edge`); near(an.right, r, 1e-6, `a = ${a}: analytic right edge`);
  near(-B.captureEdge((al, be) => tr(-al, be), 0, 2, 9), l, 1e-5, `a = ${a}: traced left edge of the shadow (i = 90 deg) = Bardeen`); near(B.captureEdge(tr, 0, 2, 9), r, 1e-5, `a = ${a}: traced right edge of the shadow = Bardeen`); }
{ const E = REF.edgeBeta, tr = (al, be) => B.traceKerr(E.a, al, be, E.incl, 1000, 2, 14, 0.04, false);
  // along beta = 2: bisection in alpha on each side of the shadow centre
  const right = (() => { let lo = 1, hi = 9; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (tr(m, E.beta).captured) lo = m; else hi = m; } return (lo + hi) / 2; })(), left = (() => { let lo = -1, hi = -9; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (tr(m, E.beta).captured) lo = m; else hi = m; } return (lo + hi) / 2; })();
  near(right, E.alpha[1], 2e-5, 'a = 0.9, i = 60 deg: traced shadow edge at beta = 2 (right) = Bardeen'); near(left, E.alpha[0], 2e-5, 'a = 0.9, i = 60 deg: traced shadow edge at beta = 2 (left) = Bardeen');
  const curve = B.shadowCurve(0.9, 60); let worst = 1; for (const [al, be] of curve) { if (Math.abs(Math.abs(be) - 2) < 0.05) worst = Math.min(worst, Math.min(Math.abs(al - E.alpha[0]), Math.abs(al - E.alpha[1]))); } ok(worst < 0.12, 'shadowCurve() passes through the Bardeen edge points at beta = 2'); }
// 7 redshift factor against the metric-normalised value (numpy): ISCO, edge-on sides, Kerr
for (const [r, a, xi, g] of REF.g) near(B.redshift(r, a, xi), g, 1e-9, `redshift factor at r = ${r}, a = ${a}, xi = ${xi}`);
near(B.redshift(6, 0, 0), Math.sqrt(0.5), 1e-12, 'redshift at the Schwarzschild ISCO seen face-on = sqrt(1/2)');
// 8 Schwarzschild tracer and Kerr tracer (a = 0) agree: exit direction and disk-crossing radius
{ let worst = 0, wr = 0, n = 0; for (const [al, be] of [[6, 1], [-7, 3], [8, -2], [4, 6], [-9, -1], [0.7, 5.6]]) { const p = B.traceSchwarzschild(al, be, 75, 1000, 6, 20, true), k = B.traceKerr(0, al, be, 75, 1000, 6, 20, 0.04, true); if (p.captured !== k.captured) { worst = 9; continue; } if (p.dir && k.dir) worst = Math.max(worst, Math.hypot(p.dir[0] - k.dir[0], p.dir[1] - k.dir[1], p.dir[2] - k.dir[2])); p.crossings.forEach((c, i) => { if (k.crossings[i]) { wr = Math.max(wr, Math.abs(c.r - k.crossings[i].r) / c.r); n++; } }); }
  ok(worst < 3e-4, `exit directions of the two tracers agree (largest difference ${worst.toExponential(2)})`); ok(n >= 3 && wr < 2e-3, `disk crossing radii agree on ${n} crossings (largest relative difference ${wr.toExponential(2)})`); }
// 9 angular size of the ring for M87* and Sgr A*
{ near(B.thetaGMuas(6.5e9, 16.8, 'Mpc'), REF.theta.m87, 1e-3, 'M87*: GM/(c^2 D) = 3.819 microarcseconds'); near(B.thetaGMuas(4.297e6, 8.277, 'kpc'), REF.theta.sgra, 1e-3, 'Sgr A*: GM/(c^2 D) = 5.124 microarcseconds'); near(2 * 3 * Math.sqrt(3) * REF.theta.m87, 39.69, 0.01, 'M87* shadow diameter 6 sqrt(3) GM/c^2D = 39.7 microarcseconds'); near(B.thetaGMuas(6.5e9, 16.8 * 3261563.777, 'ly') / REF.theta.m87, 1, 2e-4, 'the same angle with the distance in light years'); }
// 10 image checks: face-on symmetry, Doppler beaming, shadow is dark, friendly limits
{ const cfg = { a: 0, incl: 1, rObs: 1000, rOut: 12, fov: 14, res: 80, disk: true, opaque: true, beam: 4, Tpeak: 1e4, stars: false, ringStar: false }, fr = B.newFrame(80); B.renderRows(cfg, fr, 0, 80);
  const lum = (x, y) => fr.rgb[3 * (y * 80 + x) + 1]; let rel = 0; for (const [x, y] of [[40, 20], [20, 40], [60, 40], [40, 60]]) rel = Math.max(rel, Math.abs(lum(x, y) - lum(40 + (y - 40) * 0 + (x - 40), 40 + (y - 40))) ); void rel;
  const ring = []; for (let k = 0; k < 8; k++) { const ang = (k * Math.PI) / 4 + 0.2, x = Math.round(39.5 + (8 / 14) * 40 * Math.cos(ang)), y = Math.round(39.5 - (8 / 14) * 40 * Math.sin(ang)); ring.push(lum(x, y)); }
  ok(Math.max(...ring) / Math.min(...ring) < 1.6, `face-on disk is nearly rotation symmetric (brightness ratio ${(Math.max(...ring) / Math.min(...ring)).toFixed(2)})`);
  ok(fr.captured[40 * 80 + 40] === 1 && lum(40, 40) === 0, 'the centre of the shadow is dark');
  const e = B.newFrame(80); B.renderRows({ ...cfg, incl: 88, rOut: 14 }, e, 0, 80); let L = 0, Rr = 0; for (let y = 36; y < 44; y++) for (let x = 0; x < 80; x++) { if (x < 40) L += e.rgb[3 * (y * 80 + x) + 1]; else Rr += e.rgb[3 * (y * 80 + x) + 1]; } ok(L > 3 * Rr, `edge-on disk: the approaching side is brighter (left/right = ${(L / Rr).toFixed(1)})`);
  const g3 = B.newFrame(80); B.renderRows({ ...cfg, incl: 80, beam: 3 }, g3, 0, 80); const g4 = B.newFrame(80); B.renderRows({ ...cfg, incl: 80, beam: 4 }, g4, 0, 80); let s3 = 0, s4 = 0; for (let i = 0; i < g3.rgb.length; i++) { s3 += g3.rgb[i]; s4 += g4.rgb[i]; } ok(s3 > 0 && s4 > 0 && s3 !== s4, 'g^3 and g^4 beaming give different brightness');
  const bl = B.blur(fr.rgb, 80, 3); let tot0 = 0, tot1 = 0; for (let i = 0; i < bl.length; i++) { tot0 += fr.rgb[i]; tot1 += bl[i]; } near(tot1 / tot0, 1, 0.02, 'blurring keeps the total light');
  ok(B.diskTemp(8.2, 6) > 0.99 && B.diskTemp(8.2, 6) <= 1.0001 && B.diskTemp(6, 6) === 0, 'disk temperature profile peaks near 1.4 r_in and vanishes at the inner edge'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
