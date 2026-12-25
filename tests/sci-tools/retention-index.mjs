// Pinned checks of src/lib/sci/retention-index.ts. Closed forms first, then the values quoted in
// src/blog/discoveries/dill-oil-retention-indices-one-alkane-ladder.md.
import * as R from '../../src/lib/sci/retention-index.ts';
export default async (check, h) => {
  const ok = (c, m) => check(`retention-index: ${m}`, c);

  // Closed form 1: under the linear (van den Dool and Kratz) index, the exact mid-time between two
  // neighbouring alkanes is exactly 1050, and expectedTime takes 1050 straight back to that time.
  const L = [[9, 8.04], [10, 11.70], [11, 14.64], [12, 17.86], [13, 20.86]].map(([n, t]) => ({ n, t }));
  const mid = (11.70 + 14.64) / 2;
  h.near('retention-index: mid-interval peak is index 1050 exactly', R.retentionIndex(mid, L, 0, 'vdk').index, 1050, 1e-9);
  h.near('retention-index: expectedTime inverts 1050 back to the mid-time', R.expectedTime(1050, L, 0, 'vdk'), mid, 1e-9);

  // Closed form 2: isothermal retention makes the adjusted times a geometric series in carbon number,
  // t(n) = t0 + A q^n. Peterson and Hirsch must then return t0 exactly, and the Kovats index of the
  // point at n = 10.5 must be exactly 1050 because the index is linear in log of the adjusted time.
  const t0 = 1.3, A = 0.02, q = 1.7;
  const LI = [9, 10, 11, 12].map((n) => ({ n, t: t0 + A * q ** n }));
  h.near('retention-index: Peterson-Hirsch recovers the dead time of a geometric ladder', R.deadTimeFromAlkanes(LI[0].t, LI[1].t, LI[2].t), t0, 1e-9);
  h.near('retention-index: Kovats index of the geometric mid-point is 1050 exactly', R.retentionIndex(t0 + A * q ** 10.5, LI, t0, 'kovats').index, 1050, 1e-9);

  // The dill fruit oil article: the ladder recovered from the paper's printed times and indices.
  h.near('retention-index: dill ladder puts 11.77 min at index 1002.4', R.retentionIndex(11.77, L, 0, 'vdk').index, 1002.381, 5e-3);
  h.near('retention-index: dill ladder puts index 1013 at 12.08 min', R.expectedTime(1013, L, 0, 'vdk'), 12.0822, 5e-4);
  h.near('retention-index: dill ladder puts carvone (19.15 min) at index 1243', R.retentionIndex(19.15, L, 0, 'vdk').index, 1243, 1e-9);
  // The paper's first three peaks pin the C9-C10 interval twice; the two estimates agree to 0.4 %.
  const d1 = (100 * (10.59 - 9.29)) / (970 - 934), d2 = (100 * (11.17 - 10.59)) / (986 - 970);
  ok(Math.abs(d2 - d1) / d1 < 0.005, `the paper's first three peaks give the C9-C10 spacing as ${d1.toFixed(4)} and ${d2.toFixed(4)} min (${(100 * (d2 - d1) / d1).toFixed(2)} % apart)`);
  // A near-constant ladder (a temperature programme) has no sensible isothermal dead time.
  ok(!(R.deadTimeFromAlkanes(8.039, 11.698, 14.642) < 8.039), 'a near-equally spaced ladder gives an impossible isothermal dead time');
};
