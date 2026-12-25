// #T1100 Barcode maker
import * as B from '../../src/lib/web/barcode.ts';
import { PDFDocument } from 'pdf-lib';
import { readFileSync } from 'node:fs';
import { unzipSync } from 'fflate';
export const path = '/documents/barcode-generator/';

// Independent read-back: turn the modules into element widths and look each symbol up again.
const runs = (m) => { const r = []; let c = 1; for (let i = 1; i < m.length; i++) { if (m[i] === m[i - 1]) c++; else { r.push(c); c = 1; } } r.push(c); return r; };
function decode128(m) {
  const pats = B.code128Patterns(); const r = runs(m); const vals = [];
  for (let i = 0; i + 7 <= r.length; i += 6) { const s = r.slice(i, i + 6).join(''); const v = pats.indexOf(s); if (v < 0) break; vals.push(v); }
  return vals;
}
export default async ({ page, check, BASE, OUT }) => {
  { const c = B.encode('code128', 'BOX-2026-000417'); check(c.ok && c.note.startsWith('15 symbols') && c.modules.length === 15 * 11 + 13, 'barcode-generator: Code 128 note counts start, data and check symbols (15 for BOX-2026-000417)'); }
  // check digits against published numbers
  check(B.eanCheck('400638133393') === 1 && B.eanCheck('978030640615') === 7 && B.upcCheck('03600029145') === 2 && B.upcCheck('04210000526') === 4 && B.isbn10Check('030640615') === '2', 'barcode-generator: check digits match known EAN, ISBN and UPC numbers');
  const e = B.encode('ean13', '4006381333931'), e2 = B.encode('ean13', '400638133393'), e3 = B.encode('ean13', '4006381333932');
  check(e.ok && e.modules.length === 95 && e2.text === '4006381333931' && !e3.ok && e3.error.includes('should be 1'), 'barcode-generator: EAN-13 is 95 modules, adds and checks the check digit');
  const bits = e.modules.join('');
  check(bits.startsWith('101') && bits.slice(45, 50) === '01010' && bits.endsWith('101') && bits.slice(3, 10) === '0001101', 'barcode-generator: EAN-13 guards in place and first left digit uses the L pattern for 0');
  const u = B.encode('upca', '036000291452'); check(u.ok && u.modules.length === 95 && B.encode('upca', '03600029145').text === '036000291452', 'barcode-generator: UPC-A is 95 modules and the 11-digit form is completed');
  const i10 = B.encode('isbn13', '0-306-40615-2'), i13 = B.encode('isbn13', '978-0-306-40615-7');
  check(i10.ok && i10.text === '9780306406157' && i13.ok && i13.text === '9780306406157' && !B.encode('isbn13', '9780306406158').ok, 'barcode-generator: ISBN-10 converts to 9780306406157; a wrong check digit is refused');
  const p = B.code128Patterns(); check(p.length === 107 && new Set(p).size === 107 && p.slice(0, 106).every((s) => [...s].reduce((a, c) => a + +c, 0) === 11), 'barcode-generator: Code 128 table has 107 distinct symbols of 11 modules');
  check(JSON.stringify(B.code128Values('PJJ123C', 'A')) === JSON.stringify([103, 48, 42, 42, 17, 18, 19, 35, 54, 106]) && JSON.stringify(B.code128Values('12345678')) === JSON.stringify([105, 12, 34, 56, 78, 47, 106]), 'barcode-generator: Code 128 check characters 54 (PJJ123C, set A) and 47 (12345678, set C)');
  const c1 = B.encode('code128', 'Hello'); check(c1.ok && c1.modules.length === 90 && JSON.stringify(decode128(c1.modules)) === JSON.stringify([104, 40, 69, 76, 76, 79, 76]), 'barcode-generator: Code 128 "Hello" is 90 modules and reads back (start B, then the characters, check 76)');
  const mixed = B.code128Values('AB123456CD'); check(mixed.indexOf(99) === 3 && mixed.indexOf(100) === 7 && mixed[0] === 104, 'barcode-generator: digit run switches to set C and back to B');
  const t39 = B.code39Patterns(); check(Object.keys(t39).length === 44 && new Set(Object.values(t39)).size === 44 && Object.values(t39).every((s) => s.split('').filter((c) => c === 'w').length === 3), 'barcode-generator: Code 39 table has 44 distinct symbols, 3 wide of 9 each');
  const c39 = B.encode('code39', 'FIBUB-123'), c39m = B.encode('code39', 'CODE39', { mod43: true });
  check(c39.ok && c39.modules.length === 11 * 15 + 10, 'barcode-generator: Code 39 FIBUB-123 is 175 modules (11 symbols of 15, 10 gaps)');
  check(c39m.ok && c39m.text === 'CODE39W' && !B.encode('code39', 'a_b').ok, 'barcode-generator: Code 39 mod 43 check for CODE39 is W (75 mod 43 = 32); underscore refused');
  const lay = B.layout(e); check(lay.rects.length === 30 && lay.w === 95 + 22 && B.toSvg(lay, 2).startsWith('<svg') && B.toSvg(lay, 2).includes('<text'), 'barcode-generator: layout and SVG output');

  await page.goto(`${BASE}/documents/barcode-generator/`); await page.waitForTimeout(500);
  check((await page.textContent('.bc .bc-info')).startsWith('4006381333931'), 'barcode-generator: page shows the default EAN with check digit added');
  await page.fill('.bc .bc-in', '4006381333932');
  check((await page.textContent('.bc .bc-err')).includes('should be 1') && await page.locator('.bc .bc-png').isDisabled(), 'barcode-generator: wrong check digit gives a message and disables download');
  await page.selectOption('.bc .bc-type', 'code128'); await page.fill('.bc .bc-in', 'FIBUB-1\nFIBUB-2\né');
  check((await page.locator('.bc .bc-list li').count()) === 3 && (await page.locator('.bc .bc-list li.bad').count()) === 1 && await page.locator('.bc .bc-zip').isVisible(), 'barcode-generator: three lines, one refused, ZIP offered');
  const [d1] = await Promise.all([page.waitForEvent('download'), page.click('.bc .bc-png')]); await d1.saveAs(OUT + 'bc.png'); const png = readFileSync(OUT + 'bc.png');
  check(png[1] === 0x50 && d1.suggestedFilename() === 'code128-FIBUB-1.png', 'barcode-generator: PNG download');
  const [d2] = await Promise.all([page.waitForEvent('download'), page.click('.bc .bc-svg')]); await d2.saveAs(OUT + 'bc.svg'); check(readFileSync(OUT + 'bc.svg', 'utf8').includes('<rect'), 'barcode-generator: SVG download');
  const [d3] = await Promise.all([page.waitForEvent('download'), page.click('.bc .bc-zip')]); await d3.saveAs(OUT + 'bc.zip'); check(Object.keys(unzipSync(new Uint8Array(readFileSync(OUT + 'bc.zip')))).length === 2, 'barcode-generator: ZIP holds 2 PNGs');
  await page.fill('.bc .bc-copies', '5'); await page.fill('.bc .bc-cols', '2'); await page.fill('.bc .bc-rows', '2');
  check((await page.textContent('.bc .bc-sheetinfo')).startsWith('10 labels on 3 pages'), 'barcode-generator: 2 labels x 5 copies on 2 x 2 grid = 3 pages');
  const [d4] = await Promise.all([page.waitForEvent('download'), page.click('.bc .bc-pdf')]); await d4.saveAs(OUT + 'bc.pdf');
  const pdf = await PDFDocument.load(readFileSync(OUT + 'bc.pdf')); const pg = pdf.getPage(0).getSize();
  check(pdf.getPageCount() === 3 && Math.round(pg.width) === 595, 'barcode-generator: PDF has 3 A4 pages');
};
