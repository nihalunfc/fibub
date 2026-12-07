// Figure for src/blog/guides/margin-calculator.md, made with the calculator's own code (src/lib/money3/margin.ts).
// Run: node scripts/blog-figures/margin-calculator-guide.mjs   (rechecks the worked example and rewrites the chart)
import fs from 'node:fs';
import { solve, markupToMargin, marginToMarkup } from '../../src/lib/money3/margin.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/margin-calculator.md', import.meta.url);
console.log(JSON.stringify(solve(['cost', 240], ['price', 320]).sol), JSON.stringify(solve(['cost', 240], ['margin', 35]).sol));
console.log(JSON.stringify(solve(['cost', 240], ['markup', 35]).sol), JSON.stringify(solve(['cost', 240], ['price', 361.6 / 1.13]).sol), markupToMargin(50), marginToMarkup(50));

// Markup needed for each margin from 0 % to 75 %.
const M = Array.from({ length: 76 }, (_, i) => i);
const K = M.map((m) => +marginToMarkup(m).toFixed(2));
const pts = [25, 35, 50].map((m) => ({ m, k: +solve(['cost', 240], ['margin', m]).sol.markup.toFixed(2) }));
console.log(JSON.stringify(pts));
const fig = chart({
  title: 'The markup you need for a given margin', xLabel: 'Margin (profit as % of price)', yLabel: 'Markup (profit as % of cost)',
  series: [
    { name: 'Markup needed', kind: 'line', x: M, y: K },
    { name: 'Markup = margin', kind: 'line', x: [0, 75], y: [0, 75], dash: '5 4', colour: 'var(--muted)' },
    { name: 'Cake stand', kind: 'dots', x: pts.map((p) => p.m), y: pts.map((p) => p.k), size: 4.5, colour: 'var(--ink)' },
  ],
  xDomain: [0, 75], yDomain: [0, 300], xFmt: (t) => t + ' %', yFmt: (t) => t + ' %', height: 280,
  desc: `Markup needed: ${pts.map((p) => `${p.m} % margin needs ${p.k} %`).join(', ')}; a 75 % margin needs ${K[75]} % markup.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'markup', figure(fig, 'The markup that gives each margin, from marginToMarkup() in the Margin calculator; the dots are solve() with the cake stand\'s cost of 240. The gap between the two lines is the classic slip: at small margins the two are close, but a 50 % margin already needs a 100 % markup and the curve climbs faster from there.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
