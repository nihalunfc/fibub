// Figure for src/blog/guides/quote-maker.md, made with the tool's own code (src/lib/docs/quote-maker.ts).
// Run: node --experimental-transform-types --no-warnings scripts/blog-figures/quote-maker-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { registerHooks } from 'node:module';
// Some libs import without an extension (fine for the site's bundler); let Node find the .ts file too.
registerHooks({ resolve(s, c, next) { try { return next(s, c); } catch (e) { if (/^\.\.?\//.test(s) && !/\.\w+$/.test(s)) return next(s + '.ts', c); throw e; } } });
const { chart, figure, inject } = await import('./svg.mjs');
const ART = new URL('../../src/blog/guides/quote-maker.md', import.meta.url);
const put = (name, svg, caption) => { if (!fs.existsSync(ART)) return; fs.writeFileSync(ART, inject(fs.readFileSync(ART, 'utf8'), name, figure(svg, caption))); console.log('Chart written:', name, (svg.length / 1024).toFixed(1) + ' KB'); };
const { emptyQuote, quoteTotals } = await import('../../src/lib/docs/quote-maker.ts');
const it = (desc, qty, rate) => ({ desc, hsn: '', qty: String(qty), rate: String(rate), tax: '' });
const mk = (d) => { const q = emptyQuote(); q.labour = [it('Tiling', 12, 45)]; q.materials = [it('Tiles', 8, 32.5), it('Grout', 3, 12)]; q.taxRate = '10'; q.date = '2026-12-08'; q.validDays = '30'; q.depositPct = String(d); return quoteTotals(q); };
const e = mk(25); console.log('example', e.labourSub, e.materialsSub, e.subtotal, e.tax, e.total, e.deposit, e.balance, e.validUntil);
const P = Array.from({ length: 101 }, (_, i) => i);
const dep = P.map((d) => mk(d).deposit / 100), bal = P.map((d) => mk(d).balance / 100);
const svg = chart({
  title: 'Deposit and balance for a 919.60 job', xLabel: 'Deposit asked for', yLabel: 'Amount',
  series: [{ name: 'Deposit', kind: 'line', x: P, y: dep }, { name: 'Balance after deposit', kind: 'line', x: P, y: bal, dash: '5 4' }],
  xDomain: [0, 100], yDomain: [0, 1000], vlines: [{ x: 25, text: '25 %' }], xFmt: (v) => v + ' %', height: 280,
  desc: `At 25 % the deposit is ${dep[25]} and the balance ${bal[25]}; at 50 % each is ${dep[50]}; at 100 % the deposit is ${dep[100]} and the balance ${bal[100]}.`,
});
put('deposit', svg, 'The tiling quote (labour 540.00, materials 296.00, 10% tax, total 919.60) with the deposit percent run from 0 to 100 through quoteTotals(). The two lines always add up to the total; at 25% they read 229.90 and 689.70, as in the worked example.');
