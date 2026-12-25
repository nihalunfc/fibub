// Figure for src/blog/guides/rule-of-72-calculator.md. The Rule of 72 page keeps its maths inside
// src/tools/rule-of-72-calculator/Tool.astro, so the lines below are copied from it line for line.
// Run: node scripts/blog-figures/rule-of-72-calculator-guide.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/rule-of-72-calculator.md', import.meta.url);
// --- copied from src/tools/rule-of-72-calculator/Tool.astro ---
const exact = (r, f) => Math.log(f) / Math.log(1 + r / 100);
const pct = (a, b) => { const e = ((a - b) / b) * 100; return (e > 0 ? '+' : '') + e.toFixed(1) + '%'; };
// --- end of copy ---

for (const r of [3, 6, 12, 24]) console.log(`${r}%: 72 -> ${(72 / r).toFixed(2)}, 70 -> ${(70 / r).toFixed(2)}, 69.3 -> ${(69.3 / r).toFixed(2)}, exact ${exact(r, 2).toFixed(2)} (72 off ${pct(72 / r, exact(r, 2))}, 70 off ${pct(70 / r, exact(r, 2))}); triple 114 -> ${(114 / r).toFixed(2)} exact ${exact(r, 3).toFixed(2)}`);
for (const y of [6, 18]) console.log(`double in ${y} y: need ${((Math.pow(2, 1 / y) - 1) * 100).toFixed(2)}% (rule ${(72 / y).toFixed(2)}%), triple ${((Math.pow(3, 1 / y) - 1) * 100).toFixed(2)}% (rule ${(114 / y).toFixed(2)}%)`);
// Where is each rule exact? Solve k / r = exact(r, 2) by bisection.
const exactAt = (k) => { let lo = 0.01, hi = 60; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; (k / m > exact(m, 2) ? (lo = m) : (hi = m)); } return lo; };
console.log('rule of 72 exact at', exactAt(72).toFixed(2), '%; rule of 70 at', exactAt(70).toFixed(2), '%; 69.3 at', exactAt(69.3).toFixed(2));

// Figure: how far each rule is off (percent of the exact doubling time), for rates 1 % to 30 %.
const R = Array.from({ length: 59 }, (_, i) => 1 + i * 0.5);
const off = (k) => R.map((r) => +(((k / r - exact(r, 2)) / exact(r, 2)) * 100).toFixed(2));
const fig = chart({
  title: 'How far each rule is from the exact doubling time', xLabel: 'Yearly rate (%)', yLabel: 'Rule minus exact (% of exact)',
  series: [{ name: 'Rule of 72', kind: 'line', x: R, y: off(72) }, { name: 'Rule of 70', kind: 'line', x: R, y: off(70), dash: '5 4' }, { name: 'Rule of 69.3', kind: 'line', x: R, y: off(69.3), dash: '2 3' }],
  xDomain: [1, 30], yDomain: [-14, 4], hlines: [{ y: 0, text: 'exact' }], height: 270,
  desc: 'The rule of 72 is a little high below about 7.85 % and low above it; the rule of 70 is exact near 2 %; the rule of 69.3 is closest at rates under 1 %. All three fall further short as rates climb.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'error', figure(fig, 'The error of each shortcut against the exact doubling time ln 2 ÷ ln(1 + rate), for yearly rates from 1 % to 30 %, using the same formula as the Rule of 72 page. Above zero the rule says it takes longer than it really does.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
