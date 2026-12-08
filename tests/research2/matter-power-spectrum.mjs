// Checks for src/lib/sci/matter-power-spectrum.ts. Reference numbers were computed with colossus (an independent Eisenstein and Hu 1998
// implementation, sigma(R), growth factor, correlation function and mass functions), scipy.integrate.solve_ivp (growth ODE) and
// scipy.integrate.quad (the LCDM growth integral) for h = 0.7, Om = 0.3, Ob = 0.05, ns = 0.96, sigma8 = 0.8, Tcmb = 2.7255.
import * as M from '../../src/lib/sci/matter-power-spectrum.ts';
let fails = 0;
const close = (a, b, tol, msg) => { const ok = Math.abs(a - b) <= tol; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg} (${+a.toPrecision(6)} vs ${+b.toPrecision(6)}, tol ${tol})`); if (!ok) fails++; };
const rel = (a, b, tol, msg) => close(a / b, 1, tol, msg);
const yes = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) fails++; };

const c = { ...M.PLANCK_LIKE, h: 0.7, Om: 0.3, Ob: 0.05, ns: 0.96, sigma8: 0.8, Tcmb: 2.7255 };
const S = M.buildSpectrum(c);
// 1. sigma8 normalisation is self-consistent, and As mode reproduces it
close(S.sigmaR(8), 0.8, 1e-6, 'sigma(8 Mpc/h) equals the sigma8 asked for');
{ const S2 = M.buildSpectrum({ ...c, norm: 'As', As: S.As }); close(S2.sigma8, 0.8, 1e-6, 'As derived from sigma8 gives sigma8 back'); close(S2.P(0.1) / S.P(0.1), 1, 1e-9, '... and the same P(k)'); }
{ // As mode, units: P(k=1e-4 h/Mpc) from the analytic large-scale formula with the same T and growth D0 (Mpc units, then to (Mpc/h)^3)
  const As = 2.1e-9, S3 = M.buildSpectrum({ ...c, norm: 'As', As }), kh = 1e-4, k = kh * c.h, H0 = c.h / 2997.92458;
  const Pm = 2 * Math.PI ** 2 / k ** 3 * As * Math.pow(k / 0.05, c.ns - 1) * (4 / 25) * Math.pow(k * k / (c.Om * H0 * H0), 2) * S3.T(kh) ** 2 * S3.D0 ** 2;
  rel(S3.P(kh), Pm * c.h ** 3, 1e-9, 'As-normalised P(k) at large scales vs the textbook formula'); }
// 2. power spectrum and sigma(R) against colossus (eisenstein98)
const ks = [1e-3, 1e-2, 0.05, 0.1, 0.2, 0.5, 1, 5];
const P0 = [3898.7635988688726, 21964.977817170016, 12133.39149566792, 5447.726340397484, 1875.5733423552947, 294.8258521239305, 63.22714260614946, 1.261578017881391];
ks.forEach((k, i) => rel(S.P(k), P0[i], 2e-5, `P(k = ${k}) vs colossus`));
rel(S.sigmaR(2), 1.7541564992934529, 1e-4, 'sigma(2 Mpc/h) vs colossus'); rel(S.sigmaR(20), 0.3926024363162506, 1e-4, 'sigma(20 Mpc/h) vs colossus');
// 3. wiggles and no-wiggle agree on the largest scales and differ by the BAO
rel(S.P(1e-4, false) / S.P(1e-4, true), 1, 0.01, 'no-wiggle over wiggle ratio is 1 at k = 1e-4');
{ const r = (k) => S.P(k, true) / S.P(k, false); yes(Math.abs(r(1e-3) - 1) < 0.01 && Math.abs(r(5) - 1) < 0.06, 'ratio close to 1 at both ends'); let mx = 0; for (let i = 0; i < 400; i++) mx = Math.max(mx, Math.abs(r(0.02 + 0.2 * i / 400) - 1)); yes(mx > 0.03 && mx < 0.12, `BAO wiggles are a few percent (max ${(100 * mx).toFixed(1)} %)`); }
// 4. growth factor: scipy ODE for w0 = -0.9, wa = 0.3, Om = 0.3, and colossus / the LCDM integral formula
{ const cw = { ...c, w0: -0.9, wa: 0.3 };
  [[0, 0.7256316979727352, 0.5092071438805831], [0.5, 0.5654938092882189, 0.7131573335213821], [2, 0.31823471306676526, 0.913181087454157]].forEach(([z, D, f]) => { const g = M.growth(cw, z); rel(g.D, D, 1e-7, `growth factor D(z=${z}) for w0wa vs scipy solve_ivp`); close(g.f, f, 1e-7, `growth rate f(z=${z}) for w0wa vs scipy`); }); }
close(M.growth(c, 0).D, 0.7789810167685524, 1e-7, 'LCDM D(0) from the ODE vs the integral formula (scipy quad)');
close(M.growthLCDMIntegral(0.3, 0), 0.7789810167685524, 1e-9, 'LCDM integral formula implementation vs scipy quad');
rel(M.growth(c, 1).D / M.growth(c, 0).D, 0.6118057533006078, 1e-8, 'D(1)/D(0) vs colossus'); rel(M.growth(c, 3).D / M.growth(c, 0).D, 0.31884040106600026, 1e-8, 'D(3)/D(0) vs colossus');
close(M.growth(c, 100).D * 101, 1, 0.01, 'D is proportional to a in the matter era');
{ const S1 = M.buildSpectrum({ ...c, z: 1 }); rel(S1.P(0.1) / S.P(0.1), 0.6118057533006078 ** 2, 1e-7, 'P(k, z=1)/P(k, 0) = (D(1)/D(0))^2'); }
// 5. mass functions: normalisation and colossus values (M in Msun/h; dn/dlnM in (h/Mpc)^3)
close(M.multiplicityIntegral('ps'), 1, 1e-5, 'Press-Schechter: integral of f(nu) dnu/nu = 1'); close(M.multiplicityIntegral('st'), 1, 1e-4, 'Sheth-Tormen: integral of f(nu) dnu/nu = 1');
close(M.stNorm(0.3), 0.3222, 1e-4, 'Sheth-Tormen A = 0.3222 for p = 0.3');
const ref = { ps: [0.005675344560270478, 0.0006818074108462304, 4.7193202975394644e-05, 3.2026058551329994e-07], st: [0.003815695054556329, 0.0004544513904176358, 3.7376348602842566e-05, 6.147154448585255e-07] };
[1e12, 1e13, 1e14, 1e15].forEach((m, i) => { rel(M.massFunction(S, m, 'ps').dndlnM, ref.ps[i], 6e-3, `Press-Schechter dn/dlnM at ${m.toExponential(0)} vs colossus`); rel(M.massFunction(S, m, 'st').dndlnM, ref.st[i], 6e-3, `Sheth-Tormen dn/dlnM at ${m.toExponential(0)} vs colossus`); });
// 6. correlation function: Hankel quadrature against the exact pair exp(-k^2) <-> exp(-r^2/4)/(8 pi^1.5), and colossus; BAO peak vs sound horizon
[1, 3, 5].forEach((r) => close(M.correlationFunction((k) => Math.exp(-k * k), [r], 0, 12)[0], Math.exp(-r * r / 4) / (8 * Math.PI ** 1.5), 1e-7, `Hankel quadrature of a Gaussian spectrum at r = ${r}`));
{ const xi = M.correlationFunction((k) => S.P(k), [10, 50, 100, 150], 0.5); [0.34354, 0.0074804, 0.0016895, -0.00026034].forEach((v, i) => rel(xi[i], v, 6e-3, `xi(r = ${[10, 50, 100, 150][i]}) vs colossus (0.5 Mpc/h damping)`)); }
{ const pk = M.baoPeak((k) => S.P(k)), sh = M.soundHorizon(c); close(pk / sh, 1, 0.02, `BAO peak of r^2 xi (${pk.toFixed(1)} Mpc/h) vs the EH sound horizon (${sh.toFixed(1)} Mpc/h)`); close(sh, 103.60, 0.1, 'EH98 sound horizon in Mpc/h'); }
// 7. nonlinear scale and edge cases
{ const kn = M.nonlinearScale(S); close(kn * kn * kn * S.P(kn) / (2 * Math.PI ** 2), 1, 1e-6, `Delta^2(k_nl) = 1 at k_nl = ${kn.toFixed(3)} h/Mpc`); yes(kn > 0.1 && kn < 0.5, 'k_nl of order 0.2 h/Mpc today'); }
yes(M.cosmoProblem({ ...c, Ob: 0.4 }) !== null && /Ωb/.test(M.cosmoProblem({ ...c, Ob: 0.4 })), 'baryons above Omega_m give a plain message');
yes(M.cosmoProblem({ ...c, h: NaN }) === 'Every parameter needs a number.', 'a missing number gives a plain message');
yes(M.cosmoProblem(c) === null, 'good cosmology passes');
process.exit(fails ? 1 : 0);
