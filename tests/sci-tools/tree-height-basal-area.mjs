// #334 tree height (clinometer) and basal area. Reference values from an independent NumPy calculation.
import { tangentHeight, sineHeight, basalArea, plot, prism, limitDistance, horizontal, diameterFromBA } from '../../src/lib/sci/treeheight.ts';
export default async (check) => {
  const near = (a, b, t = 1e-6) => Math.abs(a - b) <= t * Math.max(1, Math.abs(b));
  const deg = (v) => ({ value: v, unit: 'deg' }), pct = (v) => ({ value: v, unit: 'pct' });
  check('tree height: tangent method, degrees', near(tangentHeight({ dist: 20, top: deg(52), base: deg(-4) }).H, 26.997368882731784));
  check('tree height: tangent method, percent', near(tangentHeight({ dist: 20, top: pct(128), base: pct(-7) }).H, 27.0));
  check('tree height: distance along a 15° slope', near(tangentHeight({ dist: 22, slope: deg(15), top: deg(52), base: deg(-4) }).H, 28.685201430251823));
  check('tree height: distance along a 25 % slope', near(tangentHeight({ dist: 22, slope: pct(25), top: pct(128), base: pct(-7) }).H, 28.813232254316357));
  check('tree height: level ground with eye height', near(tangentHeight({ dist: 20, top: deg(52), eye: 1.6 }).H, 27.19883264386158));
  check('tree height: sine method', near(sineHeight({ lTop: 33.5, top: deg(53), lBase: 20.1, base: deg(-5) }).H, 28.50612001581224));
  check('tree height: horizontal distance', near(horizontal(10, deg(60)), 5));
  check('basal area: 35 cm tree in m²', near(basalArea(35, 'metric'), 0.0962112750161874));
  check('basal area: 14 in tree in ft² (0.005454 × D²)', near(basalArea(14, 'imperial'), 1.0690141665, 1e-9));
  const p = plot([12.5, 18.2, 24.0, 31.7, 9.8, 15.1, 27.3, 40.2, 21.6, 13.4], 400, 'metric');
  check('basal area: plot per hectare', near(p.baPer, 10.602639586416533) && p.stems === 250 && near(p.qmd, 23.2376418769203));
  const s = prism([7, 9.5, 6, 11, 8], 2, 'metric');
  check('basal area: prism sweep BAF 2', near(s.ba, 16.6) && near(s.se, 1.7776388834631178));
  check('basal area: prism stems per ha from in-tree DBHs', near(prism([2, 1], 2, 'metric', [[20, 30], [25]]).stems, 66.34992738675459));
  check('basal area: limiting distance, metric and imperial (2.75 ft/in at BAF 10)', near(limitDistance(30, 2, 'metric'), 10.606601717798211) && near(limitDistance(10, 10, 'imperial'), 27.5, 1e-4));
  // New with the article on the UWB tree height device (Li et al. 2025, Forests): slant distance to the base along the
  // base sight line reproduces the paper's H = AB sin α + AB cos α tan β.
  const ab = 15.07, al = (5.71 * Math.PI) / 180, be = (41.99 * Math.PI) / 180;
  check('tree height: slant distance to the base = AB sin α + AB cos α tan β (14.9964 m)', near(tangentHeight({ dist: ab, slope: deg(-5.71), top: deg(41.99), base: deg(-5.71) }).H, ab * Math.sin(al) + ab * Math.cos(al) * Math.tan(be)) && near(tangentHeight({ dist: ab, slope: deg(-5.71), top: deg(41.99), base: deg(-5.71) }).H, 14.996389708716114));
  check('tree height: one degree high on the top reading adds 0.76 m at 5 m but 0.48 m at 15 m', Math.abs(tangentHeight({ dist: 5.22, slope: deg(-16.7), top: deg(70.68), base: deg(-16.7) }).H - 15.7613) < 1e-3 && Math.abs(tangentHeight({ dist: ab, slope: deg(-5.71), top: deg(42.99), base: deg(-5.71) }).H - 15.4777) < 1e-3);
  // New with the article on Orou et al. (2026), Front. For. Glob. Change 9: 1800379: a stand table that prints
  // density, mean DBH and basal area over-determines itself, because BA = N x (pi/4) x (mean^2 + variance).
  { const abs = (a, b, t) => Math.abs(a - b) <= t;
    const STAGES = [{ N: 442.50, d: 13.80, sd: 3.76, BA: 7.10, need: 3.7221 }, { N: 255.00, d: 24.89, sd: 6.91, BA: 13.36, need: 6.8968 }];
    check('basal area: the Isoberlinia stand table closes to better than 0.2 %',
      STAGES.every((s) => Math.abs(s.N * basalArea(Math.sqrt(s.d ** 2 + s.sd ** 2), 'metric') / s.BA - 1) < 0.002));
    check('basal area: the diameter SD recovered from the printed basal area is 3.7221 and 6.8968 cm',
      STAGES.every((s) => abs(Math.sqrt(diameterFromBA(s.BA / s.N, 'metric') ** 2 - s.d ** 2), s.need, 5e-5)));
    check('basal area: the mean diameter alone understates both stages by 6.8 and 7.1 %',
      abs(100 * (1 - STAGES[0].N * basalArea(STAGES[0].d, 'metric') / STAGES[0].BA), 6.78, 0.01)
      && abs(100 * (1 - STAGES[1].N * basalArea(STAGES[1].d, 'metric') / STAGES[1].BA), 7.13, 0.01));
    const LIST = [6.2, 8.2, 9.3, 10.2, 10.9, 11.5, 12.0, 12.6, 13.1, 13.6, 14.0, 14.5, 15.0, 15.6, 16.1, 16.7, 17.4, 18.3, 19.4, 21.4];
    const pl = plot(LIST, 400, 'metric');
    check('basal area: a 20-tree plot with mean 13.80 and SD 3.7582 cm gives QMD 14.3026 cm and 8.0332 m2/ha',
      pl.stems === 500 && abs(pl.qmd, 14.3026, 5e-5) && abs(pl.baPer, 8.0332, 5e-5)); }
};
