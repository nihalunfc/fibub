// Checks for src/lib/sci/magnetic-reconnection.ts. Reference values: scipy.special.gamma for the FKR coefficient; an
// independent scipy.sparse solve of the linear tearing equations (uniform fine grid on the half line, even parity,
// shift-invert inverse iteration with splu); a numpy evaluation of the Spitzer resistivity, Alfven speed and Lundquist
// number from the NRL formulary; exact identities (Sweet-Parker S^-1/2, Petschek pi/(8 ln S), Harris pressure
// balance, FKR asymptote at large S). Run with `node tests/research2/magnetic-reconnection.mjs` (about 15 s: it runs
// the 2D reduced-MHD box once).
import * as R from '../../src/lib/sci/magnetic-reconnection.ts';
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const rel = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol * Math.abs(b), `${msg} (got ${a}, want ${b})`);
rel(R.FKR_COEF, 0.5474367251272807, 1e-9, 'FKR coefficient [Gamma(1/4)/(2 pi Gamma(3/4))]^(4/5)');
// 1 linear tearing growth rates against scipy
const REF = { '0.5_1e4': 0.0036978391149300864, '0.3_1e3': 0.01704049844409924, '0.1_1e4': 0.0059530679800615105, '0.5_1e6': 0.0002481376046649857, '0.8_1e5': 0.0004431827155019335 };
for (const [key, want] of Object.entries(REF)) { const [ka, S] = key.split('_').map(Number); const r = R.tearing(ka, S); rel(r.gamma, want, 2e-3, `tearing growth rate ka = ${ka}, S = ${S}`); }
// 2 FKR limit at large S
for (const ka of [0.5, 0.7]) rel(R.tearing(ka, 1e8).gamma, R.fkr(ka, 1e8), 3e-3, `numerical growth approaches FKR at S = 1e8, ka = ${ka}`);
// 3 fastest mode moves to smaller ka and grows more slowly as S rises (k_max ~ S^-1/4, gamma_max ~ S^-1/2)
{ const a = R.fastest(1e4), b = R.fastest(1e6); ok(b.ka < a.ka && b.gamma < a.gamma, 'fastest mode shifts to longer wavelength at larger S');
  rel(Math.log(a.gamma / b.gamma) / Math.log(100), 0.5, 0.06, 'gamma_max scales as S^-1/2'); rel(Math.log(a.ka / b.ka) / Math.log(100), 0.25, 0.06, 'k_max a scales as S^-1/4'); }
// 4 plasma scales for the solar flare preset against numpy
{ const s = R.sheet(R.PRESETS[0].v);
  rel(s.eta, 8.990429836024013e-07, 1e-6, 'Spitzer resistivity (Ohm m)'); rel(s.vA, 2188524.582589979, 1e-6, 'Alfven speed (m/s)'); rel(s.S, 30590095824156.152, 1e-6, 'Lundquist number');
  rel(s.spRate, 1.8080464403041832e-07, 1e-6, 'Sweet-Parker rate S^-1/2'); rel(s.petschek, 0.012646622068879948, 1e-9, 'Petschek rate pi/(8 ln S)'); rel(s.di, 2.2688679633083475, 1e-6, 'ion inertial length (m)');
  ok(s.regime === 'hybrid' && s.rate === 0.1, 'flare sheet is in the collisionless many-X-line regime'); }
// 5 regimes and Harris balance
{ const s = R.sheet({ B: 0.03, n: 1e21, Te: 2, Ti: 2, L: 0.3, A: 1 }); ok(s.regime === 'sp' && Math.abs(s.rate - 1 / Math.sqrt(s.S)) < 1e-15, `cold dense lab plasma (S = ${s.S.toPrecision(3)}) is Sweet-Parker`); }
{ const h = R.harris(1e-3, 100, 200, 1e3); rel(h.n0 * 300 * R.C.e, 1e-6 / (2 * R.C.mu0), 1e-12, 'Harris sheet pressure balance n0 k(Te + Ti) = B0^2/(2 mu0)'); }
// 6 edge cases
ok(R.tearing(1.2, 1e4) === null && R.fkr(1.2, 1e4) === 0, 'ka > 1 is stable (Delta prime < 0)');
// 7 2D reduced-MHD run: linear growth close to the eigenvalue (finite box, second sheet and viscosity shift it slightly)
{ const sim = new R.ReducedMHD({ N: 64, S: 100, Pm: 0.1, ka: 0.5, amp: 1e-3 }); while (sim.t < 100) sim.step(20);
  const g = sim.growth(), ge = R.tearing(0.5, 100).gamma; ok(g !== null && Math.abs(g - ge) < 0.15 * ge, `2D run grows at ${g?.toFixed(4)} vs linear theory ${ge.toFixed(4)} (within 15%)`);
  ok(sim.hist.every((h) => Number.isFinite(h.flux)), '2D run stays finite'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
