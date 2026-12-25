// Weak lensing: checks against scipy (the NFW density integrated along the line of sight and over the disc, numerically; references in weak-lensing.ref.json) and exact identities.
import { readFileSync } from 'node:fs';
import * as W from '../../src/lib/sci/weak-lensing.ts';
import { distances } from '../../src/lib/sci/gravitational-lensing.ts';
const R = JSON.parse(readFileSync(new URL('./weak-lensing.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const check = (ok, msg) => { if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const rel = (a, b) => Math.abs(a / b - 1);
const cos = { H0: 70, Om: 0.3 }, zl = 0.3, zs = 1;
const d = distances(zl, zs, cos), sc = W.sigmaCritMpc(d);
check(rel(sc, R.sc) < 1e-4, `critical surface density ${sc.toExponential(4)} Msun/Mpc2 (scipy ${R.sc.toExponential(4)})`);
const H = W.nfwHalo(1e15, 4, zl, cos);
check(rel(H.rhoC, R.rc) < 1e-12 && rel(H.r200, R.r200) < 1e-12 && rel(H.rs, R.rs) < 1e-12, `rho_crit(z), r200 = ${H.r200.toFixed(4)} Mpc and rs = ${H.rs.toFixed(4)} Mpc`);
let worst = 0;
for (const [r, S, m, k, gam, g] of R.rows) {
  const s = W.shearAt({ kind: 'nfw', halo: H }, r, sc);
  worst = Math.max(worst, rel(s.sigma, S), rel(s.meanKappa * sc, m), rel(s.kappa, k), rel(s.gamma, gam), rel(s.g, g));
}
check(worst < 2e-3, `NFW Sigma, mean Sigma, kappa, gamma_t and g_t at 6 radii (incl. x = 1) match numerical projection to ${(worst * 100).toExponential(1)} %`);
const sy = W.shearAt({ kind: 'nfw', halo: H }, H.rs, sc); check(rel(sy.sigma, R.rows[3][1]) < 2e-3, 'x = 1 branch (R = rs) is smooth');
const ma = W.apertureMassModel({ kind: 'nfw', halo: H }, sc, 1.5), mk = W.apertureMassFromKappa({ kind: 'nfw', halo: H }, sc, 1.5);
check(rel(mk, R.map_k) < 5e-3, `aperture mass from kappa filter ${mk.toFixed(5)} (scipy ${R.map_k.toFixed(5)})`);
check(rel(ma, mk) < 5e-3, `aperture mass from gamma_t equals the kappa form: ${ma.toFixed(5)} vs ${mk.toFixed(5)}`);
const sis = { kind: 'sis', sigma: 1000 };
check(R.sis.every(([r, k, g]) => { const s = W.shearAt(sis, r, sc); return rel(s.kappa, k) < 1e-9 && rel(s.gamma, g) < 1e-9; }), 'SIS: kappa = gamma_t = sigma^2 / (2 G R Sigma_cr)');
{ const re = W.einsteinRadiusMpc(sis, sc); const thE = re / d.Dl / (Math.PI / 648000); check(rel(thE, R.sis_thetaE_arcsec) < 1e-6, `SIS Einstein radius ${thE.toFixed(3)} arcsec (4 pi (sigma/c)^2 Dls/Ds = ${R.sis_thetaE_arcsec.toFixed(3)})`); }
{ const M = 1e14, s = W.shearAt({ kind: 'point', M }, 0.5, sc); check(rel(s.dSigma, M / (Math.PI * 0.25)) < 1e-12 && s.kappa === 0, 'point mass: excess surface density = M / (pi R^2)'); }
check(rel(W.concDuffy(1e14 / 0.7, 0.3, 0.7), R.duffy) < 1e-12, `Duffy et al. (2008) concentration ${W.concDuffy(1e14 / 0.7, 0.3, 0.7).toFixed(3)}`);
{ // mass inside r200 from the 3D profile equals M200
  const m = 4 * Math.PI * H.rhos * H.rs ** 3 * W.nfwMu(H.c); check(rel(m, 1e15) < 1e-12, 'NFW mass inside r200 is M200 (rho_s from delta_c)'); }
// fit: low-noise mock recovers the input
{ const mock = W.mockProfile({ M200: 8e14, c: 4.5, zl, zs, cos, rMin: 0.5, rMax: 20, bins: 12, nGal: 20000, sigmaE: 0.25, seed: 3, reduced: true });
  const f = W.fitNFW(mock.R, mock.g, mock.err, { zl, zs, cos, reduced: true, freeC: true });
  check(typeof f !== 'string' && Math.abs(f.logM - Math.log10(8e14)) < 4 * f.logMerr && Math.abs(f.c - 4.5) < 4 * f.cErr && f.chi2 / f.dof < 3, `free M200 and c recovered: log M = ${f.logM.toFixed(3)} +/- ${f.logMerr.toFixed(3)} (input 14.903), c = ${f.c.toFixed(2)} +/- ${f.cErr.toFixed(2)} (4.5), chi2/dof = ${(f.chi2 / f.dof).toFixed(2)}`);
  const f2 = W.fitNFW(mock.R, mock.g, mock.err, { zl, zs, cos, reduced: true, freeC: false, cFixed: 4.5 });
  check(typeof f2 !== 'string' && Math.abs(f2.logM - Math.log10(8e14)) < 4 * f2.logMerr && f2.logMerr < f.logMerr, `fixed c: log M = ${f2.logM.toFixed(3)} +/- ${f2.logMerr.toFixed(3)} (smaller error than free c)`);
  const noNoise = { R: mock.R, g: mock.R.map((r) => W.shearAt({ kind: 'nfw', halo: W.nfwHalo(5e14, 3, zl, cos) }, r, sc).g), err: mock.err };
  const f3 = W.fitNFW(noNoise.R, noNoise.g, noNoise.err, { zl, zs, cos, reduced: true, freeC: true });
  check(typeof f3 !== 'string' && rel(f3.M200, 5e14) < 2e-3 && Math.abs(f3.c - 3) < 0.02 && f3.chi2 < 1e-6, `noise-free data return exactly M200 = 5e14, c = 3 (got ${f3.M200.toExponential(4)}, ${f3.c.toFixed(4)})`); }
// edge cases
check(typeof W.fitNFW([0.5, 1], [0.1, 0.05], [0.01, 0.01], { zl, zs, cos, reduced: true, freeC: true }) === 'string', 'edge: 2 points cannot fit 2 parameters (message, no NaN)');
check(typeof W.fitNFW([0.5, 1, 2], [0.1, 0.05, 0.02], [0.01, 0, 0.01], { zl, zs, cos, reduced: true, freeC: false }) === 'string', 'edge: zero uncertainty gives a message');
check(typeof W.fitNFW([0.5, 1, 2], [0.1, 0.05, 0.02], [0.01, 0.01, 0.01], { zl: 1, zs: 0.5, cos, reduced: true, freeC: false }) === 'string', 'edge: source in front of the lens gives a message');
check(W.einsteinRadiusMpc(W.nfwHalo ? { kind: 'nfw', halo: W.nfwHalo(1e13, 4, zl, cos) } : null, sc) === null, 'edge: a 1e13 halo has no Einstein radius (null)');
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
