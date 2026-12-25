// Figure for src/blog/guides/canada-child-benefit-calculator.md, made with the CCB calculator's own maths
// (src/lib/money/ccb.ts: ccb, zeroPoint; July 2026 to June 2027 amounts).
// Run: node --experimental-transform-types scripts/blog-figures/canada-child-benefit-calculator-guide.mjs
import fs from 'node:fs';
import { ccb, zeroPoint } from '../../src/lib/money/ccb.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/canada-child-benefit-calculator.md', import.meta.url);
const fam = { under6: 1, from6: 2, disabled: 1 };
const at = (afni) => ccb({ afni, ...fam });
const a = at(95000), b = at(96000), c = at(45000);
console.log({ max: a.max, red: a.reduction.toFixed(2), annual: a.annual.toFixed(2), monthly: a.monthly.toFixed(2), cdb: a.cdb.toFixed(2), total: a.total.toFixed(2), totalM: a.totalMonthly.toFixed(2), dCCB: (a.annual - b.annual).toFixed(2), dCDB: (a.cdb - b.cdb).toFixed(2), at45: c.annual.toFixed(2), cdb45: c.cdb, zero: zeroPoint(fam) });

const inc = Array.from({ length: 53 }, (_, i) => i * 5000);
const fig = chart({
  title: 'The Okafor family: yearly benefit by family income', xLabel: 'Adjusted family net income ($ thousand)', yLabel: 'Per year ($)',
  series: [
    { name: 'CCB', kind: 'line', x: inc.map((v) => v / 1000), y: inc.map((v) => +at(v).annual.toFixed(2)) },
    { name: 'Disability top-up (CDB)', kind: 'line', x: inc.map((v) => v / 1000), y: inc.map((v) => +at(v).cdb.toFixed(2)), dash: '6 4' },
  ],
  xDomain: [0, 260], yDomain: [0, 24000], vlines: [{ x: 38.237, text: 'step 1' }, { x: 82.847, text: 'step 2' }], height: 270,
  desc: `For one child under 6 and two aged 6 to 17, the CCB is the full $21,923 up to $38,237, $${Math.round(at(95000).annual).toLocaleString('en-CA')} at $95,000 and zero at about $${Math.round(zeroPoint(fam)).toLocaleString('en-CA')}. The disability top-up stays at $3,480 until $82,847.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'curve', figure(fig, 'Yearly CCB and Child Disability Benefit for the worked-example family (one child under 6, two aged 6 to 17, one with the disability tax credit) at incomes from $0 to $260,000, from the calculator\'s ccb(). The dashed lines mark the two income thresholds. July 2026 to June 2027 amounts; check the official source.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
