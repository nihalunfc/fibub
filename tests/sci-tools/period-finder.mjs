// Paper checks for src/lib/sci/lombscargle.ts (the Period finder), added 2026-12-18 with
// /blog/discoveries/lmc-cepheids-period-wesenheit-metallicity-distance-moduli-and-period-recovery-checked/
// (Ripepi et al. 2026, A&A 708, A216, doi:10.1051/0004-6361/202556963, CC BY 4.0).
import { lombScargle, peaks, falseAlarm } from '../../src/lib/sci/lombscargle.ts';
export default async (check, h) => {
  const hh = (name, got, want, tol) => (h && h.near ? h.near(name, got, want, tol) : check(`${name} (got ${got})`, Math.abs(got - want) < tol));
  // The article's 20 simulated visits of a 5.37-day Cepheid (three harmonics, 0.02 mag noise) over 60 days.
  const D = `2.53 15.168|3.22 15.248|3.36 15.265|4.49 15.514|6.95 15.079|7.82 15.19|10.84 15.118|25 15.296|25.33 15.367|25.54 15.436|29.15 15.109|29.75 15.197|30.4 15.299|35.04 15.234|41.36 15.353|41.76 15.483|47.04 15.427|49.57 15.061|52.99 15.436|54.55 15.008`
    .split('|').map((r) => r.split(' ').map(Number));
  const t = D.map((r) => r[0]), y = D.map((r) => r[1]), dy = t.map(() => 0.02);
  const p = lombScargle(t, y, dy, 1 / 40, 1, 20000), best = peaks(p, 1)[0];
  hh('pf: 20 sparse Cepheid visits give the 5.37-day period', 1 / best.freq, 5.37, 0.01);
  check(`pf: that peak is not noise (false alarm ${falseAlarm(best.power, t.length, 1, t, dy).toExponential(1)})`, falseAlarm(best.power, t.length, 1, t, dy) < 1e-3);
  // Ripepi et al. Eq. 2 photometric parallax, cHVI, 10-day LMC Cepheid: W = -6.011 + (-0.509)(-0.41), w = W + 18.477.
  const W = -6.011 + -0.509 * -0.41, w = W + 18.477;
  hh('pf: Eq. 2 parallax of an LMC Cepheid at 18.477 mag is 0.0202 mas', 10 ** (-0.2 * (w - W - 10)), 0.020165, 1e-5);
};
