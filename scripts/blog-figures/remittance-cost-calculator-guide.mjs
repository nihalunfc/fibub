// Figure for src/blog/guides/remittance-cost-calculator.md. The Remittance cost calculator's maths lives only inside
// src/tools/remittance-cost-calculator/Tool.astro (calc()), so the lines below are copied from it line for line.
// Run: node scripts/blog-figures/remittance-cost-calculator-guide.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/remittance-cost-calculator.md', import.meta.url);
// --- copied from Tool.astro calc() ---
function calc(amt, mid, top, ps) {
  const rows = [];
  for (const [n, f, r] of ps) {
    const fee = f, rate = r;
    if (!top && fee >= amt) continue;
    const paid = top ? amt + fee : amt, got = (top ? amt : amt - fee) * rate;
    rows.push({ name: n.trim() || 'Provider', paid, got, fee, margin: (mid - rate) / mid * 100, cost: paid - got / mid, eff: got / paid });
  }
  let bi = 0; rows.forEach((r, i) => { if (r.eff > rows[bi].eff) bi = i; });
  const b = rows[bi], worst = rows.reduce((a, r) => (r.eff < a.eff ? r : a), rows[0]);
  return { rows, best: b, worst, more: b.got - worst.got * b.paid / worst.paid };
}
// --- end of copy ---
// Our example: 500 GBP to the Philippines, mid-market 72.40 PHP per GBP (a made-up rate for the example; look up the real one).
const PS = [['High-street bank', 25, 70.1], ['Transfer app', 2.5, 71.95], ['Zero-fee shop', 0, 70.9]];
const ex = calc(500, 72.4, true, PS);
for (const r of ex.rows) console.log(r.name, r.paid.toFixed(2), r.got.toFixed(2), r.margin.toFixed(2) + '%', r.cost.toFixed(2), (r.cost / r.paid * 100).toFixed(2) + '%');
console.log('best', ex.best.name, 'more than worst', ex.more.toFixed(2), 'worst', ex.worst.name);
const exIn = calc(500, 72.4, false, PS); for (const r of exIn.rows) console.log('fee taken out:', r.name, r.got.toFixed(2), r.cost.toFixed(2));
// Figure: real cost as % of what you pay, against the amount sent.
const amts = Array.from({ length: 30 }, (_, i) => 50 + i * 50);
const ser = PS.map(([name], k) => ({ name, kind: 'line', x: amts, y: amts.map((a) => { const r = calc(a, 72.4, true, PS).rows[k]; return +(r.cost / r.paid * 100).toFixed(3); }) }));
for (const a of [100, 165, 170, 200, 1000, 1500]) console.log(a, PS.map((_, k) => { const r = calc(a, 72.4, true, PS).rows[k]; return (r.cost / r.paid * 100).toFixed(2); }).join(' '));
const fig = chart({
  title: 'Real cost of a transfer, by amount', xLabel: 'Amount sent (GBP), fee added on top', yLabel: 'Real cost (% of what you pay)',
  series: ser, xDomain: [50, 1500], yDomain: [0, 25],
  desc: 'With a fixed fee the cost share falls as the amount rises, towards the rate margin alone.', height: 270,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'amount', figure(fig, 'Real cost as a share of what you pay, for the three made-up providers in the example (mid-market 72.40), worked out with the calculator\'s own formula. Fixed fees matter most on small transfers; the rate margin is a floor that never goes away.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
