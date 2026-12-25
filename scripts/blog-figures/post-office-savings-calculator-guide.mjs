// Figure for src/blog/guides/post-office-savings-calculator.md, made with the Post office calculator's own code
// (src/lib/money/post-office.ts: calc and SCHEMES). Rs 2,00,000 in NSC, a 5-year Time Deposit and KVP, year by year,
// and the same money in MIS with the monthly interest added up (not reinvested).
// Rates are the tool's notified rates for October to December 2026 (see the guide's sources).
// Run: node scripts/blog-figures/post-office-savings-calculator-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { register } from 'node:module';
// The money library imports its neighbours without the .ts ending (as Astro allows); add it so plain Node can load it.
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, next) { try { return await next(s, c); } catch (e) { if (/^\\.{1,2}\\//.test(s) && !/\\.\\w+$/.test(s)) return next(s + '.ts', c); throw e; } }`));
const { calc, SCHEMES } = await import('../../src/lib/money/post-office.ts');
const { chart, figure, inject } = await import('./svg.mjs');

const ART = new URL('../../src/blog/guides/post-office-savings-calculator.md', import.meta.url);
const A = 200000, rate = (id) => SCHEMES.find((s) => s.id === id).rate;
const nsc = calc('nsc', A, rate('nsc')), td = calc('td', A, rate('td'), 5), kvp = calc('kvp', A, rate('kvp')), mis = calc('mis', A, rate('mis'));
const lakh = (v) => +(v / 100000).toFixed(3);
const series = (r) => ({ x: [0, ...r.rows.map((_, i) => (r.rows[i].label === 'Month 115' ? 115 / 12 : i + 1))], y: [lakh(A), ...r.rows.map((x) => lakh(x.balance))] });
const misX = [0, 1, 2, 3, 4, 5], misY = misX.map((y) => lakh(A + mis.each * 12 * y));
console.log({ nsc: nsc.maturity.toFixed(2), td: td.maturity.toFixed(2), kvp: kvp.maturity, mis: mis.each, misTotal: mis.interest });

const fig = chart({
  title: 'Rs 2 lakh in four post office schemes', xLabel: 'Years', yLabel: 'Value (Rs lakh)',
  series: [
    { name: 'KVP', kind: 'line', ...series(kvp) },
    { name: 'Time Deposit, 5 years', kind: 'line', ...series(td) },
    { name: 'NSC', kind: 'line', ...series(nsc), dash: '5 4' },
    { name: 'MIS (interest paid out)', kind: 'line', x: misX, y: misY, colour: 'var(--muted)', dash: '2 3' },
  ],
  xDomain: [0, 10], yDomain: [1.8, 4.2], xTicks: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  desc: `After 5 years NSC reaches Rs ${nsc.maturity.toFixed(0)}, the Time Deposit Rs ${td.maturity.toFixed(0)}, and MIS has paid Rs ${mis.interest.toFixed(0)} in interest; KVP doubles to Rs 4 lakh at 115 months.`, height: 300,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'growth', figure(fig, `Figure 1. Rs 2,00,000 at the October to December 2026 rates (NSC 7.7 %, Time Deposit 7.5 %, KVP 7.5 %, MIS 7.4 %), from the calculator's own calc(). NSC and the Time Deposit almost overlap; MIS shows the deposit plus the monthly interest added up, not reinvested. Check the official source for today's rates.`));
  fs.writeFileSync(ART, md);
  console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
