// Figure for src/blog/guides/envelope-printer.md, made with the Envelope printer's own layout (src/lib/docs/envelope.ts: ENVELOPES, layout)
// and the same standard Helvetica widths the PDF uses (pdf-lib).
// Run: node scripts/blog-figures/envelope-printer-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { ENVELOPES, layout, pageFor } from '../../src/lib/docs/envelope.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/envelope-printer.md', import.meta.url);
const font = await (await PDFDocument.create()).embedFont(StandardFonts.Helvetica);
const measure = (t, s) => font.widthOfTextAtSize(t, s);
const MM = 25.4 / 72;
const base = { feed: 'landscape', ret: ['Meera Iyer', '12 Cedar Lane', 'Kochi 682001'], retSize: 9, recSize: 12, font: 'Helvetica', upper: false, dx: 0, dy: 0, margin: 10 };
const REC = ['Dr Samuel Okafor', 'Flat 4, 27 Harbour View Road', 'Manchester M1 2AB', 'United Kingdom'];

// Worked example: DL, fed long edge first.
const dl = ENVELOPES.find((e) => e.id === 'dl'), L = layout({ ...base, env: dl }, REC, measure), pg = pageFor(dl, 'landscape');
console.log(JSON.stringify({ page: [+(pg.pw / MM).toFixed(1), +(pg.ph / MM).toFixed(1)], items: L.items.map((i) => [i.text, +i.x.toFixed(1), +i.y.toFixed(1), i.size]), widest: +(measure(REC[1], 12) * MM).toFixed(1), shrunk: L.shrunk }));

// Characters of an ordinary address line that fit in the recipient space, at 12 pt and at the 60 % floor (7.2 pt).
const SAMPLE = REC.join(' '), perChar = (s) => (measure(SAMPLE, s) * MM) / SAMPLE.length;
const rows = ENVELOPES.map((e) => { const x = Math.max(e.w * 0.4, base.margin), room = e.w - x - base.margin; return { id: e.id, room: +room.toFixed(1), at12: Math.floor(room / perChar(12)), at72: Math.floor(room / perChar(12 * 0.6)) }; });
console.log(JSON.stringify(rows));
const xs = rows.map((_, i) => i + 1), label = { no10: '#10', dl: 'DL', c5: 'C5', c6: 'C6', a7: 'A7' };
const svg = chart({
  title: 'How long a recipient line can be on each envelope', xLabel: 'Envelope', yLabel: 'Characters per line',
  series: [
    { name: 'At 12 pt', kind: 'dots', x: xs, y: rows.map((r) => r.at12), size: 5 },
    { name: 'Smallest after shrinking (7.2 pt)', kind: 'dots', x: xs, y: rows.map((r) => r.at72), size: 5 },
  ],
  xTicks: xs, xFmt: (t) => label[rows[t - 1]?.id] ?? '', xDomain: [0.5, 5.5], yDomain: [0, 120],
  desc: `At 12 pt Helvetica a recipient line can hold about ${rows[0].at12} characters on a #10 envelope and ${rows[3].at12} on a C6.`, height: 260,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'fit', figure(svg, 'Characters of an ordinary address line (Helvetica, average width of the example address) that fit between 40% across the envelope and the 10 mm right margin. Worked out with the tool\'s own layout rule and the PDF font widths.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
