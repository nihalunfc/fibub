// Figure for src/blog/guides/petty-cash-log.md, made with the Petty cash log's own code (src/lib/money/petty-cash-log.ts: ledger, reconcile).
// Run: node --experimental-transform-types --no-warnings scripts/blog-figures/petty-cash-log-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { registerHooks } from 'node:module';
// The libs import siblings without an extension (fine for the site's bundler); let Node find the .ts file too.
registerHooks({ resolve(s, c, next) { try { return next(s, c); } catch (e) { if (/^\.\.?\//.test(s) && !/\.\w+$/.test(s)) return next(s + '.ts', c); throw e; } } });
const { ledger, reconcile } = await import('../../src/lib/money/petty-cash-log.ts');
const { chart, figure, inject } = await import('./svg.mjs');
const ART = new URL('../../src/blog/guides/petty-cash-log.md', import.meta.url);

// Our made-up month: a 200.00 float, eight spends and two top-ups (amounts in cents).
const E = (kind, cents, cat) => ({ date: '', kind, desc: '', cat, receipt: '', cents });
const entries = [E('out', 1250, 'Postage and courier'), E('out', 4500, 'Postage and courier'), E('in', 5000, ''), E('out', 825, 'Refreshments'), E('out', 3150, 'Office supplies'),
  E('out', 2200, 'Cleaning'), E('out', 6000, 'Repairs'), E('in', 4000, ''), E('out', 1800, 'Refreshments'), E('out', 2975, 'Travel and fuel')];
const L = ledger(20000, entries);
const x = [0, ...L.rows.map((_, i) => i + 1)], y = [200, ...L.rows.map((r) => r.balance / 100)];
const rc = reconcile(L.balance, 13500);
console.log(JSON.stringify({ balance: L.balance, topups: L.topups, spent: L.spent, lowest: L.lowest, byCat: L.byCat, refill: 20000 - L.balance, rc }));
const svg = chart({
  title: 'Running balance of a 200.00 float', xLabel: 'Entry number (0 is the opening float)', yLabel: 'Balance in the book',
  series: [{ name: 'Balance', kind: 'line', x, y }, { name: 'Balance', kind: 'dots', x, y, size: 3.5, noLegend: true }],
  xDomain: [0, 10], yDomain: [0, 260], hlines: [{ y: 200, text: 'Float 200.00' }],
  desc: `The balance falls from 200.00 to ${(L.lowest / 100).toFixed(2)} at its lowest and ends at ${(L.balance / 100).toFixed(2)} after two top-ups.`, height: 280,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'balance', figure(svg, 'Ten made-up entries through ledger(): eight spends and two top-ups on a 200.00 float. The balance never goes below zero here; the two small rises are the top-ups.'));
  fs.writeFileSync(ART, md);
  console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
}
