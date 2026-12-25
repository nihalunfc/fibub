// Figure for src/blog/guides/self-employed-tax-canada.md, made with the tool's own maths
// (src/lib/money/self-employed-canada.ts: seCanada, which builds on canadaTax() in canada-income-tax.ts).
// Run: node scripts/blog-figures/self-employed-tax-canada-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { seCanada } from '../../src/lib/money/self-employed-canada.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/self-employed-tax-canada.md', import.meta.url);
const ex = seCanada({ prov: 'BC', net: 55000, other: 0, rrsp: 0 });
const exR = seCanada({ prov: 'BC', net: 55000, other: 0, rrsp: 5000 });
const small = seCanada({ prov: 'BC', net: 20000, other: 0, rrsp: 0 });
console.log({ cpp: ex.cpp, ded: ex.deduction, taxable: ex.taxable, fed: ex.federal, prov: ex.provincial, inc: ex.incomeTax, owing: ex.owing, each: ex.each, keep: ex.keep, share: ex.share, marg: ex.marginal },
  { rrspInc: exR.incomeTax, rrspOwing: exR.owing, saved: +(ex.owing - exR.owing).toFixed(2) }, { smallOwing: small.owing, need: small.need });

const xs = Array.from({ length: 29 }, (_, i) => 10000 + i * 5000);
const pc = (prov, k) => xs.map((x) => { const r = seCanada({ prov, net: x, other: 0, rrsp: 0 }); return +(100 * (k === 'cpp' ? r.cpp / x : r.share)).toFixed(2); });
const fig = chart({
  title: 'Share of business income that goes to tax and CPP, 2026', xLabel: 'Net self-employment income (CAD, thousands)', yLabel: '% of net income',
  series: [
    { name: 'Tax + CPP, British Columbia', kind: 'line', x: xs.map((x) => x / 1000), y: pc('BC') },
    { name: 'Tax + CPP, Ontario', kind: 'line', x: xs.map((x) => x / 1000), y: pc('ON') },
    { name: 'CPP alone', kind: 'line', dash: '4 4', x: xs.map((x) => x / 1000), y: pc('BC', 'cpp') },
  ],
  xDomain: [10, 150], yDomain: [0, 35], height: 290, vlines: [{ x: 74.6, text: 'CPP2 from $74,600' }, { x: 85, text: 'CPP stops at $85,000', dy: 16 }],
  desc: 'Tax plus CPP rises from about 8 percent of net income at $10,000 (almost all of it CPP) to about 30 percent at $150,000; CPP alone peaks near 11 percent around $85,000 and then falls as a share.',
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'share', figure(fig, 'Figure 1. Income tax and both halves of CPP as a share of net self-employment income, worked out with the calculator\'s own 2026 tables for a single filer with no other income or deductions. CPP stops growing at $85,000, so above that its share shrinks while income tax keeps climbing. An estimate; check the official source.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB', pc('BC').filter((_, i) => [0, 14, 28].includes(i)), Math.max(...pc('BC', 'cpp')));
