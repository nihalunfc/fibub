// Checks for src/lib/sci/radiative-transfer.ts: exponential integrals, the Voigt function and its normalisation against scipy (wofz, quad), the exact Hopf function
// (q(0) = 1/sqrt(3), q(infinity) = 0.7104461, and a piecewise-constant solve with numpy in radiative-transfer.ref.json), the Eddington solution and Eddington-Barbier,
// isotropic scattering (numpy dense solve, escape probability by quad), the curve of growth (scipy quad) with its three slopes, and the Milne-Eddington equivalent width.
import { readFileSync } from 'node:fs';
import * as R from '../../src/lib/sci/radiative-transfer.ts';
const REF = JSON.parse(readFileSync(new URL('./radiative-transfer.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const close = (a, b, tol, msg) => { const ok = Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)); console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg} (${+a.toPrecision(7)} vs ${+b.toPrecision(7)}, tol ${tol})`); if (!ok) fails++; };
const rel = (a, b, tol, msg) => { const ok = Math.abs(a / b - 1) <= tol; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg} (${+a.toPrecision(7)} vs ${+b.toPrecision(7)}, rel tol ${tol})`); if (!ok) fails++; };
const yes = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) fails++; };

// exponential integrals (scipy.special.expn)
close(R.expint(1, 0.5), 0.5597735947761608, 1e-13, 'E1(0.5) matches scipy'); close(R.expint(1, 3), 0.013048381094197039, 1e-13, 'E1(3) matches scipy');
close(R.expint(2, 2), 0.03753426182049065, 1e-12, 'E2(2) matches scipy'); close(R.expint(3, 0.1), 0.4162914579082789, 1e-12, 'E3(0.1) matches scipy');
// Voigt
{ for (const c of REF.voigt) close(R.voigtH(c.a, c.v), c.H, 1e-9, `Voigt H(a = ${c.a}, v = ${c.v}) matches scipy wofz`);
  const g = R.vGrid(); let I = 0; for (let k = 0; k < g.v.length; k++) I += g.w[k] * R.voigtH(0.5, g.v[k]); I += R.voigtH(0.5, g.v.at(-1)) * g.v.at(-1);
  close(2 * I, REF.voigt_int['0.5'], 1e-5, 'Voigt profile integrates to sqrt(pi) (scipy quad)'); }
// grey atmosphere
{ const h = R.hopf();
  close(h.q[0], 1 / Math.sqrt(3), 2e-4, 'Hopf function q(0) = 1/sqrt(3)'); close(h.q.at(-1), 0.7104461, 1e-6, 'q(tau = 40) is the asymptotic 0.7104461');
  let worst = 0; for (const [t, q] of Object.entries(REF.hopf)) { const i = h.tau.findIndex((x) => x >= +t); const tt = h.tau[i], qi = h.q[i]; const k = h.tau.findIndex((x) => x >= +t); void k; const lin = h.q[i - 1] + ((h.q[i] - h.q[i - 1]) * (+t - h.tau[i - 1])) / (tt - h.tau[i - 1]); worst = Math.max(worst, Math.abs(lin - q)); }
  close(worst, 0, 2e-3, 'Hopf function at tau 0.05 to 5 matches an independent numpy solve');
  close(R.greyT(0, 2 / 3), Math.pow(0.5, 0.25), 1e-12, 'Eddington surface temperature T0 = 2^(-1/4) Teff'); close(R.greyT(2 / 3, 2 / 3), 1, 1e-12, 'Eddington T = Teff at tau = 2/3');
  const src = { tau: h.tau, S: h.S };
  for (const mu of [1, 0.5]) rel(R.emergent(src, mu), R.emergent({ tau: h.tau, S: h.tau.map((x) => R.eddingtonS(x)) }, mu), 0.06, `exact and Eddington emergent intensity agree within 6% at mu = ${mu}`);
  const i1 = R.emergent(src, 1), S1 = h.S[h.tau.findIndex((x) => x >= 1)]; rel(i1, S1, 0.06, 'Eddington-Barbier: I(0, 1) is close to S(tau = 1) for the exact atmosphere'); }
// formal solution for a linear source: I(0, mu) = S(tau = mu)
{ const t = R.tauGrid(60), S = t.map((x) => 0.4 + 0.9 * x); for (const mu of [1, 0.6, 0.2]) close(R.emergent({ tau: t, S }, mu), 0.4 + 0.9 * mu, 1e-9, `linear source gives I(0, ${mu}) = a + b mu exactly (Eddington-Barbier)`);
  const mus = [1, 0.8, 0.6, 0.4, 0.2], ld = R.limbDarkening({ tau: t, S: t.map((x) => R.eddingtonS(x)) }, mus); close(ld[3], (2 + 3 * 0.4) / 5, 1e-9, 'Eddington limb darkening I(mu)/I(1) = (2 + 3 mu)/5');
  close(R.linearLimbU(mus, ld), 0.6, 1e-9, 'its linear coefficient u = 3/5'); }
// scattering
{ for (const c of REF.scat) { const s = R.scatteringSource(c.eps, c.semi ? Infinity : c.T); let worst = 0; for (const [t, v] of Object.entries(c.S)) { const i = s.tau.findIndex((x) => x >= +t), lin = s.S[i - 1] + ((s.S[i] - s.S[i - 1]) * (+t - s.tau[i - 1])) / (s.tau[i] - s.tau[i - 1]); worst = Math.max(worst, Math.abs(lin - v) / v); }
    close(worst, 0, 2e-2, `scattering source (eps ${c.eps}, ${c.semi ? 'semi-infinite' : 'T = ' + c.T}) matches the numpy dense solve at tau 0.1, 1, 3`);
    if (c.semi) rel(s.S[0], Math.sqrt(c.eps), 0.12, `surface source S(0) is about sqrt(eps) for eps ${c.eps}`); }
  rel(R.twoStreamS(1e-3, 0), Math.sqrt(1e-3), 1e-12, 'two-stream surface value is sqrt(eps)');
  for (const e of REF.esc) close(R.escapeSlab(e.T), e.P, 1e-8, `escape probability of a slab T = ${e.T} matches scipy quad`);
  close(R.escapeSlab(1e-12), 1, 1e-9, 'escape probability of a very thin slab is 1'); }
// curve of growth
{ const g = R.vGrid();
  for (const c of REF.cog) rel(R.cogSlab(c.a, c.tau0, g), c.W, 2e-4, `slab curve of growth a = ${c.a}, tau0 = ${c.tau0} matches scipy quad`);
  const f = (a) => (t) => R.cogSlab(a, t, g);
  close(R.cogSlope(f(0.01), 1e-3), 1, 2e-3, 'curve of growth: linear part has slope 1'); close(R.cogSlope(f(1e-4), 1e3), 0.08, 0.03, 'flat part has slope near 0 (0.08 here)'); close(R.cogSlope(f(0.01), 1e8), 0.5, 2e-3, 'damping part has slope 1/2');
  const gb = R.vGrid(1e8, 2800); rel(R.cogSlab(0.01, 1e14, gb), R.cogDamping(0.01, 1e14), 0.01, 'damping asymptote W = 2 sqrt(a tau0)'); rel(R.cogSlab(1e-6, 1e-3, g), 1e-3, 2e-3, 'linear asymptote W = tau0');
  for (const c of REF.me) rel(R.cogME(c.a, c.eta0, c.beta, g), c.W, 2e-4, `Milne-Eddington equivalent width (a ${c.a}, eta0 ${c.eta0}, b/a ${c.beta}) matches scipy quad`);
  close(R.cogSlab(0.01, 0, g), 0, 1e-12, 'no absorber, no line (W = 0)'); }
{ const t = R.dopplerWidth(500e-9, 6000, 56, 0); close(t / 1e-12, 2.226, 0.01, 'Doppler width of an iron line at 500 nm and 6000 K is about 2.23 pm (hand formula)'); }
console.log(fails ? `\n${fails} FAILED` : '\nall passed'); process.exit(fails ? 1 : 0);
