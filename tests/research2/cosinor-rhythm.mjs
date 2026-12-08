// Checks for src/lib/sci/cosinor-rhythm.ts. References (cosinor-rhythm.ref.json) come from numpy.linalg.lstsq (cosinor, standard errors, F test),
// scipy.stats (F, t, chi-square), a brute-force numpy search for the confidence-ellipse tangents (peak-time interval), and
// astropy 8.0.3 LombScargle (power) and its _statistics module (Baluev and naive false-alarm probability). The chi-square periodogram reference is an independent numpy version.
// Run: node tests/research2/cosinor-rhythm.mjs
import { readFileSync } from 'node:fs';
import * as C from '../../src/lib/sci/cosinor-rhythm.ts';
const R = JSON.parse(readFileSync(new URL('./cosinor-rhythm.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS' : 'FAIL') + '  ' + m); if (!c) fails++; };
const rel = (a, b, tol, m) => ok(Math.abs(a - b) <= tol * Math.max(Math.abs(b), 1e-300), `${m} (got ${+a.toPrecision(7)}, want ${+b.toPrecision(7)})`);
const { t, y } = R;
const f = C.cosinor(t, y, [24.5]), o = R.one, c = f.comps[0];
rel(f.mesor, o.mesor, 1e-9, 'MESOR'); rel(c.amp, o.amp, 1e-9, 'amplitude'); rel(c.peak, o.peak, 1e-9, 'peak time (acrophase in hours)');
rel(f.mesorSe, o.seM, 1e-9, 'MESOR standard error'); rel(c.ampSe, o.seA, 1e-9, 'amplitude standard error');
rel(f.r2, o.r2, 1e-9, 'R squared (percent rhythm / 100)'); rel(f.F, o.F, 1e-9, 'F statistic'); rel(f.p, o.p, 1e-6, 'p value of the zero-amplitude test');
ok(Math.abs(c.peakLo - o.peakLo) < 0.01 && Math.abs(c.peakHi - o.peakHi) < 0.01, `peak-time interval from the ellipse tangents ${c.peakLo.toFixed(3)} to ${c.peakHi.toFixed(3)} h (brute force ${o.peakLo.toFixed(3)} to ${o.peakHi.toFixed(3)})`);
const two = C.cosinor(t, y, [24.5, 12.25]);
rel(two.rss, R.two.rss, 1e-9, 'two-component RSS'); rel(two.comps[1].amp, R.two.amp2, 1e-9, 'second component amplitude'); rel(two.p, R.two.p, 1e-5, 'joint F test, two components');
const per = C.fitPeriod(t, y, 20, 30, 400); ok(Math.abs(per.period - R.scan.best) < 0.02 && Math.abs(per.rss - R.scan.rss) / R.scan.rss < 1e-4, `fitted period ${per.period.toFixed(3)} h (numpy scan ${R.scan.best})`);
{ const pw = C.lombScargle(t, y, R.ls.freq); let m = 0; pw.forEach((v, i) => (m = Math.max(m, Math.abs(v - R.ls.power[i])))); ok(m < 1e-9, `Lomb-Scargle power equals astropy at 300 frequencies (worst ${m.toExponential(1)})`); }
rel(C.fapBaluev(R.fap.z, R.fap.fmax, t), R.fap.baluev, 1e-6, 'Baluev false-alarm probability of the top peak');
rel(C.fapBaluev(0.05, R.fap.fmax, t), R.fap.baluev_z, 1e-6, 'Baluev false-alarm probability at power 0.05');
rel(C.fapNaive(R.fap.z, R.fap.fmax, t), R.fap.naive, 1e-6, 'naive false-alarm probability of the top peak');
{ const r = { y: R.chi.x, dt: R.chi.dt, t0: 0, gaps: 0 }, ch = C.chiSquarePeriodogram(r, 20, 30); let m = 0, mp = 0; R.chi.P.forEach((P, i) => { const j = ch.period.findIndex((v) => Math.abs(v - P * R.chi.dt) < 1e-9); m = Math.max(m, Math.abs(ch.q[j] - R.chi.Q[i]) / R.chi.Q[i]); mp = Math.max(mp, Math.abs(ch.p[j] - R.chi.p[i]) / Math.max(R.chi.p[i], 1e-300)); });
  ok(m < 1e-9 && mp < 1e-5, `chi-square periodogram Qp and p equal numpy / scipy for 20 periods (worst ${m.toExponential(1)}, ${mp.toExponential(1)})`); }
// exact identity: a noiseless cosine is recovered
{ const tt = Array.from({ length: 100 }, (_, i) => i * 0.7), yy = tt.map((x) => 5 + 2 * Math.cos((2 * Math.PI * (x - 9)) / 24) + 0.0001 * Math.sin(x * 13)), g = C.cosinor(tt, yy, [24]);
  ok(Math.abs(g.mesor - 5) < 1e-3 && Math.abs(g.comps[0].amp - 2) < 1e-3 && Math.abs(g.comps[0].peak - 9) < 1e-3 && g.r2 > 0.9999, 'a cosine of amplitude 2 peaking at 9 h is recovered'); }
// edge cases
{ let msg = ''; try { C.cosinor([0, 1, 2], [1, 2, 3], [24]); } catch (e) { msg = e.message; } ok(msg.includes('Need at least'), 'too few points gives a plain message');
  const flat = C.cosinor(t, t.map(() => 3).map((v, i) => v + 0.01 * ((i * 7919) % 13)), [24]); ok(Number.isFinite(flat.p) && !flat.rhythmic || flat.p >= 0, 'noise only: p is a number and no crash');
  const pr = C.parseSeries('time,value\n2026-03-01 00:00,1\n2026-03-01 06:00,2\n2026-03-01 12:00,3', 'hours'); ok(pr.s && Math.abs(pr.s.t[2] - 12) < 1e-9, 'date and time stamps are turned into hours'); }
process.exit(fails ? 1 : 0);
