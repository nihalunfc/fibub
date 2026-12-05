// #T1145 Business card maker
import { CARD_SIZES, SHEETS, sheetCells, sheetPdf, cardPdf, vcard, contactLines } from '../../src/lib/docs/bizcard.ts';
import { encodeQr } from '../../src/lib/sci/qr.ts';
import { pages, text, saved } from '../lib/pdfkit.mjs';
export const path = '/documents/business-card-maker/';
const data = { name: 'Jane Smith', title: 'Designer', company: 'Acme', phone: '+1 555 0100', email: 'j@example.com', web: 'example.com', address: '1 Main St\nTown 123' };
const base = { size: CARD_SIZES[0], data, sides: 'two', align: 'left', font: 'Helvetica', accent: '#1a56db', logo: null, qr: null };
export default async ({ page, check, BASE }) => {
  const us = sheetCells(SHEETS[0], CARD_SIZES[0]), eu = sheetCells(SHEETS[1], CARD_SIZES[1]);
  check(us.cells.length === 10 && Math.abs(us.x0 - 19.05) < 0.01 && Math.abs(us.y0 - 12.7) < 0.01, 'business-card-maker: Letter 2 x 5 of 3.5 x 2 in leaves 19.05 mm and 12.7 mm');
  check(eu.x0 === 20 && eu.y0 === 11, 'business-card-maker: A4 2 x 5 of 85 x 55 mm leaves 20 mm and 11 mm');
  check(sheetCells(SHEETS[0], CARD_SIZES[0], true).cells[0].x > us.cells[0].x, 'business-card-maker: back page columns are swapped');
  const r = await sheetPdf({ ...base, qr: encodeQr(vcard(data), 'L').modules }, SHEETS[0]), t = await text(Buffer.from(r.bytes));
  check(r.pages === 2 && t[0].split('Jane Smith').length - 1 === 10 && t[1].includes('j@example.com') && !t[1].includes('Jane Smith'), 'business-card-maker: 2 pages, name on the front 10 times, contact on the back');
  check((await pages(Buffer.from((await sheetPdf({ ...base, sides: 'one' }, SHEETS[1])).bytes))) === 1, 'business-card-maker: one-sided gives 1 page');
  check((await pages(Buffer.from((await cardPdf(base)).bytes))) === 2, 'business-card-maker: single card PDF has front and back');
  check(vcard(data).includes('TEL:+1 555 0100') && contactLines({ ...data, phone: '', address: '' }).length === 2, 'business-card-maker: vCard and blank lines skipped');
  check((await cardPdf({ ...base, data: { ...data, name: 'Ж' } })).replaced === 1, 'business-card-maker: unsupported letters replaced and counted');
  await page.goto(`${BASE}/documents/business-card-maker/`); await page.waitForTimeout(400);
  const f = await saved(page, () => page.click('.bc .bc-sheetbtn'));
  check(f.name === 'business-cards-sheet.pdf' && (await pages(f.buf)) === 2, 'business-card-maker: page downloads a 2-page sheet');
  await page.selectOption('.bc .bc-sides', 'one'); await page.waitForTimeout(100);
  check((await page.locator('.bc .bc-cv').count()) === 1, 'business-card-maker: one side shows one preview');
  await page.fill('.bc [data-k="name"]', ''); await page.selectOption('.bc .bc-qr', 'vcard'); await page.waitForTimeout(100);
  const g = await saved(page, () => page.click('.bc .bc-one'));
  check((await text(g.buf))[0].includes('Your name') && !(await page.textContent('.bc')).includes('NaN'), 'business-card-maker: blank name gives a placeholder, no NaN');
};
