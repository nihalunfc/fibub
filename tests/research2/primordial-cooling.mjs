// Checks for src/lib/sci/primordial-cooling.ts against an independent scipy implementation (brentq equilibrium, same Katz, Weinberg and
// Hernquist 1996 fits typed again from the paper's Tables 1 and 2): n_e, the cooling function with and without Compton cooling, plus
// identities (Compton coefficient reproduces KWH96's 5.41e-36 at 2.70 K, t_cool = t_ff line, limiting cases). `node tests/research2/primordial-cooling.mjs`.
import { readFileSync } from 'node:fs';
import * as P from '../../src/lib/sci/primordial-cooling.ts';
const REF = JSON.parse(readFileSync(new URL('./primordial-cooling.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const close = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol * Math.abs(b), `${msg} (got ${a}, want ${b})`);
const p = P.COOL_DEFAULT;
for (const [T, L, ne, xH, f1, f2] of REF.lam) { close(P.lambda(T, p).total, L, 1e-6, `Lambda(${T} K)`); close(P.ionisation(T, p.Yp).ne, ne, 1e-6, `n_e per H at ${T} K`); if (T >= 1e5) close(P.ionisation(T, p.Yp).yHeII, f1, 1e-5, `He+ fraction at ${T} K`); }
for (const [T, z, L] of REF.lamz) close(P.lambda(T, { ...p, z }).total, L, 1e-6, `Lambda(${T} K) at z = ${z} with Compton cooling`);
// Compton coefficient: at T_cmb = 2.70 K and z = 0 the cooling per electron is 5.41e-36 (1+z)^4 (T - T_cmb) of KWH96 eq. 24
{ const q = { ...p, Tcmb: 2.7, z: 0 }, T = 1e7, l = P.lambda(T, q), ne = P.ionisation(T, q.Yp).ne; close(l.compton / (ne * (T - 2.7)), 5.41e-36, 0.01, 'Compton coefficient reproduces 5.41e-36 for 2.70 K'); }
close(P.lambda(1e7, { ...p, z: 5 }).compton / P.lambda(1e7, p).compton, 6 ** 4 * (1e7 - 2.7255 * 6) / (1e7 - 2.7255), 1e-9, 'Compton cooling scales as (1+z)^4 (T - T_cmb(1+z))');
// limits
ok(P.ionisation(5000, p.Yp).xHII < 1e-3 && P.ionisation(2e5, p.Yp).xHII > 0.999, 'hydrogen neutral at 5000 K, ionised at 2e5 K');
ok(P.ionisation(1e7, p.Yp).yHeIII > 0.999, 'helium fully ionised at 1e7 K');
close(P.ionisation(1e7, p.Yp).ne, 1 + 2 * (0.245 / (4 * 0.755)), 1e-3, 'fully ionised n_e = n_H (1 + 2 y)');
close(P.halfIonisedT(), 16400, 0.02, 'hydrogen half ionised near 1.6e4 K in collisional equilibrium (pure hydrogen fit)');
ok(P.lambda(2e4, p).total > 5e-23 && P.lambda(2e4, p).total < 5e-22, 'Lambda near 2e4 K is of order 1e-22 erg cm^3/s');
ok(P.lambda(1e8, p).brems / P.lambda(1e8, p).total > 0.95, 'bremsstrahlung dominates at 1e8 K');
for (const T of [1e4, 3e4, 1e5, 1e6]) { const n = P.equalTimesDensity(T, p); close(P.coolingTimeYr(n, T, p), P.freeFallTimeYr(n, p), 1e-9, `t_cool = t_ff at the line density for ${T} K`); }
ok(P.coolingTimeYr(1, 20, { ...p, z: 10 }) === Infinity, 'gas colder than the CMB does not cool (infinite time)');
ok(P.meanNH({ ...p, z: 0 }) > 1.5e-7 && P.meanNH({ ...p, z: 0 }) < 2.5e-7, 'mean hydrogen density today is about 1.9e-7 per cm^3');
close(P.meanNH({ ...p, z: 9 }) / P.meanNH({ ...p, z: 0 }), 1000, 1e-9, 'mean density scales as (1+z)^3');
if (fails) { console.log(`${fails} failed`); process.exit(1); } console.log('all passed');
