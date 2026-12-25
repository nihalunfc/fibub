// Figure for src/blog/guides/receipt-maker.md, made with the tool's own code (src/lib/docs/receipt-maker.ts).
// Run: node --experimental-transform-types --no-warnings scripts/blog-figures/receipt-maker-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { registerHooks } from 'node:module';
// Some libs import without an extension (fine for the site's bundler); let Node find the .ts file too.
registerHooks({ resolve(s, c, next) { try { return next(s, c); } catch (e) { if (/^\.\.?\//.test(s) && !/\.\w+$/.test(s)) return next(s + '.ts', c); throw e; } } });
const { chart, figure, inject } = await import('./svg.mjs');
const ART = new URL('../../src/blog/guides/receipt-maker.md', import.meta.url);
const put = (name, svg, caption) => { if (!fs.existsSync(ART)) return; fs.writeFileSync(ART, inject(fs.readFileSync(ART, 'utf8'), name, figure(svg, caption))); console.log('Chart written:', name, (svg.length / 1024).toFixed(1) + ' KB'); };
const { emptyReceipt, receiptTotals } = await import('../../src/lib/docs/receipt-maker.ts');
const it = (desc, qty, rate) => ({ desc, hsn: '', qty: String(qty), rate: String(rate), tax: '' });
const base = () => { const r = emptyReceipt(); r.items = [it('Coffee beans', 2, 14.5), it('Mug', 1, 9.99)]; r.taxRate = '8'; return r; };
const t0 = receiptTotals({ ...base(), paid: '50' });
console.log('example', t0.subtotal, t0.tax, t0.total, t0.change);
const paid = Array.from({ length: 61 }, (_, i) => i);
const net = paid.map((p) => { const t = receiptTotals({ ...base(), paid: String(p) }); return (t.change - t.balance) / 100; });
const at = (p) => net[p];
const svg = chart({
  title: 'Change given or balance due', xLabel: 'Amount handed over', yLabel: 'Change (+) or balance due (-)',
  series: [{ name: 'receiptTotals()', kind: 'line', x: paid, y: net }],
  xDomain: [0, 60], yDomain: [-45, 20], hlines: [{ y: 0, text: 'paid exactly' }], vlines: [{ x: 42.11, text: 'total 42.11' }], height: 280,
  xFmt: (v) => v.toFixed(0), yFmt: (v) => v.toFixed(0),
  desc: `Handing over 0 leaves ${at(0)} due, 40 leaves ${at(40)} due, 50 gives ${at(50)} change and 60 gives ${at(60)} change on the 42.11 basket.`,
});
put('change', svg, 'The coffee and mug basket (total 42.11 with 8% tax), with the amount handed over run from 0 to 60 through the receipt maker\'s own receiptTotals(). Below the total the line shows what is still owed; above it, the change. The slope is 1 because every extra coin moves the answer by exactly that coin.');
