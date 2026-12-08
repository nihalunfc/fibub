// Figures for src/blog/discoveries/real-world-menstrual-cycles-luteal-phase-12-4-days-ovulation-later-than-day-14-rule.md,
// made with the Period tracker's own maths (src/lib/everyday/period.ts: analyse).
// Paper: Bull JR et al. (2019), npj Digital Medicine 2: 83, doi:10.1038/s41746-019-0152-7 (CC BY 4.0).
// Run: node scripts/blog-figures/real-world-menstrual-cycles-luteal-phase-12-4-days-ovulation-later-than-day-14-rule.mjs
import fs from 'node:fs';
import { analyse } from '../../src/lib/everyday/period.ts';
import { addDays, diffDays } from '../../src/lib/everyday/pregnancy.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/discoveries/real-world-menstrual-cycles-luteal-phase-12-4-days-ovulation-later-than-day-14-rule.md', import.meta.url);

// Paper, Table 2 (age) and Table 3 (BMI): mean cycle length, follicular phase (start to ovulation), luteal phase (days).
const AGE = [['18-24', 21, 30.3, 18.0, 12.2], ['25-29', 27, 29.9, 17.6, 12.3], ['30-34', 32, 29.2, 16.8, 12.4], ['35-39', 37, 28.2, 15.7, 12.5], ['40-45', 42.5, 27.4, 14.8, 12.5]];
const BMI = [['15-18.5', 29.6, 16.4, 13.1], ['18.5-25', 29.3, 16.3, 12.8], ['25-30', 29.1, 16.3, 12.7], ['30-35', 29.3, 16.6, 12.6], ['35-50', 29.8, 17.2, 12.4]];
const ALL = { cyc: 29.3, fol: 16.9, lut: 12.4, lutSD: 2.4, userSD: 2.6 };

// The tool on a log of regular cycles: what day after the period starts does it put ovulation?
const toolOvDay = (cycle) => {
  const start = '2026-01-01', log = Array.from({ length: 7 }, (_, i) => ({ start: addDays(start, i * cycle), days: 4 }));
  const a = analyse(log), last = log[log.length - 1].start;
  return { avg: a.avgCycle, ov: diffDays(last, a.next[0].ovulation), from: diffDays(last, a.next[0].fertileFrom), to: diffDays(last, a.next[0].fertileTo), next: diffDays(last, a.next[0].start) };
};
for (const c of [27, 28, 29, 30]) console.log('tool, regular', c, 'day cycles:', JSON.stringify(toolOvDay(c)));
// Tool rule (from analyse): ovulation = predicted next start - 14 days, i.e. day (cycle - 14) after this period started.
const rule = (c) => c - 14;
console.log('\nAge group | cycle | paper ovulation (follicular) | tool cycle-14 | tool minus paper | F+L-cycle (table closure)');
for (const [g, , c, f, l] of AGE) console.log(g, c, f, rule(c).toFixed(1), (rule(c) - f).toFixed(1), (f + l - c).toFixed(1));
console.log('all', ALL.cyc, ALL.fol, rule(ALL.cyc).toFixed(1), (rule(ALL.cyc) - ALL.fol).toFixed(1), (ALL.fol + ALL.lut - ALL.cyc).toFixed(1));
console.log('\nBMI group | F+L-cycle | tool minus paper');
for (const [g, c, f, l] of BMI) console.log(g, (f + l - c).toFixed(1), (rule(c) - f).toFixed(1));

// Normal model (our assumption): luteal phase ~ N(12.4, 2.4), whole days.
const erf = (x) => { const t = 1 / (1 + 0.3275911 * Math.abs(x)), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x >= 0 ? y : -y; };
const Phi = (z) => 0.5 * (1 + erf(z / Math.SQRT2));
const pInt = (k, m, s) => Phi((k + 0.5 - m) / s) - Phi((k - 0.5 - m) / s);
// Tool window = tool ovulation -5 .. +1 (7 days). Real ovulation = next start - L. Offset d = real - tool = 14 - L.
let inWin = 0, cover = 0, early = 0, late = 0, tot = 0;
for (let L = 3; L <= 22; L++) {
  const p = pInt(L, ALL.lut, ALL.lutSD), d = 14 - L; tot += p;
  if (d >= -5 && d <= 1) inWin += p; if (d > 1) late += p; if (d < -5) early += p;
  // real fertile days r-5..r against tool window t-5..t+1 (t = 0, r = d)
  const lo = Math.max(-5, d - 5), hi = Math.min(1, d); cover += p * Math.max(0, hi - lo + 1) / 6;
}
console.log('\nnext start known exactly: P(real ovulation inside tool window)', (inWin / tot).toFixed(3), 'later than window', (late / tot).toFixed(3), 'earlier', (early / tot).toFixed(3), 'mean share of real 6 fertile days covered', (cover / tot).toFixed(3));
console.log('P(luteal exactly 14 days)', pInt(14, 12.4, 2.4).toFixed(3), 'P(luteal >= 14)', (1 - Phi((13.5 - 12.4) / 2.4)).toFixed(3));
// Adding prediction error of the next start: tool averages the last 6 cycles; within-user SD 2.6 days, independent normal cycles (our assumption).
const sdPred = ALL.userSD * Math.sqrt(1 + 1 / 6);
const sdTot = Math.hypot(sdPred, ALL.lutSD), mTot = 14 - ALL.lut;
console.log('prediction error SD of next start', sdPred.toFixed(2), 'days; mean abs', (sdPred * Math.sqrt(2 / Math.PI)).toFixed(2), '; P(|err|<=2 days)', (Phi(2.5 / sdPred) - Phi(-2.5 / sdPred)).toFixed(3));
console.log('ovulation offset with both: mean', mTot.toFixed(2), 'SD', sdTot.toFixed(2), 'P(in window -5..+1, whole days)', (Phi((1.5 - mTot) / sdTot) - Phi((-5.5 - mTot) / sdTot)).toFixed(3));
// Irregular flag: spread of the last 6 cycles > 7 days. Monte Carlo of whole-day normal cycles with SD 2.6.
let seed = 12345; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const gauss = () => { const u = 1 - rnd(), v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
const flagRate = (sd, n = 20000) => { let f = 0; for (let i = 0; i < n; i++) { let st = '2026-01-01'; const log = [{ start: st, days: 4 }]; for (let k = 0; k < 6; k++) { st = addDays(st, Math.max(15, Math.round(29 + sd * gauss()))); log.push({ start: st, days: 4 }); } if (analyse(log).irregular) f++; } return f / n; };
const SDS = [1, 1.5, 2, 2.6, 3, 4, 5];
const flags = SDS.map((s) => flagRate(s));
SDS.forEach((s, i) => console.log('within-person SD', s, 'days: share of 6-cycle logs flagged "vary by more than 7 days"', flags[i].toFixed(3)));
// Check it yourself: periods 1 Jan, 31 Jan, 2 Mar, 1 Apr (30-day cycles), 4 days each.
const ex = analyse([{ start: '2026-01-01', days: 4 }, { start: '2026-01-31', days: 4 }, { start: '2026-03-02', days: 4 }, { start: '2026-04-01', days: 4 }]);
console.log('\nexample', ex.avgCycle, ex.next[0], 'paper-style ovulation (start + 17.6 days for 30-day cycle at 25-29):', addDays('2026-04-01', 18));

const fig1 = chart({
  title: 'Day of ovulation after the period starts, by age',
  xLabel: 'Age (years, group middle)', yLabel: 'Days after day 1 of the period',
  series: [
    { name: 'Paper: measured (follicular phase)', kind: 'line', x: AGE.map((a) => a[1]), y: AGE.map((a) => a[3]) },
    { name: 'Tool: cycle length minus 14', kind: 'line', x: AGE.map((a) => a[1]), y: AGE.map((a) => +rule(a[2]).toFixed(1)), dash: '6 4' },
    { name: 'p', kind: 'dots', x: AGE.map((a) => a[1]), y: AGE.map((a) => a[3]), size: 3.5, noLegend: true, colour: 'var(--c-blog)' },
    { name: 't', kind: 'dots', x: AGE.map((a) => a[1]), y: AGE.map((a) => +rule(a[2]).toFixed(1)), size: 3.5, noLegend: true, colour: 'var(--c-tools)' },
  ],
  xDomain: [19, 45], yDomain: [12, 19], xTicks: [20, 25, 30, 35, 40, 45], yTicks: [12, 13, 14, 15, 16, 17, 18, 19],
  desc: 'Mean day of ovulation by age group from the paper (18.0 falling to 14.8 days) and the Period tracker rule, cycle length minus 14 (16.3 falling to 13.4 days). The tool is 1.5 to 1.8 days earlier in every group.',
});
const fig2 = chart({
  title: 'How often 6 cycles look "irregular" to the tool',
  xLabel: 'Typical cycle-to-cycle spread of one person (SD, days)', yLabel: 'Logs flagged (%)',
  series: [{ name: 'Flagged', kind: 'line', x: SDS, y: flags.map((f) => +(100 * f).toFixed(1)) }, { name: 'f', kind: 'dots', x: SDS, y: flags.map((f) => +(100 * f).toFixed(1)), size: 3.5, noLegend: true, colour: 'var(--c-blog)' }],
  xDomain: [1, 5], yDomain: [0, 100], xTicks: [1, 2, 3, 4, 5], yTicks: [0, 20, 40, 60, 80, 100],
  vlines: [{ x: 2.6, text: 'paper average 2.6 days' }],
  desc: 'Share of simulated six-cycle logs that the Period tracker flags as varying by more than 7 days, for people whose cycles scatter with a standard deviation of 1 to 5 days. At the paper\'s average of 2.6 days about a third are flagged.',
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'age', figure(fig1, 'Figure 1. Mean ovulation day by age group in 612,613 app-tracked cycles (paper, Table 2) against the Period tracker\'s rule of 14 days before the next period. Both fall with age at the same pace; the tool is always about 1.6 days early, because the measured luteal phase averages 12.4 days, not 14.'));
md = inject(md, 'flag', figure(fig2, `Figure 2. Our simulation (independent normal cycles averaging 29 days, 20,000 logs per point) of how often the tool's "your cycles vary by more than 7 days" note appears for six logged cycles. At the paper's average within-person spread of 2.6 days it shows ${(100 * flags[3]).toFixed(0)} % of the time.`));
fs.writeFileSync(ART, md);
