// Figure for src/blog/guides/purchase-order-maker.md, made with the Purchase order maker's own sums (src/lib/docs/purchase-order-maker.ts: poTotals).
// Run: node --experimental-transform-types --no-warnings scripts/blog-figures/purchase-order-maker-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { registerHooks } from 'node:module';
// The libs import siblings without an extension (fine for the site's bundler); let Node find the .ts file too.
registerHooks({ resolve(s, c, next) { try { return next(s, c); } catch (e) { if (/^\.\.?\//.test(s) && !/\.\w+$/.test(s)) return next(s + '.ts', c); throw e; } } });
const { poTotals, emptyPO } = await import('../../src/lib/docs/purchase-order-maker.ts');
const { chart, figure, inject } = await import('./svg.mjs');
const ART = new URL('../../src/blog/guides/purchase-order-maker.md', import.meta.url);

// Our made-up order: 10 boxes of paper at 12.50 and 4 toner cartridges at 30.00, 15.00 shipping.
const total = (taxRate, disc) => {
  const p = emptyPO();
  p.items = [{ desc: 'Paper', hsn: '', qty: '10', rate: '12.50', tax: '' }, { desc: 'Toner', hsn: '', qty: '4', rate: '30.00', tax: '' }];
  p.taxRate = String(taxRate); p.disc = String(disc); p.shipping = '15';
  return poTotals(p);
};
const rates = Array.from({ length: 21 }, (_, i) => i);
const mk = (d) => rates.map((t) => total(t, d).total / 100);
const t8 = total(8, 0), t8d = total(8, 10);
console.log(JSON.stringify({ sub: t8.subtotal, tax: t8.tax, ship: t8.shipping, total: t8.total, disc10: { discount: t8d.discount, tax: t8d.tax, total: t8d.total } }));
const svg = chart({
  title: 'PO total as the tax rate changes', xLabel: 'Tax rate (%)', yLabel: 'PO total (currency units)',
  series: [
    { name: 'No discount', kind: 'line', x: rates, y: mk(0) },
    { name: '10% discount', kind: 'line', x: rates, y: mk(10) },
  ],
  xDomain: [0, 20], yDomain: [200, 340],
  desc: `For the 245.00 order with 15.00 shipping, the total runs from ${mk(0)[0].toFixed(2)} at 0% tax to ${mk(0)[20].toFixed(2)} at 20% tax; a 10% discount lowers every point.`, height: 280,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'tax', figure(svg, 'Total on a PO for 10 boxes of paper at 12.50 and 4 toner cartridges at 30.00 (goods 245.00) with 15.00 shipping, from poTotals(). Each extra point of tax adds 2.45 with no discount, or 2.205 with a 10% discount, because tax is worked out after the discount. Shipping stays flat.'));
  fs.writeFileSync(ART, md);
  console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
}
