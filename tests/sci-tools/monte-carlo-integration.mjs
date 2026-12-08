// Monte Carlo integration (src/lib/sci/monte-carlo-integration.ts). Reference values are closed forms, not
// decimals: the unit ball in d dimensions has volume pi^(d/2)/Gamma(d/2 + 1); the integral of 1/sqrt x on (0, 1]
// is exactly 2 and of 4/(1 + x^2) on [0, 1] exactly pi; antithetic pairs integrate any straight line exactly, so
// the antithetic estimate of a linear integrand must equal the truth to machine precision whatever the seed.
// Popoviciu's inequality bounds the variance of ANY distribution on [a, b] with a given mean by
// (mean - a)(b - mean), which needs no assumption about shape.
// Published values: Tvrda (2020), MATEC Web of Conferences 310: 00014, doi:10.1051/matecconf/202031000014
// (CC BY 4.0 on the PDF), a 500-run reliability study of a buried water tank.
// Added with /blog/discoveries/monte-carlo-500-runs-standard-error-water-tank-displacement/.
import * as M from '../../src/lib/sci/monte-carlo-integration.ts';

export default async (check, h) => {
  // ---- the unit ball, exactly: V(d) = pi^(d/2) / Gamma(d/2 + 1)
  const lnGamma = (z) => { const g = [676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7]; if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - lnGamma(1 - z); z -= 1; let x = 0.99999999999980993; for (let i = 0; i < 8; i++) x += g[i] / (z + i + 1); const t = z + 7.5; return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x); };
  for (let d = 1; d <= 8; d++) h.rel(`mc: the unit ball in ${d}-D has volume pi^(d/2)/Gamma(d/2+1)`, M.ballVolume(d), Math.exp((d / 2) * Math.log(Math.PI) - lnGamma(d / 2 + 1)), 1e-12);
  h.rel('mc: the 2-D ball is pi and the 3-D ball is 4 pi / 3', M.ballVolume(2) + M.ballVolume(3), Math.PI + (4 * Math.PI) / 3, 1e-14);
  const ball3 = M.ballHitMiss(3, 200000, M.rng(99));
  check(`mc: 200,000 hit-or-miss points find 4 pi / 3 within 3 of their own standard errors (${ball3.est.toFixed(4)} +- ${ball3.se.toFixed(4)})`,
    Math.abs(ball3.est - (4 * Math.PI) / 3) < 3 * ball3.se);

  // ---- the tanh-sinh reference integral, on closed forms including an endpoint singularity
  const s1 = M.tanhSinh((x) => 1 / Math.sqrt(x), 0, 1);
  h.rel('mc: tanh-sinh gets the integral of 1/sqrt x on (0, 1] exactly 2', s1.value, 2, 1e-10);
  check('mc: and reports that it converged', s1.converged);
  const s2 = M.tanhSinh((x) => 4 / (1 + x * x), 0, 1);
  h.rel('mc: and 4/(1 + x^2) on [0, 1] is pi', s2.value, Math.PI, 1e-12);
  const buf = new Float64Array(1);
  h.rel('mc: reference() routes a 1-D box to tanh-sinh', M.reference((v) => 4 / (1 + v[0] * v[0]), { lo: [0], hi: [1] }).value, Math.PI, 1e-12);
  h.rel('mc: volume() multiplies the sides of the box', M.volume({ lo: [0, -1, 2], hi: [2, 1, 5] }), 12, 1e-15);
  void buf;

  // ---- antithetic sampling is exact on a straight line, for every seed
  const lin = (v) => 3 * v[0] - 1, boxL = { lo: [0], hi: [2] };
  for (const seed of [1, 2, 77]) h.rel(`mc: antithetic pairs integrate 3x - 1 exactly (seed ${seed})`, M.antithetic(lin, boxL, 400, M.rng(seed)).est, 4, 1e-12);
  check('mc: plain sampling of the same line is not exact', Math.abs(M.plain(lin, boxL, 400, M.rng(1)).est - 4) > 1e-8);

  // ---- the scaling laws the tool's own chart claims
  const smooth = (v) => Math.exp(-v[0] * v[0]), boxS = { lo: [0], hi: [2] };
  const exactS = M.tanhSinh((x) => Math.exp(-x * x), 0, 2).value;
  const es = M.errorScaling(smooth, boxS, exactS, 12, 24, 3);
  h.near('mc: plain sampling falls as one over the square root of N (slope -0.5)', M.slope(es.ns, es.plain), -0.5, 0.12);
  h.near('mc: antithetic sampling has the same slope', M.slope(es.ns, es.anti), -0.5, 0.2);
  h.near('mc: a Halton sequence falls as one over N (slope -1)', M.slope(es.ns, es.halton), -1, 0.2);
  if (es.sobol) h.near('mc: so does a Sobol sequence', M.slope(es.ns, es.sobol), -1, 0.2);
  const cov = M.coverage(smooth, boxS, exactS, 400, 2000, 5);
  check(`mc: the 95 % error bar really covers 95 % of the time (${(100 * cov).toFixed(1)} %)`, cov > 0.93 && cov < 0.97);

  // ---- the published water-tank rows: Popoviciu's bound, and the tail each standard deviation implies
  const pop = (min, max, mean) => Math.sqrt((mean - min) * (max - mean));
  const DISP = { min: 15.912, max: 24.447, mean: 19.775, sd: 13.983, limit: 20 };
  const ROT = { min: 3.572, max: 5.6685, mean: 4.562, sd: 0.3574, limit: 5.0 };
  h.rel('mc: no distribution on the displacement range can have a standard deviation above 4.2483', pop(DISP.min, DISP.max, DISP.mean), 4.2483, 1e-4);
  h.rel('mc: the printed displacement standard deviation is 3.291 times that ceiling', DISP.sd / pop(DISP.min, DISP.max, DISP.mean), 3.291, 1e-3);
  check('mc: the rotation standard deviation sits comfortably under its own ceiling', ROT.sd < pop(ROT.min, ROT.max, ROT.mean));
  // The tail above the limit, as a 1-D integral of the normal density, for the repaired and the printed spread.
  const tail = (mean, sd, limit) => M.tanhSinh((x) => Math.exp(-0.5 * ((x - mean) / sd) ** 2) / (sd * Math.sqrt(2 * Math.PI)), limit, limit + 14 * sd).value;
  const SD = 1.4057; // read off the printed range: 8.5350 / 6.0718 expected standard deviations for 500 samples
  h.rel('mc: the repaired displacement spread puts 0.4364 above the 20 mm limit', tail(DISP.mean, SD, DISP.limit), 0.4364, 1e-3);
  h.rel('mc: the spread as printed would put 0.4936 there, far from the paper\'s own 0.41', tail(DISP.mean, DISP.sd, DISP.limit), 0.4936, 1e-3);
  h.rel('mc: the rotation row gives 0.1102 against the paper\'s 0.116', tail(ROT.mean, ROT.sd, ROT.limit), 0.1102, 1e-3);
  // The binomial standard error of a 500-run estimate: what the study could resolve at all.
  h.rel('mc: a 500-run estimate of 0.41 carries a standard error of 0.0220', Math.sqrt((0.41 * 0.59) / 500), 0.02200, 1e-3);
  check('mc: so the paper\'s 0.41 and the exact 0.4364 are within two of those standard errors',
    Math.abs(0.41 - tail(DISP.mean, SD, DISP.limit)) < 2 * Math.sqrt((0.41 * 0.59) / 500));
  check('mc: while 0.41 and the as-printed 0.4936 are more than three apart',
    Math.abs(0.41 - tail(DISP.mean, DISP.sd, DISP.limit)) > 3 * Math.sqrt((0.41 * 0.59) / 500));
  // The expected range of 500 normal samples, from the tool's own generator: the ruler used above.
  const u = M.rng(20201); let sum = 0;
  for (let k = 0; k < 1200; k++) { let mn = Infinity, mx = -Infinity; for (let i = 0; i < 500; i++) { const g = M.gauss(u); if (g < mn) mn = g; if (g > mx) mx = g; } sum += mx - mn; }
  h.near('mc: 500 standard normal samples span about 6.07 standard deviations', sum / 1200, 6.0718, 0.08);
  h.rel('mc: so the displacement standard deviation should be 1.406 mm', (DISP.max - DISP.min) / 6.0718, 1.4057, 2e-3);
  h.rel('mc: and the rotation row already agrees with that ruler to 4 %', (ROT.max - ROT.min) / ROT.sd, 6.0718, 0.04);
};
