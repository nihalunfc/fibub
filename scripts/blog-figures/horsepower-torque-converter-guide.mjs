// Figure for src/blog/guides/horsepower-torque-converter.md, made with src/lib/everyday/horsepower-torque-converter.ts.
// Run: node --experimental-transform-types scripts/blog-figures/horsepower-torque-converter-guide.mjs
import fs from 'node:fs';
import { torqueFromHp } from '../../src/lib/everyday/horsepower-torque-converter.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/horsepower-torque-converter.md', import.meta.url);
const X = [2000, 3000, 4000, 5000, 5252, 6000, 7000, 8000];
const s = (hp, name, dash) => ({ name, kind: 'line', x: X, y: X.map((r) => torqueFromHp(hp, r)), dash });
console.log(torqueFromHp(300, 3000), torqueFromHp(300, 5252), torqueFromHp(300, 7000));
const fig = chart({
  title: 'Torque needed for a fixed power', xLabel: 'Engine speed (rpm)', yLabel: 'Torque (lb-ft)',
  series: [s(300, '300 hp'), s(200, '200 hp', '5 4'), s(100, '100 hp', '2 3')], xDomain: [2000, 8000], xTicks: [2000, 3000, 4000, 5252, 7000],
  desc: `To make 300 hp an engine needs ${torqueFromHp(300, 3000).toFixed(0)} lb-ft at 3,000 rpm, 300 lb-ft at 5,252 rpm and ${torqueFromHp(300, 7000).toFixed(0)} lb-ft at 7,000 rpm.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'curve', figure(fig, 'Made with torqueFromHp() in src/lib/everyday/horsepower-torque-converter.ts. The lines cross hp = lb-ft at 5,252 rpm.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
