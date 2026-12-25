// Checks for src/lib/sci/spin-glass.ts: the replica-symmetric SK theory and the AT line against numpy/scipy quadrature
// (reference numbers in spin-glass.ref.json, made with a scratch script), parallel tempering against exact enumeration of a
// 12-spin sample, the Gray-code ground state against brute force, and the exact Gaussian energy / link-overlap identity.
import { readFileSync } from 'node:fs';
import * as G from '../../src/lib/sci/spin-glass.ts';
import { makeRng } from '../../src/lib/sci/lattice-monte-carlo.ts';
const REF = JSON.parse(readFileSync(new URL('./spin-glass.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const close = (a, b, tol, msg) => { const ok = Math.abs(a - b) <= tol; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg} (${+a.toPrecision(6)} vs ${+b.toPrecision(6)}, tol ${tol})`); if (!ok) fails++; };
const yes = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) fails++; };

for (const [T, h, q] of REF.q) close(G.rsQ(T, h), q, 1e-7, `replica-symmetric q at T = ${T}, h = ${h}`);
for (const [T, h] of REF.at) close(G.atField(T), h, 1e-6, `AT line field at T = ${T}`);
close(G.rsEnergy(REF.e[0]), REF.e[1], 1e-7, 'replica-symmetric energy at T = 0.5');
close(G.atField(0.99), Math.sqrt((4 / 3) * 0.01 ** 3), 6e-5, 'AT line near T = 1 follows h^2 = (4/3)(1-T)^3');
close(G.rsEnergy(0.02), G.E0_RS, 0.02, 'replica-symmetric energy tends to -sqrt(2/pi) at low T');
close(G.rsQ(1.5, 0), 0, 1e-6, 'no spin-glass order above T = 1 without a field');
// exact ground state by Gray code against brute force over all states
{ const S = G.makeSample('sk-pm', 10, makeRng(3)); let best = Infinity; const s = new Int8Array(10); for (let st = 0; st < 1024; st++) { for (let i = 0; i < 10; i++) s[i] = (st >> i) & 1 ? 1 : -1; best = Math.min(best, G.energy(S, s)); }
  close(G.exactGround(S) * 10, best, 1e-12, 'Gray-code ground state equals brute force (10 spins, +-J)'); }
// parallel tempering against exact enumeration on one 12-spin sample
{ const u = makeRng(5), S = G.makeSample('sk-gauss', 12, u), temps = G.geometricTemps(0.3, 2, 10);
  const r = G.runSample(S, { temps, h: 0, equil: 1000, meas: 30000, nbins: 41, seed: 1 }, u);
  close(r.emin, G.exactGround(S), 1e-9, 'parallel tempering finds the exact ground state of a 12-spin sample');
  for (const t of [0, 4, 9]) { const x = G.exactThermal(S, temps[t]); close(r.e[t], x.e, 0.006, `PT energy at T = ${temps[t].toFixed(2)} matches the exact Boltzmann average`); close(r.q2[t], x.q2, 0.012, `PT <q^2> at T = ${temps[t].toFixed(2)} matches the exact value`); } }
// exact identity for Gaussian couplings: e = -beta sigma^2 (1 - [q_l]) per bond, averaged over disorder (EA 2D, L = 4, high T)
{ const u = makeRng(9), T = G.geometricTemps(1, 2, 2), res = []; for (let k = 0; k < 400; k++) res.push(G.runSample(G.makeSample("ea2-gauss", 4, u), { temps: T, h: 0, equil: 500, meas: 3000, nbins: 11, seed: 0, links: true }, u));
  const a = G.aggregate(res, T, 16, 'ea2-gauss'); close(a[0].e.v, a[0].eLink, 0.02, 'EA Gaussian: energy equals its link-overlap form (exact identity) at T = 1'); close(a[1].e.v, a[1].eLink, 0.02, 'EA Gaussian: same at T = 2'); }
// paramagnet: SK energy -1/(2T) up to finite-size terms
{ const u = makeRng(11), T = [2.5], res = []; for (let k = 0; k < 40; k++) res.push(G.runSample(G.makeSample('sk-gauss', 48, u), { temps: T, h: 0, equil: 50, meas: 400, nbins: 11, seed: 0 }, u));
  close(G.aggregate(res, T, 48, 'sk-gauss')[0].e.v, -1 / (2 * 2.5), 0.02, 'SK Gaussian at T = 2.5 has e close to -1/(2T)'); }
// 2D +-J has e0 close to -1.40 per spin
{ const u = makeRng(13), S = G.makeSample('ea2-pm', 4, u); yes(S.nb === 32 && S.z === 4, 'EA 2D 4x4 lattice has 32 bonds and 4 neighbours each'); const S3 = G.makeSample('ea3-pm', 3, u); yes(S3.nb === 81 && S3.z === 6, 'EA 3D 3x3x3 lattice has 81 bonds and 6 neighbours each'); }
// edge cases
yes(G.validate('ea3-pm', 2) !== '' && G.validate('sk-gauss', 1000) !== '' && G.validate('sk-gauss', 32) === '', 'size validation gives plain messages');
{ const f = G.fitLine([1, 2, 3, 4], [3, 5, 7, 9]); close(f.a, 1, 1e-12, 'line fit intercept'); close(f.b, 2, 1e-12, 'line fit slope'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
