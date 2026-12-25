// Figure for src/blog/guides/home-loan-eligibility.md, made with the tool's own maths (src/lib/money/home-loan-eligibility.ts).
// Run: node --experimental-transform-types scripts/blog-figures/home-loan-eligibility-guide.mjs
import fs from 'node:fs';
import { eligibility } from '../../src/lib/money/home-loan-eligibility.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/home-loan-eligibility.md', import.meta.url);
const base = { income: 75000, existing: 8000, rate: 9, years: 25, price: 0, ltv: 80 };
const F = [30, 35, 40, 45, 50, 55, 60];
const solo = F.map((f) => eligibility({ ...base, coIncome: 0, foir: f }).loan / 1e5);
const joint = F.map((f) => eligibility({ ...base, coIncome: 40000, foir: f }).loan / 1e5);
const e = eligibility({ ...base, coIncome: 0, foir: 45, price: 6000000 }), e2 = eligibility({ ...base, coIncome: 40000, foir: 45 });
console.log(e.loan.toFixed(0), e.downPayment.toFixed(0), e2.loan.toFixed(0), e2.room);
const fig = chart({ title: 'Loan by FOIR, 25 years at 9%', xLabel: 'FOIR (% of income)', yLabel: 'Loan (Rs lakh)',
  series: [{ name: 'You alone', kind: 'line', x: F, y: solo }, { name: 'With a co-applicant', kind: 'line', x: F, y: joint, dash: '5 4' }],
  xDomain: [30, 60], yDomain: [0, 80], height: 280, desc: 'The loan rises in a straight line with FOIR; at 45% it is about Rs 30.7 lakh alone and Rs 52.1 lakh with a co-applicant earning Rs 40,000.' });
const caption = 'Maximum loan for Rs 75,000 income and Rs 8,000 of EMIs at 9% for 25 years as the lender FOIR rises, alone and with a co-applicant earning Rs 40,000, from eligibility() in the home loan eligibility tool.';
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'foirloan', figure(fig, caption));
fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
