// Pinned headline value from a recent paper (see /mnt/project-files/fibub/ideas/paper-tests/survival-sample-size.md).
import * as S from '../../src/lib/sci/survival-sample-size.ts';
export default async (check) => {
  // arXiv 2407.03420 (Yung, Rufibach, Wolbers, Lin, Liu; randomization ratio in event-driven trials), Checkmate-017 re-derivation:
  // exponential medians 11.4 and 7.0 months (HR 0.614), two-sided 5 %, 80 % power: Schoenfeld needs 138 events at 3:2 and 149 at 2:1.
  const hr = 7 / 11.4, t = { alpha: 0.05, sides: 2, power: 0.8 };
  check('survival-sample-size: Schoenfeld events for HR 0.614 at 3:2 and 2:1 allocation are 138 and 149 (arXiv 2407.03420)',
    Math.ceil(S.eventsSchoenfeld(hr, 1.5, t)) === 138 && Math.ceil(S.eventsSchoenfeld(hr, 2, t)) === 149);
};
