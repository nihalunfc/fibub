// #T1343 Missing data: the missingness report, the pattern partition and Little's MCAR test.
// Added 2026-12-08 with src/blog/discoveries/missing-data-extent-does-not-fix-complete-case-retention.md,
// which audits Liu Y, Yang M, Liao Y, Hu Z (2026), Front. Endocrinol. 17: 1649881
// (doi:10.3389/fendo.2026.1649881, CC BY 4.0): 88 observational studies, of which only 20 said how much
// data were missing, at a mean of 9.1 % (range 1.23 to 38.1).
import { report, makeMissing, littleMcar, DEFAULT_CODES, asNum } from '../../src/lib/sci/missing-data.ts';

export default async (check, h) => {
  const isMiss = makeMissing([], true);

  // ---------------------------------------------------------------- makeMissing only treats what it is given
  check('missing-data: a blank cell is missing', isMiss('') && isMiss('   '));
  check('missing-data: a value is not missing', !isMiss('0') && !isMiss('1') && !isMiss('NA'));
  const withCodes = makeMissing(['NA', '-99'], true);
  check('missing-data: the codes it is given are missing', withCodes('NA') && withCodes('-99') && withCodes(''));
  check('missing-data: and nothing else is', !withCodes('N/A') && !withCodes('-9') && !withCodes('0'));
  check('missing-data: blanks can be excluded', !makeMissing(['NA'], false)('') && makeMissing(['NA'], false)('NA'));
  check('missing-data: the default codes include the usual suspects', DEFAULT_CODES.includes('NA') && DEFAULT_CODES.includes('-999'));
  check('missing-data: asNum reads a number and refuses a word', asNum(' 2.5 ') === 2.5 && Number.isNaN(asNum('x')));

  // ---------------------------------------------------------------- report() counts what it says it counts
  const head = ['a', 'b', 'c'];
  const body = [['1', '2', '3'], ['', '2', '3'], ['1', '', ''], ['', '', ''], ['1', '2', '3']];
  const r = report(head, body, isMiss);
  check('missing-data: the row and cell totals are right', r.rows === 5 && r.cells === 15 && r.missingCells === 6);
  check('missing-data: complete rows are the rows with no gap', r.complete === 2);
  check('missing-data: per-column missing counts', r.cols.map((c) => c.missing).join(',') === '2,2,2');
  check('missing-data: per-column percentages are out of the rows', r.cols.every((c) => Math.abs(c.pct - 40) < 1e-9));
  check('missing-data: per-row missing counts', r.rowMissing.join(',') === '0,1,2,3,0');
  const patTotal = r.patterns.reduce((s, p) => s + p.count, 0);
  check('missing-data: the patterns partition the rows exactly', patTotal === r.rows);
  check('missing-data: each pattern has one flag per column', r.patterns.every((p) => p.mask.length === head.length));
  check('missing-data: four distinct patterns here', r.patterns.length === 4);
  const noGaps = report(head, [['1', '2', '3'], ['4', '5', '6']], isMiss);
  check('missing-data: a full table has no gaps and one pattern', noGaps.missingCells === 0 && noGaps.complete === 2 && noGaps.patterns.length === 1);

  // ================================================================
  // New with the article: 9.1 % of cells missing does not fix complete-case retention.
  const ROWS = 1000, FRAC = 0.091;
  /** k columns, ROWS rows, exactly round(FRAC x ROWS x k) blanks, placed one of two ways. */
  function build(k, mode) {
    const h2 = Array.from({ length: k }, (_, j) => `v${j + 1}`);
    const b2 = Array.from({ length: ROWS }, () => Array.from({ length: k }, () => '1'));
    let gaps = Math.round(FRAC * ROWS * k);
    if (mode === 'packed') { for (let i = 0; gaps > 0 && i < ROWS; i++) for (let j = 0; j < k && gaps > 0; j++, gaps--) b2[i][j] = ''; }
    else { for (let i = 0; gaps > 0 && i < ROWS * k; i++, gaps--) b2[i % ROWS][(Math.floor(i / ROWS) + (i % ROWS)) % k] = ''; }
    return report(h2, b2, isMiss);
  }
  for (const k of [2, 3, 4, 5, 6, 8, 10, 11, 12]) {
    const packed = build(k, 'packed'), spread = build(k, 'spread');
    const want = Math.round(FRAC * ROWS * k);
    // both tables hold exactly the same amount of missing data
    check(`missing-data/9.1 %: at k = ${k} both tables hold exactly ${want} blank cells`,
      packed.missingCells === want && spread.missingCells === want);
    h.near(`missing-data/9.1 %: at k = ${k} both are 9.1 % of cells`, (100 * packed.missingCells) / packed.cells, 9.1, 1e-9);
    // closed forms: packed spoils 9.1 % of rows whatever k is; spread spoils 9.1 k of them
    h.near(`missing-data/9.1 %: packed keeps exactly 1 - 0.091 of the rows at k = ${k}`,
      packed.complete / ROWS, 1 - FRAC, 1 / ROWS);
    h.near(`missing-data/9.1 %: spread keeps exactly 1 - 0.091 k of the rows at k = ${k}`,
      spread.complete / ROWS, Math.max(0, 1 - FRAC * k), 1 / ROWS);
  }
  const p10 = build(10, 'packed'), s10 = build(10, 'spread');
  check('missing-data/9.1 %: at ten columns, 909 complete rows packed and 90 spread', p10.complete === 909 && s10.complete === 90);
  h.near('missing-data/9.1 %: a span of 81.9 points on identical missingness', (100 * (p10.complete - s10.complete)) / ROWS, 81.9, 1e-9);
  check('missing-data/9.1 %: packed makes 2 patterns, spread makes 11', p10.patterns.length === 2 && s10.patterns.length === 11);
  check('missing-data/9.1 %: spread reaches zero complete rows at eleven columns', build(11, 'spread').complete === 0);

  // ---------------------------------------------------------------- Little's test on the same two tables
  const asNums = (k, mode) => {
    const b2 = Array.from({ length: ROWS }, () => Array.from({ length: k }, () => '1'));
    let gaps = Math.round(FRAC * ROWS * k);
    if (mode === 'packed') { for (let i = 0; gaps > 0 && i < ROWS; i++) for (let j = 0; j < k && gaps > 0; j++, gaps--) b2[i][j] = ''; }
    else { for (let i = 0; gaps > 0 && i < ROWS * k; i++, gaps--) b2[i % ROWS][(Math.floor(i / ROWS) + (i % ROWS)) % k] = ''; }
    return b2.map((row, i) => row.map((v, j) => (v === '' ? NaN : Math.cos((Math.PI * (j + 1) * (i + 0.5)) / ROWS))));
  };
  const mPacked = littleMcar(asNums(10, 'packed'));
  check("missing-data/9.1 %: Little's test has nothing to test when whole rows are blank", 'error' in mPacked);
  const mSpread = littleMcar(asNums(10, 'spread'));
  check("missing-data/9.1 %: Little's test runs and converges on the spread table", !('error' in mSpread) && mSpread.converged === true);
  h.near("missing-data/9.1 %: its chi-squared is 764.01", mSpread.chi2, 764.0063, 5e-3);
  check("missing-data/9.1 %: on 90 degrees of freedom, 11 patterns, 10 columns, 1000 rows",
    mSpread.df === 90 && mSpread.patterns === 11 && mSpread.vars === 10 && mSpread.n === ROWS);
  check("missing-data/9.1 %: and it rejects completely-at-random", mSpread.p < 1e-50);

  // ================================================================
  // The review's own arithmetic. label, numerator, printed percentage, the base the paper states.
  const CELLS = [[20, 22.7, 88], [23, 26.1, 88], [65, 73.9, 88], [3, 3.4, 88], [20, 87.0, 23], [12, 52.2, 23],
    [15, 65.2, 23], [14, 93.3, 15], [1, 6.7, 15], [1, 4.4, 23], [1, 1.1, 88], [15, 75.0, 20]];
  const round1 = (x) => Math.round(x * 10) / 10;
  const matches = CELLS.filter(([n, pct, d]) => round1((100 * n) / d) === pct);
  check('review: eleven of the twelve printed rates recompute from the base the paper states', matches.length === 11);
  check('review: the one that does not is the 4.4 per cent sensitivity-analysis figure',
    CELLS.filter(([n, pct, d]) => round1((100 * n) / d) !== pct).map(([n, pct, d]) => `${n}/${d}=${pct}`).join() === '1/23=4.4');
  h.near('review: 1 of 23 is 4.3478 per cent, which rounds to 4.3', round1(100 / 23), 4.3, 1e-12);
  // no whole-number base from 1 to 88 gives 4.4 per cent with a numerator of 1
  const bases44 = [];
  for (let d = 1; d <= 88; d++) if (round1(100 / d) === 4.4) bases44.push(d);
  check('review: no base from 1 to 88 rounds 1/d to 4.4 per cent', bases44.length === 0);
  // the partitions all close
  check('review: 23 acknowledged + 65 unmentioned = 88 included', 23 + 65 === 88);
  check('review: 20 quantified + 3 unclear = 23 acknowledged', 20 + 3 === 23);
  check('review: 14 complete-case + 1 multiple imputation = 15 with a method', 14 + 1 === 15);
  check('review: the three reporting categories cover all 88', 20 + 65 + 3 === 88);
  // one study, two bases
  h.near('review: the two printed sensitivity rates differ 4.00-fold', 4.4 / 1.1, 4, 1e-12);
  h.near('review: where the two bases differ 3.83-fold', 88 / 23, 3.8261, 5e-4);
  h.near('review: 15 of 23 is 65.22 per cent', (100 * 15) / 23, 65.2174, 5e-4);
  h.near('review: and 15 of 20 is exactly 75', (100 * 15) / 20, 75, 1e-12);

  // the extent of missingness: three printed numbers and an n
  const EX = { n: 20, mean: 9.1, min: 1.23, max: 38.1 }, SUM = EX.n * EX.mean;
  h.near('review: the twenty percentages must sum to 182.0', SUM, 182, 1e-9);
  h.near('review: the other nineteen average 7.574 per cent', (SUM - EX.max) / 19, 7.5737, 5e-4);
  h.near('review: the Bhatia-Davis SD ceiling is 15.107',
    Math.sqrt((EX.mean - EX.min) * (EX.max - EX.mean)), 15.1073, 5e-4);
  h.near('review: the Popoviciu SD ceiling is the looser 18.435', (EX.max - EX.min) / 2, 18.435, 5e-4);
  const kMax = (t) => Math.min(EX.n, Math.floor((SUM - EX.n * EX.min) / (t - EX.min) + 1e-9));
  check('review: at most 8 of the 20 studies could be at or above 20 per cent missing', kMax(20) === 8);
  check('review: at most 5 at or above 30 per cent, and at most 17 at or above 10', kMax(30) === 5 && kMax(10) === 17);
  check('review: the bound is non-increasing in the threshold',
    [10, 12, 15, 18, 20, 25, 30, 35].every((t, i, a) => i === 0 || kMax(t) <= kMax(a[i - 1])));
};
