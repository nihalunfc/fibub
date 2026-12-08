// Checks for src/lib/sci/root-locus.ts against scipy.signal / numpy values and exact textbook results.
// Run with `node tests/research2/root-locus.mjs`.
import * as m from '../../src/lib/sci/root-locus.ts';
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const near = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${msg} (got ${a}, want ${b})`);
const loop = (n, d, h = ['1', '1'], delay = 0, po = 3) => m.makeLoop({ num: m.parsePoly(n), den: m.parsePoly(d) }, { num: m.parsePoly(h[0]), den: m.parsePoly(h[1]) }, delay, po);

// 1 roots against numpy.roots
{
  const r = m.roots([1, -3, 0.5, 7, 2, -1]).sort((a, b) => Math.round((a.re - b.re) * 1e6) || a.im - b.im);
  const want = [[-0.87656491820596, 0], [-0.7183449335921036, 0], [0.2618926302674845, 0], [2.1665086107652893, -1.1705751514267608], [2.1665086107652893, 1.1705751514267608]];
  ok(r.length === 5 && r.every((x, i) => Math.abs(x.re - want[i][0]) < 1e-8 && Math.abs(x.im - want[i][1]) < 1e-8), 'roots of a quintic match numpy.roots');
}
// 2 textbook locus of 1/(s(s+1)(s+2)): exact breakaway, centroid, crossing
const g = loop('1', 's(s+1)(s+2)');
{
  const b = m.breakpoints(g); near(b[0].sigma, -1 + 1 / Math.sqrt(3), 1e-9, 'breakaway sigma = -1 + 1/sqrt(3)'); near(b[0].K, 2 / (3 * Math.sqrt(3)), 1e-9, 'breakaway gain 2/(3 sqrt 3)');
  const a = m.asymptotes(g); ok(a.count === 3 && Math.abs(a.centroid + 1) < 1e-12 && a.angles.join() === '60,180,300', 'asymptotes: 3, centroid -1, angles 60/180/300');
  const x = m.jwCrossings(g, 50); ok(x.length === 1, 'one imaginary-axis crossing'); near(x[0].K, 6, 1e-6, 'crossing gain K = 6 (Routh)'); near(x[0].w, Math.SQRT2, 1e-6, 'crossing frequency sqrt 2');
  const sr = m.stableRanges(g, 50); ok(sr.length === 1 && sr[0].from === 0 && Math.abs(sr[0].to - 6) < 1e-5, 'stable for 0 < K < 6');
}
// 3 Routh table: s^4+2s^3+3s^2+4s+5 has two right-half-plane roots (exact)
{
  const r = m.routh([1, 2, 3, 4, 5]);
  ok(r.signChanges === 2 && !r.stable, 'Routh: s^4+2s^3+3s^2+4s+5 has 2 sign changes');
  ok(Math.abs(r.rows[2].cells[0] - 1) < 1e-12 && Math.abs(r.rows[3].cells[0] + 6) < 1e-12 && Math.abs(r.rows[4].cells[0] - 5) < 1e-12, 'Routh first column 1, 2, 1, -6, 5');
  const rr = m.roots([1, 2, 3, 4, 5]).filter((z) => z.re > 0).length; ok(rr === 2, 'numpy-style root count agrees (2)');
  ok(m.routh(m.charPoly(g, 2)).stable && !m.routh(m.charPoly(g, 8)).stable, 'Routh agrees with K = 2 stable, K = 8 unstable');
}
// 4 margins against scipy (K = 1)
{
  const mg = m.margins(g, 1);
  near(mg.gm, 6, 1e-6, 'gain margin 6 (15.56 dB)'); near(mg.wpc, Math.SQRT2, 1e-6, 'phase crossover sqrt 2'); near(mg.wgc, 0.4457426666666667, 1e-4, 'gain crossover 0.44574'); near(mg.pm, 53.4111836313911, 1e-4, 'phase margin 53.41 degrees');
}
// 5 Bode against scipy.signal.freqresp
{
  const f = m.frequency(g, 1, 0.1, 3, 4); // 0.1, 0.2154, 0.464, 1.0 ... check by direct loopAt instead
  const v = [0.1, 0.5, 1, 3].map((w) => m.loopAt(g, 1, w));
  const mag = [4.9689786, 0.86772183, 0.31622777, 0.02923527], ph = [-98.57299836, -130.60129465, -161.56505118, 142.12501635];
  ok(v.every((z, i) => Math.abs(m.cabs(z) - mag[i]) < 1e-6 && Math.abs(((Math.atan2(z.im, z.re) * 180) / Math.PI) - ph[i]) < 1e-5), 'Bode points match scipy.signal.freqresp');
  ok(f.w.length === 4, 'frequency grid length');
}
// 6 step response of the closed loop (K = 1) against scipy.signal.step
{
  const T = m.closedLoopTF(g, 1), r = m.timeResponse(T, 20, 'step', 1000);
  near(r.y[250], 1.0998728102330757, 1e-6, 'step y(5)'); near(r.y[500], 0.9957944174902219, 1e-6, 'step y(10)'); near(r.y[1000], 1.0008228298676423, 1e-6, 'step y(20)');
  const me = m.stepMetrics(r, m.dcGain(T), true); near(me.peak, 1.1446189264041038, 1e-6, 'peak 1.1446 (overshoot 14.46 %)'); ok(Math.abs(me.riseTime - 2.66) < 0.05 && Math.abs(me.sse) < 1e-12, 'rise time near 2.66, steady-state error 0');
  const im = m.timeResponse({ num: [1], den: [1, 3, 2, 1] }, 20, 'impulse', 2000);
  near(im.y[100], 0.19658289936556916, 1e-5, 'impulse y(1)'); near(im.y[500], 0.09067091678938163, 1e-5, 'impulse y(5)');
}
// 7 Nyquist: Z = N + P gives the number of unstable closed-loop poles
{
  ok(m.nyquist(g, 1).Z === 0 && m.nyquist(g, 10).Z === 2 && m.nyquist(g, 10).encirclements === 2, 'Nyquist: K = 1 stable, K = 10 has 2 closed-loop poles in the right half plane (numpy roots agree)');
  const unst = loop('s+2', 's^2-1'); ok(m.nyquist(unst, 2).Z === 0 && m.nyquist(unst, 2).P === 1 && m.nyquist(unst, 0.2).Z === 1, 'Nyquist of the unstable plant: 1 encirclement for K = 2, Z = 1 for K = 0.2');
  const sr = m.stableRanges(unst, 50); ok(sr.length === 1 && Math.abs(sr[0].from - 0.5) < 1e-5 && !Number.isFinite(sr[0].to), 'inverted pendulum with zero: stable for K > 0.5');
}
// 8 delay: Pade and exact delay margin (analytic: 2e^-s/(s+1) has PM = 180 - atan(sqrt3) - sqrt3 rad = 20.76 degrees)
{
  const d = loop('2', 's+1', ['1', '1'], 1, 4); const mg = m.margins(d, 1);
  near(mg.pm, 20.76079882407744, 1e-5, 'delay: phase margin 20.76 degrees'); near(mg.wgc, Math.sqrt(3), 1e-6, 'delay: gain crossover sqrt 3');
  const p = m.pade(1, 2); ok(Math.abs(p.num[0] - 1 / 12) < 1e-12 && Math.abs(p.num[1] + 0.5) < 1e-12 && Math.abs(p.den[1] - 0.5) < 1e-12, 'Pade(2,2) = (s^2/12 - s/2 + 1)/(s^2/12 + s/2 + 1)');
}
// 9 second-order dominant poles K/(s(s+2)), K = 5: wn = sqrt 5, zeta = 1/sqrt 5
{
  const l = loop('1', 's(s+2)'), dm = m.dominant(m.closedLoopPoles(l, 5)); near(dm.wn, Math.sqrt(5), 1e-9, 'natural frequency sqrt 5'); near(dm.zeta, 1 / Math.sqrt(5), 1e-9, 'damping ratio 1/sqrt 5');
  const ec = m.errorConstants(l, 5); ok(ec.type === 1 && ec.Kp === Infinity && Math.abs(ec.Kv - 2.5) < 1e-12, 'type 1, Kv = 2.5');
}
// 10 edge cases and parsing
{
  let e = ''; try { m.parsePoly('s^^2'); } catch (x) { e = x.message; } ok(e.startsWith('Could not read'), 'bad polynomial gives a friendly message');
  e = ''; try { m.makeLoop({ num: [0], den: [1, 1] }, { num: [1], den: [1] }); } catch (x) { e = x.message; } ok(e.includes('numerator is zero'), 'zero numerator gives a friendly message');
  const r = m.parseRoots('-1, -2 +- 3j, 0'); ok(r.length === 4 && r[2].im === -3, 'roots typed with +- give conjugate pairs');
  ok(JSON.stringify(m.parsePoly('(s+1)(s+2)')) === '[1,3,2]' && JSON.stringify(m.parsePoly('[2 0 3]')) === '[2,0,3]', 'polynomial typed as factors or as coefficients');
}
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
