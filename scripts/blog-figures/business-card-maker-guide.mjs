// Figure for src/blog/guides/business-card-maker.md, made with the Business card maker's own code:
// src/lib/sci/qr.ts (encodeQr, level L as the page uses) and the module size rule in src/lib/docs/bizcard.ts drawQr (side / (n + 2)).
// Run: node scripts/blog-figures/business-card-maker-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { encodeQr, byteCapacity, MAX_VERSION } from '../../src/lib/sci/qr.ts';
import { sheetCells, SHEETS, CARD_SIZES, vcard } from '../../src/lib/docs/bizcard.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/business-card-maker.md', import.meta.url);
const ravi = { name: 'Ravi Menon', title: 'Electrician', company: 'Menon Electric', phone: '+44 7700 900123', email: 'ravi@example.co.uk', web: 'example.co.uk', address: '12 High Street\nLeeds LS1 4AB' };
const v = vcard(ravi), q = encodeQr(v, 'L');
console.log('vcard bytes', new TextEncoder().encode(v).length, 'version', q.version, 'modules', q.size, 'back mm', (24 / (q.size + 2)).toFixed(2), 'front mm', (17 / (q.size + 2)).toFixed(2));
for (const s of SHEETS) for (const c of CARD_SIZES) { const g = sheetCells(s, c); console.log(s.id, c.id, g.x0.toFixed(2), g.y0.toFixed(2)); }
const max = byteCapacity(MAX_VERSION, 'L');
const len = [], back = [], front = [];
for (let n = 10; n <= max; n += 3) { const m = encodeQr('x'.repeat(n), 'L').size; len.push(n); back.push(+(24 / (m + 2)).toFixed(3)); front.push(+(17 / (m + 2)).toFixed(3)); }
console.log('max bytes', max);
const svg = chart({
  title: 'QR module size on a business card as the text grows', xLabel: 'Bytes of text in the QR code', yLabel: 'Module size (mm)',
  series: [{ name: '24 mm code (back)', kind: 'line', x: len, y: back }, { name: '17 mm code (one side)', kind: 'line', x: len, y: front }],
  xDomain: [0, 280], yDomain: [0, 1.4], vlines: [{ x: 188, text: "Ravi's vCard, 188 bytes", left: true }],
  desc: `Module size falls from ${back[0]} mm to ${back[back.length - 1]} mm on a 24 mm code as text grows from 10 to ${max} bytes.`, height: 280,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'qr', figure(svg, `Size of one QR module for text of 10 to ${max} bytes (the tool's level-L limit), at the two code widths the card uses. Worked out with the tool's own encodeQr().`));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
