// Figure for src/blog/guides/credit-note-maker.md, made with the Credit note maker's own code (calc() in src/lib/docs/invoice.ts, as used by src/lib/docs/credit-note-maker.ts).
// Run: node --experimental-transform-types scripts/blog-figures/credit-note-maker-guide.mjs
import fs from 'node:fs';
import { register } from 'node:module';
import { chart, figure, inject } from './svg.mjs';
// The docs libraries import each other without file endings (the site's bundler allows that); let Node resolve them too.
register('data:text/javascript,' + encodeURIComponent("export async function resolve(s, c, n) { try { return await n(s, c); } catch (e) { if (s.startsWith('.')) return n(s + '.ts', c); throw e; } }"));
const { emptyCredit, creditTotals } = await import('../../src/lib/docs/credit-note-maker.ts');
const { fmt } = await import('../../src/lib/docs/invoice.ts');
const ART = new URL('../../src/blog/guides/credit-note-maker.md', import.meta.url);
const credit = (qty, rate = '13') => { const c = emptyCredit(); Object.assign(c.inv, { taxMode: 'one', taxName: 'HST', taxRate: rate, cur: 'USD' }); c.inv.items = [{ desc: 'Chair', hsn: '', qty: String(qty), rate: '120', tax: '' }]; return creditTotals(c); };
console.log(credit(4).display, credit(2).display, credit(2).taxes, credit(2).words);
const Q = [0, 1, 2, 3, 4];
const fig = chart({
  title: 'Invoice of 4 chairs at $120 + 13% HST: what is left after a credit', xLabel: 'Chairs credited', yLabel: 'Amount ($)',
  series: [
    { name: 'Credit note total', kind: 'line', x: Q, y: Q.map((q) => credit(q).total / 100) },
    { name: 'Still owed on the invoice', kind: 'line', x: Q, y: Q.map((q) => (credit(4).total - credit(q).total) / 100), dash: '6 3' },
  ],
  xDomain: [0, 4], yDomain: [0, 600], xTicks: Q, height: 300,
  desc: `The invoice totals ${credit(4).display}. Crediting 2 chairs is a credit note for ${credit(2).display}, leaving ${fmt(credit(4).total - credit(2).total, 'USD')} owed; crediting all 4 leaves nothing.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'credit-left', figure(fig, 'The credit note total (solid) and what is still owed on the original invoice (dashed) as chairs are credited, using the same sums as the Invoice maker (calc() in src/lib/docs/invoice.ts). Because the tax is repeated at the same rate, the two always add up to the invoice total of $542.40.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
