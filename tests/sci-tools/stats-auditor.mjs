// #T1532 Stats auditor. Pinned to closed forms, not to printed decimals: Popoviciu's and the
// Bhatia-Davis bound are both exact for a two-point distribution (half the values at the minimum,
// half at the maximum, so variance = (mean - min)(max - mean) = (max - min)^2 / 4); a constant
// sample has variance 0 and CV 0; CV = SD / mean, variance = SD^2, SE = SD / sqrt(n) and
// CI = mean +- t.SE are identities, so a row built from them must pass exactly. The rounding budget
// is checked both ways: a value that fails at the printed figures but can be reconciled at the most
// generous corner must come back as 'rounding', and one that cannot must come back as 'fail'.
import { parseSummary, audit, auditText, ulpOf, compare, nForT, fmt, EXAMPLE } from '../../src/lib/sci/statsaudit.ts';
import { tInv } from '../../src/lib/sci/stats.ts';
import { fromRates } from '../../src/lib/sci/diagtest.ts';

const verdict = (text, id) => auditText(text).checks.find((c) => c.id === id);
const say = (text, id) => { const c = verdict(text, id); return [c.verdict, c.says, (c.repair || {}).text || '', c.work.join(' | '), (c.extra || []).join(' | ')].join(' ~ '); };

export default async (check, h) => {
  // ---- the printed precision of each input
  h.near('audit: ulp of 2.5 is 0.1', ulpOf('2.5'), 0.1, 1e-15);
  h.near('audit: ulp of 0.50 is 0.01', ulpOf('0.50'), 0.01, 1e-15);
  h.near('audit: ulp of 1200 is 1', ulpOf('1200'), 1, 1e-15);
  h.near('audit: ulp follows the exponent', ulpOf('6.26e2'), 1, 1e-9);
  h.near('audit: ulp follows a bigger exponent', ulpOf('6.26e4'), 100, 1e-9);
  check('audit: n is read as exact', parseSummary('n = 30').values.n.ulp === 0);

  // ---- parsing a row
  const p = parseSummary(EXAMPLE);
  check('audit: reads all eight cells of the example', ['n', 'min', 'max', 'mean', 'median', 'variance', 'sd', 'cv'].every((k) => p.values[k]) && !p.unread.length);
  h.near('audit: reads the example mean', p.values.mean.value, 4.4, 1e-12);
  h.near('audit: reads the example CV as a ratio', p.values.cv.value, 0.569, 1e-12);
  const pc = parseSummary('CV 56.9 %\nmean 4.40\nSD 2.504');
  check('audit: a CV written with a percent sign is turned into a ratio', pc.values.cv.percent === true && Math.abs(pc.values.cv.value - 0.569) < 1e-12 && Math.abs(pc.values.cv.ulp - 0.001) < 1e-12);
  const pci = parseSummary('99% CI [3.10, 5.70]');
  check('audit: reads a bracketed interval and its level', pci.ciLevel === 99 && pci.values.ciLow.value === 3.1 && pci.values.ciHigh.value === 5.7);
  check('audit: reads an interval given the wrong way round as low to high', parseSummary('95% CI 5.7 to 3.1').values.ciLow.value === 3.1);
  check('audit: a range line fills the minimum and maximum', (() => { const r = parseSummary('range 0.50 to 11.92').values; return r.min.value === 0.5 && r.max.value === 11.92; })());
  check('audit: synonyms', (() => { const v = parseSummary('average = 10\nstd dev = 2\nSEM = 0.5\nx̄ nonsense').values; return v.mean.value === 10 && v.sd.value === 2 && v.se.value === 0.5; })());
  check('audit: reads a mean +- SD line', (() => { const v = parseSummary('Mean ± SD: 51.80 ± 8.43 (n = 24)').values; return v.mean.value === 51.8 && v.sd.value === 8.43 && v.n.value === 24; })());
  check('audit: reads a mean +- SE line as a standard error, and a spelt-out SD as an SD',
    parseSummary('mean ± SEM 12.5 ± 0.62').values.se.value === 0.62 && parseSummary('mean ± standard error 9 ± 1').values.se.value === 1 && parseSummary('mean ± standard deviation: 51.80 ± 8.43').values.sd.value === 8.43);
  check('audit: abbreviations written with full stops are read', (() => { const v = parseSummary('x̄ = 12.5; s.d. = 3.1; SEM = 0.62; N = 25; 95% C.I. 11.22–13.78').values; return v.sd.value === 3.1 && v.se.value === 0.62 && v.ciLow.value === 11.22 && v.ciHigh.value === 13.78; })());
  check('audit: a pasted table row under its headings is read', (() => { const v = parseSummary('Variable  Mean  SD  Min  Max\nLead  4.40  6.26  0.50  11.92').values; return v.mean.value === 4.4 && v.sd.value === 6.26 && v.min.value === 0.5 && v.max.value === 11.92; })());
  check('audit: a tab-separated table row is read, with n exact', (() => { const v = parseSummary('Variable\tN\tMean\tSD\tCV\nLead\t30\t4.40\t6.26\t0.569').values; return v.n.value === 30 && v.n.ulp === 0 && v.cv.value === 0.569; })());
  check('audit: a line with no number is reported as unread', parseSummary('Table 3. Composite lead\nmean 4.40').unread.length === 1);

  // ---- the identities, built so that they must pass exactly
  // A two-point sample: 10 values at 2 and 10 values at 8. mean 5, population variance 9, sample
  // variance 9 * 20/19, and the Bhatia-Davis bound (5-2)(8-5) = 9 is attained exactly.
  const twoPoint = 'n = 20\nmin = 2\nmax = 8\nmean = 5\nmedian = 5\nvariance = 9\nSD = 3\nCV = 0.6';
  const tp = audit(parseSummary(twoPoint));
  check('audit: a two-point row passes every identity exactly', tp.counts.fail === 0 && tp.checks.filter((c) => c.verdict === 'pass').length === 5 && tp.checks.find((c) => c.id === 'cv').verdict === 'pass');
  const bd = verdict(twoPoint, 'bound');
  check('audit: the Bhatia-Davis bound is attained, not broken, by the two-point case', bd.verdict === 'rounding' && bd.says.includes('right on the ceiling'));
  check('audit: the two ceilings coincide when the mean is centred', bd.work.join(' ').includes('= 9, so SD ≤ 3') && bd.work.filter((w) => w.includes('9, so SD ≤ 3')).length === 2);

  // A constant sample: variance 0, CV 0, and the ceiling is 0 too.
  const flat = audit(parseSummary('n = 7\nmin = 4\nmax = 4\nmean = 4\nmedian = 4\nvariance = 0\nSD = 0\nCV = 0\nSE = 0'));
  check('audit: a constant sample has variance 0, CV 0 and no spread to bound', flat.counts.fail === 0 && flat.checks.find((c) => c.id === 'cv').verdict === 'pass' && flat.checks.find((c) => c.id === 'variance').verdict === 'pass');

  // CI = mean +- t.SE, built from the t quantile itself, so it must be exact.
  const t23 = tInv(0.975, 23);
  const ciRow = `n = 24\nmean = 50\nSD = ${24 ** 0.5}\nSE = 1\n95% CI ${50 - t23} to ${50 + t23}`;
  const ci = verdict(ciRow, 'ci');
  check('audit: an interval built from the t quantile passes exactly', ci.verdict === 'pass' && ci.says.includes('exactly mean ± t · SE'));
  check('audit: SE = SD / sqrt(n) passes exactly when built that way', verdict(ciRow, 'se').verdict === 'pass');
  check('audit: the implied n is reported from the multiplier', ci.extra.join(' ').includes('closest to n = 24'));
  h.near('audit: nForT inverts the t multiplier', nForT(t23, 95), 24, 0);
  h.near('audit: nForT at 99 % too', nForT(tInv(0.995, 11), 99), 12, 0);

  // ---- the rounding budget, both ways
  // 8.43 / 51.80 = 0.162741..., printed as 0.163: fails at the printed figures, passes at the corner.
  check('audit: a CV that only disagrees in the fourth decimal passes within rounding', verdict('mean 51.80\nSD 8.43\nCV 0.163', 'cv').verdict === 'rounding');
  // 0.165 is outside what one unit in the last place of 8.43 and 51.80 can reach.
  check('audit: a CV that misses even at the most generous corner fails', verdict('mean 51.80\nSD 8.43\nCV 0.165', 'cv').verdict === 'fail');
  check('audit: variance 71.06 against SD 8.43 passes within rounding, 71.5 does not',
    verdict('SD 8.43\nvariance 71.06', 'variance').verdict === 'rounding' && verdict('SD 8.43\nvariance 71.5', 'variance').verdict === 'fail');
  check('audit: SE 1.72 from SD 8.43 and n 24 passes within rounding, 1.80 does not',
    verdict('n 24\nSD 8.43\nSE 1.72', 'se').verdict === 'rounding' && verdict('n 24\nSD 8.43\nSE 1.80', 'se').verdict === 'fail');
  check('audit: a mean a hair outside the printed range passes within rounding',
    verdict('min 2.10\nmax 7.80\nmean 7.804', 'mean-range').verdict === 'rounding' && verdict('min 2.10\nmax 7.80\nmean 7.9', 'mean-range').verdict === 'fail');
  check('audit: compare is pass, rounding and fail in that order',
    compare({ lo: 1, hi: 1 }, { lo: 1, hi: 1 }, 1, 1) === 'pass' && compare({ lo: 0.9, hi: 1.1 }, { lo: 1.05, hi: 1.2 }, 1, 1.1) === 'rounding' && compare({ lo: 0.9, hi: 1.1 }, { lo: 2, hi: 3 }, 1, 2.5) === 'fail');

  // Shares: 3 shares at 1 dp allow 3 x 0.05 = 0.15 of residue, so 99.9 is rounding and 99.7 is not.
  const sh = (t) => verdict(t, 'shares');
  check('audit: shares summing to 99.9 at one decimal are a rounding residue', sh('Clay 41.2%\nSilt 33.5%\nSand 25.2%').verdict === 'rounding');
  check('audit: shares summing to 99.7 are outside the budget', sh('Clay 41.2%\nSilt 33.5%\nSand 25.0%').verdict === 'fail');
  h.near('audit: the budget is half a unit in the last place per share', (() => { const c = sh('a 41.2%\nb 33.5%\nc 25.0%'); return Number(/±(\d+\.?\d*)/.exec(c.work[1])[1]); })(), 0.15, 1e-9);
  check('audit: nine shares at one decimal allow a wider residue', sh('a 11.1%\nb 11.1%\nc 11.1%\nd 11.1%\ne 11.1%\nf 11.1%\ng 11.1%\nh 11.1%\ni 11.0%').verdict === 'rounding');
  check('audit: the share repair names one cell and its value', sh('a 41.2%\nb 33.5%\nc 25.0%').repair.text.includes('41.5'));
  check('audit: shares given on one line are read too', sh('shares: 41.2, 33.5, 25.2').verdict === 'rounding');
  check('audit: shares summing to exactly 100 pass outright', sh('a 40%\nb 60%').verdict === 'pass');

  // ---- the swapped-label example, with the repair it must name
  const ex = auditText(EXAMPLE);
  check('audit: the example fails exactly three checks', ex.counts.fail === 3 && ex.headline === '3 of 6 checks cannot be reconciled');
  const exCv = ex.checks.find((c) => c.id === 'cv');
  check('audit: the example CV check names the swapped labels', exCv.verdict === 'fail' && exCv.repair.key === 'sd' && exCv.repair.text === 'swap the labels: SD = 2.5 and variance = 6.26');
  check('audit: and shows that variance / mean is what matches the printed CV', exCv.extra.some((e) => e.includes('variance ÷ mean')) && exCv.extra.some((e) => e.includes('labels are swapped')));
  h.near('audit: the example repair gives the real SD', exCv.repair.value, 2.5, 1e-12);
  const exVar = ex.checks.find((c) => c.id === 'variance');
  h.near('audit: the repaired variance is SD squared', exVar.repair.value, 6.26 ** 2, 1e-12);
  const exBound = ex.checks.find((c) => c.id === 'bound');
  check('audit: the example SD breaks the spread ceiling outright', exBound.verdict === 'fail' && exBound.says.includes('impossible'));
  h.near('audit: the example ceiling is (mean - min)(max - mean)', exBound.repair.value, Math.sqrt((4.4 - 0.5) * (11.92 - 4.4)), 1e-9);
  check('audit: and the sharper ceiling is the one used', (4.4 - 0.5) * (11.92 - 4.4) < (11.92 - 0.5) ** 2 / 4 && exBound.work[0].includes('29.33'));
  check('audit: the broken ceiling inverts into a ceiling on n', exBound.extra.some((e) => /n ≤ 4$/.test(e)) && exBound.extra.some((e) => e.includes('printed n = 30 is far above')));

  // Putting the labels back the right way round makes the row consistent.
  const fixed = auditText('n = 30\nminimum 0.50\nmaximum 11.92\nmean 4.40\nmedian 4.02\nvariance 6.26\nSD 2.5\nCV 0.569');
  check('audit: swapping the two labels back clears every failure', fixed.counts.fail === 0);

  // ---- the rest of the checks
  check('audit: a mean below the minimum fails and names the cell to repair',
    verdict('min 2.10\nmax 7.80\nmean 1.5', 'mean-range').repair.label === 'minimum');
  check('audit: a median above the maximum fails', verdict('min 2.10\nmax 7.80\nmedian 9', 'median-range').verdict === 'fail');
  check('audit: with the mean outside the range the spread ceiling is not applicable',
    verdict('min 2.10\nmax 7.80\nmean 8.15\nSD 1.44', 'bound').verdict === 'na');
  check('audit: an interval not centred on the mean fails before its width is tested',
    verdict('n 24\nmean 50\nSE 1\n95% CI 44 to 52', 'ci').repair.key === 'mean');
  check('audit: n = 1 cannot carry a spread', verdict('n 1\nSD 2.4', 'n').verdict === 'fail');
  check('audit: a fractional n fails', verdict('n 24.5\nSD 2.4', 'n').verdict === 'fail');
  check('audit: a check with nothing to work on is not applicable, not a pass',
    audit(parseSummary('mean 4.40')).counts.na === 9 && audit(parseSummary('mean 4.40')).counts.fail === 0);
  check('audit: an empty row says there is nothing to check', auditText('').headline.includes('Nothing to check'));
  check('audit: every check carries an id, a name and a sentence', auditText(EXAMPLE).checks.every((c) => c.id && c.name && c.says));

  // ---- printing
  check('audit: fmt never prints floating-point noise', fmt(0.1 + 0.2) === '0.3' && fmt(0) === '0' && fmt(4.4 * 1) === '4.4');
  check('audit: fmt falls back to powers of ten when it must', fmt(1.23e-9).includes('× 10^-9') && fmt(NaN) === '—');
  // ---- A benchmark table's accuracy against its own error rates (added with the article on
  // ETASR 16879, 2026-12-07). Accuracy = q.Se + (1-q).Sp is a weighted average, so it is pinned
  // between the sensitivity and the specificity for every prevalence q, and equals the specificity
  // at q = 0 and the sensitivity at q = 1. Youden's index is Se + Sp - 1 = 1 - FPR - FNR exactly.
  const acc = (se, sp, q) => { const r = fromRates(se, sp, q, 1000); return (r.tp + r.tn) / 1000; };
  h.near('accuracy at prevalence 0 is the specificity', acc(0.939, 0.952, 0), 0.952, 1e-12);
  h.near('accuracy at prevalence 1 is the sensitivity', acc(0.939, 0.952, 1), 0.939, 1e-12);
  h.near('accuracy at a 50/50 mix is the mean of the two', acc(0.939, 0.952, 0.5), (0.939 + 0.952) / 2, 1e-12);
  check('accuracy never leaves the window between sensitivity and specificity', (() => {
    for (const [se, sp] of [[0.874, 0.913], [0.918, 0.757], [0.939, 0.952], [0.5, 1], [1, 0.01]]) {
      for (let q = 0; q <= 1.0000001; q += 0.01) {
        const a = acc(se, sp, q);
        if (a < Math.min(se, sp) - 1e-12 || a > Math.max(se, sp) + 1e-12) return false;
      }
    }
    return true;
  })());
  check("Youden's index is 1 - FPR - FNR for every pair", [[0.874, 0.913], [0.918, 0.757], [0.939, 0.952]]
    .every(([se, sp]) => Math.abs(fromRates(se, sp, 0.37, 1000).youden - (1 - (1 - sp) - (1 - se))) < 1e-12));
  // The three columns of the paper's Table IV: each printed accuracy is below the floor its own
  // false-positive and false-negative rates allow. The floor is 1 - max(FPR, FNR), exactly.
  const cols = [[12.6, 8.7, 79.4, 8.0], [8.2, 24.3, 67.4, 8.3], [6.1, 4.8, 89.2, 4.7]];
  for (const [fnr, fpr, printed, shortfall] of cols) {
    h.near(`ETASR 16879: printed accuracy ${printed} % is below its own floor`, 100 - Math.max(fnr, fpr) - printed, shortfall, 5e-14);
    h.near(`ETASR 16879: Youden J matches the printed ${printed} % to under a point`, 100 - fnr - fpr, printed, 0.75);
  }
  // The abstract's interval: half-width 2.8 points on a yes-or-no outcome at 89.2 % over n = 50
  // implies a multiplier of 2.8.sqrt(50) / (100.sqrt(p(1-p))), far below t(0.975, 49).
  const sdPct = 100 * Math.sqrt(0.892 * 0.108);
  const abstractRow = `n = 50\nmean = 89.2\nSD = ${sdPct.toFixed(2)}\n95% CI 86.4 to 92.0`;
  const abstractCi = verdict(abstractRow, 'ci');
  check('ETASR 16879: the abstract interval is centred on the mean but too narrow for n = 50', abstractCi.verdict === 'fail' && abstractCi.repair.key === 'ciHigh');
  h.near('ETASR 16879: the multiplier the interval implies', (2.8 * Math.sqrt(50)) / Number(sdPct.toFixed(2)), 0.6379, 5e-5);
  check('ETASR 16879: and t(0.975, 49) is more than three times it', tInv(0.975, 49) / ((2.8 * Math.sqrt(50)) / sdPct) > 3);
  // Turned round: the printed half-width needs n = 475 (the first n whose t.SE falls to 2.8).
  const halfOf = (n) => (tInv(0.975, n - 1) * sdPct) / Math.sqrt(n);
  check('ETASR 16879: the printed half-width is first reached at n = 475', halfOf(475) <= 2.8 && halfOf(474) > 2.8);
};
