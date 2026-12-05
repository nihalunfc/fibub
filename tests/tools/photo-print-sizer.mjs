// #T1145 Photo print sizer
import { PHOTO_SIZES, SHEETS, bestGrid, paginate, sheetsToPdf } from '../../src/lib/docs/printsizer.ts';
import { pages, saved } from '../lib/pdfkit.mjs';
export const path = '/documents/photo-print-sizer/';
const P = (id) => PHOTO_SIZES.find((s) => s.id === id), S = (id) => SHEETS.find((s) => s.id === id);
const jpg = new Uint8Array(Buffer.from('ffd8ffc00011080008000803011100021100031100ffd9', 'hex'));
export default async ({ page, check, BASE }) => {
  const a4 = bestGrid(S('a4').w, S('a4').h, 35, 45, 5, 0, 'best');
  check(a4.count === 32 && a4.cols === 4 && a4.rows === 8 && a4.turned, 'photo-print-sizer: 35x45 mm on A4, 5 mm margin = 32 (4 x 8, turned)');
  check(bestGrid(S('a4').w, S('a4').h, 35, 45, 5, 0, 'portrait').count === 30, 'photo-print-sizer: upright is 30');
  check(bestGrid(S('4x6').w, S('4x6').h, P('2x2').w, P('2x2').h, 0, 0, 'best').count === 6, 'photo-print-sizer: 2x2 in on a 4x6 in sheet = 6');
  check(bestGrid(100, 150, 200, 200, 0, 0, 'best').count === 0, 'photo-print-sizer: too-big print gives 0, not an error');
  const pg = paginate(2, 3, 4, true);
  check(pg.length === 2 && pg[0].join() === '0,0,0,1' && pg[1].join() === '1,1,0,1', 'photo-print-sizer: copies and top-up of the last sheet');
  check(paginate(1, 5, 4, false).length === 2 && paginate(0, 1, 4, true).length === 0, 'photo-print-sizer: 5 copies over 4 per sheet = 2 sheets; no photos = none');
  check((await pages(Buffer.from(await sheetsToPdf([jpg, jpg], 210, 297)))) === 2, 'photo-print-sizer: PDF has one page per sheet');
  await page.goto(`${BASE}/documents/photo-print-sizer/`); await page.waitForTimeout(400);
  check((await page.textContent('.ps .ps-count')).startsWith('6 photos fit on each sheet (2 across, 3 down'), 'photo-print-sizer: page default 2x2 on 4x6 = 6');
  await page.selectOption('.ps .ps-sheet', 'a4'); await page.selectOption('.ps .ps-size', '35x45'); await page.waitForTimeout(150);
  check((await page.textContent('.ps .ps-count')).startsWith('32 photos fit') && (await page.textContent('.ps .ps-count')).includes('turned sideways'), 'photo-print-sizer: A4 + 35x45 = 32 (margin 5 set for A4)');
  await page.selectOption('.ps .ps-size', 'custom'); await page.fill('.ps .ps-cw', '500'); await page.waitForTimeout(150);
  await page.fill('.ps .ps-cw', '0'); await page.waitForTimeout(150);
  check(!(await page.textContent('.ps')).includes('NaN'), 'photo-print-sizer: odd custom sizes never show NaN');
  await page.selectOption('.ps .ps-size', '35x45');
  // a real photo from a canvas
  const png = await page.evaluate(async () => { const c = document.createElement('canvas'); c.width = 300; c.height = 200; const x = c.getContext('2d'); x.fillStyle = '#c33'; x.fillRect(0, 0, 300, 200); const b = await new Promise((r) => c.toBlob(r, 'image/png')); return Array.from(new Uint8Array(await b.arrayBuffer())); });
  await page.setInputFiles('.ps .ps-file', { name: 'p.png', mimeType: 'image/png', buffer: Buffer.from(png) }); await page.waitForTimeout(400);
  check((await page.textContent('.ps .ps-count')).includes('1 sheet to print') && !(await page.isDisabled('.ps .ps-pdf')), 'photo-print-sizer: one photo fills one sheet');
  const f = await saved(page, () => page.click('.ps .ps-pdf'));
  check(f.name === 'photo-print-sheets.pdf' && (await pages(f.buf)) === 1, 'photo-print-sizer: PDF downloads with 1 page');
  const j = await saved(page, () => page.click('.ps .ps-jpg'));
  check(j.name === 'photo-print-sheet.jpg' && j.buf[0] === 0xff && j.buf[1] === 0xd8, 'photo-print-sizer: JPG downloads');
};
