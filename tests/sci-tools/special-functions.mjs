// Special functions (src/lib/sci/special-functions.ts): the Lambert W function, pinned to its own defining
// identity and to the single-diode equation it solves in closed form.
// Added with src/blog/discoveries/lambert-w-and-newton-raphson-pv-module-identical.md (2026-12-08).
import { lambertW, erfc } from '../../src/lib/sci/special-functions.ts';
import { currentAt } from '../../src/lib/sci/solarcell.ts';

const Q = 1.602176634e-19, KB = 1.380649e-23;

/** The single-diode current, Lambert W closed form, using the Special functions implementation. */
function iLambert(V, p) {
  const { Iph, I0, Rs, Rsh, a } = p;
  const theta = ((Rs * I0 * Rsh) / (a * (Rs + Rsh))) * Math.exp((Rsh * (Rs * Iph + Rs * I0 + V)) / (a * (Rs + Rsh)));
  return (Rsh * (Iph + I0) - V) / (Rs + Rsh) - (a / Rs) * lambertW(theta);
}
/** The same equation, solved by Newton-Raphson on its implicit form. */
function iNewton(V, p) {
  const { Iph, I0, Rs, Rsh, a } = p;
  let I = Iph;
  for (let k = 0; k < 400; k++) {
    const u = (V + I * Rs) / a;
    const f = Iph - I0 * (Math.exp(u) - 1) - (V + I * Rs) / Rsh - I;
    const d = f / ((-I0 * Math.exp(u) * Rs) / a - Rs / Rsh - 1);
    I -= d;
    if (Math.abs(d) < 1e-16 * (1 + Math.abs(I))) break;
  }
  return I;
}

export default async (check, h) => {
  // Primordial black hole collapse fraction beta = 1/2 erfc(dc / (sqrt2 sigma)), as published in
  // src/blog/discoveries/primordial-black-hole-dark-matter-fine-tuning-relic-hawking-and-collapse-checked.md (2026-12-16):
  // dc = 0.45 and beta = 1e-15 need sigma = 0.05667; the log-slope (Barbieri-Giudice Delta) is 64.04, and 1 + dc^2/sigma^2 is within 0.1 of it.
  {
    const beta = (s) => 0.5 * erfc(0.45 / (Math.SQRT2 * s));
    let lo = 0.01, hi = 1; for (let k = 0; k < 100; k++) { const m = Math.sqrt(lo * hi); (beta(m) < 1e-15) ? (lo = m) : (hi = m); }
    const d = (Math.log(beta(lo * (1 + 1e-5))) - Math.log(beta(lo * (1 - 1e-5)))) / (Math.log(1 + 1e-5) - Math.log(1 - 1e-5));
    check('special-functions: PBH collapse beta = 1e-15 at dc 0.45 needs sigma 0.0567 with Delta 64.0', Math.abs(lo - 0.05667) < 5e-5 && Math.abs(d - 64.04) < 0.05 && Math.abs(1 + 0.45 ** 2 / lo ** 2 - d) < 0.1);
  }
  // Closed-form special values, not decimals we printed.
  h.near('special-functions: W(1) is the Omega constant', lambertW(1), 0.5671432904097838, 1e-14);
  check('special-functions: W(e) is exactly 1', lambertW(Math.E) === 1);
  check('special-functions: W(-1/e) is exactly -1', lambertW(-Math.exp(-1)) === -1);
  check('special-functions: W is not real below -1/e', Number.isNaN(lambertW(-0.4)));
  check('special-functions: the lower branch does not exist for x >= 0', Number.isNaN(lambertW(0.5, -1)));

  // The defining identity W(x) e^W(x) = x, over 28 decades on the principal branch.
  let worst0 = 0, n0 = 0;
  for (let e = -14; e <= 14; e += 0.25) {
    const x = 10 ** e, w = lambertW(x);
    worst0 = Math.max(worst0, Math.abs(w * Math.exp(w) - x) / x); n0++;
  }
  check(`special-functions: W e^W = x to 2 parts in 1e15 at ${n0} arguments from 1e-14 to 1e14 (worst ${worst0.toExponential(2)})`, n0 === 113 && worst0 < 2e-15);

  // And on the lower branch, where W <= -1.
  let worstM = 0, nm = 0;
  for (let i = 1; i <= 60; i++) {
    const x = -Math.exp(-1) * (1 - i / 61), w = lambertW(x, -1);
    worstM = Math.max(worstM, Math.abs(w * Math.exp(w) - x) / Math.abs(x)); nm++;
    if (!(w <= -1)) worstM = Infinity;
  }
  check(`special-functions: the lower branch inverts W e^W = x and stays below -1 at ${nm} points (worst ${worstM.toExponential(2)})`, nm === 60 && worstM < 2e-15);

  // The Lambert W closed form of the single-diode equation must agree with Newton-Raphson on the
  // implicit form, and with the separate Lambert W inside src/lib/sci/solarcell.ts.
  const NS = 96, n = 1.3, a = (n * NS * KB * 298.15) / Q;
  const p = { Iph: 3.65777, I0: 3.5664e-9, Rs: 0.98068, Rsh: 460.82, a };
  const d = { Iph: p.Iph, I0: p.I0, Rs: p.Rs, Rsh: p.Rsh, n };
  for (const V of [0, 20, 40, 54, 66.4]) {
    h.near(`special-functions: Lambert W and Newton-Raphson agree at V = ${V}`, iLambert(V, p), iNewton(V, p), 1e-12);
    h.near(`special-functions: the Solar cell IV Lambert W route agrees at V = ${V}`, currentAt(V, d, a), iLambert(V, p), 1e-12);
  }
  // That parameter set is the one fitted to the module's four datasheet points.
  // The parameters are quoted to six figures, so they reproduce the datasheet to about 2e-5 A.
  h.near('special-functions: the fitted module set gives Isc = 3.65 A', iLambert(0, p), 3.65, 1e-4);
  h.near('special-functions: the fitted module set gives zero current at Voc = 66.4 V', iLambert(66.4, p), 0, 1e-4);
  h.near('special-functions: the fitted module set gives Imp = 3.33 A at 54 V', iLambert(54, p), 3.33, 1e-4);
  h.near('special-functions: and 179.82 W at the maximum power point', 54 * iLambert(54, p), 179.82, 0.01);
};
