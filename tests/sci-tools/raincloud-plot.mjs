// #T1352 Raincloud plot: the summary, the Scott/Silverman bandwidth, the kernel density and Hedges' g.
// Added 2026-12-08 with src/blog/discoveries/groundwater-descriptive-table-recovers-sample-size-and-shape.md,
// which audits Mohapatra P, Paul JC, Das DM, Sahu AP, Raul SK, Singh LK, Devi SR, Singha AK, Mohanty AK (2026),
// Front. Water 7: 1674770 (doi:10.3389/frwa.2025.1674770, CC BY 4.0): its Table 6 prints minimum, maximum,
// mean, a 95 % confidence interval, SD and CV for 19 parameters but never states n, and the interval column
// recovers n = 85.
import { summarise, sd as sdOf, mean as meanOf, median, kde, kdeBandwidth, kdeCurve, hedgesG, parseGroups } from '../../src/lib/sci/raincloud-plot.ts';
import { tInv } from '../../src/lib/sci/stats.ts';

export default async (check, h) => {
  // ---------------------------------------------------------------- the summary row
  // A symmetric arithmetic sequence has a mean and a median exactly at its centre.
  const seq = Array.from({ length: 101 }, (_, i) => i); // 0..100
  const s = summarise(seq);
  h.near('raincloud: mean of 0..100 is exactly 50', s.mean, 50, 1e-12);
  h.near('raincloud: median of 0..100 is exactly 50', s.median, 50, 1e-12);
  h.near('raincloud: quartiles of 0..100 are 25 and 75', s.q1 + s.q3, 100, 1e-9);
  check('raincloud: the quartiles bracket the median', s.q1 <= s.median && s.median <= s.q3);
  check('raincloud: min and max are the ends', s.min === 0 && s.max === 100 && s.n === 101);
  // Sample SD (ddof 1) of the integers 0..N is sqrt((N+1)(N+2)/12): for N = 100 that is sqrt(858.5).
  h.rel('raincloud: sample SD of 0..100 is sqrt(858.5)', s.sd, Math.sqrt((101 * 102) / 12), 1e-12);
  // and SEM = SD / sqrt(N+1) = sqrt((N+2)/12), which for N = 100 is sqrt(8.5)
  h.rel('raincloud: SEM of 0..100 is sqrt(8.5)', s.sem, Math.sqrt(102 / 12), 1e-12);

  // A sample rescaled to a chosen mean and SD comes back with exactly that mean and SD.
  const z = (() => { const m = meanOf(seq), d = sdOf(seq); return seq.map((v) => (v - m) / d); })();
  const scaled = z.map((v) => 823.54 + 499.82 * v);
  const sc = summarise(scaled);
  h.near('raincloud: a rescaled sample has exactly the mean it was built with', sc.mean, 823.54, 1e-9);
  h.near('raincloud: a rescaled sample has exactly the SD it was built with', sc.sd, 499.82, 1e-9);

  // ---------------------------------------------------------------- the bandwidth, as a closed form
  // scipy's gaussian_kde: Scott factor n^(-1/5), Silverman (3n/4)^(-1/5), times the sample SD (ddof 1).
  h.rel('raincloud: Scott bandwidth is n^(-1/5) x SD', kdeBandwidth(scaled, 'scott', 1), 101 ** -0.2 * sdOf(scaled), 1e-12);
  h.rel('raincloud: Silverman bandwidth is (3n/4)^(-1/5) x SD', kdeBandwidth(scaled, 'silverman', 1), ((101 * 3) / 4) ** -0.2 * sdOf(scaled), 1e-12);
  h.rel('raincloud: the bandwidth multiplier is linear', kdeBandwidth(scaled, 'scott', 2.5), 2.5 * kdeBandwidth(scaled, 'scott', 1), 1e-12);
  check('raincloud: a constant sample still gets a positive bandwidth', kdeBandwidth([7, 7, 7, 7], 'scott', 1) > 0);

  // ---------------------------------------------------------------- the density integrates to 1
  const bw = kdeBandwidth(scaled, 'scott', 1);
  const f = kde(scaled, bw);
  const lo = sc.min - 8 * bw, hi = sc.max + 8 * bw, M = 4000, step = (hi - lo) / M;
  let area = 0;
  for (let i = 0; i <= M; i++) area += (i === 0 || i === M ? 0.5 : 1) * f(lo + i * step) * step;
  h.rel('raincloud: the kernel density integrates to 1', area, 1, 1e-5);
  const curve = kdeCurve(scaled, bw, 2, 64);
  check('raincloud: the curve spans min - 2bw to max + 2bw on 64 points', curve.y.length === 64 && curve.d.length === 64
    && Math.abs(curve.y[0] - (sc.min - 2 * bw)) < 1e-9 && Math.abs(curve.y[63] - (sc.max + 2 * bw)) < 1e-9);
  check('raincloud: every density value is non-negative', curve.d.every((d) => d >= 0));

  // ---------------------------------------------------------------- Hedges' g
  // Two samples of the same size with SDs equal: g = (m2 - m1)/sd x (1 - 3/(4N - 9)).
  const a = seq, b = seq.map((v) => v + 10);
  const want = (10 / sdOf(seq)) * (1 - 3 / (4 * (a.length + b.length) - 9));
  h.rel("raincloud: Hedges' g is the corrected standardised difference", hedgesG(a, b), want, 1e-12);
  h.near("raincloud: Hedges' g of a sample against itself is 0", hedgesG(a, a), 0, 1e-12);
  check("raincloud: Hedges' g needs two values per group", !Number.isFinite(hedgesG([1], [2, 3])));

  // ---------------------------------------------------------------- the parser
  const pg = parseGroups('Wet\tDry\n1\t4\n2\t5\n3\t\n');
  check('raincloud: two named columns parse into two groups', pg.groups.length === 2 && pg.groups[0].name === 'Wet' && pg.groups[1].name === 'Dry');
  check('raincloud: a short column keeps only its own values', pg.groups[0].values.length === 3 && pg.groups[1].values.length === 2);

  // ================================================================
  // New with the groundwater article: Table 6 of Front. Water 7: 1674770.
  // name, min, max, mean, 95 % CI half-width, SD, CV.
  const T6 = [
    ['pH', 7.54, 8.51, 8.06, 0.05, 0.22, 0.03], ['EC', 287.0, 2494.0, 823.54, 107.82, 499.82, 0.61],
    ['CO3', 0.0, 90.0, 4.45, 3.58, 16.62, 3.74], ['HCO3', 55.0, 740.0, 289.6, 32.68, 151.48, 0.52],
    ['Cl', 12.0, 562.0, 95.64, 22.3, 103.39, 1.08], ['SO4', 0.0, 218.0, 41.34, 8.09, 37.52, 0.91],
    ['NO3', 0.0, 98.0, 23.41, 4.94, 22.91, 0.98], ['Ca', 14.0, 197.0, 58.79, 6.56, 30.41, 0.52],
    ['Mg', 2.0, 134.0, 33.12, 6.08, 28.18, 0.85], ['Na', 6.0, 249.0, 59.27, 9.45, 43.82, 0.74],
    ['K', 0.9, 232.4, 20.81, 9.25, 42.9, 2.06], ['F', 0.05, 2.44, 0.45, 0.08, 0.39, 0.86],
    ['SAR', 0.22, 3.97, 1.48, 0.18, 0.82, 0.55], ['RSC', -12.58, 4.7, -0.77, 0.55, 2.54, -3.31],
    ['%Na', 8.65, 53.63, 28.03, 2.0, 9.28, 0.33], ['KR', 0.12, 1.71, 0.63, 0.07, 0.32, 0.51],
    ['MH', 3.85, 90.54, 32.49, 3.69, 17.11, 0.53], ['SSP', 10.91, 63.11, 36.58, 2.46, 11.42, 0.31],
    ['PI', 20.0, 78.14, 49.63, 2.28, 10.58, 0.21],
  ];
  const ulp = (x) => { const m = /\.(\d+)$/.exec(String(x)); return m ? 10 ** -m[1].length : 1; };
  const halfWidth = (n, sd) => tInv(0.975, n - 1) * sd / Math.sqrt(n);
  const hits = (n) => T6.filter((r) => Math.abs(halfWidth(n, r[5]) - r[4]) <= ulp(r[4]) / 2 + 1e-12).length;
  check('raincloud/groundwater: n = 85 reproduces 17 of the 19 printed intervals', hits(85) === 17);
  check('raincloud/groundwater: no neighbouring n gets past 6 of 19', [82, 83, 84, 86, 87, 88].every((n) => hits(n) <= 6));
  check('raincloud/groundwater: the 50 wells the text names reproduce none of the 19', hits(50) === 0);
  // every interval at n = 50 is wider than printed, by 25 to 39 per cent
  const wider = T6.map((r) => halfWidth(50, r[5]) / r[4] - 1);
  check('raincloud/groundwater: every n = 50 interval is wider than printed', wider.every((w) => w > 0.24 && w < 0.40));

  // the coefficient-of-variation column is SD / mean in all 19 rows, including the negative one
  check('raincloud/groundwater: all 19 printed CVs are SD / mean', T6.every((r) => Math.abs(r[5] / r[3] - r[6]) <= 0.013));
  h.near('raincloud/groundwater: the RSC row CV is negative because its mean is', 2.54 / -0.77, -3.2987, 5e-4);

  // Bhatia-Davis: variance <= (mean - min)(max - mean). Carbonate is the tightest, at 73 % of its ceiling.
  const bd = T6.map((r) => r[5] ** 2 / ((r[3] - r[1]) * (r[2] - r[3])));
  check('raincloud/groundwater: all 19 rows satisfy Bhatia-Davis', bd.every((x) => x <= 1));
  h.near('raincloud/groundwater: carbonate sits at 0.726 of its Bhatia-Davis ceiling', bd[2], 0.7256, 5e-4);
  check('raincloud/groundwater: carbonate and potassium are the only rows above 0.4 of the ceiling',
    bd.filter((x) => x > 0.4).length === 2 && bd[2] > 0.4 && bd[10] > 0.4);
  // Popoviciu is the weaker bound: for carbonate SD <= 45 against Bhatia-Davis's 19.51
  h.near('raincloud/groundwater: the Bhatia-Davis SD ceiling for carbonate is 19.51', Math.sqrt((4.45 - 0) * (90 - 4.45)), 19.5115, 5e-4);
  h.near('raincloud/groundwater: the Popoviciu SD ceiling for carbonate is 45', (90 - 0) / 2, 45, 1e-12);

  // the unit question: RSC = (CO3 + HCO3) - (Ca + Mg) is LINEAR, so it must hold on the printed means.
  const EQ = { CO3: 30.0, HCO3: 61.02, Ca: 20.04, Mg: 12.15 };
  const mg = (k) => T6.find((r) => r[0] === k)[3] / EQ[k];
  const rscFromMg = mg('CO3') + mg('HCO3') - mg('Ca') - mg('Mg');
  h.near('raincloud/groundwater: reading the ions as mg/L gives RSC -0.765 against a printed -0.77', rscFromMg, -0.7652, 5e-4);
  const rscFromMeq = 4.45 + 289.6 - 58.79 - 33.12;
  check('raincloud/groundwater: reading the ions as meq/L gives +202, so the footnote is wrong', rscFromMeq > 200 && rscFromMeq < 203);

  // the standardised extremes: a symmetric sample of 85 sits at 2.52 on both arms
  const pp = Array.from({ length: 85 }, (_, i) => (i + 0.5) / 85);
  const erf = (x) => { const t = 1 / (1 + 0.5 * Math.abs(x)); const y = 1 - t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))); return x >= 0 ? y : -y; };
  const qnorm = (p) => { let a = -9, b2 = 9; for (let i = 0; i < 120; i++) { const m = (a + b2) / 2; 0.5 * (1 + erf(m / Math.SQRT2)) < p ? (a = m) : (b2 = m); } return (a + b2) / 2; };
  const zs = (() => { const v = pp.map(qnorm), m = meanOf(v), d = sdOf(v); return v.map((x) => (x - m) / d); })();
  h.near('raincloud/groundwater: a symmetric sample of 85 reaches 2.523 SDs each way', Math.max(...zs), 2.5233, 5e-4);
  check('raincloud/groundwater: it is symmetric to the last digit', Math.abs(Math.max(...zs) + Math.min(...zs)) < 1e-9);
  h.near('raincloud/groundwater: its median is 0', median(zs), 0, 1e-6);
  // 14 of the 19 rows have a short left arm and a long right one
  const zmin = (r) => (r[1] - r[3]) / r[5], zmax = (r) => (r[2] - r[3]) / r[5];
  // Right-skewed means a long arm clear of the symmetric 2.52 (beyond 2.9 SDs) and a short arm well
  // inside it (within 2.0 SDs). That criterion picks out exactly the fourteen rows the article names.
  const right = T6.filter((r) => zmax(r) > 2.9 && -zmin(r) < 2.0);
  check('raincloud/groundwater: 14 of the 19 rows are right-skewed from the extremes alone', right.length === 14);
  check('raincloud/groundwater: the right-skewed fourteen are the ions, EC and four indices',
    right.map((r) => r[0]).join(',') === 'EC,CO3,HCO3,Cl,SO4,NO3,Ca,Mg,Na,K,F,SAR,KR,MH');
  const symmetric = T6.filter((r) => zmax(r) <= 2.9 && -zmin(r) <= 2.9);
  check('raincloud/groundwater: four rows are symmetric, and RSC is in neither group',
    symmetric.map((r) => r[0]).join(',') === 'pH,%Na,SSP,PI' && zmin(T6[13]) < -4 && zmax(T6[13]) < 2.9);
  check('raincloud/groundwater: RSC is the one row with the long arm on the left', zmin(T6[13]) < -4 && zmax(T6[13]) < 2.5233);
  h.near('raincloud/groundwater: the RSC minimum sits 4.65 SDs below its mean', zmin(T6[13]), -4.6496, 5e-4);
};
