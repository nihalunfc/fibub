// #T1672 Wigner function: checks against QuTiP 5 (wigner, qfunc, mesolve) and exact identities.
// Reference numbers are in wigner-function.ref.json (made with QuTiP 5.3.1, N = 60).
import { readFileSync } from 'node:fs';
import * as W from '../../src/lib/sci/wigner-function.ts';
const ref = JSON.parse(readFileSync(new URL('./wigner-function.ref.json', import.meta.url)));
let bad = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m}: ${typeof a === 'number' ? a.toPrecision(8) : a} vs ${typeof b === 'number' ? b.toPrecision(8) : b} (tol ${tol})`);
const N = 60, pts = [[0, 0], [0.5, 0.3], [1.0, -0.7], [-1.2, 1.5], [2.0, 0.0], [0, 2.5]];
const maxdiff = (rho, key, name, tol) => {
  let d = 0, dq = 0;
  pts.forEach(([x, p], i) => {
    d = Math.max(d, Math.abs(W.wignerGrid(rho, [x], [p])[0] - ref[name][key][i]));
  });
  near(d, 0, tol, `${name}: Wigner at 6 points vs qutip.wigner (max diff)`);
};
const states = {
  fock1: W.pureRho(W.fock(N, 1)), fock3: W.pureRho(W.fock(N, 3)),
  coh: W.pureRho(W.coherent(N, 1.5, 0.5)),
  sq: W.pureRho(W.squeezedVacuum(N, 0.8, 0.4)),
  dsq: W.pureRho(W.displace(W.squeezedVacuum(N, 0.6, 0), 1.0, -0.5).psi),
  cat: W.pureRho(W.cat(N, 2, 0, 0)), ocat: W.pureRho(W.cat(N, 2, 0, Math.PI)), cat_ys: W.pureRho(W.cat(N, 2, 0, Math.PI / 2)),
  thermal: W.thermal(N, 1.3),
  sup: W.pureRho(W.parseAmplitudes('1, 0, 0.5i, -0.3', N).psi),
};
// QuTiP builds coherent() by exponentiating the displacement operator in the truncated space (error ~1e-9); ours is the exact series.
for (const k of Object.keys(states)) maxdiff(states[k], 'W', k, 2e-8);
// Husimi Q
for (const k of ['coh', 'cat', 'sq']) {
  let d = 0; pts.forEach(([x, p], i) => { d = Math.max(d, Math.abs(W.husimiGrid(states[k], [x], [p])[0] - ref[k].Q[i])); });
  near(d, 0, 1e-8, `${k}: Husimi Q vs qutip.qfunc`);
}
// exact identities
near(W.wignerGrid(states.fock1, [0], [0])[0], -1 / Math.PI, 1e-12, 'W(0) of |1> = -1/pi');
near(W.wignerGrid(W.pureRho(W.fock(N, 0)), [0.7], [-0.3])[0], Math.exp(-(0.49 + 0.09)) / Math.PI, 1e-14, 'vacuum W = exp(-x^2-p^2)/pi');
near(W.wignerGrid(states.fock3, [0], [0])[0], -1 / Math.PI, 1e-12, 'W(0) of |3> = -1/pi (parity)');
// normalisation by quadrature of the grid
{ const xs = W.linspace(-8, 8, 161), g = W.wignerGrid(states.cat, xs, xs), s = W.gridStats(g, xs[1] - xs[0]);
  near(s.integral, 1, 1e-8, 'cat: integral of W = 1');
  // interference fringe at the origin: even cat W(0) = 1/pi, odd cat W(0) = -1/pi
  near(W.wignerGrid(states.cat, [0], [0])[0], 1 / Math.PI, 1e-10, 'even cat: central fringe W(0) = +1/pi');
  near(W.wignerGrid(states.ocat, [0], [0])[0], -1 / Math.PI, 1e-10, 'odd cat: central fringe W(0) = -1/pi');
  // analytic cat Wigner function (alpha real = 2): N^2/pi [e^{-(x-s)^2-p^2} + e^{-(x+s)^2-p^2} + 2 e^{-x^2-p^2} cos(2 s p)], s = sqrt2 alpha
  { const a = 2, sg = Math.SQRT2 * a, n2 = 1 / (2 * (1 + Math.exp(-2 * a * a))); let d = 0;
    for (const [x, p] of [[0, 0.3], [0.8, -0.4], [-1.1, 1.0], [2.5, 0.2]]) { const ex = n2 / Math.PI * (Math.exp(-((x - sg) ** 2) - p * p) + Math.exp(-((x + sg) ** 2) - p * p) + 2 * Math.exp(-x * x - p * p) * Math.cos(2 * sg * p)); d = Math.max(d, Math.abs(W.wignerGrid(states.cat, [x], [p])[0] - ex)); }
    near(d, 0, 1e-12, 'even cat: closed-form Wigner function (Gaussian lobes + cos fringes)'); }
  // fringe spacing: first zero of the cos(2 sqrt(2)|alpha| p)... W(0,p) for even cat, alpha = 2 real: x = 2 sqrt2 -> fringes in p at pi/(2*sqrt2*2)... compare to qutip numbers
  near(W.wignerGrid(states.cat, [0], [2.5])[0], ref.cat.W[5], 1e-8, 'even cat: fringe tail value vs qutip');
}
// g = 2 convention
near(W.wignerGrid(states.coh, [0.7], [-0.4], 2)[0], ref.g2.coh, 1e-8, 'g = 2: coherent W vs qutip');
near(W.wignerGrid(states.cat, [0.3], [0.1], 2)[0], ref.g2.cat, 1e-8, 'g = 2: cat W vs qutip');
near(W.husimiGrid(states.cat, [0.3], [0.1], 2)[0], ref.g2.catQ, 1e-8, 'g = 2: cat Q vs qutip');
{ const xs = W.linspace(-6, 6, 241), g = W.wignerGrid(states.coh, xs, xs, 2), s = W.gridStats(g, xs[1] - xs[0]); near(s.integral, 1, 1e-8, 'g = 2: integral of W over (Re a, Im a) = 1'); }
// statistics
for (const k of ['fock3', 'coh', 'sq', 'dsq', 'cat', 'thermal', 'sup']) {
  const s = W.stats(states[k]), r = ref[k];
  if (!r) continue;
  near(Math.max(Math.abs(s.photonMean - r.nbar), Math.abs(s.purity - r.purity), Math.abs(s.meanX - r.ex), Math.abs(s.meanP - r.ep), Math.abs(s.varX - r.vx), Math.abs(s.varP - r.vp)), 0, 1e-7, `${k}: <n>, purity, <x>, <p>, Var x, Var p vs qutip`);
}
// parity link and negativity
near(W.stats(states.fock1).parityW0, -1 / Math.PI, 1e-12, 'parity: W(0) = <Pi>/pi for |1>');
{ const xs = W.linspace(-7, 7, 141), dd = xs[1] - xs[0], g = W.wignerGrid(states.fock1, xs, xs), s = W.gridStats(g, dd);
  // exact: |1> has negativity volume = (int|W| -1)/2 = 0.2... compare with a fine independent grid
  const xs2 = W.linspace(-7, 7, 281), s2 = W.gridStats(W.wignerGrid(states.fock1, xs2, xs2), xs2[1] - xs2[0]);
  near(s.negativity, s2.negativity, 1e-3, 'negativity volume of |1> is grid-converged (kink at the zero line limits it)'); ok(s.negativity > 0.2 && s.negativity < 0.25, `negativity volume of |1> = ${s.negativity.toFixed(4)} (about 0.2)`);
  near(W.negativityVolume(states.fock1, 7, 141), s.negativity, 1e-12, 'negativityVolume() agrees with the grid'); }
// marginals
for (const k of ['cat', 'sup', 'coh']) { const m = W.quadratureDistribution(states[k], ref.xx, 0); let d = 0; m.forEach((v, i) => { d = Math.max(d, Math.abs(v - ref[k].marg[i])); }); near(d, 0, 1e-7, `${k}: quadrature distribution P(x) vs Hermite sum`); }
{ // rotated quadrature of a coherent state: mean of x_theta is sqrt2 |alpha| cos(phi - theta)
  const xs = W.linspace(-8, 8, 801), th = 0.9, P = W.quadratureDistribution(states.coh, xs, th); let m = 0, z = 0; P.forEach((v, i) => { m += v * xs[i]; z += v; });
  near(m / z, Math.SQRT2 * Math.hypot(1.5, 0.5) * Math.cos(Math.atan2(0.5, 1.5) - th), 1e-6, 'rotated quadrature mean sqrt2|a|cos(phi-theta)'); near(z * (xs[1] - xs[0]), 1, 1e-8, 'quadrature distribution normalised'); }
// squeezing in dB
near(W.stats(W.pureRho(W.squeezedVacuum(N, 0.5, 0))).squeezeDb, -10 * Math.log10(Math.exp(1)) , 1e-9, 'squeezing: r = 0.5 gives -8.686 dB');
// dynamics: loss and Kerr+loss against qutip mesolve
{ const r = W.loss(states.cat, ref.loss.eta), s = W.stats(r);
  near(s.purity, ref.loss.purity, 1e-8, 'loss: cat purity after gamma t = 0.3 vs mesolve'); near(s.photonMean, ref.loss.nbar, 1e-8, 'loss: mean photons vs mesolve');
  let d = 0; pts.forEach(([x, p], i) => { d = Math.max(d, Math.abs(W.wignerGrid(r, [x], [p])[0] - ref.loss.W[i])); }); near(d, 0, 1e-7, 'loss: Wigner function vs mesolve'); }
{ const r = W.evolve(states.cat.n ? W.pureRho(W.coherent(N, 2, 0)) : null, 0.5, 0.2, 1.2, 240), s = W.stats(r);
  near(s.purity, ref.kerrloss.purity, 1e-4, 'Kerr + loss: purity vs mesolve (Strang steps)'); near(s.photonMean, ref.kerrloss.nbar, 1e-6, 'Kerr + loss: mean photons vs mesolve');
  let d = 0; pts.forEach(([x, p], i) => { d = Math.max(d, Math.abs(W.wignerGrid(r, [x], [p])[0] - ref.kerrloss.W[i])); }); near(d, 0, 2e-4, 'Kerr + loss: Wigner function vs mesolve'); }
// Kerr revival: a coherent state at t = 2 pi / K ... K t = 2 pi returns the state exactly (phases e^{-i K k(k-1) t/2} = 1)
{ const r0 = W.pureRho(W.coherent(N, 2, 0)), r = W.kerrPhase(r0, 1, 2 * Math.PI); let d = 0; for (let i = 0; i < r.re.length; i++) d = Math.max(d, Math.abs(r.re[i] - r0.re[i]), Math.abs(r.im[i] - r0.im[i])); near(d, 0, 1e-12, 'Kerr: full revival at K t = 2 pi'); }
{ // Kerr at K t = pi: Yurke-Stoler cat (a coherent state splits into |a e^{i pi/2}> and |-a e^{i pi/2}> up to a phase)
  const r = W.kerrPhase(W.pureRho(W.coherent(N, 2, 0)), 1, Math.PI), s = W.stats(r); near(s.purity, 1, 1e-10, 'Kerr: stays pure'); ok(W.negativityVolume(r, 7, 101) > 0.15, 'Kerr at K t = pi: cat state has negative regions'); }
// displace
{ const d = W.displace(W.fock(N, 0), 1.5, 0.5); near(Math.abs(d.psi.re[3] - W.coherent(N, 1.5, 0.5).re[3]), 0, 1e-12, 'displace |0> equals coherent state'); }
// edge cases
ok(W.cat(N, 0, 0, Math.PI) === null, 'odd cat with alpha = 0 is the zero vector: reported as null');
ok('error' in W.parseAmplitudes('1, abc', N) && 'error' in W.parseAmplitudes('', N) && 'error' in W.parseAmplitudes('0 0', N), 'bad amplitudes give friendly errors');
{ const p = W.parseAmplitudes('1/sqrt(2), 0.5+0.5i, -2i, i', N); near(p.psi.re[1] * p.psi.re[1] + p.psi.im[1] * p.psi.im[1], 0.5 / (0.5 + 0.5 + 4 + 1), 1e-12, 'parse complex amplitudes and normalise'); }
{ const r = W.parseRho('0.5 0.5\n0.5 0.5', N); ok(r.rho && Math.abs(W.stats(r.rho).purity - 1) < 1e-12, 'density matrix |+><+| has purity 1');
  ok('error' in W.parseRho('1 0\n0', N) && 'error' in W.parseRho('1 2\n2 1', N), 'ragged or non-positive density matrix rejected'); }
console.log(bad ? `${bad} FAILED` : 'ALL PASS');
process.exit(bad ? 1 : 0);
