// Checks for src/lib/sci/boltzmann-transport.ts against boltzmann-transport.ref.json (scipy quad for parabolic bands and the
// Bloch-Gruneisen integral; a brute-force numpy k-space sum for tight-binding chain, square and cubic lattices) and against
// textbook limits (non-degenerate Seebeck, Hall factor 3 pi / 8, Sommerfeld Lorenz number, Mott formula).
// Run with `node tests/research2/boltzmann-transport.mjs`.
import { readFileSync } from 'node:fs';
import * as B from '../../src/lib/sci/boltzmann-transport.ts';
const REF = JSON.parse(readFileSync(new URL('./boltzmann-transport.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const rel = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol * Math.abs(b), `${msg} (got ${a}, want ${b})`);
const par = (m, gv, tau0, r, dim = 3) => ({ type: 'metal', kappaL: 0, bands: [{ kind: 'parabolic', dim, m, gv, c: 1e-9, tau0, r, edge: 0, dir: 1, name: 'c' }] });
// 1 parabolic bands against scipy quad of the full integrals
for (const c of REF.par) { const [m, gv, tau, r, T, eta, dim] = c.args, p = B.evaluate(par(m, gv, tau, r, dim), eta * B.QE, T), w = c.res, tag = `parabolic ${dim}D m*=${m} r=${r} T=${T} mu=${eta} eV`;
  rel(p.sigma, w.sigma, 1e-6, `${tag}: conductivity`); rel(p.S, w.S, 1e-6, `${tag}: Seebeck`); rel(p.kappaE, w.kappaE, 1e-6, `${tag}: electronic thermal conductivity`); rel(p.RH, w.RH, 1e-6, `${tag}: Hall coefficient`); rel(p.n, w.n, 1e-6, `${tag}: carrier density`); }
// 2 tight-binding against a brute-force k-space sum
for (const c of REF.tb) { const [dim, t, a, cc, tau, r, T, mu] = c.args, p = B.evaluate({ type: 'tb', kappaL: 0, bands: [{ kind: 'tb', dim, t, a, c: cc, tau0: tau, r }] }, mu * B.QE, T), w = c.res, tag = `tight binding ${dim}D t=${t} eV mu=${mu}`;
  rel(p.sigma, w.sigma, 2e-4, `${tag}: conductivity`); rel(p.S, w.S, 1e-3, `${tag}: Seebeck`); rel(p.kappaE, w.kappaE, 2e-4, `${tag}: thermal conductivity`); rel(p.n, w.n, 1e-4, `${tag}: electrons`);
  if (dim > 1) rel(p.RH, w.RH, 5e-4, `${tag}: Hall coefficient`); else ok(p.RH === 0, 'chain has no Hall effect'); }
// 3 Bloch-Gruneisen against scipy quad
for (const [T, th, n, rt, w] of REF.bg) rel(B.blochGruneisen(T, th, n, rt), w, 1e-6, `Bloch-Gruneisen n=${n} Theta=${th} at T=${T}`);
// 4 textbook limits
{ const T = 300, kT = B.KB * T, eta = -12, p = B.evaluate(par(0.5, 1, 1e-14, -0.5), eta * kT, T);
  rel(p.S, -(B.KB / B.QE) * (5 / 2 - 0.5 - eta), 1e-3, 'non-degenerate Seebeck S = -(kB/e)(5/2 + r - eta), r = -1/2');
  rel(p.RH * p.n * B.QE, -3 * Math.PI / 8, 1e-3, 'Hall factor 3 pi / 8 for acoustic-phonon scattering'); }
{ const T = 100, p = B.evaluate(par(1, 1, 2e-14, 0), 1.0 * B.QE, T); rel(p.L, B.L0, 2e-3, 'degenerate Lorenz number = pi^2/3 (kB/e)^2 = 2.44e-8');
  rel(p.S, p.mottS, 5e-3, 'Mott formula agrees with the full integral for a degenerate metal');
  rel(p.RH, -1 / (p.n * B.QE), 1e-3, 'constant tau: R_H = -1/(n e)'); }
// 5 doping solver and a semiconductor: net density met, p-type gives positive Seebeck, gap suppresses bipolar term
{ const semi = { type: 'semi', kappaL: 1, bands: [
    { kind: 'parabolic', dim: 3, m: 0.2, gv: 1, c: 1e-9, tau0: 2e-14, r: -0.5, edge: 0.3, dir: 1, name: 'c' },
    { kind: 'parabolic', dim: 3, m: 0.3, gv: 1, c: 1e-9, tau0: 2e-14, r: -0.5, edge: 0, dir: -1, name: 'v' }] };
  for (const [dop, sign] of [[1e25, -1], [-1e25, 1]]) { const mu = B.solveMu(semi, 300, dop), q = B.evaluate(semi, mu, 300);
    rel(q.n - q.p, dop, 1e-5, `doping ${dop} m^-3 is met after solving mu`); ok(Math.sign(q.S) === sign, `Seebeck sign for doping ${dop}`); }
  const hot = B.evaluate(semi, B.solveMu(semi, 900, 1e22), 900); ok(hot.p > 1e22 * 0.01 && Number.isFinite(hot.S), 'at high temperature thermally excited holes appear (bipolar)'); }
// 6 edge cases: Fermi level deep in a gap gives a tiny but finite conductivity, no NaN
{ const p = B.evaluate({ type: 'semi', kappaL: 1, bands: [{ kind: 'parabolic', dim: 3, m: 0.2, gv: 1, c: 1e-9, tau0: 1e-14, r: 0, edge: 3, dir: 1, name: 'c' }] }, 0, 300);
  ok(Number.isFinite(p.sigma) && p.sigma < 1e-20 && Number.isFinite(p.S), 'Fermi level far below the band: finite, vanishing conductivity'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
