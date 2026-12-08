// #T1532 Stats auditor: are the numbers in a printed summary row consistent with one another?
// Pure arithmetic, no DOM. Every check is run twice: once on the printed values as they stand, and
// once over the rounding budget (one unit in the last printed place of each input, propagated as an
// interval), so a mismatch in the fourth decimal is reported as "passes within rounding" instead of
// a failure. Where a check fails even at the most generous corner, the tool names the single value
// that would have to change and what it would have to be.
import { tInv } from './stats.ts';

export type StatKey = 'n' | 'mean' | 'min' | 'max' | 'sd' | 'variance' | 'median' | 'cv' | 'se' | 'ciLow' | 'ciHigh';

/** A number read from the pasted text, with the precision it was printed at. */
export type Value = {
  key: StatKey;
  /** The number as printed (a CV printed as a percentage is converted to a ratio). */
  value: number;
  /** One unit in the last printed place of `value`. 0 when the value is exact (a count). */
  ulp: number;
  /** The text it was read from. */
  text: string;
  /** Set on cv when it was read as a percentage. */
  percent?: boolean;
};

export type Share = { label: string; value: number; ulp: number; dp: number };

export type Parsed = {
  values: Partial<Record<StatKey, Value>>;
  shares: Share[];
  /** Confidence level in percent, from "95% CI" and the like. */
  ciLevel: number;
  /** Lines that held no number we recognised. */
  unread: string[];
};

export type Verdict = 'pass' | 'rounding' | 'fail' | 'na';

export type Repair = { key: StatKey | 'share' | 'n'; label: string; value: number; text: string };

export type Check = {
  id: string;
  name: string;
  verdict: Verdict;
  /** The arithmetic, written out. */
  work: string[];
  /** The plain-language result. */
  says: string;
  /** The single-cell repair, when something fails. */
  repair?: Repair;
  /** Further findings worth printing (a ceiling on n, a swapped label, the implied t). */
  extra?: string[];
};

export type Audit = { checks: Check[]; counts: Record<Verdict, number>; headline: string };

// ---------------------------------------------------------------- numbers and printing

/** Significant-figure formatting that never prints 4.400000000000001. */
export function fmt(x: number, sig = 4): string {
  if (!Number.isFinite(x)) return '—';
  if (x === 0) return '0';
  const a = Math.abs(x);
  if (a >= 1e7 || a < 1e-5) return x.toExponential(Math.max(1, sig - 1)).replace('e', ' × 10^').replace('+', '');
  const places = Math.max(0, sig - 1 - Math.floor(Math.log10(a)));
  return String(Number(x.toFixed(Math.min(20, places))));
}

/** One unit in the last printed place of a decimal string, exponent included. 0 means "exact". */
export function ulpOf(text: string): number {
  const t = text.replace(/[\s,_]/g, '').replace(/[−–—]/g, '-').replace(/%$/, '');
  const m = /^[-+]?(\d*)(?:\.(\d*))?(?:[eE]([-+]?\d+))?$/.exec(t);
  if (!m) return 0;
  const dp = (m[2] || '').length;
  const exp = m[3] ? Number(m[3]) : 0;
  return 10 ** (exp - dp);
}

const NUM = String.raw`[-+−]?\d{1,3}(?:,\d{3})+(?:\.\d+)?|[-+−]?\d*\.?\d+(?:[eE][-+]?\d+)?`;
const numOf = (s: string) => Number(s.replace(/,/g, '').replace(/[−–—]/g, '-'));

// ---------------------------------------------------------------- parsing a summary row

const LABELS: { key: StatKey; pat: string }[] = [
  { key: 'n', pat: String.raw`sample\s*size|number\s+of\s+samples|no\.?\s*of\s*samples|count|\bn\b` },
  { key: 'mean', pat: String.raw`arithmetic\s+mean|mean|average|\bavg\b|x̄|x-?bar` },
  { key: 'min', pat: String.raw`minimum|\bmin\b|lowest|smallest` },
  { key: 'max', pat: String.raw`maximum|\bmax\b|highest|largest` },
  { key: 'median', pat: String.raw`median` },
  { key: 'variance', pat: String.raw`variance|\bvar\b|s\s*(?:\^\s*2|²)|σ\s*(?:\^\s*2|²)` },
  { key: 'se', pat: String.raw`standard\s+error(?:\s+of\s+the\s+mean)?|std\.?\s*err(?:or)?|\bsem\b|\bs\.?e\.?(?![A-Za-z])` },
  { key: 'sd', pat: String.raw`standard\s+deviation|std\.?\s*dev(?:iation)?|\bstdev\b|\bs\.?d\.?(?![A-Za-z])|\bσ\b` },
  { key: 'cv', pat: String.raw`coefficient\s+of\s+variation|relative\s+standard\s+deviation|\brsd\b|\bc\.?v\.?(?![A-Za-z])` },
];
const CI = String.raw`confidence\s+interval|conf\.?\s*int\.?|\bc\.?i\.?(?![A-Za-z])`;

/** Split a pasted table row into cells: tabs, two or more spaces, commas or semicolons. */
const splitCells = (line: string): string[] => {
  const wide = line.trim().split(/\t|\s{2,}|\s*[;,|]\s*/).filter((c) => c !== '');
  if (wide.length >= 3) return wide;
  const thin = line.trim().split(/\s+/).filter((c) => c !== '');
  return thin.length > wide.length ? thin : wide;
};

/** The statistic a column heading names, or null. */
const labelFor = (cell: string): StatKey | null => {
  const t = cell.trim().replace(/[()\[\]]/g, '');
  if (!t) return null;
  for (const { key, pat } of LABELS) if (new RegExp(`^(?:${pat})$`, 'i').test(t)) return key;
  return null;
};

/**
 * Read a pasted summary row. Keys may be separated by commas, semicolons or newlines, written as
 * `mean = 4.40`, `mean: 4.40` or `mean 4.40`. A confidence interval may be `95% CI 3.1 to 5.7`,
 * `[3.1, 5.7]` or `3.1–5.7`. Lines like `Clay 41.2%` become shares for the percentage check.
 */
export function parseSummary(text: string): Parsed {
  const values: Partial<Record<StatKey, Value>> = {};
  const shares: Share[] = [];
  const unread: string[] = [];
  let ciLevel = 95;

  const level = /(\d{2}(?:\.\d+)?)\s*%\s*(?:two[- ]sided\s*)?(?:ci|c\.i\.|confidence)/i.exec(text);
  if (level) ciLevel = Number(level[1]);

  const lines = text.split(/\r?\n/);
  // A header row of column names over a row of numbers, as a table pasted out of a PDF.
  for (let i = 0; i < lines.length - 1; i++) {
    const head = splitCells(lines[i]);
    if (head.length < 3 || /\d/.test(lines[i])) continue;
    const keys = head.map(labelFor);
    if (keys.filter(Boolean).length < 2) continue;
    const cells = splitCells(lines[i + 1]);
    if (cells.length !== head.length) continue;
    let took = 0;
    keys.forEach((key, j) => {
      if (!key || values[key]) return;
      const t = cells[j].trim();
      if (!new RegExp(`^(?:${NUM})$`).test(t)) return;
      values[key] = { key, value: numOf(t), ulp: key === 'n' ? 0 : ulpOf(t), text: t };
      took++;
    });
    if (took >= 2) { lines[i] = ''; lines[i + 1] = ''; }
  }

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    let used = false;

    // "Mean ± SD: 51.80 ± 8.43" and its SE form.
    const pm = new RegExp(String.raw`(?:mean|average|x̄)\s*(?:±|\+\/-)\s*(sd|s\.?d\.?|standard\s+deviation|sem|s\.?e\.?m?|standard\s+error)\s*[:=]?\s*(${NUM})\s*(?:±|\+\/-)\s*(${NUM})`, 'i').exec(line);
    if (pm) {
      const spread: StatKey = /^(?:sem|s\.?e\.?m?|standard\s+error)$/i.test(pm[1].trim()) ? 'se' : 'sd';
      if (!values.mean) values.mean = { key: 'mean', value: numOf(pm[2]), ulp: ulpOf(pm[2]), text: pm[2] };
      if (!values[spread]) values[spread] = { key: spread, value: numOf(pm[3]), ulp: ulpOf(pm[3]), text: pm[3] };
      used = true;
    }

    // A confidence interval: a label then two numbers, or a bracketed pair.
    const ciRe = new RegExp(String.raw`(?:${CI})\s*(?:\(?\d{2}(?:\.\d+)?\s*%\)?)?\s*[:=]?\s*[\[(]?\s*(${NUM})\s*(?:to|–|—|-|,|;|\.\.)\s*(${NUM})\s*[\])]?`, 'i');
    const ci = ciRe.exec(line);
    if (ci && !values.ciLow) {
      const a = { v: numOf(ci[1]), t: ci[1] }, b = { v: numOf(ci[2]), t: ci[2] };
      const [lo, hi] = a.v <= b.v ? [a, b] : [b, a];
      values.ciLow = { key: 'ciLow', value: lo.v, ulp: ulpOf(lo.t), text: lo.t };
      values.ciHigh = { key: 'ciHigh', value: hi.v, ulp: ulpOf(hi.t), text: hi.t };
      used = true;
    }

    // A range written as "range 0.50 to 11.92" fills min and max.
    const rg = new RegExp(String.raw`\brange\b\s*[:=]?\s*(${NUM})\s*(?:to|–|—|-|,|;)\s*(${NUM})`, 'i').exec(line);
    if (rg) {
      const a = numOf(rg[1]), b = numOf(rg[2]);
      const [lo, hi] = a <= b ? [rg[1], rg[2]] : [rg[2], rg[1]];
      if (!values.min) values.min = { key: 'min', value: numOf(lo), ulp: ulpOf(lo), text: lo };
      if (!values.max) values.max = { key: 'max', value: numOf(hi), ulp: ulpOf(hi), text: hi };
      used = true;
    }

    // Named single values, each label scanned across the whole line.
    for (const { key, pat } of LABELS) {
      if (values[key]) continue;
      const re = new RegExp(String.raw`(?:^|[^A-Za-z0-9.])(?:${pat})\s*[:=]?\s*(${NUM})\s*(%?)`, 'i');
      const m = re.exec(line);
      if (!m) continue;
      const v = numOf(m[1]);
      if (!Number.isFinite(v)) continue;
      const val: Value = { key, value: v, ulp: ulpOf(m[1]), text: m[1] };
      if (key === 'n') val.ulp = 0;
      if (key === 'cv') {
        const asPercent = m[2] === '%' || /cv\s*%|\(%\)|percent/i.test(line) || Math.abs(v) > 5;
        if (asPercent) { val.percent = true; val.value = v / 100; val.ulp = val.ulp / 100; }
      }
      values[key] = val;
      used = true;
    }

    // A list of shares: "shares: 41.2, 33.5, 25.1" or "Clay 41.2 %".
    const sl = /^\s*(?:shares?|percentages?|percent|proportions?|composition)\s*[:=]\s*(.+)$/i.exec(line);
    if (sl) {
      const nums = sl[1].match(new RegExp(NUM, 'g')) || [];
      for (const t of nums) shares.push({ label: `Share ${shares.length + 1}`, value: numOf(t), ulp: ulpOf(t), dp: dpOf(t) });
      used = true;
    } else {
      const pc = new RegExp(String.raw`^(.*?)[\s:=]*(${NUM})\s*%\s*$`).exec(line);
      if (pc && !used) {
        shares.push({ label: pc[1].trim() || `Share ${shares.length + 1}`, value: numOf(pc[2]), ulp: ulpOf(pc[2]), dp: dpOf(pc[2]) });
        used = true;
      }
    }
    if (!used) unread.push(line);
  }
  return { values, shares, ciLevel, unread };
}

const dpOf = (t: string) => { const m = /\.(\d+)/.exec(t.replace(/[\s,_]/g, '')); return m ? m[1].length : 0; };

// ---------------------------------------------------------------- interval arithmetic

export type Iv = { lo: number; hi: number };
const iv = (v: Value | undefined): Iv | null => (v ? { lo: v.value - v.ulp / 2, hi: v.value + v.ulp / 2 } : null);
const exact = (x: number): Iv => ({ lo: x, hi: x });
const ivMul = (a: Iv, b: Iv): Iv => { const p = [a.lo * b.lo, a.lo * b.hi, a.hi * b.lo, a.hi * b.hi]; return { lo: Math.min(...p), hi: Math.max(...p) }; };
const ivDiv = (a: Iv, b: Iv): Iv | null => (b.lo <= 0 && b.hi >= 0 ? null : ivMul(a, { lo: 1 / b.hi, hi: 1 / b.lo }));
const ivSub = (a: Iv, b: Iv): Iv => ({ lo: a.lo - b.hi, hi: a.hi - b.lo });
const ivAdd = (a: Iv, b: Iv): Iv => ({ lo: a.lo + b.lo, hi: a.hi + b.hi });
const ivSqr = (a: Iv): Iv => { const l = Math.abs(a.lo), h = Math.abs(a.hi); const far = Math.max(l, h) ** 2; const near = a.lo <= 0 && a.hi >= 0 ? 0 : Math.min(l, h) ** 2; return { lo: near, hi: far }; };
const ivSqrt = (a: Iv): Iv | null => (a.hi < 0 ? null : { lo: Math.sqrt(Math.max(0, a.lo)), hi: Math.sqrt(a.hi) });
const overlap = (a: Iv, b: Iv) => a.lo <= b.hi + 1e-12 && b.lo <= a.hi + 1e-12;
/** Half the printed width of each side, used as the tie-break for "agrees as printed". */
const tight = (x: number, y: number) => Math.abs(x - y) <= 1e-9 * Math.max(1, Math.abs(x), Math.abs(y));

/**
 * Compare a computed quantity with a printed one. `pass` when the two agree at full precision,
 * `rounding` when they only agree once each input is allowed one unit in its last printed place,
 * `fail` when even the most generous corner cannot reconcile them.
 */
export function compare(got: Iv, want: Iv, gotCentre: number, wantCentre: number): Verdict {
  if (tight(gotCentre, wantCentre)) return 'pass';
  return overlap(got, want) ? 'rounding' : 'fail';
}

const budget = (a: Iv, b: Iv) => `rounding budget: ${fmt(a.lo)} to ${fmt(a.hi)} against ${fmt(b.lo)} to ${fmt(b.hi)}`;
const gapOf = (got: Iv, want: Iv) => (got.lo > want.hi ? got.lo - want.hi : want.lo - got.hi);

// ---------------------------------------------------------------- the checks

const NA = (id: string, name: string, says: string): Check => ({ id, name, verdict: 'na', work: [], says });

/** CV = SD ÷ mean, with a look for swapped "variance" and "standard deviation" labels. */
function cvCheck(v: Partial<Record<StatKey, Value>>): Check {
  const { cv, sd, mean, variance } = v;
  if (!cv || !mean) return NA('cv', 'Coefficient of variation', 'Needs a CV and a mean.');
  if (!sd) return NA('cv', 'Coefficient of variation', 'Needs a standard deviation as well as the CV and mean.');
  const unit = cv.percent ? ' (read as a percentage)' : '';
  const got = ivDiv(iv(sd)!, iv(mean)!), want = iv(cv)!;
  const centre = sd.value / mean.value;
  const work = [`CV = SD ÷ mean = ${fmt(sd.value)} ÷ ${fmt(mean.value)} = ${fmt(centre)}`, `printed CV = ${fmt(cv.value)}${unit}`];
  if (!got) return { id: 'cv', name: 'Coefficient of variation', verdict: 'na', work, says: 'The mean straddles zero, so a CV has no meaning.' };
  work.push(budget(got, want));
  const verdict = compare(got, want, centre, cv.value);
  const check: Check = { id: 'cv', name: 'Coefficient of variation', verdict, work, says: '' };

  if (verdict === 'fail') {
    check.says = `SD ÷ mean is ${fmt(centre)}, not the printed ${fmt(cv.value)}. The three cells over-determine one another, so one of them is wrong.`;
    check.repair = { key: 'cv', label: 'CV', value: centre, text: `CV = ${fmt(centre)}${cv.percent ? ` (${fmt(centre * 100)} %)` : ''}, if the mean and SD are right` };
    check.extra = [];
    // The classic slip: the "variance" cell holds the SD and the "SD" cell holds the variance.
    if (variance) {
      const altCentre = variance.value / mean.value;
      const alt = ivDiv(iv(variance)!, iv(mean)!);
      const sq = ivSqr(iv(variance)!);
      const labelsSwapped = alt && overlap(alt, want) && overlap(sq, iv(sd)!);
      if (alt) check.extra.push(`variance ÷ mean = ${fmt(variance.value)} ÷ ${fmt(mean.value)} = ${fmt(altCentre)}, which does match the printed CV`);
      if (labelsSwapped) {
        check.extra.push(`and √${fmt(sd.value)} = ${fmt(Math.sqrt(Math.max(0, sd.value)))}, which rounds to the ${fmt(variance.value)} printed as the variance: the "variance" and "standard deviation" labels are swapped`);
        check.repair = { key: 'sd', label: 'SD', value: variance.value, text: `swap the labels: SD = ${fmt(variance.value)} and variance = ${fmt(sd.value)}` };
      }
    }
    if (!check.extra.length) delete check.extra;
  } else if (verdict === 'rounding') {
    check.says = `SD ÷ mean is ${fmt(centre)} against a printed ${fmt(cv.value)}: a difference of ${fmt(Math.abs(centre - cv.value))}, which the printed figures allow. Passes within rounding.`;
  } else {
    check.says = `SD ÷ mean is exactly the printed CV.`;
  }
  return check;
}

/** variance = SD². */
function varianceCheck(v: Partial<Record<StatKey, Value>>): Check {
  const { sd, variance } = v;
  if (!sd || !variance) return NA('variance', 'Variance against SD', 'Needs both a variance and a standard deviation.');
  const got = ivSqr(iv(sd)!), want = iv(variance)!;
  const centre = sd.value ** 2;
  const work = [`variance = SD² = ${fmt(sd.value)}² = ${fmt(centre)}`, `printed variance = ${fmt(variance.value)}`, budget(got, want)];
  const verdict = compare(got, want, centre, variance.value);
  const root = Math.sqrt(Math.max(0, variance.value));
  if (verdict === 'fail') {
    return {
      id: 'variance', name: 'Variance against SD', verdict, work,
      says: `SD² is ${fmt(centre)}, not the printed ${fmt(variance.value)}. One of the two cells is wrong.`,
      repair: { key: 'variance', label: 'variance', value: centre, text: `variance = ${fmt(centre)} if the SD is right, or SD = ${fmt(root)} if the variance is right` },
      extra: [`√${fmt(variance.value)} = ${fmt(root)}`],
    };
  }
  return { id: 'variance', name: 'Variance against SD', verdict, work, says: verdict === 'pass' ? 'The variance is exactly the square of the SD.' : `SD² is ${fmt(centre)} against a printed ${fmt(variance.value)}: within what the printed figures allow. Passes within rounding.` };
}

/**
 * The spread a mean and a range can carry. The Bhatia–Davis bound (mean − min)(max − mean) is the
 * sharper one; Popoviciu's (max − min)² / 4 only needs the range. Both are bounds on the population
 * variance; a sample SD may exceed them by √(n / (n − 1)), which inverts into a ceiling on n.
 */
function boundCheck(v: Partial<Record<StatKey, Value>>): Check {
  const { mean, min, max, sd, variance, n } = v;
  if (!mean || !min || !max) return NA('bound', 'Popoviciu and Bhatia–Davis bounds', 'Needs a mean, a minimum and a maximum.');
  // With the mean outside the range there is no bound to speak of; the range check reports that.
  if (mean.value + mean.ulp / 2 < min.value - min.ulp / 2 || mean.value - mean.ulp / 2 > max.value + max.ulp / 2) {
    return NA('bound', 'Popoviciu and Bhatia–Davis bounds', 'The mean is outside the range, so there is no spread ceiling to work out. Fix the mean, minimum or maximum first.');
  }
  const sdValue = sd ? sd.value : variance ? Math.sqrt(Math.max(0, variance.value)) : null;
  const sdIv = sd ? iv(sd)! : variance ? ivSqrt(iv(variance)!) : null;
  const bd = ivMul(ivSub(iv(mean)!, iv(min)!), ivSub(iv(max)!, iv(mean)!));
  const pop = ivMul(ivSqr(ivSub(iv(max)!, iv(min)!)), exact(0.25));
  const bdCentre = (mean.value - min.value) * (max.value - mean.value);
  const popCentre = (max.value - min.value) ** 2 / 4;
  const work = [
    `Bhatia–Davis: variance ≤ (mean − min)(max − mean) = (${fmt(mean.value)} − ${fmt(min.value)})(${fmt(max.value)} − ${fmt(mean.value)}) = ${fmt(bdCentre)}, so SD ≤ ${fmt(Math.sqrt(Math.max(0, bdCentre)))}`,
    `Popoviciu: variance ≤ (max − min)² / 4 = (${fmt(max.value)} − ${fmt(min.value)})² / 4 = ${fmt(popCentre)}, so SD ≤ ${fmt(Math.sqrt(Math.max(0, popCentre)))}`,
  ];
  const ceiling = Math.min(bdCentre, popCentre);
  const ceilingIv = bd.hi <= pop.hi ? bd : pop;
  if (sdValue === null || !sdIv) {
    return { id: 'bound', name: 'Popoviciu and Bhatia–Davis bounds', verdict: 'na', work, says: `No SD or variance to test. From the mean and range alone the variance cannot exceed ${fmt(ceiling)}, so the SD cannot exceed ${fmt(Math.sqrt(Math.max(0, ceiling)))}.` };
  }
  const got = ivSqr(sdIv), gotCentre = sdValue ** 2;
  const work2 = [...work, `printed variance = ${fmt(gotCentre)} (SD ${fmt(sdValue)})`, `ceiling ${fmt(ceilingIv.lo)} to ${fmt(ceilingIv.hi)} against variance ${fmt(got.lo)} to ${fmt(got.hi)}`];
  // Impossible only when the variance exceeds the ceiling even at the most generous corner.
  if (got.lo <= ceilingIv.hi + 1e-12) {
    const near = gotCentre > ceiling - 1e-12;
    return { id: 'bound', name: 'Popoviciu and Bhatia–Davis bounds', verdict: near ? 'rounding' : 'pass', work: work2, says: near ? `The printed variance ${fmt(gotCentre)} sits right on the ceiling ${fmt(ceiling)}; the printed figures still allow it. Passes within rounding.` : `The printed variance ${fmt(gotCentre)} is under the ceiling ${fmt(ceiling)}, so the spread fits inside the range.` };
  }
  const extra: string[] = [];
  // A sample SD may exceed the population bound by √(n / (n − 1)); invert that for a ceiling on n.
  const r = got.lo / ceilingIv.hi;
  if (r > 1) {
    const nMax = Math.floor(r / (r - 1) + 1e-9);
    extra.push(`a sample SD can exceed the population bound by √(n / (n − 1)), so variance ≤ ceiling × n / (n − 1) needs n ≤ ${fmt(r / (r - 1))}, that is n ≤ ${nMax}`);
    if (n) extra.push(n.value <= nMax ? `the printed n = ${n.value} is inside that, so only the sample-versus-population factor saves it` : `the printed n = ${n.value} is far above that ceiling, so the SD cannot stand whatever the divisor`);
  }
  return {
    id: 'bound', name: 'Popoviciu and Bhatia–Davis bounds', verdict: 'fail', work: work2,
    says: `A variance of ${fmt(gotCentre)} cannot live in a range of ${fmt(min.value)} to ${fmt(max.value)} with a mean of ${fmt(mean.value)}: the ceiling is ${fmt(ceiling)}. This one is impossible, not merely unlikely.`,
    repair: { key: 'sd', label: 'SD', value: Math.sqrt(Math.max(0, ceiling)), text: `the SD can be at most ${fmt(Math.sqrt(Math.max(0, ceiling)))} (variance ${fmt(ceiling)}) for this mean and range` },
    extra,
  };
}

function inRange(v: Partial<Record<StatKey, Value>>, key: 'mean' | 'median', id: string, name: string): Check {
  const x = v[key], { min, max } = v;
  if (!x || !min || !max) return NA(id, name, `Needs a ${key}, a minimum and a maximum.`);
  const work = [`${fmt(min.value)} ≤ ${fmt(x.value)} ≤ ${fmt(max.value)}?`];
  const lo = x.value - x.ulp / 2 >= min.value - min.ulp / 2 - 1e-12;
  const hi = x.value + x.ulp / 2 <= max.value + max.ulp / 2 + 1e-12;
  const strict = x.value >= min.value - 1e-12 && x.value <= max.value + 1e-12;
  if (strict) return { id, name, verdict: 'pass', work, says: `The ${key} sits inside the range.` };
  if (lo && hi) return { id, name, verdict: 'rounding', work, says: `The ${key} is just outside the range as printed, but inside it once each value is allowed one unit in its last place. Passes within rounding.` };
  const target = x.value < min.value ? min : max;
  return {
    id, name, verdict: 'fail', work,
    says: `The ${key} ${fmt(x.value)} is outside the range ${fmt(min.value)} to ${fmt(max.value)}, which no set of numbers can do.`,
    repair: { key: target.key, label: target.key === 'min' ? 'minimum' : 'maximum', value: x.value, text: `the ${target.key === 'min' ? 'minimum' : 'maximum'} would have to be ${x.value < min.value ? 'at most' : 'at least'} ${fmt(x.value)}, or the ${key} is wrong` },
  };
}

/** SE = SD ÷ √n, which also gives an implied n. */
function seCheck(v: Partial<Record<StatKey, Value>>): Check {
  const { se, sd, n } = v;
  if (!se) return NA('se', 'Standard error', 'No standard error was given.');
  if (!sd || !n) return NA('se', 'Standard error', 'Needs a standard deviation and an n as well as the SE.');
  if (n.value < 1) return NA('se', 'Standard error', 'n must be at least 1.');
  const got = ivDiv(iv(sd)!, exact(Math.sqrt(n.value)))!, want = iv(se)!;
  const centre = sd.value / Math.sqrt(n.value);
  const work = [`SE = SD ÷ √n = ${fmt(sd.value)} ÷ √${n.value} = ${fmt(centre)}`, `printed SE = ${fmt(se.value)}`, budget(got, want)];
  const verdict = compare(got, want, centre, se.value);
  const impliedN = (sd.value / se.value) ** 2;
  const extra = [`turned round, (SD ÷ SE)² = (${fmt(sd.value)} ÷ ${fmt(se.value)})² implies n = ${fmt(impliedN)}`];
  if (verdict === 'fail') {
    return {
      id: 'se', name: 'Standard error', verdict, work, extra,
      says: `SD ÷ √n is ${fmt(centre)}, not the printed ${fmt(se.value)}.`,
      repair: { key: 'se', label: 'SE', value: centre, text: `SE = ${fmt(centre)} if the SD and n are right, or n = ${Math.round(impliedN)} if the SD and SE are right` },
    };
  }
  return { id: 'se', name: 'Standard error', verdict, work, extra, says: verdict === 'pass' ? 'The SE is exactly SD ÷ √n.' : `SD ÷ √n is ${fmt(centre)} against a printed ${fmt(se.value)}: within what the printed figures allow. Passes within rounding.` };
}

/** The n whose two-sided t multiplier is closest to the one the interval implies. */
export function nForT(t: number, level: number): number | null {
  if (!(t > 0)) return null;
  let best = 0, bestGap = Infinity;
  for (let nn = 2; nn <= 400; nn++) {
    const gap = Math.abs(tInv(1 - (1 - level / 100) / 2, nn - 1) - t);
    if (gap < bestGap) { bestGap = gap; best = nn; }
  }
  return best || null;
}

/** A confidence interval against mean ± t · SE. */
function ciCheck(v: Partial<Record<StatKey, Value>>, level: number): Check {
  const { ciLow, ciHigh, mean, sd, n, se } = v;
  const name = `${fmt(level)} % confidence interval`;
  if (!ciLow || !ciHigh) return NA('ci', name, 'No confidence interval was given.');
  if (!mean) return NA('ci', name, 'Needs a mean to test the interval against.');
  const seValue = se ? se.value : sd && n && n.value >= 1 ? sd.value / Math.sqrt(n.value) : null;
  const seIv = se ? iv(se)! : sd && n && n.value >= 1 ? ivDiv(iv(sd)!, exact(Math.sqrt(n.value)))! : null;
  const halfCentre = (ciHigh.value - ciLow.value) / 2;
  const centreCentre = (ciLow.value + ciHigh.value) / 2;
  const work = [`half-width = (${fmt(ciHigh.value)} − ${fmt(ciLow.value)}) ÷ 2 = ${fmt(halfCentre)}`, `midpoint = (${fmt(ciLow.value)} + ${fmt(ciHigh.value)}) ÷ 2 = ${fmt(centreCentre)}, printed mean = ${fmt(mean.value)}`];
  const midIv = ivMul(ivAdd(iv(ciLow)!, iv(ciHigh)!), exact(0.5));
  const centred = compare(midIv, iv(mean)!, centreCentre, mean.value);
  if (centred === 'fail') {
    return {
      id: 'ci', name, verdict: 'fail', work,
      says: `The interval is not centred on the mean: its midpoint is ${fmt(centreCentre)} but the mean is printed as ${fmt(mean.value)}. A symmetric t interval always is.`,
      repair: { key: 'mean', label: 'mean', value: centreCentre, text: `a mean of ${fmt(centreCentre)} would centre this interval, or one end of the interval is mistyped` },
    };
  }
  if (seValue === null || !seIv) {
    return { id: 'ci', name, verdict: 'na', work, says: `The interval is centred on the mean, but with no SE and no SD-plus-n there is nothing to test its width against.` };
  }
  const t = halfCentre / seValue;
  const tWant = n && n.value >= 2 ? tInv(1 - (1 - level / 100) / 2, n.value - 1) : null;
  const tIv = ivDiv(ivMul(ivSub(iv(ciHigh)!, iv(ciLow)!), exact(0.5)), seIv);
  work.push(`implied multiplier = half-width ÷ SE = ${fmt(halfCentre)} ÷ ${fmt(seValue)} = ${fmt(t)}`);
  const extra: string[] = [];
  const bestN = nForT(t, level);
  if (bestN) extra.push(`a two-sided ${fmt(level)} % t of ${fmt(t)} is closest to n = ${bestN} (t = ${fmt(tInv(1 - (1 - level / 100) / 2, bestN - 1))})`);
  extra.push(`for comparison the normal multiplier at ${fmt(level)} % is ${fmt(zFor(level))}`);
  if (tWant === null) {
    return { id: 'ci', name, verdict: 'na', work, extra, says: `The interval implies a multiplier of ${fmt(t)}, but with no n there is no t to compare it with.` };
  }
  work.push(`t(${fmt(level)} %, df = ${n!.value - 1}) = ${fmt(tWant)}`);
  const wantHalf = ivMul(seIv, exact(tWant));
  const gotHalf = ivMul(ivSub(iv(ciHigh)!, iv(ciLow)!), exact(0.5));
  const verdict = compare(gotHalf, wantHalf, halfCentre, tWant * seValue);
  if (verdict === 'fail') {
    return {
      id: 'ci', name, verdict, work, extra,
      says: `mean ± t · SE gives ${fmt(mean.value - tWant * seValue)} to ${fmt(mean.value + tWant * seValue)}, not the printed ${fmt(ciLow.value)} to ${fmt(ciHigh.value)}. The interval implies t = ${fmt(t)} where n = ${n!.value} asks for ${fmt(tWant)}.`,
      repair: { key: 'ciHigh', label: 'interval', value: mean.value + tWant * seValue, text: `the interval for this mean, SE and n is ${fmt(mean.value - tWant * seValue)} to ${fmt(mean.value + tWant * seValue)}${bestN && bestN !== n!.value ? `; alternatively the interval is right and n = ${bestN}` : ''}` },
    };
  }
  return { id: 'ci', name, verdict, work, extra, says: verdict === 'pass' ? `The interval is exactly mean ± t · SE for n = ${n!.value}.` : `The interval matches mean ± t · SE for n = ${n!.value} once the printed figures are allowed one unit in their last place. Passes within rounding.` };
}

const zFor = (level: number) => {
  // Two-sided normal multiplier, from the t distribution at a very large df.
  return tInv(1 - (1 - level / 100) / 2, 100000);
};

/** Shares that should sum to 100, judged against the rounding budget of the printed decimals. */
function sharesCheck(shares: Share[]): Check {
  const name = 'Percentages summing to 100';
  if (shares.length < 2) return NA('shares', name, 'Needs two or more shares.');
  const sum = shares.reduce((a, s) => a + s.value, 0);
  const slack = shares.reduce((a, s) => a + s.ulp / 2, 0);
  const dps = [...new Set(shares.map((s) => s.dp))].sort();
  const work = [
    `${shares.length} shares sum to ${fmt(sum, 8)}`,
    `rounding budget = ${shares.length} × half a unit in the last place (${dps.map((d) => `${d} dp`).join(', ')}) = ±${fmt(slack)}`,
    `gap from 100 = ${fmt(sum - 100, 6)}`,
  ];
  if (Math.abs(sum - 100) <= 1e-12) return { id: 'shares', name, verdict: 'pass', work, says: 'The shares sum to exactly 100.' };
  if (Math.abs(sum - 100) <= slack + 1e-12) {
    return { id: 'shares', name, verdict: 'rounding', work, says: `The shares sum to ${fmt(sum, 8)}, which is ${fmt(Math.abs(sum - 100), 3)} off 100 — inside the ±${fmt(slack)} that rounding ${shares.length} shares at this many decimals allows. Passes within rounding: this is a rounding residue, not a typo.` };
  }
  const biggest = shares.reduce((a, s) => (s.value > a.value ? s : a), shares[0]);
  return {
    id: 'shares', name, verdict: 'fail', work,
    says: `The shares sum to ${fmt(sum, 8)}, which is ${fmt(Math.abs(sum - 100), 3)} off 100 — more than the ±${fmt(slack)} that rounding allows. Something is mistyped, dropped or double-counted.`,
    repair: { key: 'share', label: biggest.label, value: biggest.value - (sum - 100), text: `changing one share closes it: ${biggest.label} would be ${fmt(biggest.value - (sum - 100), 6)} instead of ${fmt(biggest.value, 6)}` },
    extra: [`a share of about ${fmt(Math.abs(sum - 100), 3)} may have been left out of the list`],
  };
}

/** n itself: a whole number of at least 1, and at least 2 if there is a spread to speak of. */
function nCheck(v: Partial<Record<StatKey, Value>>): Check {
  const { n, sd, variance } = v;
  const name = 'Sample size';
  if (!n) return NA('n', name, 'No n was given.');
  const work = [`n = ${n.value}`];
  if (!Number.isInteger(n.value) || n.value < 1) {
    return { id: 'n', name, verdict: 'fail', work, says: `n must be a whole number of at least 1.`, repair: { key: 'n', label: 'n', value: Math.max(1, Math.round(n.value)), text: `n = ${Math.max(1, Math.round(n.value))}` } };
  }
  const spread = sd ? sd.value : variance ? variance.value : 0;
  if (n.value === 1 && spread > 0) {
    return { id: 'n', name, verdict: 'fail', work, says: 'One value has no spread, so a non-zero SD or variance cannot go with n = 1.', repair: { key: 'sd', label: 'SD', value: 0, text: 'with n = 1 the SD is 0, or n is larger than 1' } };
  }
  return { id: 'n', name, verdict: 'pass', work, says: `n = ${n.value} is a whole number of at least 1.` };
}

// ---------------------------------------------------------------- running the audit

export function audit(parsed: Parsed): Audit {
  const v = parsed.values;
  const checks = [
    nCheck(v),
    inRange(v, 'mean', 'mean-range', 'Mean inside the range'),
    inRange(v, 'median', 'median-range', 'Median inside the range'),
    varianceCheck(v),
    cvCheck(v),
    boundCheck(v),
    seCheck(v),
    ciCheck(v, parsed.ciLevel),
    sharesCheck(parsed.shares),
  ];
  const counts: Record<Verdict, number> = { pass: 0, rounding: 0, fail: 0, na: 0 };
  for (const c of checks) counts[c.verdict]++;
  const run = counts.pass + counts.rounding + counts.fail;
  let headline: string;
  if (!run) headline = 'Nothing to check yet — paste a summary row.';
  else if (counts.fail) headline = `${counts.fail} of ${run} checks cannot be reconciled`;
  else if (counts.rounding) headline = `All ${run} checks pass (${counts.rounding} within rounding)`;
  else headline = `All ${run} checks pass`;
  return { checks, counts, headline };
}

/** Parse and audit in one step. */
export const auditText = (text: string): Audit & { parsed: Parsed } => {
  const parsed = parseSummary(text);
  return { ...audit(parsed), parsed };
};

export const VERDICT_WORDS: Record<Verdict, string> = { pass: 'Passes', rounding: 'Passes within rounding', fail: 'Fails', na: 'Not applicable' };

/** The composite-lead summary row from the worked example in the guide. */
export const EXAMPLE = `n = 30
minimum 0.50
maximum 11.92
mean 4.40
median 4.02
variance 2.5
SD 6.26
CV 0.569`;

export const EXAMPLES: { name: string; text: string }[] = [
  { name: 'Swapped variance and SD labels', text: EXAMPLE },
  {
    name: 'A consistent row',
    text: `n = 24
mean = 51.80
SD = 8.43
SE = 1.72
median = 50.9
min = 36.1
max = 70.4
CV = 0.163
95% CI 48.24 to 55.36`,
  },
  {
    name: 'Percentages that only look wrong',
    text: `Clay 41.2%
Silt 33.5%
Sand 25.2%`,
  },
  {
    name: 'A mean outside its own range',
    text: `n = 18
min 2.10
max 7.80
mean 8.15
SD 1.44`,
  },
];
