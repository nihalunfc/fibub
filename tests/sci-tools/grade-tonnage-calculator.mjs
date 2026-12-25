// #T130 Grade-tonnage calculator: tonnes, tonnage-weighted grade and contained metal above a cut-off, the curve,
// and the breakeven and marginal cut-offs. Checked by hand and against the published table recomputed in
// src/blog/discoveries/coarse-ore-sorting-cumulative-grade-column-111-percent.md.
import * as GTN from '../../src/lib/sci/gradetonnage.ts';

export default async (check, h) => {
  const b = [{ t: 200, g: 0.5 }, { t: 100, g: 1.0 }, { t: 100, g: 0.1 }];
  const a = GTN.above(b, 0.5);
  check('grade-tonnage: 300 t above a 0.5 % cut-off', a.t === 300);
  h.near('grade-tonnage: tonnage-weighted grade above the cut-off', a.g, (200 * 0.5 + 100) / 300, 1e-12);
  check('grade-tonnage: nothing above the highest grade', GTN.above(b, 2).t === 0 && Number.isNaN(GTN.above(b, 2).g));
  const v = GTN.netValue(9000, 500, 0.02, 'pct');
  h.near('grade-tonnage: net value per tonne per percent', v, 83.2, 1e-12);
  const co = GTN.cutoffs(v, 0.88, 2.5, 8, 3);
  h.near('grade-tonnage: breakeven cut-off', co.breakeven, 13.5 / (83.2 * 0.88), 1e-12);
  h.near('grade-tonnage: margin is zero at the breakeven grade', GTN.margin(1000, co.breakeven, v, 0.88, 13.5), 0, 1e-9);

  // The nine non-empty grade bins of Table 1 (-4.75 +3.35 mm) of Aslam et al. (2024), E3S Web of Conferences 543,
  // 01003, doi:10.1051/e3sconf/202454301003 (CC BY 4.0): mass in g, with the grade worked out as metal / mass.
  const T1 = [[3.73524, 0.02069], [0.19703, 0.00951], [0.20447, 0.01804], [0.161, 0.01966], [0.21764, 0.03278], [0.02099, 0.0042], [0.00251, 0.00067], [0.00006, 0.00002], [0.12149, 0.04041]];
  const bins = T1.map(([m, x]) => ({ t: m, g: (100 * x) / m }));
  const all = GTN.above(bins, 0);
  h.near('grade-tonnage: whole published sample grades 3.1323 %', all.g, 3.1323, 5e-5);
  const c345 = GTN.above(bins, 3.45);
  h.near('grade-tonnage: 19.85 % of the mass above a 3.45 % cut-off', (100 * c345.t) / all.t, 19.85, 0.005);
  h.near('grade-tonnage: that product grades 13.542 %', c345.g, 13.542, 5e-4);
  h.near('grade-tonnage: it holds 85.83 % of the metal', (100 * c345.metal) / all.metal, 85.83, 0.005);
  const c10 = GTN.above(bins, 10);
  h.near('grade-tonnage: 11.24 % of the mass above 10 %', (100 * c10.t) / all.t, 11.24, 0.005);
  h.near('grade-tonnage: at 18.664 %', c10.g, 18.664, 5e-4);
  const cv = GTN.curve(bins, 50);
  check('grade-tonnage: the curve never rises', cv.every((c, i) => i === 0 || c.t <= cv[i - 1].t));
  h.near('grade-tonnage: the curve starts at the whole sample', cv[0].t, all.t, 1e-12);
};
