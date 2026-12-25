// Figure for src/blog/guides/password-protect-pdf.md, made with the tool's own code
// (src/lib/docs/pdfprotect.ts: protectPdf, permBits), on plain test PDFs from tests/lib/pdfkit.mjs, read back with pdfjs-dist.
// Run: node --experimental-transform-types scripts/blog-figures/password-protect-pdf-guide.mjs
import fs from 'node:fs';
import { protectPdf, permBits, ALL_PERMS } from '../../src/lib/docs/pdfprotect.ts';
import { makePdf } from '../../tests/lib/pdfkit.mjs';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/password-protect-pdf.md', import.meta.url);
const perms = { ...ALL_PERMS, edit: false, assemble: false };
console.log({ all: permBits(ALL_PERMS), noPrintCopy: permBits({ ...ALL_PERMS, print: false, copy: false }), example: permBits(perms) });
// The worked example: a 3-page PDF locked with river-lamp-orbit-47, read back with PDF.js.
const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
const open = async (buf, password) => { try { return await pdfjs.getDocument({ data: new Uint8Array(buf), password, isEvalSupported: false, useSystemFonts: true }).promise; } catch (e) { return e.name; } };
const three = await protectPdf(new Uint8Array(await makePdf(3, 'Payslip')), { userPassword: 'river-lamp-orbit-47', perms });
const good = await open(three, 'river-lamp-orbit-47');
console.log({ none: await open(three), wrong: await open(three, 'river-lamp'), pages: good.numPages, perms: await good.getPermissions(), P: /\/P (-?\d+)/.exec(Buffer.from(three).toString('latin1'))?.[1] });
console.log({ y12: 94 ** 12 / 1e10 / (365.25 * 86400), s8: 26 ** 8 / 1e10 });
// File size before and after locking, for plain one-line test pages.
const N = [1, 2, 5, 10, 20, 30, 40, 50];
const before = [], after = [];
for (const n of N) { const src = await makePdf(n, 'Page'); const out = await protectPdf(new Uint8Array(src), { userPassword: 'river-lamp-orbit-47', perms }); before.push(+(src.length / 1024).toFixed(2)); after.push(+(out.length / 1024).toFixed(2)); }
console.log(N.map((n, i) => [n, before[i], after[i], +(after[i] - before[i]).toFixed(2)]));
const per = ((after.at(-1) - before.at(-1)) - (after[0] - before[0])) / (N.at(-1) - N[0]) * 1024;
const svg = chart({
  title: 'File size before and after locking', xLabel: 'Pages (one line of text each)', yLabel: 'File size (KB)',
  series: [{ name: 'Before', kind: 'line', x: N, y: before, dash: '6 4', colour: 'var(--muted)' }, { name: 'Locked with AES-256', kind: 'line', x: N, y: after }],
  xDomain: [0, 50], height: 250,
  desc: `A 1-page test PDF grows from ${before[0]} to ${after[0]} KB when locked and a 50-page one from ${before.at(-1)} to ${after.at(-1)} KB, about ${Math.round(per)} bytes more per extra page.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'size', figure(svg, 'Plain test PDFs of 1 to 50 pages, locked by the tool\'s protectPdf() with the example\'s settings. Locking adds a 16-byte starting block and padding to every string and stream, and writes the file without compressed object streams. Real files with images grow by a smaller share.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
