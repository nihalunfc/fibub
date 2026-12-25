// Figure for src/blog/guides/long-division-calculator.md, made with the Long division calculator's own code
// (src/lib/everyday/long-division-calculator.ts: parseNum, divide). Divides 1 by every whole number from 2 to 40 to 60
// decimal places and reads the remainders the steps leave: when a remainder comes back, the digits repeat from there.
// Run: node scripts/blog-figures/long-division-calculator-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { parseNum, divide } from '../../src/lib/everyday/long-division-calculator.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/long-division-calculator.md', import.meta.url);
const ds = Array.from({ length: 39 }, (_, i) => i + 2);
const cycle = (d) => {
  const r = divide(parseNum('1'), parseNum(String(d)), 60);
  if (r.exact) return 0;
  const seen = new Map(); // remainder -> step index
  for (let k = 0; k < r.steps.length; k++) { const rem = r.steps[k].rem; if (seen.has(rem)) return k - seen.get(rem); seen.set(rem, k); }
  return NaN;
};
const len = ds.map(cycle);
console.log(ds.map((d, i) => `${d}:${len[i]}`).join(' '));
const term = ds.filter((_, i) => len[i] === 0), rep = ds.filter((_, i) => len[i] > 0);

const fig = chart({
  title: 'How many digits repeat in 1 ÷ d?', xLabel: 'Divisor d', yLabel: 'Repeating digits',
  series: [
    { name: 'Repeats', kind: 'dots', x: rep, y: rep.map((d) => len[ds.indexOf(d)]), size: 3.5 },
    { name: 'Ends (only 2s and 5s)', kind: 'dots', x: term, y: term.map(() => 0), size: 3.5 },
    { name: 'd − 1, the most possible', kind: 'line', x: [2, 40], y: [1, 39], dash: '4 4', colour: 'var(--muted)' },
  ],
  xDomain: [1, 41], yDomain: [0, 42], xTicks: [2, 5, 10, 15, 20, 25, 30, 35, 40],
  desc: `1/7 repeats 6 digits, 1/17 repeats 16 and 1/29 repeats 28; 1/2, 1/4, 1/5, 1/8 and others end.`, height: 300,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'cycle', figure(fig, `Figure 1. 1 ÷ d for d = 2 to 40, worked by the calculator's own divide() to 60 places. A dot on zero means the division ends (d is made only of 2s and 5s: ${term.join(', ')}). Otherwise the dot is the length of the repeating block, read from the step where a remainder first comes back. No block can be longer than d − 1 (dashed line).`));
  fs.writeFileSync(ART, md);
  console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
