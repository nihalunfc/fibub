// Figure for src/blog/guides/golf-club-length.md, made with src/lib/everyday/golf-club-length.ts.
// Run: node --experimental-transform-types scripts/blog-figures/golf-club-length-guide.mjs
import fs from 'node:fs';
import { adjust } from '../../src/lib/everyday/golf-club-length.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/golf-club-length.md', import.meta.url);
const W = Array.from({ length: 11 }, (_, i) => 28 + i); // wrist-to-floor 28..38 in
const s = (p, h, name, dash) => ({ name, kind: 'line', x: W, y: W.map((w) => adjust(p, h, w)), dash });
console.log(adjust('men', 70, 34), adjust('men', 66, 34), adjust('women', 64, 31));
const fig = chart({
  title: 'Length change by wrist-to-floor', xLabel: 'Wrist-to-floor (inches)', yLabel: 'Change (inches)',
  series: [s('men', 66, 'Man, 5 ft 6'), s('men', 74, 'Man, 6 ft 2', '5 4'), s('women', 64, 'Woman, 5 ft 4', '2 3')],
  xDomain: [28, 38], xTicks: [28, 30, 32, 34, 36, 38],
  desc: `A man of 5 ft 6 with a 34 inch wrist-to-floor needs standard length; a man of 6 ft 2 with the same measure needs ${adjust('men', 74, 34)} inch.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'fit', figure(fig, 'Made with adjust() in src/lib/everyday/golf-club-length.ts. Plus means longer than standard. Standard fitting chart; a fitter may differ.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
