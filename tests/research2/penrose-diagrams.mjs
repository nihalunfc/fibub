// Checks for src/lib/sci/penrose-diagrams.ts: Kruskal-Szekeres identities and inverse, radial light rays at 45 degrees in every
// spacetime, the Schwarzschild singularity as a straight line, free fall (proper time and advanced time at the horizon against
// scipy quad), horizons and tortoise coordinates of Reissner-Nordstrom and Kerr, de Sitter horizon, AdS bounce times and FLRW
// conformal times against scipy (tests/research2/penrose-diagrams.ref.json).
import { readFileSync } from 'node:fs';
import * as P from '../../src/lib/sci/penrose-diagrams.ts';
const REF = JSON.parse(readFileSync(new URL('./penrose-diagrams.ref.json', import.meta.url), 'utf8'));
let fails = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const rel = (a, b) => Math.abs(a - b) / Math.abs(b);
const slope = (a, b) => (b[1] - a[1]) / (b[0] - a[0]);
{ let w = 0, wi = 0; for (const [t, r] of [[0, 3], [5, 2.5], [-7, 12], [3, 1.2], [-2, 0.4]]) { const k = P.kruskal(t, r); w = Math.max(w, rel(k.X * k.X - k.T * k.T, (r / 2 - 1) * Math.exp(r / 2))); const b = P.fromKruskal(k.T, k.X); wi = Math.max(wi, Math.abs(b.r - r), Math.abs(b.t - t)); }
  check(w < 1e-12 && wi < 1e-9, `Kruskal: X^2 - T^2 = (r/2M - 1) e^(r/2M) to ${w.toExponential(1)}; inverse (Lambert W) returns t and r to ${wi.toExponential(1)} in regions I and II`); }
check(Math.abs(P.lambertW(1) - 0.5671432904097838) < 1e-14 && Math.abs(P.lambertW(-1 / Math.E + 1e-12) + 1) < 1e-5, `Lambert W(1) = ${P.lambertW(1).toFixed(15)} (omega constant)`);
{ const v = 4, pts = [3, 5, 9].map((r) => P.schwarzschildPt(v - P.tortoise(r), r)), u = -3, q = [3, 5, 9].map((r) => P.schwarzschildPt(u + P.tortoise(r), r));
  check(Math.abs(slope(pts[0], pts[2]) + 1) < 1e-9 && Math.abs(slope(q[0], q[2]) - 1) < 1e-9, 'Schwarzschild: ingoing (v const) and outgoing (u const) radial light rays are straight 45-degree lines'); }
{ const p = [0, 2, -3].map((t) => P.schwarzschildPt(t, 1e-9)); check(p.every((x) => Math.abs(x[1] - Math.PI / 4) < 1e-6), 'Schwarzschild: r -> 0 inside lies on the straight line y = pi/4 (UV = 1)'); }
{ const tr = P.infall(10, 0, 2000), last = tr.at(-1), k = tr.findIndex((p) => p.r < 2), a = tr[k - 1], b = tr[k], f = (a.r - 2) / (a.r - b.r);
  const vh = 4 * Math.log(a.V + (b.V - a.V) * f) - P.tortoise(10);
  check(rel(vh, REF.dv_r10) < 1e-4, `free fall from rest at r = 10M: advanced time gained up to the horizon ${vh.toFixed(5)} M (scipy ${REF.dv_r10.toFixed(5)})`);
  check(rel(P.infallTime(10), Math.PI * Math.pow(5, 1.5)) < 1e-15 && last.U * last.V > 0.99 && rel(last.tau, P.infallTime(10)) < 1e-3, `free fall reaches UV -> 1 after proper time ${last.tau.toFixed(3)} M (pi M (r0/2M)^(3/2) = ${P.infallTime(10).toFixed(3)} M)`); }
{ const rn = { kind: 'rn', M: 1, q: 0.6 }, ke = { kind: 'kerr', M: 1, q: 0.6 }, h = P.horizons(rn);
  const d = (b, r) => (P.tortoiseBH(b, r + 1e-6) - P.tortoiseBH(b, r - 1e-6)) / 2e-6, D = (r) => r * r - 2 * r + 0.36;
  check(Math.abs(h.rp - 1.8) < 1e-12 && Math.abs(h.rm - 0.2) < 1e-12 && rel(d(rn, 4), 16 / D(4)) < 1e-7 && rel(d(rn, 0.1), 0.01 / D(0.1)) < 1e-6 && rel(d(ke, 4), (16 + 0.36) / D(4)) < 1e-7 && rel(d(ke, -3), (9 + 0.36) / D(-3)) < 1e-7,
    'RN and Kerr axis: r+- = M +- sqrt(M^2 - q^2) = 1.8, 0.2; dr*/dr = r^2/Delta (RN) and (r^2 + a^2)/Delta (Kerr) outside, between and inside the horizons'); }
{ const b = { kind: 'rn', M: 1, q: 0.6 }; let w = 0;
  for (const [blk, rs] of [['ext', [2.5, 4, 9]], ['bh', [0.5, 1, 1.5]], ['in', [0.05, 0.1, 0.15]]]) { const v = 0.7, pts = rs.map((r) => P.bhPt(b, blk, (blk === 'bh' ? -1 : 1) * (v - P.tortoiseBH(b, r)) + (blk === 'bh' ? 0 : 0), r)); w = Math.max(w, Math.abs(Math.abs(slope(pts[0], pts[2])) - 1)); }
  check(w < 1e-9, `Reissner-Nordstrom blocks: radial light rays are at 45 degrees in all three kinds of block (worst ${w.toExponential(1)})`); }
{ const p = P.deSitterStatic(3, 1 - 1e-9), q = [0.2, 0.5, 0.8].map((r) => P.deSitterStatic(1 + Math.atanh(r), r));
  check(Math.abs(p[1] - (Math.PI / 2 - p[0])) < 1e-4 && Math.abs(Math.abs(slope(q[0], q[2])) - 1) < 1e-9, 'de Sitter: the static horizon r = l lies on the diagonal T = pi/2 - chi, and static-patch light rays are at 45 degrees'); }
{ const ok = REF.ads.every((v) => Math.abs(v - Math.PI / 2) < 1e-9); const o = P.adsOrbit(0.8, 1, 4000), centre = o.filter((p) => p[1] > 0.3 && p[1] < 2.8).reduce((m, p) => (p[0] < m[0] ? p : m));
  check(ok && Math.abs(centre[1] - Math.PI / 2) < 2e-3 && Math.abs(centre[0]) < 2e-3, `AdS: every particle released from rest reaches the centre after t = pi/2 (scipy: ${REF.ads.map((v) => v.toFixed(6)).join(', ')}); the closed-form orbit crosses rho = 0 at t = ${centre[1].toFixed(4)}`); }
{ const c = { om: 0.315, or: 9.1e-5, ol: 1 - 0.315 - 9.1e-5, h: 0.674 }, e0 = P.eta(c, 1), ei = P.etaInf(c), age = P.cosmicTime(c, 1), chi = e0 - P.eta(c, 1 / 3);
  check(rel(e0, REF.e0) < 1e-5 && rel(ei, REF.einf) < 1e-4 && rel(age, REF.age) < 1e-5 && rel(chi, REF.chi_z2) < 1e-5, `flat LCDM: eta0 = ${e0.toFixed(5)}, eta_inf = ${ei.toFixed(5)}, age = ${age.toFixed(5)}, chi(z = 2) = ${chi.toFixed(5)} c/H0 agree with scipy`);
  const m = { om: 1, or: 0, ol: 0, h: 0.7 }, r = { om: 0, or: 1, ol: 0, h: 0.7 };
  check(rel(P.eta(m, 1), 2) < 1e-6 && rel(P.cosmicTime(m, 1), 2 / 3) < 1e-6 && rel(P.eta(r, 0.5), 0.5) < 1e-6 && P.etaInf(m) === Infinity, 'exact cases: matter only eta0 = 2/H0, age 2/(3H0), no event horizon; radiation only eta = a/H0'); }
{ const d = P.diagramBH({ kind: 'rn', M: 1, q: 1.2 }, { grid: true }); check(d.lines.length === 0 && d.notes[0].includes('naked'), 'edge: Q > M has no horizon and says so'); }
console.log(`${n - fails}/${n} passed`); if (fails) process.exit(1);
