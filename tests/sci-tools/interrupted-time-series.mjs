// #T1702 Interrupted time series: a round trip on a noise-free segmented series, the effect table, and closed forms
// for the design-only standard errors. The coefficients are those printed for cohort A, Model 1a of
// van Leeuwen, Lugtig and Feskens (2024), PLOS ONE 19(8): e0301301, doi:10.1371/journal.pone.0301301 (CC BY 4.0).
import { interruptedTimeSeries } from '../../src/lib/sci/interrupted-time-series.ts';
import { lstsq } from '../../src/lib/sci/regression.ts';

const design = (nPre, nPost) => {
  const T = nPre + nPost, st = nPre + 1, tm = Array.from({ length: T }, (_, i) => i + 1);
  const X = tm.map((t) => [1, t, t >= st ? 1 : 0, t >= st ? t - st : 0]);
  const V = lstsq(X, tm.map(() => 0), ['a', 'b', 'c', 'd']).XtXi;
  return { seL: Math.sqrt(V[2][2]), seS: Math.sqrt(V[3][3]), corr: V[2][3] / Math.sqrt(V[2][2] * V[3][3]) };
};

export default async (check, h) => {
  const B0 = 233.45, B1 = 29.46, B2 = -5.22, B3 = -7.34, START = 6;
  const time = Array.from({ length: 8 }, (_, i) => i + 1);
  const y = time.map((t) => B0 + B1 * t + (t >= START ? B2 + B3 * (t - START) : 0));
  const f = interruptedTimeSeries({ y, time, start: START, lag: 0, effectAt: [6, 7, 8] });

  // round trip: a noise-free segmented series returns its own coefficients
  h.near('its: intercept round trip (PLOS ONE e0301301, cohort A)', f.coefs[0].est, B0, 1e-9);
  h.near('its: pre-intervention slope round trip', f.coefs[1].est, B1, 1e-10);
  h.near('its: level change round trip', f.level.est, B2, 1e-10);
  h.near('its: slope change round trip', f.slope.est, B3, 1e-10);
  h.near('its: a noise-free segmented series has R-squared exactly 1', f.r2, 1, 1e-12);
  check('its: the counterfactual is the pre-intervention line carried forward', f.counterfactual.every((c, i) => Math.abs(c - (B0 + B1 * time[i])) < 1e-9));

  // the effect table is level change + slope change x elapsed time
  const want = [[6, B2], [7, B2 + B3], [8, B2 + 2 * B3]];
  for (const [t, gap] of want) {
    const e = f.effects.find((x) => x.time === t);
    h.near(`its: gap at occasion ${t} is the level change plus the slope change times elapsed time`, e.absolute, gap, 1e-9);
    h.near(`its: counterfactual at occasion ${t} is 233.45 + 29.46 t`, e.counterfactual, B0 + B1 * t, 1e-9);
  }
  check('its: the short pre-intervention side raises a note', f.notes.some((n) => n.includes('before the intervention')));

  // design-only closed forms: 5 pre points
  h.rel('its design: slope-change SE with 5 pre and 3 post points is exactly sqrt(3/5) x residual SD', design(5, 3).seS, Math.sqrt(3 / 5), 1e-12);
  h.rel('its design: slope-change SE with 5 pre and 4 post points is exactly sqrt(3/10) x residual SD', design(5, 4).seS, Math.sqrt(3 / 10), 1e-12);
  h.rel('its design: level-change SE squared with 5 pre and 3 post points is exactly 29/15', design(5, 3).seL ** 2, 29 / 15, 1e-12);
  // level and slope estimates are exactly uncorrelated when nPre = nPost + 1 (with "time since" coded 0 at the first post point)
  check('its design: level and slope changes are uncorrelated when there is one more pre point than post points',
    [3, 4, 5, 6, 7].every((m) => Math.abs(design(m + 1, m).corr) < 1e-12));
  check('its design: three post points leave the slope change 2.2 times noisier than eight do',
    Math.abs(design(5, 3).seS / design(5, 8).seS - 2.2010) < 5e-4);

  // guards
  let tooShort = false, lopsided = false;
  try { interruptedTimeSeries({ y: y.slice(0, 7), time: time.slice(0, 7), start: 5, lag: 0 }); } catch { tooShort = true; }
  try { interruptedTimeSeries({ y, time, start: 7, lag: 0 }); } catch { lopsided = true; }
  check('its: fewer than 8 points is refused', tooShort);
  check('its: fewer than 3 points on one side is refused', lopsided);
};
