// #T1435 Grayscale PDF. The pixel maths is tested in tests/gaps/grayscale-pdf.mjs; here the page flow is checked in the browser.
import fs from 'node:fs';
import { createRequire } from 'node:module';
export const path = '/documents/grayscale-pdf/';
export default async ({ page, check, BASE, OUT }) => {
  const { PDFDocument, rgb } = createRequire(process.cwd() + '/package.json')('pdf-lib');
  const d = await PDFDocument.create(); const p = d.addPage([300, 200]); p.drawRectangle({ x: 20, y: 20, width: 100, height: 100, color: rgb(1, 0, 0) });
  d.addPage([300, 200]);
  const file = `${OUT || '/tmp'}/gp-test.pdf`; fs.writeFileSync(file, await d.save());
  await page.goto(`${BASE}/documents/grayscale-pdf/`); await page.waitForTimeout(300);
  check(!(await page.isVisible('.gp .gp-work')), 'grayscale-pdf: options are hidden until a file is chosen');
  await page.setInputFiles('.gp .gp-file', file); await page.waitForTimeout(1500);
  check((await page.textContent('.gp .gp-file-info')).includes('2 pages'), 'grayscale-pdf: shows the page count');
  check(!(await page.isVisible('.gp .gp-thr')), 'grayscale-pdf: threshold slider is hidden in grayscale mode');
  await page.selectOption('.gp .gp-mode', 'bw');
  check(await page.isVisible('.gp .gp-thr'), 'grayscale-pdf: black and white mode shows the threshold');
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 20000 }), page.click('.gp .gp-save')]);
  check(/-bw\.pdf$/.test(dl.suggestedFilename()), 'grayscale-pdf: downloads a -bw.pdf');
  await page.waitForTimeout(500);
  check((await page.textContent('.gp .gp-prog')).includes('Before:'), 'grayscale-pdf: shows size before and after');
};
