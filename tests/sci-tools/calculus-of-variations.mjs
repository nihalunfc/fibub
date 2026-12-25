// Calculus of variations (src/lib/sci/calculus-of-variations.ts), the hanging-chain part: chain() solves
// 2 a sinh(d / 2a) = sqrt(len^2 - h^2) for the catenary through two hooks, and `sag` is the greatest vertical
// drop below the straight chord. Reference values are closed forms: a level span of 2 with a chain of length
// 2 sinh 1 has a = 1 exactly and sags cosh 1 - 1 = 0.54308063481524377...; the greatest drop sits where the
// curve runs parallel to the chord, x = x0 + a asinh(h/d), for any height difference.
// Published values: Qin, Chen, Qiao, Wan and Xia (2016), MATEC Web of Conferences 82: 01008,
// doi:10.1051/matecconf/20168201008 (CC BY 4.0 on the PDF), a cargo cableway track rope.
// Added with /blog/discoveries/cableway-track-rope-catenary-sag-and-support-force/.
import { chain, chainY, cycloidThrough, straightTime, catenoids, goldschmidt } from '../../src/lib/sci/calculus-of-variations.ts';

export default async (check, h) => {
  // ---- closed forms for a level span
  const k1 = chain(2, 0, 2 * Math.sinh(1));
  h.rel('cov chain: a level span of 2 with length 2 sinh 1 has a = 1', k1.a, 1, 1e-12);
  h.rel('cov chain: and it is symmetric, x0 = 1', k1.x0, 1, 1e-12);
  h.rel('cov chain: its sag is cosh 1 - 1', k1.sag, Math.cosh(1) - 1, 1e-10);
  h.near('cov chain: both hooks are at height 0', Math.abs(chainY(k1, 0)) + Math.abs(chainY(k1, 2)), 0, 1e-9);

  // ---- a chain no longer than the straight line between the hooks cannot hang
  check('cov chain: refuses a chain shorter than the gap', chain(2, 0, 1.9) === null && chain(2, 0, 2) === null && chain(2, 1.5, 2.4) === null);
  check('cov chain: refuses a zero or negative gap', chain(0, 0, 3) === null && chain(-1, 0, 3) === null);

  // ---- the solved curve really has the length asked for, level and steeply inclined
  const arc = (k, d, n = 200000) => { let s = 0, yp = chainY(k, 0); for (let i = 1; i <= n; i++) { const x = (d * i) / n, y = chainY(k, x); s += Math.hypot(d / n, y - yp); yp = y; } return s; };
  for (const [d, dh, len] of [[2, 0, 3], [10, 0, 12.5], [70.9, 15.2, 72.9512], [1, 4, 5.5]]) {
    const k = chain(d, dh, len);
    h.rel(`cov chain: the curve for d=${d}, h=${dh}, len=${len} has that length back`, arc(k, d), len, 2e-9);
    h.near(`cov chain: and passes through both hooks (d=${d}, h=${dh})`, Math.abs(chainY(k, 0)) + Math.abs(chainY(k, d) - dh), 0, 1e-8);
  }

  // ---- `sag` is the greatest drop below the chord: check it against a fine scan, including an inclined span
  for (const [d, dh, len] of [[2, 0, 3], [70.9, 15.2, 72.9512], [1, 4, 5.5], [305, 0, 312.6928]]) {
    const k = chain(d, dh, len); let worst = 0, at = 0;
    for (let i = 0; i <= 200000; i++) { const x = (d * i) / 200000, g = (dh * x) / d - chainY(k, x); if (g > worst) { worst = g; at = x / d; } }
    h.rel(`cov chain: sag equals the deepest drop below the chord (d=${d}, h=${dh})`, k.sag, worst, 1e-8);
    h.rel(`cov chain: and it sits where the curve is parallel to the chord (d=${d}, h=${dh})`, (k.x0 + k.a * Math.asinh(dh / d)) / d, at, 1e-4);
  }
  // A level chain's sag sits at midspan; an inclined one's does not.
  h.rel('cov chain: a level chain sags deepest at midspan', (chain(2, 0, 3).x0 + chain(2, 0, 3).a * Math.asinh(0)) / 2, 0.5, 1e-12);

  // ---- the published cableway case, from the paper's four inputs
  const L = 70.9, HT = 15.2, Q0 = 27.0, SF = 0.05;
  let lo = Math.hypot(L, HT) * (1 + 1e-12), hi = Math.hypot(L, HT) * 3;
  for (let i = 0; i < 300; i++) { const m = (lo + hi) / 2; chain(L, HT, m).sag < SF * L ? (lo = m) : (hi = m); }
  const kc = chain(L, HT, (lo + hi) / 2);
  h.rel('cov chain: the cableway rope that sags 1/20 of its span has a = 181.811 m', kc.a, 181.811, 1e-5);
  h.rel('cov chain: its horizontal tension q0 a is 4908.9 N', Q0 * kc.a, 4908.89, 1e-5);
  h.rel('cov chain: and the lower support carries 4909.6 N, the paper\'s 4911 N to 0.03 %',
    Q0 * kc.a * Math.cosh((0 - kc.x0) / kc.a), 4909.56, 1e-5);
  const drop = (x) => (HT * x) / L - chainY(kc, x);
  h.rel('cov chain: the drop at 0.8 of the span is 2.2897 m (paper 2.292)', drop(0.8 * L), 2.2897, 1e-4);
  h.rel('cov chain: the drop at 0.5 of the span is 3.5448 m (paper 3.544)', drop(0.5 * L), 3.5448, 1e-4);
  h.rel('cov chain: the drop at 0.3 of the span is 2.9631 m, not the paper\'s 3.060', drop(0.3 * L), 2.9631, 1e-4);
  check('cov chain: no point of this rope drops as far as the paper\'s 0.3-of-span figure allows at 0.3',
    drop(0.3 * L) < 3.060 && kc.sag > 3.060);

  // ---- the other two classics in the same module, pinned to closed forms
  const half = cycloidThrough(Math.PI / 2, 1, 9.81); // the half cycloid: theta = pi, a = 1/2
  h.rel('cov brachistochrone: the quarter-turn-to-the-bottom cycloid has theta = pi', half.theta, Math.PI, 1e-9);
  h.rel('cov brachistochrone: its a is 1/2 for a drop of 1', half.a, 0.5, 1e-9);
  h.rel('cov brachistochrone: and its time is pi sqrt(a/g)', half.time, Math.PI * Math.sqrt(0.5 / 9.81), 1e-12);
  check('cov brachistochrone: the cycloid beats the straight chute', half.time < straightTime(Math.PI / 2, 1, 9.81));
  const gs = goldschmidt();
  h.rel('cov soap film: a catenoid exists only up to h/r = u/cosh u at u tanh u = 1', gs.exists, 1.19967864025773 / Math.cosh(1.19967864025773), 1e-9);
  check('cov soap film: the two flat discs win before the catenoid disappears', gs.equalArea < gs.exists && catenoids(gs.exists * 1.01, 1) === null);
};
