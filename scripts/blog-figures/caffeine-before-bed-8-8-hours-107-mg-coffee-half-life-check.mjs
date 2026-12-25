// Figures for src/blog/discoveries/caffeine-before-bed-8-8-hours-107-mg-coffee-half-life-check.md, made with the
// Caffeine calculator's own decay maths. The tool keeps it inside src/tools/caffeine-calculator/Tool.astro, so the one
// line that does the work is copied here unchanged (see `at` below).
// Run: node scripts/blog-figures/caffeine-before-bed-8-8-hours-107-mg-coffee-half-life-check.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/discoveries/caffeine-before-bed-8-8-hours-107-mg-coffee-half-life-check.md', import.meta.url);

// Copied line for line from src/tools/caffeine-calculator/Tool.astro (calc): caffeine left at hour h from drinks rows
// of { mg, t } with half-life hl, each drink taken in at once and halving every hl hours.
const mk = (rows, hl) => {
  const at = (h) => rows.reduce((s, r) => (r.t <= h ? s + r.mg * Math.pow(0.5, (h - r.t) / hl) : s), 0);
  return at;
};
// Paper: Gardiner et al. (2023), Sleep Med. Rev. 69: 101764, doi:10.1016/j.smrv.2023.101764 (CC BY 4.0).
// Coffee 107 mg (per 250 mL) at least 8.8 h before bed; a pre-workout serve of 217.5 mg at least 13.2 h before bed.
const CUT = [{ name: 'Coffee', mg: 107, h: 8.8 }, { name: 'Pre-workout', mg: 217.5, h: 13.2 }];
const left = (c, hl) => mk([{ mg: c.mg, t: 0 }], hl)(c.h);
for (const hl of [3, 4, 5, 6, 7]) console.log('half-life', hl, 'h: left at bedtime', CUT.map((c) => `${c.name} ${left(c, hl).toFixed(1)} mg`).join(', '));
// The half-life at which both cut-offs leave the same amount: 107 x 2^(-8.8/hl) = 217.5 x 2^(-13.2/hl).
const HL = (13.2 - 8.8) / Math.log2(217.5 / 107);
const R = left(CUT[0], HL);
console.log('equal-residual half-life', HL.toFixed(3), 'h; both leave', R.toFixed(2), 'mg; check', left(CUT[1], HL).toFixed(2));
// Two ways to extend the two cut-offs to other doses: a straight line through them (cut-off linear in dose) and the
// pharmacokinetic rule "wait until R mg is left" (cut-off = hl x log2(dose / R)).
const slope = (13.2 - 8.8) / (217.5 - 107);
const lin = (d) => 8.8 + slope * (d - 107), pk = (d, hl = HL, r = R) => hl * Math.log2(d / r);
console.log('linear slope', slope.toFixed(5), 'h per mg; intercept at 0 mg', lin(0).toFixed(2), 'h');
for (const d of [40, 63, 80, 95, 107, 150, 200, 217.5, 300, 400]) console.log(`dose ${d} mg: linear ${lin(d).toFixed(2)} h, pharmacokinetic (hl ${HL.toFixed(2)}) ${pk(d).toFixed(2)} h, with hl 5 and 32 mg ${pk(d, 5, left(CUT[0], 5)).toFixed(2)} h`);
// The meta-regression: total sleep time lost shrinks 2.8 min per hour earlier and grows 0.2 min per mg of caffeine.
console.log('regression trade-off', (2.8 / 0.2).toFixed(1), 'mg per hour, i.e.', (0.2 / 2.8).toFixed(4), 'h per mg; local slope of the pk rule at 107 mg', (HL / (Math.LN2 * 107)).toFixed(4), 'and at 217.5 mg', (HL / (Math.LN2 * 217.5)).toFixed(4), 'h per mg');
console.log('dose where pk rule says 0 h:', R.toFixed(1), 'mg');
// Check-it-yourself: bedtime 23:00, coffee 107 mg at 14:12, pre-workout 217.5 mg at 09:48 (two separate runs), hl 5 and 4.3.
for (const hl of [5, 4.3]) console.log('tool, hl', hl, ': coffee', Math.round(mk([{ mg: 107, t: 14.2 }], hl)(23)), 'mg; pre-workout', Math.round(mk([{ mg: 217.5, t: 9.8 }], hl)(23)), 'mg; both', Math.round(mk([{ mg: 107, t: 14.2 }, { mg: 217.5, t: 9.8 }], hl)(23)));

const hs = Array.from({ length: 81 }, (_, i) => i * 0.2);
const at5 = CUT.map((c) => mk([{ mg: c.mg, t: 0 }], 5)), atH = CUT.map((c) => mk([{ mg: c.mg, t: 0 }], HL));
const fig1 = chart({
  title: 'Caffeine left after one drink, by hours since drinking',
  xLabel: 'Hours after the drink', yLabel: 'Caffeine in the body (mg)',
  series: [
    { name: 'Coffee 107 mg, half-life 5 h', kind: 'line', x: hs, y: hs.map((h) => +at5[0](h).toFixed(1)) },
    { name: 'Pre-workout 217.5 mg, half-life 5 h', kind: 'line', x: hs, y: hs.map((h) => +at5[1](h).toFixed(1)) },
  ],
  xDomain: [0, 16], yDomain: [0, 220], xTicks: [0, 2, 4, 6, 8, 10, 12, 14, 16], yTicks: [0, 50, 100, 150, 200],
  vlines: [{ x: 8.8, text: '8.8 h', left: true }, { x: 13.2, text: '13.2 h', left: true }], hlines: [{ y: 32, text: 'about 32 to 35 mg left' }],
  desc: 'First-order decay curves for 107 mg and 217.5 mg of caffeine with a 5-hour half-life. At the paper\'s cut-offs of 8.8 and 13.2 hours the two curves leave 31.6 and 34.9 mg.',
});
const ds = Array.from({ length: 77 }, (_, i) => 20 + i * 5);
const fig2 = chart({
  title: 'How long before bed: two ways to extend the paper\'s cut-offs',
  xLabel: 'Caffeine dose (mg)', yLabel: 'Hours before bed',
  series: [
    { name: 'Straight line through both', kind: 'line', x: ds, y: ds.map((d) => +lin(d).toFixed(2)) },
    { name: `Same amount left (half-life ${HL.toFixed(1)} h)`, kind: 'line', x: ds, y: ds.map((d) => +Math.max(0, pk(d)).toFixed(2)), dash: '6 4' },
    { name: 'Paper', kind: 'dots', x: [107, 217.5], y: [8.8, 13.2], size: 4, colour: 'var(--ink)', noLegend: true },
  ],
  xDomain: [20, 400], yDomain: [0, 22], xTicks: [50, 100, 150, 200, 250, 300, 350, 400], yTicks: [0, 4, 8, 12, 16, 20],
  desc: 'Cut-off time against dose. A straight line through the paper\'s two points rises 0.040 h per mg; the rule that the same amount of caffeine is left at bedtime rises with the logarithm of the dose. They agree between the two points and differ by more than an hour at 63 mg and at 300 mg.',
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'decay', figure(fig1, 'Figure 1. One coffee (107 mg) and one pre-workout serve (217.5 mg) decaying with the Caffeine calculator\'s maths and its default 5-hour half-life. The dashed lines are the paper\'s cut-offs; both leave about the same amount, 31.6 and 34.9 mg.'));
md = inject(md, 'doses', figure(fig2, `Figure 2. The paper gives cut-offs for two doses only (black dots). A straight line through them, and the pharmacokinetic rule "wait until ${R.toFixed(0)} mg is left" with the ${HL.toFixed(1)}-hour half-life that fits both points, agree between the dots and part outside them. Our extension, not the paper's model.`));
fs.writeFileSync(ART, md);
