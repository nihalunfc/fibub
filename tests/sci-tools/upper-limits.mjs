// Paper checks for src/lib/sci/upper-limits.ts (tested 2026-12-08, paper-tests/upper-limits.md).
import * as U from '../../src/lib/sci/upper-limits.ts';
const none = (b) => ({ kind: 'none', b, db: 0 });
export default async (check, h) => {
  // BESIII 2025, arXiv 2504.21539: 0 events seen, no background, Feldman-Cousins 90 % upper limit 2.44 events.
  check('ul: FC n=0 b=0 90 % upper limit 2.44 (BESIII 2504.21539)', Math.abs(U.fcInterval(0, none(0), 0.9).hi - 2.44) < 0.01);
  // KOTO 2024, arXiv 2411.11237: 0 events, background 0.252, limit 2.2e-9 at single-event sensitivity 9.33e-10 (includes the systematic on the sensitivity): 2.36 events;
  // the tool's pure Feldman-Cousins limit is 2.18 events, i.e. 2.03e-9, and 2.18*(1 + 0.09) * 9.33e-10 = 2.2e-9.
  const k = U.fcInterval(0, none(0.252), 0.9).hi;
  check('ul: FC n=0 b=0.252 gives 2.18 events (KOTO 2411.11237)', Math.abs(k - 2.18) < 0.02 && Math.abs(k * 1.09 * 9.33e-10 - 2.2e-9) < 0.1e-9);
  // NA62 2024, arXiv 2412.12015: 51 seen, 18 expected (+3 -2): background-only p-value 2e-7, "above 5 sigma". Single-bin counting with a 2.5 Gaussian error gives p = 5e-8.
  const p = U.pValue(51, { kind: 'gauss', b: 18, db: 2.5 });
  check('ul: NA62 51 seen on 18 is above 5 sigma (arXiv 2412.12015)', U.zFromP(p) > 5 && U.zFromP(p) < 5.6);
  // KOTO 2025, arXiv 2511.08110: 13 seen, 12.66 +- 4.9 expected, FC 11.9 events; the tool's Gaussian-smeared FC gives 11.4 (4 % lower; construction differs).
  const j = U.fcInterval(13, { kind: 'gauss', b: 12.66, db: Math.hypot(4.42, 2.13) }, 0.9).hi;
  check('ul: KOTO 13 on 12.66 +- 4.9 within 5 % of the paper 11.9', Math.abs(j / 11.9 - 1) < 0.05);

  // Barabash, A. S. et al. (2025), Eur. Phys. J. C 85: 174, doi:10.1140/epjc/s10052-025-13901-y (CC BY 4.0):
  // 150Nd -> 150Sm 0+1 coincidence search, n0 = 9, known mean background 2.53, signal interval 3.80-10.3 counts
  // at 68.27 % CL, central 6.47, efficiency 0.000426, selection 0.893, 4.10e23 nuclei, 5.845 yr live time,
  // T1/2 = [0.98 +0.69 -0.36 (stat)] x 10^20 yr.
  const CL68 = 0.6827;
  const nd68 = U.fcInterval(9, none(2.53), CL68);
  h.near('ul: FC 68.27 % interval for n=9, b=2.53 is [3.8075, 10.2532] (EPJ C 85: 174)', nd68.lo, 3.8075, 0.002);
  h.near('ul: and its upper end is 10.2532, which prints as the published 10.3', nd68.hi, 10.2532, 0.002);
  check('ul: the printed 3.80 picks out b=2.53: b=2.50 gives 3.84 and b=2.60 gives 3.74', Math.abs(U.fcInterval(9, none(2.5), CL68).lo - 3.8375) < 0.002 && Math.abs(U.fcInterval(9, none(2.6), CL68).lo - 3.7375) < 0.002);
  // a Poisson interval for fixed n shifts down by exactly one count when the background rises by one count
  let shiftWorst = 0, shiftCases = 0;
  for (const n of [9, 12, 15]) for (const b of [0.5, 1.53, 2.53]) {
    const a = U.fcInterval(n, none(b), CL68), c = U.fcInterval(n, none(b + 1), CL68);
    if (!(c.lo > 0.5)) continue; // the shift only holds while neither interval is clipped at zero
    shiftCases++;
    shiftWorst = Math.max(shiftWorst, Math.abs(a.lo - c.lo - 1), Math.abs(a.hi - c.hi - 1));
  }
  check('ul: 9 unclipped cases tested for the background shift', shiftCases === 9);
  h.near('ul: FC endpoints shift by 1 count per count of background while unclipped (n = 9, 12, 15)', shiftWorst, 0, 0.01);
  // the half-life chain, all three published figures
  const halfOf = (S) => (Math.LN2 * 4.10e23 * 5.845 * 0.000426 * 0.893) / S / 1e20;
  h.rel('ul: the published central half-life 0.98e20 yr from 6.47 counts (EPJ C 85: 174)', halfOf(9 - 2.53), 0.97668, 1e-4);
  h.rel('ul: its +0.69 error bar from the 3.8075-count end', halfOf(nd68.lo), 1.65965, 1e-3);
  h.rel('ul: its -0.36 error bar from the 10.2532-count end', halfOf(nd68.hi), 0.61630, 1e-3);
  // for one Poisson count with a known background these three constructions are the same calculation
  const cl90 = 0.9, cls = U.clsCountUpper(9, none(2.53), cl90), cla = U.classicalUpper(9, none(2.53), cl90), bay = U.bayesUpper(9, none(2.53), cl90, 'flat');
  check('ul: classical one-sided, exact CLs and flat-prior Bayes 90 % limits agree to 0.001 counts', Math.abs(cls - cla) < 1e-3 && Math.abs(bay - cla) < 1e-3 && Math.abs(cla - 11.676) < 0.01);
  // the background-only p-value and the two-sidedness of the 90 % FC interval
  h.rel('ul: background-only p-value for n=9, b=2.53 is 1.2366e-3 (3.03 sigma)', U.pValue(9, none(2.53)), 1.2365716e-3, 1e-5);
  const nd90 = U.fcInterval(9, none(2.53), cl90);
  check('ul: the 90 % FC interval [2.169, 12.762] still excludes zero, so it is two-sided', nd90.lo > 2.1 && nd90.lo < 2.25 && Math.abs(nd90.hi - 12.7616) < 0.02);
};
