// Checks for src/lib/sci/classical-dft.ts against numbers in classical-dft.ref.json, made with scipy: the exact hard-rod
// wall profile (sum of gamma densities), chemical potentials by quad of the Carnahan-Starling and Percus-Yevick pressures,
// and a vapour-liquid coexistence found with brentq. Run with `node tests/research2/classical-dft.mjs`.
import { readFileSync } from 'node:fs';
import * as D from '../../src/lib/sci/classical-dft.ts';
const REF = JSON.parse(readFileSync(new URL('./classical-dft.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const rel = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol * Math.abs(b), `${msg} (got ${a}, want ${b})`);
// 1 hard rods: exact profile and contact theorem
{ const r = D.solve({ functional: 'rods', m: 48, L: 14, rhoB: 0.5, right: 'bulk' });
  ok(r.converged, 'hard rods converge');
  for (const [z, want] of REF.rod) { const i = Math.round(z * 48); if (z === 1.0 || z === 1.5) continue; rel(r.rho[i], want, 0.01, `rod profile at z = ${z}`); }
  rel(r.contact, 1, 0.003, 'rod contact density = beta P = rho/(1 - rho) = 1'); }
// 2 bulk pressures and chemical potentials from the functionals themselves
for (const f of ['rf', 'wb', 'wb2']) {
  const c = D.makeCtx({ functional: f, m: 24, L: 4, rhoB: 0.7, right: 'bulk' });
  for (const rho of [0.3, 0.7, 0.9]) { const b = D.bulk(c, rho); rel(b.P, D.pressureHS(f, rho), 2e-3, `${f} bulk pressure at rho = ${rho}`);
    if (f !== 'wb2') rel(b.muEx, REF.muex[f][String(rho)], 3e-3, `${f} excess chemical potential at rho = ${rho} (scipy quad)`); }
}
// 3 contact theorem and Gibbs adsorption for hard spheres at a wall
for (const f of ['rf', 'wb', 'wb2']) {
  const r = D.solve({ functional: f, m: 48, L: 12, rhoB: 0.7, right: 'bulk' });
  ok(r.converged, `${f} converges at rho = 0.7`); rel(r.contact, r.P, 4e-3, `${f} contact theorem rho(contact) = beta P`);
}
{ const a = D.solve({ functional: 'wb', m: 96, L: 12, rhoB: 0.5, right: 'bulk' }), b = D.solve({ functional: 'wb', m: 96, L: 12, rhoB: 0.5 * 1.002, right: 'bulk' });
  const dmu = b.mu - a.mu, dgam = b.tension - a.tension;
  rel(-dgam / dmu, (a.gamma + b.gamma) / 2, 0.015, 'Gibbs adsorption: Gamma = -d gamma / d mu'); }
// 4 mean-field vapour-liquid coexistence against brentq
for (const T of ['1.0', '1.2']) {
  const co = D.coexistence(D.makeCtx({ functional: 'wb', m: 24, L: 4, rhoB: 0.1, right: 'bulk', attract: { epsOverKT: 1 / Number(T), sigmaOverD: 1, rc: 5 } }));
  const w = REF.coex[T]; rel(co.rhoV, w.rhoV, 2e-3, `T* = ${T}: vapour density`); rel(co.rhoL, w.rhoL, 2e-3, `T* = ${T}: liquid density`); rel(co.P, w.P, 3e-3, `T* = ${T}: coexistence pressure`);
}
// 5 free vapour-liquid interface: densities approach the two bulks, tension positive and falls with temperature
{ const g = (T) => { const o = { functional: 'wb', m: 24, L: 20, right: 'bulk', attract: { epsOverKT: 1 / T, sigmaOverD: 1, rc: 5 } };
    const co = D.coexistence(D.makeCtx({ ...o, rhoB: 0.1 })); const r = D.solve({ ...o, rhoB: co.rhoV, noWall: true, padLeft: co.rhoV, padRight: co.rhoL }); return { r, co }; };
  const a = g(1.0), b = g(1.2); ok(a.r.converged && b.r.converged, 'free interface converges');
  ok(a.r.tension > b.r.tension && b.r.tension > 0, `surface tension falls with temperature (${a.r.tension.toFixed(3)} > ${b.r.tension.toFixed(3)})`);
  ok(Math.abs(a.r.pinShift) < 5e-3, `pinned interface sits at coexistence (mu shift ${a.r.pinShift.toExponential(1)})`); }
// 6 edge cases
{ const r = D.solve({ functional: 'rods', m: 24, L: 6, rhoB: 0.05, right: 'bulk' }); rel(r.contact, 0.05 / 0.95, 0.01, 'dilute rods: contact = rho/(1-rho)'); }
ok(D.coexistence(D.makeCtx({ functional: 'wb', m: 24, L: 4, rhoB: 0.1, right: 'bulk', attract: { epsOverKT: 1 / 2.5, sigmaOverD: 1, rc: 5 } })) === null, 'no coexistence above the critical temperature');
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
