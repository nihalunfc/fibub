// Paper checks for src/lib/sci/upper-limits.ts (tested 2026-12-08, paper-tests/upper-limits.md).
import * as U from '../../src/lib/sci/upper-limits.ts';
const none = (b) => ({ kind: 'none', b, db: 0 });
export default async (check) => {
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
};
