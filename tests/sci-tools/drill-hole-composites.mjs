// #131 Drill hole composites: length-weighted compositing, the short-last-piece rules, the minimum-coverage rule
// and significant intercepts. Reference values worked out by hand on short holes (every composite is a plain or
// length-weighted average of two or three 1 m or 2 m samples), plus the published counts audited in
// /blog/discoveries/grade-control-panel-3038-composites-imply-0-81-m-samples/.
import * as D from '../../src/lib/sci/drillhole.ts';

const hole = (name, rows) => rows.map(([from, to, g]) => ({ hole: name, from, to, g }));
const meanOf = (c) => { const tot = c.reduce((s, x) => s + x.len, 0); return c.reduce((s, x) => s + x.g * x.len, 0) / tot; };

export default async (check, h) => {
  // A clean 12 m hole of six 2 m samples: 0.8, 3.1, 9.4, 0.4, 6.2, 2.9 g/t. Mean = 22.8 / 6 = 3.8 g/t.
  const H = hole('DDH-01', [[0, 2, 0.8], [2, 4, 3.1], [4, 6, 9.4], [6, 8, 0.4], [8, 10, 6.2], [10, 12, 2.9]]);
  const raw = D.weighted(H, 0, 12);
  h.near('composites: 12 m hole, length-weighted mean 3.8 g/t over 12 m sampled', raw.g, 3.8, 1e-12);
  check('composites: a clean hole has no gaps or overlaps', D.validate(H).length === 0);
  // Compositing at 2, 3 and 5 m: the mean never moves, except where a piece is dropped.
  for (const [L, n] of [[2, 6], [3, 4], [5, 2]]) {
    const c = D.composites(H, L, 'half', 0.5);
    check(`composites: ${L} m composites give ${n} pieces`, c.length === n);
    h.near(`composites: ${L} m composites keep the mean at 3.8 g/t`, meanOf(c), 3.8, 1e-12);
  }
  h.near('composites: 3 m composite 3-6 m is (1 x 3.1 + 2 x 9.4) / 3 = 7.3 g/t', D.composites(H, 3, 'half', 0.5)[1].g, 7.3, 1e-12);
  // The short last piece: 12 m at 5 m leaves 2 m over.
  check('composites: short last piece kept gives 3 pieces, dropped or merged gives 2',
    D.composites(H, 5, 'keep', 0.5).length === 3 && D.composites(H, 5, 'drop', 0.5).length === 2
    && D.composites(H, 5, 'merge', 0.5).length === 2 && D.composites(H, 5, 'half', 0.5).length === 2
    && D.composites(H, 5, 'equal', 0.5).length === 2);
  h.near('composites: dropping the last 2 m raises the mean to 3.98 g/t', meanOf(D.composites(H, 5, 'drop', 0.5)), 3.98, 1e-12);
  h.near('composites: merging it keeps the mean at 3.8 g/t', meanOf(D.composites(H, 5, 'merge', 0.5)), 3.8, 1e-12);
  h.near('composites: equal pieces split 12 m into two 6 m composites, 4.4333 and 3.1667 g/t',
    D.composites(H, 5, 'equal', 0.5)[0].g, (0.8 * 2 + 3.1 * 2 + 9.4 * 2) / 6, 1e-12);
  // A 9 m hole of 1 m samples, all 1 g/t: the remainder is exactly half a composite.
  const nine = hole('H9', Array.from({ length: 9 }, (_, i) => [i, i + 1, 1]));
  check('composites: 9 m hole at 2 m gives 5 pieces when the half-length piece is kept, 4 when merged or dropped',
    D.composites(nine, 2, 'keep', 0.5).length === 5 && D.composites(nine, 2, 'half', 0.5).length === 5
    && D.composites(nine, 2, 'drop', 0.5).length === 4 && D.composites(nine, 2, 'merge', 0.5).length === 4);
  // The same hole with 1 m of core unsampled at 4-5 m.
  const G = hole('DDH-01', [[0, 2, 0.8], [2, 4, 3.1], [5, 6, 9.4], [6, 8, 0.4], [8, 10, 6.2], [10, 12, 2.9]]);
  const iss = D.validate(G);
  check('composites: the 1 m of unsampled core is reported as one gap from 4 to 5 m',
    iss.length === 1 && iss[0].kind === 'gap' && iss[0].from === 4 && iss[0].to === 5);
  const half = D.composites(G, 2, 'half', 0.5), strict = D.composites(G, 2, 'half', 0.75);
  check('composites: the half-sampled composite is kept at a 50 % coverage rule and dropped at 75 %', half.length === 6 && strict.length === 5);
  h.near('composites: unsampled core is left out of the grade, not counted as zero (9.4 g/t over 1 m sampled)', half[2].g, 9.4, 1e-12);
  check('composites: and the sampled length is reported as 1 m of the 2 m composite', half[2].sampled === 1);
  h.near('composites: dropping it at 75 % coverage moves the mean to 2.68 g/t', meanOf(strict), 2.68, 1e-12);
  h.near('composites: the gappy hole length-weighted mean over 11 m sampled is 3.29091 g/t', D.weighted(G, 0, 12).g, 36.2 / 11, 1e-12);
  // Significant intercepts. Cut-off 2 g/t, up to 2 m of internal waste, at least 4 m long.
  const ic = D.intercepts(H, 2, 2, 4);
  check('composites: one significant intercept, written as 10.0 m @ 4.40 g/t from 2.0 m',
    ic.length === 1 && D.fmtIntercept(ic[0], 'g/t') === '10.0 m @ 4.40 g/t from 2.0 m');
  h.near('composites: with 2 m of internal dilution and a grade-thickness of 44.0 g.m/t', ic[0].gxm, 44, 1e-12);
  check('composites: the diluting 2 m is counted', ic[0].dilution === 2);
  // Across unsampled core, an intercept treats the gap as waste at zero grade (the cautious convention).
  const ig = D.intercepts(G, 2, 2, 4);
  check('composites: across the gap the intercept is 10.0 m @ 3.46 g/t from 2.0 m with 3 m of dilution',
    ig.length === 1 && D.fmtIntercept(ig[0], 'g/t') === '10.0 m @ 3.46 g/t from 2.0 m' && ig[0].dilution === 3);
  // A top cut caps each sample before compositing; a cut above the highest grade changes nothing.
  const capped = (cap) => meanOf(D.composites(H.map((i) => ({ ...i, g: Math.min(i.g, cap) })), 2, 'half', 0.5));
  h.near('composites: a top cut of 5 g/t takes the 12 m mean from 3.8 to 2.8667 g/t', capped(5), 2.8666666666666667, 1e-12);
  h.near('composites: a top cut above the highest grade changes nothing', capped(100), 3.8, 1e-12);
  // Lithology composites: one per run of the same rock, gaps left out of the grade.
  const L2 = D.lithComposites(hole('L', [[0, 2, 1], [2, 4, 3]]).map((i, k) => ({ ...i, lith: k ? 'B' : 'A' })));
  check('composites: one composite per lithology run', L2.length === 2 && L2[0].lith === 'A' && L2[1].g === 3);

  // ---- Liu, Wang and Zhang (2015), MATEC Web Conf. 31: 13004 (CC BY 4.0): the published counts.
  const HOLES = 916, ASSAYS = 7538, COMPS = 3038;
  h.near('composites: Liu 2015 grade-control panel, 8.229 assays per hole', ASSAYS / HOLES, 8.2293, 5e-4);
  h.near('composites: Liu 2015, 3.317 composites per hole', COMPS / HOLES, 3.3166, 5e-4);
  h.near('composites: Liu 2015, 2 m composites and 7,538 assays imply an average sample of 0.8061 m', (2 * COMPS) / ASSAYS, 0.80605, 5e-5);
  h.near('composites: Liu 2015, 1 m samples would have given 19.4 % more composites', 100 * (1 - COMPS / (ASSAYS / 2)), 19.37, 0.05);
  h.near('composites: Liu 2015, the printed CV is the printed SD over the printed mean', 6.90 / 7.69, 0.8973, 5e-5);
  h.near('composites: Liu 2015, Popoviciu caps the composite SD at 22.62 g/t', Math.sqrt((7.69 - 0) * (74.20 - 7.69)), 22.615, 5e-3);
  h.near('composites: Liu 2015, a composite CV of 0.8973 at 2 m means at least that at 1 m, 1.269 if uncorrelated', (6.90 / 7.69) * Math.SQRT2, 1.2689, 5e-4);
  h.near('composites: Liu 2015, the simulation average is 12.9 % above the composite mean', 100 * (8.68 / 7.69 - 1), 12.87, 0.05);
};
