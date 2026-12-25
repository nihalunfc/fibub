// Figure for src/blog/guides/balance-transfer-calculator.md.
// The Balance transfer tool keeps its maths inside src/tools/balance-transfer-calculator/Tool.astro, so `sim` and the
// break-even loop below are copied line for line from that file. Run: node scripts/blog-figures/balance-transfer-calculator-guide.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/balance-transfer-calculator.md', import.meta.url);
// --- copied from Tool.astro ---
const sim = (start, aprOf, pay) => {
  const rows = []; let b = start;
  for (let m = 1; m <= 600 && b > 0.005; m++) {
    const apr = aprOf(m), i = b * apr / 1200;
    const paid = Math.min(pay, b + i); b = b + i - paid;
    rows.push({ m, apr, interest: i, paid, bal: b < 0.005 ? 0 : b });
    if (m > 12 && pay <= i) return { rows, ok: false };
  }
  return { rows, ok: rows.length === 0 || rows[rows.length - 1].bal === 0 };
};
const sum = (r, k) => r.reduce((a, x) => a + x[k], 0);
// --- end of copy ---
function compare(bal, apr, pay, fee, promo, pm, go) {
  const feeAmt = bal * fee / 100, A = sim(bal, () => apr, pay), B = sim(bal + feeAmt, (m) => (m <= pm ? promo : go), pay);
  const intA = sum(A.rows, 'interest'), intB = sum(B.rows, 'interest');
  let be = 0, ca = 0, cb = feeAmt;
  for (let m = 1; m <= Math.max(A.rows.length, B.rows.length); m++) { ca += A.rows[m - 1]?.interest ?? 0; cb += B.rows[m - 1]?.interest ?? 0; if (ca > cb) { be = m; break; } }
  const atEnd = pm > 0 && pm < B.rows.length ? B.rows[pm - 1].bal : 0;
  return { feeAmt, monthsA: A.rows.length, intA, monthsB: B.rows.length, intB, costB: intB + feeAmt, save: intA - intB - feeAmt, be, atEnd };
}
// Our own example: 3,200 at 24.99%, 150 a month; offer 4% fee, 0% promo, 26.99% after.
const ex = compare(3200, 24.99, 150, 4, 0, 15, 26.99);
console.log(JSON.stringify({ ex, short: compare(3200, 24.99, 150, 4, 0, 6, 26.99), none: compare(3200, 24.99, 150, 4, 0, 0, 26.99) }));
const pms = Array.from({ length: 25 }, (_, i) => i);
const costs = pms.map((pm) => +compare(3200, 24.99, 150, 4, 0, pm, 26.99).costB.toFixed(2));
const svg = chart({
  title: 'Moving 3,200 at 150 a month: cost by promo length', xLabel: 'Months at 0% (promo length)', yLabel: 'Total cost: fee + interest',
  series: [{ name: 'Transfer (4% fee, 26.99% after)', kind: 'line', x: pms, y: costs }],
  hlines: [{ y: +ex.intA.toFixed(2), text: 'Keep the card at 24.99%' }], xDomain: [0, 24], yDomain: [0, 1600],
  desc: `With no promo the transfer costs ${costs[0]}; with 6 months ${costs[6]}; with 15 months ${costs[15]}; keeping the card costs ${ex.intA.toFixed(2)}.`, height: 280,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'promo', figure(svg, 'Total cost of moving a 3,200 balance (4% fee, 0% promo, then 26.99%) for promo lengths of 0 to 24 months, paying 150 a month, against the interest of keeping the card at 24.99%. Our own example, worked out with the code copied from the tool.'));
fs.writeFileSync(ART, md);
console.log(costs.join(' '));
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
