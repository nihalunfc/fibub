// Figure for src/blog/guides/rent-receipt-maker.md, made with the tool's own code (src/lib/money3/rent.ts: receipts, needsPan, needsStamp, rentPdf).
// Run: node --experimental-transform-types --no-warnings scripts/blog-figures/rent-receipt-maker-guide.mjs
import fs from 'node:fs';
import { registerHooks } from 'node:module';
// rent.ts imports '../docs/invoice' and friends without an extension (fine for the site's bundler); let Node find the .ts files.
registerHooks({ resolve(s, c, next) { try { return next(s, c); } catch (e) { if (/^\.\.?\//.test(s) && !/\.\w+$/.test(s)) return next(s + '.ts', c); throw e; } } });
const { receipts, needsPan, needsStamp, rentPdf } = await import('../../src/lib/money3/rent.ts');
const { chart, figure, inject } = await import('./svg.mjs');

const ART = new URL('../../src/blog/guides/rent-receipt-maker.md', import.meta.url);
const ravi = { landlord: 'L', landAddr: '', pan: '', tenant: 'Ravi', property: 'Flat', amount: 8250, cur: 'INR', mode: 'Cash', from: '2026-04', to: '2027-03', dateRule: 'end', prefix: 'RR' };
const rs = receipts(ravi);
console.log(rs.length, rs[0].no, rs.at(-1).no, rs[0].date, rs[10].date, rs[0].sentence);
console.log(needsPan(8250, 'INR'), needsStamp(8250, 'INR', 'Cash'), needsPan(8500, 'INR'), receipts({ ...ravi, from: '2028-02', to: '2028-02' })[0].date);
const { PDFDocument } = await import('pdf-lib');
console.log('pages', (await PDFDocument.load((await rentPdf(ravi)).bytes)).getPageCount());

// Monthly rent from Rs 2,000 to Rs 15,000: the yearly total, and whether the tool asks for PAN and a stamp box (cash).
const R = Array.from({ length: 53 }, (_, i) => 2000 + i * 250);
const yr = (a) => +(a * 12 / 1000).toFixed(2);
const pan = R.filter((a) => needsPan(a, 'INR')), noPan = R.filter((a) => !needsPan(a, 'INR'));
const firstStamp = R.find((a) => needsStamp(a, 'INR', 'Cash')), firstPan = pan[0];
console.log('first stamp', firstStamp, 'first PAN', firstPan);
const fig = chart({
  title: 'When the tool asks for PAN and a stamp box', xLabel: 'Monthly rent (Rs)', yLabel: 'Rent for 12 months (Rs thousand)',
  series: [
    { name: 'No PAN asked', kind: 'dots', x: noPan, y: noPan.map(yr), size: 3 },
    { name: 'PAN asked', kind: 'dots', x: pan, y: pan.map(yr), size: 3, colour: 'var(--c-tools)' },
    { name: 'Ravi', kind: 'dots', x: [8250, 8500], y: [yr(8250), yr(8500)], size: 5.5, colour: 'var(--ink)', noLegend: true, label: { text: 'Rs 8,250 and 8,500', at: [8250, yr(8250)], dx: -8, dy: -10, anchor: 'end' } },
  ],
  xDomain: [2000, 15000], yDomain: [0, 190], hlines: [{ y: 100, text: 'Rs 1,00,000 a year' }], vlines: [{ x: 5000, text: 'cash over Rs 5,000: stamp box' }], xFmt: (t) => t.toLocaleString('en-IN'), height: 280,
  desc: `PAN is asked from Rs ${firstPan.toLocaleString('en-IN')} a month in these steps (over Rs 1,00,000 a year); with cash, the stamp box appears above Rs 5,000. Ravi's Rs 8,250 makes Rs 99,000 a year (no PAN); Rs 8,500 makes Rs 1,02,000 (PAN asked).`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'limits', figure(fig, 'Yearly rent for monthly rents from Rs 2,000 to Rs 15,000 in steps of Rs 250, coloured by needsPan() from the Rent receipt maker; the dashed upright line is where needsStamp() starts adding a revenue stamp box for cash. Ravi\'s Rs 8,250 sits just under the PAN line and Rs 8,500 just over it. Check the official source for the current rules.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
