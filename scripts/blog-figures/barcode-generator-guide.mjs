// Figures for src/blog/guides/barcode-generator.md, made with the Barcode generator's own code
// (src/lib/web/barcode.ts: encode, code128Values, layout). The sheet maths (sheetGeometry, sheetInfo and lay) lives only in
// src/tools/barcode-generator/Tool.astro and is copied below line for line, with the default height (100 %) and numbers shown.
// Run: node --experimental-transform-types scripts/blog-figures/barcode-generator-guide.mjs
import fs from 'node:fs';
import { encode, code128Values, layout } from '../../src/lib/web/barcode.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/barcode-generator.md', import.meta.url);

// Worked-example checks.
const e1 = encode('ean13', '629104150021'), e2 = encode('isbn13', '123456789X'), v = code128Values('BOX-2026-000417');
const box = encode('code128', 'BOX-2026-000417');
// Copied from Tool.astro (lay, sheetGeometry, sheetInfo), A4, 28.35 pt margin, height 100 %, text on.
const lay = (e) => { const ean = e.kind === 'ean13' || e.kind === 'isbn13' || e.kind === 'upca'; const base = ean ? 58 : Math.max(36, Math.min(80, Math.round(e.modules.length * 0.2))); return layout(e, { barH: Math.round(base * 100 / 100), text: true }); };
const narrow = (e, cols, rows, W = 595.28, H = 841.89) => { const m = 28.35, cw = (W - 2 * m) / cols, ch = (H - 2 * m) / rows; const l = lay(e); const sc = Math.min(cw * 0.84 / l.w, ch * 0.84 / l.h); return sc / 72 * 25.4; };
console.log({ ean: e1.text, isbn: e2.text, c128: v, symbols: v.length - 1, check: v[v.length - 2], boxModules: box.modules.length, mm38: narrow(e1, 3, 8).toFixed(2), mm410: narrow(e1, 4, 10).toFixed(2) });

// Figure 1: width in modules as the text grows (digits only, and capital letters only).
const lens = Array.from({ length: 10 }, (_, i) => 2 * (i + 1));
const digits = (n) => '1234567890'.repeat(3).slice(0, n), letters = (n) => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.slice(0, n);
const mods = (k, s) => encode(k, s).modules.length;
const fig1 = chart({
  title: 'How wide the code gets as the text grows', xLabel: 'Characters in the text', yLabel: 'Width (modules)',
  series: [
    { name: 'Code 128, digits', kind: 'line', x: lens, y: lens.map((n) => mods('code128', digits(n))) },
    { name: 'Code 128, letters', kind: 'line', x: lens, y: lens.map((n) => mods('code128', letters(n))), dash: '6 4' },
    { name: 'Code 39', kind: 'line', x: lens, y: lens.map((n) => mods('code39', letters(n))), dash: '2 3' },
  ],
  xDomain: [2, 20], height: 260,
  desc: `For 20 characters, Code 128 is ${mods('code128', digits(20))} modules wide for digits and ${mods('code128', letters(20))} for letters; Code 39 is ${mods('code39', letters(20))}.`,
});
// Figure 2: narrowest bar of the EAN-13 example on an A4 sheet, by columns, at 8 and 10 rows.
const cols = [1, 2, 3, 4, 5, 6, 7, 8];
const fig2 = chart({
  title: 'EAN-13 narrowest bar on an A4 label sheet', xLabel: 'Columns of labels', yLabel: 'Narrowest bar (mm)',
  series: [
    { name: '8 rows', kind: 'line', x: cols, y: cols.map((c) => +narrow(e1, c, 8).toFixed(3)) },
    { name: '10 rows', kind: 'line', x: cols, y: cols.map((c) => +narrow(e1, c, 10).toFixed(3)), dash: '6 4' },
  ],
  xDomain: [1, 8], yDomain: [0, 1.2], hlines: [{ y: 0.26, text: '0.26 mm warning' }], height: 260,
  desc: `The EAN-13 example's narrowest bar is ${narrow(e1, 3, 8).toFixed(2)} mm at 3 by 8 and ${narrow(e1, 4, 10).toFixed(2)} mm at 4 by 10; at 6 columns it drops to ${narrow(e1, 6, 8).toFixed(2)} mm, below the 0.26 mm warning.`,
});
console.log(cols.map((c) => [c, narrow(e1, c, 8).toFixed(2), narrow(e1, c, 10).toFixed(2)]), lens.map((n) => [n, mods('code128', digits(n)), mods('code128', letters(n)), mods('code39', letters(n))]));
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'width', figure(fig1, 'Barcode width in modules (the narrowest bar) for texts of 2 to 20 digits or capital letters, from the tool\'s encode(). Code 128 packs digit pairs into one symbol; Code 39 spends 16 modules on every character, gap included.'));
md = inject(md, 'sheet', figure(fig2, 'The narrowest bar of the EAN-13 6291041500213 on an A4 sheet, using the page\'s own sheet maths, for 1 to 8 columns at 8 and 10 rows. Below the dashed line the tool warns that the code may not scan.'));
fs.writeFileSync(ART, md);
console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
