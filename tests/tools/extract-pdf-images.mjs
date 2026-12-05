// #T1144 Extract PDF images
import { PDFDocument } from 'pdf-lib';
import { unzlibSync, unzipSync } from 'fflate';
import { listImages, imageFile, encodePng, unpredict } from '../../src/lib/docs/pdfimages.ts';
import { saved } from '../lib/pdfkit.mjs';
export const path = '/documents/extract-pdf-images/';
// A tiny JPEG skeleton (SOI, SOF0 8x8, EOI): enough for pdf-lib to embed it as a DCTDecode stream untouched.
const jpg = new Uint8Array(Buffer.from('ffd8ffc00011080008000803011100021100031100ffd9', 'hex'));
const px = new Uint8Array(4 * 3 * 4); for (let i = 0; i < 12; i++) px.set([i * 20, 255 - i * 20, 100, i % 2 ? 255 : 128], i * 4);
const png = encodePng(4, 3, 6, px);
async function build() {
  const d = await PDFDocument.create(), a = await d.embedJpg(jpg), b = await d.embedPng(png);
  const p1 = d.addPage([200, 200]); p1.drawImage(a, { x: 0, y: 0, width: 50, height: 50 }); p1.drawImage(b, { x: 60, y: 0, width: 50, height: 40 });
  d.addPage([200, 200]).drawImage(b, { x: 0, y: 0, width: 50, height: 40 });
  return new Uint8Array(await d.save());
}
function idat(p) { let o = 8, parts = []; while (o < p.length) { const n = new DataView(p.buffer, p.byteOffset + o).getUint32(0), t = String.fromCharCode(...p.subarray(o + 4, o + 8)); if (t === 'IDAT') parts.push(p.subarray(o + 8, o + 8 + n)); o += 12 + n; } return Buffer.concat(parts); }
export default async ({ page, check, BASE }) => {
  const bytes = await build(), f = await listImages(bytes);
  check(f.images.length === 2 && f.pageCount === 2, 'extract-pdf-images: two pictures found in a 2-page PDF (one used twice is listed once)');
  check(f.images[1].pages.join() === '1,2' && f.images[0].pages.join() === '1', 'extract-pdf-images: page numbers are 1 and 1,2');
  const j = await imageFile(bytes, f.images[0]);
  check(j.name.endsWith('.jpg') && Buffer.from(j.bytes).equals(Buffer.from(jpg)), 'extract-pdf-images: JPEG saved byte for byte');
  const p = await imageFile(bytes, f.images[1]), raw = unzlibSync(idat(p.bytes));
  check(f.images[1].width === 4 && f.images[1].height === 3 && raw.length === 3 * (1 + 16) && raw[0] === 0 && raw[1] === 0 && raw[2] === 255 && raw[3] === 100 && raw[4] === 128, 'extract-pdf-images: PNG pixels and alpha come back as put in');
  // Predictor: Up filter (2) on two rows of 3 grey bytes
  check(Buffer.from(unpredict(new Uint8Array([2, 10, 20, 30, 2, 1, 1, 1]), 1, 8, 3)).equals(Buffer.from([10, 20, 30, 11, 21, 31])), 'extract-pdf-images: PNG Up predictor undone');
  const empty = await PDFDocument.create(); empty.addPage();
  check((await listImages(new Uint8Array(await empty.save()))).images.length === 0, 'extract-pdf-images: a PDF with no pictures lists none');
  let msg = ''; try { await listImages(new Uint8Array([1, 2, 3])); } catch (e) { msg = e.message; }
  check(msg.includes('could not be read'), 'extract-pdf-images: a non-PDF gives a plain message');
  await page.goto(`${BASE}/documents/extract-pdf-images/`); await page.waitForTimeout(300);
  await page.setInputFiles('.xi .xi-file', { name: 'x.pdf', mimeType: 'application/pdf', buffer: Buffer.from(bytes) });
  await page.selectOption('.xi .xi-small', '0'); await page.waitForTimeout(500);
  check((await page.textContent('.xi .xi-msg')).startsWith('Found 2 pictures') && (await page.locator('.xi .xi-list li').count()) === 2, 'extract-pdf-images: page lists 2 pictures');
  const one = await saved(page, () => page.locator('.xi .xi-list li').nth(1).locator('button').click());
  check(one.name === 'image-02-page-1.png' && one.buf[1] === 80, 'extract-pdf-images: one PNG downloads');
  const z = await saved(page, () => page.click('.xi .xi-zip')), files = Object.keys(unzipSync(new Uint8Array(z.buf)));
  check(files.length === 2 && files.includes('image-01-page-1.jpg'), 'extract-pdf-images: ZIP holds both pictures');
  await page.selectOption('.xi .xi-small', '64'); await page.waitForTimeout(300);
  check((await page.textContent('.xi .xi-msg')).includes('2 hidden as too small'), 'extract-pdf-images: small pictures can be hidden');
};
