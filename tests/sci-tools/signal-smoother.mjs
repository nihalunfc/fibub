// #T1297 Signal smoother: maths checks for the Savitzky-Golay weights, their frequency response and the
// polynomial-preserving property. Added with the 2026-12-08 research article on
// doi:10.1051/itmconf/20171101014 (Savitzky-Golay smoothing of vortex flow-meter records). Every value here
// is a closed form -- the published 5- and 7-point quadratic weight sets, the projection identity
// (sum of squared weights = central weight), the exact gains at a quarter of the sampling rate, and the
// polynomials whose nulls the two filters sit at -- never a decimal we printed.
import { sgCoeffs, savgol, movingAverage, medianFilter } from '../../src/lib/sci/signal-smoother.ts';

export default async (check, h) => {
  const c5 = sgCoeffs(5, 2), c7 = sgCoeffs(7, 2);
  // The weights as Savitzky and Golay (1964) tabulate them, and as the paper lists them.
  check('signal-smoother: 5-point quadratic weights are (-3, 12, 17, 12, -3)/35',
    c5.map((v) => Math.round(v * 35)).join(',') === '-3,12,17,12,-3' && c5.every((v, i) => Math.abs(v * 35 - [-3, 12, 17, 12, -3][i]) < 1e-12));
  check('signal-smoother: 7-point quadratic weights are (-2, 3, 6, 7, 6, 3, -2)/21',
    c7.every((v, i) => Math.abs(v * 21 - [-2, 3, 6, 7, 6, 3, -2][i]) < 1e-12));
  h.near('signal-smoother: the 5-point weights sum to 1', c5.reduce((a, b) => a + b, 0), 1, 1e-14);
  h.near('signal-smoother: the 7-point weights sum to 1', c7.reduce((a, b) => a + b, 0), 1, 1e-14);

  // A smoothing Savitzky-Golay filter is a projection, so the squared weights sum to the central weight.
  const sq = (c) => c.reduce((a, b) => a + b * b, 0);
  h.near('signal-smoother: sum of squared 5-point weights = 17/35 (the central weight)', sq(c5), 17 / 35, 1e-14);
  h.near('signal-smoother: sum of squared 7-point weights = 1/3 (the central weight)', sq(c7), 1 / 3, 1e-14);

  // Frequency response from the weights themselves.
  const H = (c, f) => { const hw = (c.length - 1) / 2; let s = 0; for (let j = 0; j < c.length; j++) s += c[j] * Math.cos(2 * Math.PI * f * (j - hw)); return s; };
  h.near('signal-smoother: 5-point gain at a quarter of the sampling rate is 23/35', H(c5, 0.25), 23 / 35, 1e-13);
  h.near('signal-smoother: 7-point gain at a quarter of the sampling rate is 1/21', H(c7, 0.25), 1 / 21, 1e-13);
  h.near('signal-smoother: both filters pass direct current unchanged', H(c5, 0) + H(c7, 0), 2, 1e-13);
  // Nulls: cos(2 pi f) is a root of 12c^2 - 24c - 23 (5 points) and 16c^3 - 12c^2 - 24c - 1 (7 points).
  const root = (g, a, b) => { for (let i = 0; i < 200; i++) { const m = (a + b) / 2; (g(a) * g(m) <= 0) ? b = m : a = m; } return (a + b) / 2; };
  const n5 = Math.cos(2 * Math.PI * root((f) => H(c5, f), 0.3, 0.45));
  const n7 = Math.cos(2 * Math.PI * root((f) => H(c7, f), 0.2, 0.3));
  h.near('signal-smoother: 5-point null solves 12c^2 - 24c - 23 = 0', 12 * n5 * n5 - 24 * n5 - 23, 0, 1e-10);
  h.near('signal-smoother: that root is 1 - sqrt(105)/6', n5, 1 - Math.sqrt(105) / 6, 1e-12);
  h.near('signal-smoother: 7-point null solves 16c^3 - 12c^2 - 24c - 1 = 0', 16 * n7 ** 3 - 12 * n7 * n7 - 24 * n7 - 1, 0, 1e-10);

  // A sampled quarter-rate sine must come out at exactly those gains in the interior.
  const N = 21, ripple = Array.from({ length: N }, (_, i) => Math.sin(Math.PI * i / 2));
  const r5 = savgol(ripple, 5, 2), r7 = savgol(ripple, 7, 2), rm = movingAverage(ripple, 5);
  h.near('signal-smoother: savgol(5, 2) leaves 23/35 of a quarter-rate sine', r5[9], 23 / 35, 1e-12);
  h.near('signal-smoother: savgol(7, 2) leaves 1/21 of a quarter-rate sine', r7[9], 1 / 21, 1e-12);
  h.near('signal-smoother: a 5-point moving average inverts it with gain -1/5', rm[9], -0.2, 1e-12);

  // Polynomial preservation: a quadratic filter reproduces any polynomial of degree 2 or less exactly,
  // at the ends as well (SciPy's mode='interp'); a plain average does not.
  const line = Array.from({ length: N }, (_, i) => 1.2 + 0.1505 * i);
  const para = Array.from({ length: N }, (_, i) => 0.5 + 0.3 * i - 0.02 * i * i);
  const worst = (a, b) => Math.max(...a.map((v, i) => Math.abs(v - b[i])));
  h.near('signal-smoother: savgol(5, 2) leaves a straight line exactly where it was', worst(savgol(line, 5, 2), line), 0, 1e-11);
  h.near('signal-smoother: savgol(7, 2) leaves a straight line exactly where it was', worst(savgol(line, 7, 2), line), 0, 1e-11);
  h.near('signal-smoother: savgol(5, 2) leaves a parabola exactly where it was', worst(savgol(para, 5, 2), para), 0, 1e-11);
  check('signal-smoother: a 5-point moving average does NOT leave a parabola alone', worst(movingAverage(para, 5), para) > 0.1);
  // A quadratic fitted over 5 points shifts by the second difference: a 5-point mean of x^2 is x^2 + 2,
  // so for -0.02 x^2 the interior shift is exactly -0.04.
  h.near('signal-smoother: the interior shift of a 5-point average on -0.02 x^2 is exactly -0.04', movingAverage(para, 5)[10] - para[10], -0.04, 1e-12);

  // A single spike is what the median filter is for.
  const spiky = Array.from({ length: N }, (_, i) => (i === 10 ? 50 : 1));
  h.near('signal-smoother: a 5-point median removes a lone spike completely', medianFilter(spiky, 5)[10], 1, 1e-14);
};
