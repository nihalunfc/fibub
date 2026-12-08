// Checks for src/lib/sci/stellar-ionisation.ts against an independent scipy.constants/scipy.optimize implementation of the Saha equation
// that reads the same published tables (Barklem and Collet 2016, NIST ionisation energies, Asplund 2021) straight from their files:
// stage fractions, the hydrogen n = 2 fraction and the electron pressure from the gas pressure. Run with `node tests/research2/stellar-ionisation.mjs`.
import { readFileSync } from 'node:fs';
import * as S from '../../src/lib/sci/stellar-ionisation.ts';
const REF = JSON.parse(readFileSync(new URL('./stellar-ionisation.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const close = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol * Math.abs(b) + 1e-14, `${msg} (got ${a}, want ${b})`);
for (const [el, T, Pe, f0, f1, f2] of REF.stages) { const f = S.stages(el, T, Pe); close(f[0], f0, 2e-4, `${el} neutral fraction T=${T} Pe=${Pe}`); close(f[1], f1, 2e-4, `${el} singly ionised T=${T} Pe=${Pe}`); if (f2 > 1e-8) close(f[2], f2, 2e-4, `${el} doubly ionised T=${T} Pe=${Pe}`); }
for (const [T, Pe, n2] of REF.n2) close(S.atmosphere(T, Pe).n2, n2, 2e-4, `hydrogen n=2 fraction T=${T}`);
for (const [T, Pg, Pe] of REF.pe) close(S.solvePe(T, Pg), Pe, 1e-4, `electron pressure at T=${T}, Pg=${Pg}`);
// identities and edge cases
close(S.stages('Ca', 6000, 30).reduce((a, b) => a + b, 0), 1, 1e-12, 'stage fractions add to 1');
ok(S.partition('Fe', 0, 5000) > 15 && S.partition('Fe', 0, 5000) < 40, 'Fe I partition function is plausible at 5000 K');
close(S.partition('H', 0, 7000), 2, 1e-3, 'H I partition function is 2 at 7000 K');
ok(S.partition('Ca', 1, 12000) > S.partition('Ca', 1, 10000), 'partition function extended above the table keeps rising');
ok(S.stages('H', 4000, 100)[0] > 0.999999, 'cool gas is neutral'); ok(S.stages('H', 30000, 100)[1] > 0.99, 'hot gas is ionised');
ok(S.stages('He', 40000, 10)[2] > 0.1, 'helium doubly ionised in a hot, low-pressure gas');
const pk = S.peakT((T) => S.atmosphere(T, 100).n2); ok(pk.T > 8500 && pk.T < 11000, `Balmer (n = 2) peak near 9 to 10 kK at Pe = 100 (got ${pk.T.toFixed(0)} K)`);
ok(S.spectralType(9700) === 'A0V' && S.spectralType(5770) === 'G2V' && S.spectralType(1000) === 'cooler than M4', 'spectral types from temperature');
close(S.sahaRatio('H', 0, 10000, 100) / S.sahaRatio('H', 0, 10000, 200), 2, 1e-9, 'Saha ratio falls as 1 / Pe');
if (fails) { console.log(`${fails} failed`); process.exit(1); } console.log('all passed');
