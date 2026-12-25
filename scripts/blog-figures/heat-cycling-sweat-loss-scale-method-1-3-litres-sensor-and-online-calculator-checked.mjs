// Figures and numbers for src/blog/discoveries/heat-cycling-sweat-loss-scale-method-1-3-litres-sensor-and-online-calculator-checked.md.
// The Sweat rate calculator keeps its maths inside src/tools/sweat-rate-calculator/Tool.astro (calc), so the lines that
// do the work are copied here unchanged (metric branch: kg and litres) in `tool()` below.
// Run: node scripts/blog-figures/heat-cycling-sweat-loss-scale-method-1-3-litres-sensor-and-online-calculator-checked.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/discoveries/heat-cycling-sweat-loss-scale-method-1-3-litres-sensor-and-online-calculator-checked.md', import.meta.url);

// Copied from src/tools/sweat-rate-calculator/Tool.astro (calc), metric units: pre/post in kg, drunk/urine in litres.
function tool(pre, post, drunk, urine, min, sh = 80) {
  const lostKg = pre - post, hours = min / 60;
  const sweat = lostKg + drunk - urine;
  const rate = sweat / hours, pct = (lostKg / pre) * 100;
  const perH = rate * (sh / 100);
  return { sweat, rate, pct, perH, keep: Math.max(0, (rate - perH) * hours / pre * 100), after: [lostKg * 1.25, lostKg * 1.5] };
}
// Paper: Bandiera et al. (2026), Front. Physiol. 16: 1717275, doi:10.3389/fphys.2025.1717275 (CC BY 4.0).
// 23 adults (11 men, 12 women), 66.3 kg; cycling at 80 % of age-predicted HRmax in 40 C dry and 30 C humid heat.
// Body mass loss 0.64 % (SD 0.57), fluid drunk 1.002 L (SD 0.403), no urine, non-sweat loss 0.132 L (0.20 g per kcal).
// Duration 75 (dry) and 72 (humid) min. Pooled whole-body sweat loss: scale 1.317, S1 patch 1.300, online calculator (SRC) 1.021 kg.
// By condition (estimated marginal means): scale 1.432 / 1.202, S1 1.479 / 1.121, SRC 1.202 / 0.840 kg (dry / humid).
// Bias vs scale: S1 0.017 (SD 0.288) kg, LoA -0.548 to 0.582; SRC 0.296 (SD 0.271) kg, LoA -0.236 to 0.828. Power 126 and 133 W.
const M = 66.3, LOSS = 0.0064 * M, DRINK = 1.002, NS = 0.132, MIN = (75 + 72) / 2, SCALE = 1.317;
const f = (v, d = 3) => v.toFixed(d);
const t = tool(M, M - LOSS, DRINK, 0, MIN), tc = tool(M, M - LOSS, DRINK, NS, MIN);
console.log('mass lost', f(LOSS), 'kg; mean duration', MIN, 'min');
console.log('tool, no non-sweat correction: sweat', f(t.sweat), 'L, rate', f(t.rate), 'L/h, loss', f(t.pct, 2), '%, plan', f(t.perH), 'L/h, keeps loss near', f(t.keep, 2), '%');
console.log('tool, non-sweat 0.132 typed as urine:', f(tc.sweat), 'L, rate', f(tc.rate), 'L/h | paper scale', SCALE, '| gap', f(tc.sweat - SCALE), 'L');
console.log('overestimate without correction vs paper scale', f((t.sweat - SCALE) / SCALE * 100, 1), '%; vs corrected', f(NS / tc.sweat * 100, 1), '%');
console.log('paper scale rate pooled', f(SCALE / (MIN / 60)), 'L/h; dry', f(1.432 / (75 / 60)), 'humid', f(1.202 / (72 / 60)));
console.log('drinking rate in the trial', f(DRINK / (MIN / 60)), 'L/h');
// Internal consistency of the agreement statistics.
console.log('S1 bias from means', f(SCALE - 1.300), '(printed 0.017), LoA', f(0.017 - 1.96 * 0.288), f(0.017 + 1.96 * 0.288), '(printed -0.548, 0.582)');
console.log('SRC bias from means', f(SCALE - 1.021), '(printed 0.296), LoA', f(0.296 - 1.96 * 0.271), f(0.296 + 1.96 * 0.271), '(printed -0.236, 0.828)');
console.log('SRC under scale: dry', f((1.432 - 1.202) / 1.432 * 100, 1), '%, humid', f((1.202 - 0.840) / 1.202 * 100, 1), '%; S1 vs scale dry', f((1.479 - 1.432) / 1.432 * 100, 1), '% humid', f((1.121 - 1.202) / 1.202 * 100, 1), '%');
// Non-sweat loss: implied energy, and a cross-check from power (our assumption: 20 % gross efficiency).
const kcal = NS / 0.0002, kcalH = kcal / (MIN / 60);
const W = (126 * 75 + 133 * 72) / (75 + 72), mech = W * MIN * 60 / 4184, met = mech / 0.2;
console.log('implied energy', f(kcal, 0), 'kcal,', f(kcalH, 0), 'kcal/h; from power', f(W, 1), 'W: mechanical', f(mech, 0), 'kcal, metabolic at 20 %', f(met, 0), 'kcal, non-sweat', f(met * 0.0002), 'kg');
// Non-sweat share against sweat rate at the trial's metabolic rate.
const nsH = NS / (MIN / 60);
for (const r of [0.3, 0.5, 1, 1.5, 2, 2.5]) console.log('sweat rate', r, 'L/h: uncorrected scale over-reads by', f(nsH / r * 100, 1), '%');
// Check-it-yourself values (tool shows 2 decimals).
const show = (v) => v.toLocaleString('en-US', { maximumFractionDigits: 2 });
const cy = tool(66.3, 65.88, 1.002, 0, 74), cy2 = tool(66.3, 65.88, 1.002, 0.132, 74);
console.log('CIY: rate', show(cy.rate), 'total', show(cy.sweat), 'pct', show(cy.pct), 'plan', show(cy.perH), '| with 132 mL', show(cy2.rate), show(cy2.sweat));

// Figure 1: sweat loss by method and condition.
const fig1 = chart({
  title: 'Whole-body sweat loss by method, dry and humid heat',
  xLabel: 'Method', yLabel: 'Sweat loss (kg)',
  series: [
    { name: 'Dry, 40 °C', kind: 'dots', x: [1, 2, 3], y: [1.432, 1.479, 1.202], size: 5 },
    { name: 'Humid, 30 °C', kind: 'dots', x: [1, 2, 3], y: [1.202, 1.121, 0.840], size: 5 },
    { name: 'Pooled', kind: 'dots', x: [1, 2, 3, 4], y: [SCALE, 1.300, 1.021, +t.sweat.toFixed(3)], size: 4, colour: 'var(--ink)' },
  ],
  xDomain: [0.5, 4.5], yDomain: [0.6, 1.6], xTicks: [1, 2, 3, 4], yTicks: [0.6, 0.8, 1, 1.2, 1.4, 1.6],
  xFmt: (v) => ['', 'Scale', 'Patch', 'Online calc.', 'No correction'][v],
  desc: `Sweat loss by the scale reference, the wearable patch and the online calculator in dry and humid heat, with pooled means; the scale sum without the non-sweat correction, as a simple sweat calculator does it, gives ${f(t.sweat, 2)} kg.`,
});
// Figure 2: how much leaving out the non-sweat loss matters, by sweat rate.
const rs = Array.from({ length: 45 }, (_, i) => 0.3 + i * 0.05);
const fig2 = chart({
  title: 'Leaving out breath and metabolic loss: the over-read',
  xLabel: 'True sweat rate (L per hour)', yLabel: 'Over-read (%)',
  series: [
    { name: `Non-sweat loss ${f(nsH, 2)} L/h (this trial)`, kind: 'line', x: rs, y: rs.map((r) => +(nsH / r * 100).toFixed(2)) },
    { name: 'Half that (easy exercise)', kind: 'line', x: rs, y: rs.map((r) => +(nsH / 2 / r * 100).toFixed(2)), dash: '6 4' },
    { name: 'Trial', kind: 'dots', x: [+(SCALE / (MIN / 60)).toFixed(3)], y: [+(nsH / (SCALE / (MIN / 60)) * 100).toFixed(2)], size: 4, colour: 'var(--ink)', noLegend: true },
  ],
  xDomain: [0.3, 2.5], yDomain: [0, 40], xTicks: [0.5, 1, 1.5, 2, 2.5], yTicks: [0, 10, 20, 30, 40],
  desc: `Percentage by which a sweat calculation that ignores breathing and metabolic mass loss over-reads, against the true sweat rate. At this trial's ${f(nsH, 2)} L per hour of non-sweat loss and 1.08 L per hour of sweat it is 10 per cent; at 0.5 L per hour it is over 20 per cent.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'methods', figure(fig1, 'Figure 1. Sweat loss by the paper\'s three methods (the scale reference, the wearable patch and the online calculator) in dry and humid heat, with pooled means in black. The fourth point is the same scale sum done the way the Sweat rate calculator does it, without subtracting breath and metabolic loss.'));
md = inject(md, 'overread', figure(fig2, `Figure 2. How much a sweat sum that skips the non-sweat correction over-reads, by sweat rate. At this trial's ${f(nsH, 2)} L per hour of non-sweat loss the black dot sits at 10 %; light sweaters and long, easy sessions are hit hardest. Our extension, not the paper's.`));
fs.writeFileSync(ART, md);
console.log('figure bytes', fig1.length, fig2.length);
