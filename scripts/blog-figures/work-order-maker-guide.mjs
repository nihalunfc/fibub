// Figure for src/blog/guides/work-order-maker.md, made with src/lib/everyday/work-order-maker.ts.
// Run: node --experimental-transform-types scripts/blog-figures/work-order-maker-guide.mjs
import fs from 'node:fs';
import { emptyWO, woTotals } from '../../src/lib/everyday/work-order-maker.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/work-order-maker.md', import.meta.url);
const total = (hours, taxOn) => {
  const w = emptyWO(); w.parts = [{ desc: 'Tap', qty: '2', rate: '24.50' }]; w.labour = [{ desc: 'Fit', hours: String(hours), rate: '60' }]; w.taxRate = '10'; w.taxOn = taxOn;
  return woTotals(w).total / 100;
};
const hs = Array.from({ length: 17 }, (_, i) => i * 0.5);
console.log(total(2.5, 'both'), total(2.5, 'parts'), total(0, 'both'));
const fig = chart({
  title: 'Job total by hours worked', xLabel: 'Labour (hours at 60.00)', yLabel: 'Total with 10% tax (dollars)',
  series: [{ name: 'tax on parts and labour', kind: 'line', x: hs, y: hs.map((h) => total(h, 'both')) }, { name: 'tax on parts only', kind: 'line', x: hs, y: hs.map((h) => total(h, 'parts')), dash: '5 4' }],
  xDomain: [0, 8], yDomain: [0, 560], height: 300,
  desc: 'With two taps at 24.50 and 10 percent tax, 2.5 hours of labour gives a total of 218.90 if tax is on parts and labour and 203.90 if tax is on parts only; the gap grows by 6.00 for every hour.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'total', figure(fig, 'Totals from woTotals() in src/lib/everyday/work-order-maker.ts for two taps at 24.50 each plus labour at 60.00 an hour. Where labour is taxed, each extra hour adds 66.00; where it is not, each hour adds 60.00.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
