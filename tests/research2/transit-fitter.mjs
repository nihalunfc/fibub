// Checks for src/lib/sci/transit-fitter.ts. Reference values come from scipy: numerical integration of the
// limb-darkened stellar disk (quad), scipy.special elliptic integrals, and root-finding on the orbit geometry.
// Run: node tests/research2/transit-fitter.mjs
import { occultQuad, occultUniform, ellipK, ellipE, ellipPi, durations, demoLightCurve, bls, fitTransit, fitTransitRobust, uToQ, qToU, transitCurve, transitTimes, linearEphemeris, readLightCurveFits, aRFromDensity, densityFromAR, rng, samplerInit, samplerStep, quantiles } from '../../src/lib/sci/transit-fitter.ts';
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS' : 'FAIL') + '  ' + m); if (!c) fails++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m} (got ${a}, want ${b})`);

// 1. elliptic integrals vs scipy
const ELL = [[0.5, 1.6857503548125963, 1.4674622093394272, -3.0, 0], [0.9, 2.2805491384227703, 1.1716970527816142, -0.5, 0]];
for (const [k, K, E] of ELL) { near(ellipK(k), K, 1e-10, `K(${k})`); near(ellipE(k), E, 1e-10, `E(${k})`); }
near(ellipPi(0, 0.5), ellipK(0.5), 1e-12, 'Pi(0,k) = K(k)');

// 2. limb-darkened flux vs numerical integration over the disk (scipy.integrate.quad, 1e-14)
const REF = [[0.3, 0.1, 0.4, 0.25, 0.988123463154], [0.95, 0.1, 0.4, 0.25, 0.994001442745], [1.099, 0.1, 0.4, 0.25, 0.999997412285], [0.5, 0.3, 0.4, 0.25, 0.899120363425], [0.7, 0.3, 0.4, 0.25, 0.909813655876], [0.2, 0.3, 0.4, 0.25, 0.892917706251], [0.5, 0.6, 0.4, 0.25, 0.64076937537], [1.4, 0.6, 0.4, 0.25, 0.975183306323], [0.8, 1.5, 0.4, 0.25, 0.111886659182], [0.3, 1.5, 0.4, 0.25, 0.0], [0.4, 0.08, 0.4, 0.25, 0.992522166045], [0.9, 0.1, 0.0, 0.0, 0.99], [1.099, 0.1, 0.0, 0.0, 0.999994284325], [0.8, 0.3, 0.0, 0.0, 0.921262051389], [0.2, 0.6, 0.0, 0.0, 0.64], [0.8, 1.5, 0.0, 0.0, 0.135314723678], [0.0, 0.1, 0.6, 0.1, 0.987253234203], [1.099, 0.1, 0.6, 0.1, 0.999997657818], [0.2, 0.3, 0.6, 0.1, 0.888180405852], [1.7, 1.5, 0.6, 0.1, 0.69496930847]];
let worst = 0; for (const [z, p, u1, u2, f] of REF) worst = Math.max(worst, Math.abs(occultQuad(z, p, u1, u2) - f));
ok(worst < 2e-8, `M&A flux vs numerical disk integral at ${REF.length} (z, p, u1, u2): worst difference ${worst.toExponential(2)}`);

// 3. depth for a uniform disk is k^2, and the uniform model agrees with u1=u2=0
near(1 - occultQuad(0, 0.1, 0, 0), 0.01, 1e-12, 'uniform disk depth = k^2 (k = 0.1)');
near(1 - occultUniform(0.3, 0.2), 0.96, 1e-12, 'planet fully inside: uniform depth = k^2');
// 4. limb darkening deepens the central transit: depth ~ k^2 I(mu=1)/mean(I)
const u1 = 0.4, u2 = 0.25, k = 0.05;
near(1 - occultQuad(0, k, u1, u2), (k * k) / (1 - u1 / 3 - u2 / 6), 2e-6, 'central depth ~ k^2 / (1 - u1/3 - u2/6) for small k');
// 5. edge cases
ok(occultQuad(1.5, 0.1, 0.4, 0.2) === 1 && occultQuad(0.5, 0, 0.4, 0.2) === 1, 'no planet or planet far away: flux 1');
near(occultQuad(0.1, 1.5, 0.4, 0.2), 0, 1e-12, 'planet bigger than star covering it: flux 0');
ok(Number.isFinite(occultQuad(0.1, 0.1, 0.4, 0.2)) && Number.isFinite(occultQuad(0.9, 0.1, 0.4, 0.2)) && Number.isFinite(occultQuad(1.1, 0.1, 0.4, 0.2)), 'finite flux exactly at z = p, 1 - p and 1 + p');

// 6. T14 and T23 vs root-finding on the 3D orbit (scipy.optimize.brentq)
for (const [P, kk, aR, b, T14, T23] of [[3.42, 0.085, 9.2, 0.35, 0.12186527728225949, 0.1002504682957233], [1, 0.1, 4, 0, 0.08867785646032715, 0.07223821201619132], [10, 0.05, 20, 0.7, 0.12466667615588181, 0.10229938921623499], [2.2, 0.12, 6.5, 0.9, 0.07264893544730386, null]]) {
  const d = durations(P, kk, aR, b);
  near(d.T14, T14, 1e-9, `T14 (P ${P}, b ${b})`);
  if (T23 === null) ok(Number.isNaN(d.T23), 'grazing transit: T23 is NaN (no flat bottom)'); else near(d.T23, T23, 1e-9, `T23 (P ${P}, b ${b})`);
}
// 7. conversions
{ const [a, b2] = qToU(0.36, 0.3), [q1, q2] = uToQ(a, b2); near(q1, 0.36, 1e-12, 'q to u to q (q1)'); near(q2, 0.3, 1e-12, 'q to u to q (q2)'); }
near(densityFromAR(aRFromDensity(1.41, 3.5), 3.5), 1.41, 1e-9, 'density round trip');
near(densityFromAR(215.03, 365.25), 1.41, 0.01, 'Sun-Earth a/R* = 215 gives about 1.41 g/cm^3');

// 8. supersampling: average over the exposure
{ const p = { t0: 1, P: 3, k: 0.1, aR: 8, b: 0.2, u1: 0.4, u2: 0.2, f0: 1 }, t = 1 - 0.07, e = 0.02;
  let m = 0; for (let j = 0; j < 9; j++) m += transitCurve([t + e * ((j + 0.5) / 9 - 0.5)], p)[0]; m /= 9;
  near(transitCurve([t], p, e, 9)[0], m, 1e-14, 'supersampling equals the mean of sub-exposures');
  ok(Math.abs(transitCurve([t], p, e, 9)[0] - transitCurve([t], p)[0]) > 1e-5, 'long cadence changes ingress shape, so supersampling matters'); }

// 9. BLS recovers the injected period
const demo = demoLightCurve(7);
const B = bls(demo.t, demo.y, demo.e, 1, 8);
near(B.best.P, demo.truth.P, 0.03, `BLS period (injected ${demo.truth.P})`);
ok(Math.abs(((B.best.t0 - demo.truth.t0) / demo.truth.P + 0.5) % 1 - 0.5) * demo.truth.P < 0.08 || Math.abs(B.best.t0 - demo.truth.t0) < 0.08, `BLS epoch near injected (${B.best.t0.toFixed(3)} vs ${demo.truth.t0})`);
ok(B.best.depth > 0.004 && B.best.depth < 0.009, `BLS depth (${(B.best.depth * 1e6).toFixed(0)} ppm, true about 7200)`);
// BLS on pure noise gives no strong peak
{ const R = rng(3), t = demo.t, y = t.map(() => 1 + 4.5e-4 * R.n()), n = bls(t, y, demo.e, 1, 8); ok(n.best.sde < B.best.sde / 1.5, `BLS on noise: SDE ${n.best.sde.toFixed(1)} well below the transit's ${B.best.sde.toFixed(1)}`); }

// 10. fit recovers injected parameters
{ const [q1, q2] = uToQ(demo.truth.u1, demo.truth.u2);
  const start = { t0: demo.truth.t0 + 0.02, P: demo.truth.P + 0.004, k: 0.07, aR: 8, rho: 1.4, b: 0.3, q1, q2, f0: 1, slope: 0 };
  const d = { t: demo.t, y: demo.y, e: demo.e };
  const r = fitTransitRobust(d, start, { free: ['t0', 'P', 'k', 'aR', 'b', 'f0'], exp: 10 / 1440, nss: 3 });
  const s = r.state, er = r.err;
  ok(Math.abs(s.k - demo.truth.k) < 4 * er.k, `fit k = ${s.k.toFixed(4)} +- ${er.k.toFixed(4)} (true ${demo.truth.k})`);
  ok(Math.abs(s.t0 - demo.truth.t0) < 4 * er.t0 && Math.abs(s.P - demo.truth.P) < 4 * er.P, `fit t0 = ${s.t0.toFixed(4)}, P = ${s.P.toFixed(5)} within 4 sigma`);
  ok(Math.abs(s.aR - demo.truth.aR) < 4 * er.aR && Math.abs(s.b - demo.truth.b) < 0.25, `fit a/R* = ${s.aR.toFixed(2)} +- ${er.aR.toFixed(2)}, b = ${s.b.toFixed(2)}`);
  const red = r.chi2 / r.dof; ok(red > 0.85 && red < 1.15, `reduced chi-square ${red.toFixed(3)} near 1`);
  // 11. per-transit times of an injected-TTV curve, and linear ephemeris
  const R = rng(11), tr = { ...demo.truth }, tt = demo.t, y2 = [];
  const shifts = [0.004, -0.003, 0.0, 0.005, -0.004, 0.002];
  for (let i = 0; i < tt.length; i++) { const ep = Math.round((tt[i] - tr.t0) / tr.P), sh = shifts[ep] ?? 0; y2.push(transitCurve([tt[i] - sh], tr, 10 / 1440, 3)[0] + 3e-4 * R.n()); }
  const times = transitTimes({ t: tt, y: y2, e: tt.map(() => 3e-4) }, tr, 10 / 1440, 3);
  ok(times.length >= 5, `found ${times.length} transits with data`);
  const worstT = Math.max(...times.map((x) => Math.abs(x.tc - (tr.t0 + x.epoch * tr.P + (shifts[x.epoch] ?? 0)))));
  ok(worstT < 0.0015, `recovered individual transit times to within ${(worstT * 1440).toFixed(1)} min`);
  const lin = linearEphemeris(times); near(lin.P, tr.P, 0.002, 'linear ephemeris period'); }

// 12. MCMC sampler on a Gaussian: recovers mean and sigma
{ const R = rng(5), logp = (x) => -0.5 * ((x[0] - 3) / 2) ** 2 - 0.5 * ((x[1] + 1) / 0.5) ** 2;
  const S = samplerInit(logp, [0, 0], [1, 1], 24, R); for (let i = 0; i < 1500; i++) samplerStep(S, logp, R);
  const a = S.chain.slice(300).flatMap((c) => c.map((p) => p[0])), q = quantiles(a, [0.16, 0.5, 0.84]);
  near(q[1], 3, 0.15, 'MCMC median of N(3, 2)'); near((q[2] - q[0]) / 2, 2, 0.2, 'MCMC sigma of N(3, 2)'); }

// 13. FITS binary table reader (builds a tiny TESS-style file in memory)
{ const card = (s) => s.padEnd(80, ' '), rows = 12, rowLen = 8 + 4 + 4 + 4; // TIME D, PDCSAP_FLUX E, PDCSAP_FLUX_ERR E, QUALITY J
  const hdr = (cards) => { const s = cards.map(card).join('') + card('END'); return s.padEnd(Math.ceil(s.length / 2880) * 2880, ' '); };
  const prim = hdr(['SIMPLE  =                    T', 'BITPIX  =                    8', 'NAXIS   =                    0', "OBJECT  = 'TIC 12345'"]);
  const ext = hdr(["XTENSION= 'BINTABLE'", 'BITPIX  =                    8', 'NAXIS   =                    2', `NAXIS1  = ${rowLen}`, `NAXIS2  = ${rows}`, 'PCOUNT  =                    0', 'GCOUNT  =                    1', 'TFIELDS =                    4', "TTYPE1  = 'TIME    '", "TFORM1  = 'D       '", "TTYPE2  = 'PDCSAP_FLUX'", "TFORM2  = 'E       '", "TTYPE3  = 'PDCSAP_FLUX_ERR'", "TFORM3  = 'E       '", "TTYPE4  = 'QUALITY '", "TFORM4  = 'J       '"]);
  const data = new Uint8Array(Math.ceil((rows * rowLen) / 2880) * 2880), dv = new DataView(data.buffer);
  for (let r = 0; r < rows; r++) { const o = r * rowLen; dv.setFloat64(o, 1500 + r * 0.0014); dv.setFloat32(o + 8, r === 5 ? NaN : 1000 + r); dv.setFloat32(o + 12, 2); dv.setInt32(o + 16, r === 7 ? 4 : 0); }
  const b = new Uint8Array(prim.length + ext.length + data.length); b.set(new TextEncoder().encode(prim)); b.set(new TextEncoder().encode(ext), prim.length); b.set(data, prim.length + ext.length);
  const lc = readLightCurveFits(b);
  ok(lc.t.length === 10 && Math.abs(lc.t[0] - 1500) < 1e-9 && lc.y[0] === 1000 && lc.e[0] === 2, 'FITS table: reads TIME, PDCSAP_FLUX and errors, drops NaN and flagged rows');
  let threw = false; try { readLightCurveFits(new TextEncoder().encode(prim)); } catch { threw = true; } ok(threw, 'FITS without a light-curve table gives an error'); }

// ---- eccentric orbits (upgrade 2026-12): Winn (2010) durations computed independently in numpy; orbit geometry from scipy brentq ----
{
  const { readFileSync } = await import('node:fs');
  const T = await import('../../src/lib/sci/transit-fitter.ts');
  const K = JSON.parse(readFileSync(new URL('./transit-fitter.ecc.ref.json', import.meta.url), 'utf8'));
  for (const c of K) {
    const d = T.durations(c.P, c.k, c.aR, c.b, c.e, c.w);
    near(d.T14, c.T14, 1e-10, `eccentric T14 (e=${c.e}, w=${c.w}) vs Winn 2010 in numpy`); near(d.T23, c.T23, 1e-10, `eccentric T23 (e=${c.e}, w=${c.w})`);
    near(T.derive({ t0: 0, P: c.P, k: c.k, aR: c.aR, b: c.b, u1: 0.3, u2: 0.2, f0: 1, e: c.e, w: c.w }).inc, c.inc, 1e-8, `inclination for e=${c.e}, w=${c.w}`);
    for (const [t, z] of c.seps) near(T.separationEcc(t, 0, c.P, c.aR, c.b, c.e, c.w), z, 1e-9, `sky separation at t=${t.toFixed(4)} d (e=${c.e}, w=${c.w}) vs scipy orbit`);
    // the exact contact-to-contact time of the model agrees with the closed-form T14 to the accuracy of that formula
    let a = null, z = null; const h = c.T14 * 1.6, n = 40000;
    for (let i = 0; i <= n; i++) { const t = -h + (2 * h * i) / n; if (T.separationEcc(t, 0, c.P, c.aR, c.b, c.e, c.w) < 1 + c.k) { if (a === null) a = t; z = t; } }
    near((z - a) / c.T14, 1, 0.01, `T14 measured on the model light curve is within 1 % of the formula (e=${c.e})`);
    near((z - a - c.T14num) / c.T14, 0, 2e-4, `contact times of the model equal scipy's (e=${c.e})`);
  }
  near(T.durations(5, 0.1, 12, 0.3).T14, T.durations(5, 0.1, 12, 0.3, 0, 77).T14, 1e-12, 'e = 0 gives the circular duration whatever w is');
  near(T.derive({ t0: 0, P: 5, k: 0.1, aR: 12, b: 0.3, u1: 0.3, u2: 0.2, f0: 1, e: 0.4, w: 60 }).depth, T.derive({ t0: 0, P: 5, k: 0.1, aR: 12, b: 0.3, u1: 0.3, u2: 0.2, f0: 1 }).depth, 1e-12, 'mid-transit depth depends on b only, not on e');
  const ec = T.eccFromSqrt(0.3, -0.4); near(ec.e, 0.25, 1e-12, 'e from sqrt(e)cos w and sqrt(e)sin w'); near(ec.w, 360 - (Math.atan(4 / 3) * 180) / Math.PI, 1e-9, 'w from sqrt(e)cos w and sqrt(e)sin w');
  // a noise-free eccentric light curve is fitted back, including the shape parameters sqrt(e) cos w and sqrt(e) sin w
  const p = { t0: 0, P: 5, k: 0.08, aR: 12, b: 0.35, u1: 0.3, u2: 0.2, f0: 1, e: 0.3, w: 70 };
  const t = Array.from({ length: 1200 }, (_, i) => -0.25 + (0.5 * i) / 1199), y = T.transitCurve(t, p), e = t.map(() => 5e-5);
  const q = T.uToQ(0.3, 0.2), eq = T.eccFromSqrt(0.3 * Math.cos((70 * Math.PI) / 180) * 0 + Math.sqrt(0.3) * Math.cos((70 * Math.PI) / 180), Math.sqrt(0.3) * Math.sin((70 * Math.PI) / 180));
  near(eq.e, 0.3, 1e-12, 'e round trip');
  const start = { t0: 0.001, P: 5, k: 0.085, aR: 11, rho: 1, b: 0.3, q1: q[0], q2: q[1], f0: 1, slope: 0, secw: 0.15, sesw: 0.45 };
  const f = T.fitTransit({ t, y, e }, start, { free: ['t0', 'k', 'aR', 'b', 'secw', 'sesw'], useRho: false });
  near(f.state.k, 0.08, 5e-4, 'eccentric fit recovers k'); near(f.state.t0, 0, 2e-4, 'eccentric fit recovers t0');
  const dd = T.derive(T.stateToParams(f.state, false)); near(dd.T14, T.derive(p).T14, 2e-4, 'eccentric fit reproduces the true T14 (the shape parameters are partly degenerate with a/R* and b)');
}

console.log(fails ? `${fails} FAILED` : 'ALL PASS');
process.exit(fails ? 1 : 0);
