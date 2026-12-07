// #T123 End-member mixing model calculator (src/lib/sci/mixing.ts). Round trips, bounds, degenerate end-members,
// δ weighting, and the Cap Wallace (Montana) two-end-member system from von Trapp et al. (2025),
// Frontiers in Water 7: 1539177, doi:10.3389/frwa.2025.1539177 (CC BY 4.0), Table 3.
import { predict, unmix, parseNamed, looksDelta } from '../../src/lib/sci/mixing.ts';
import { parseTable } from '../../src/lib/sci/num.ts';

export default async (check) => {
  // The file-wide helpers elsewhere use a relative tolerance; these are absolute, which is what we want near zero.
  const abs = (a, b, tol) => Math.abs(a - b) <= tol;
  const allAbs = (A, B, tol) => A.length === B.length && A.every((v, i) => abs(v, B[i], tol));

  // --- General checks on the maths -------------------------------------------------------------
  const three = {
    tracers: ['Cl', 'SO4', 'Si'].map((n) => ({ name: n, delta: false })),
    names: ['Rain', 'Soil water', 'Groundwater'],
    em: [[1, 2, 0.5], [15, 40, 6], [60, 10, 20]],
  };
  const f3 = [0.5, 0.3, 0.2];
  const y3 = predict(three, f3);
  check('mixing: predict is the fraction-weighted average for plain tracers', allAbs(y3, [0.5 * 1 + 0.3 * 15 + 0.2 * 60, 0.5 * 2 + 0.3 * 40 + 0.2 * 10, 0.5 * 0.5 + 0.3 * 6 + 0.2 * 20], 1e-12));
  const r3 = unmix(three, y3);
  check('mixing: three sources, three tracers round-trip to the fractions put in', allAbs(r3.f, f3, 1e-10) && r3.rms < 1e-12 && !r3.clipped);
  check('mixing: fractions sum to one', abs(r3.f.reduce((a, b) => a + b, 0), 1, 1e-12));

  const two = { tracers: [{ name: 'Cl', delta: false }], names: ['A', 'B'], em: [[10], [50]] };
  check('mixing: two sources, one tracer is exactly determined (30 is half and half)', allAbs(unmix(two, [30]).f, [0.5, 0.5], 1e-12));
  const outside = unmix(two, [70]);
  check('mixing: a sample beyond the end-members is clipped to the nearer one, still summing to one', outside.clipped && allAbs(outside.f, [0, 1], 1e-12) && abs(outside.rms, 0.5, 1e-12));
  check('mixing: the clipped sample keeps its unbounded answer for inspection', outside.free[0] < 0);

  let threw = false;
  try { unmix({ tracers: [{ name: 'Cl', delta: false }], names: ['A', 'B'], em: [[10], [10]] }, [10]); } catch { threw = true; }
  check('mixing: end-members that are identical in every tracer throw instead of guessing', threw);
  let tooFew = false;
  try { unmix({ tracers: [{ name: 'Cl', delta: false }], names: ['A', 'B', 'C'], em: [[1], [2], [3]] }, [2]); } catch { tooFew = true; }
  check('mixing: three end-members need at least two tracers', tooFew);

  // δ values mix in proportion to how much of the element each source carries, so the mixing line curves.
  const dm = {
    tracers: [{ name: 'C', delta: false }, { name: 'd13C', delta: true, weight: 0 }],
    names: ['Soil CO2', 'Limestone'],
    em: [[2, -26], [40, 0]],
  };
  const half = predict(dm, [0.5, 0.5]);
  check('mixing: a concentration-weighted δ is the mass-weighted mean, not the plain mean', abs(half[0], 21, 1e-12) && abs(half[1], (0.5 * 2 * -26 + 0.5 * 40 * 0) / (0.5 * 2 + 0.5 * 40), 1e-12) && !abs(half[1], -13, 0.5));
  check('mixing: a weighted δ sample inverts back to its fractions', allAbs(unmix(dm, predict(dm, [0.25, 0.75])).f, [0.25, 0.75], 1e-9));
  check('mixing: looksDelta spots δ-style column names only', looksDelta('d18O') && looksDelta('δ13C') && looksDelta('delta 2H') && !looksDelta('Cl') && !looksDelta('DOC'));

  const parsed = parseNamed('source\tCl\tSO4\nRain\t1\t2\nSoil\t15\t40', parseTable);
  check('mixing: parseNamed reads the header and the row names', parsed.header.join(',') === 'Cl,SO4' && parsed.names.join(',') === 'Rain,Soil' && parsed.rows[1][1] === 40);
  let badRow = false;
  try { parseNamed('source\tCl\nRain\tx', parseTable); } catch { badRow = true; }
  check('mixing: a non-numeric cell is reported, not silently dropped', badRow);

  // --- New with the Cap Wallace article -------------------------------------------------------
  // Table 3 of von Trapp et al. (2025): bedrock groundwater and soil water in Ca, Cl, Mg, Na (mg/L).
  const cap = {
    tracers: ['Ca', 'Cl', 'Mg', 'Na'].map((n) => ({ name: n, delta: false })),
    names: ['Bedrock groundwater', 'Soil water'],
    em: [[7.94, 1.22, 3.93, 8.47], [2.72, 1.30, 1.84, 2.39]],
  };
  const capStream = predict(cap, [0.38, 0.62]);
  check('mixing: Cap Wallace stream at 38 % bedrock is Ca 4.704, Cl 1.270, Mg 2.634, Na 4.700 mg/L', allAbs(capStream, [4.704, 1.270, 2.634, 4.700], 5e-4));
  const capBack = unmix(cap, capStream);
  check('mixing: that sample inverts back to 38.0 % bedrock groundwater with machine-zero misfit', abs(capBack.f[0], 0.38, 1e-10) && capBack.rms < 1e-12 && !capBack.clipped);

  // One ion nudged by its own field-duplicate precision (the paper's Table 1), the other three left correct.
  const nudge = (j, pct) => { const y = capStream.slice(); y[j] = capStream[j] * (1 + pct / 100); return unmix(cap, y); };
  const cl = nudge(1, 1.86);
  check('mixing: a +1.86 % chloride error alone moves the bedrock fraction to 30.62 % with misfit 0.1278', abs(cl.f[0], 0.30620, 2e-4) && abs(cl.rms, 0.1278, 5e-4));
  const others = [[0, 3.20], [2, 3.90], [3, 3.30]].map(([j, p]) => Math.abs(nudge(j, p).f[0] - 0.38));
  check('mixing: the same treatment of calcium, magnesium or sodium moves it by under 1.3 points', others.every((d) => d < 0.013) && Math.abs(cl.f[0] - 0.38) > 0.07);
  check('mixing: chloride separates the Cap Wallace end-members by less than its 0.100 mg/L detection limit', Math.abs(cap.em[0][1] - cap.em[1][1]) < 0.100);
  // Dropping chloride leaves the answer unchanged: it carries no constraint.
  const cap3 = { tracers: ['Ca', 'Mg', 'Na'].map((n) => ({ name: n, delta: false })), names: cap.names, em: cap.em.map((e) => [e[0], e[2], e[3]]) };
  check('mixing: dropping chloride still gives 38.0 % bedrock groundwater', abs(unmix(cap3, [capStream[0], capStream[2], capStream[3]]).f[0], 0.38, 1e-10));
};
