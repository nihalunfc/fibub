// #T1458 Scan page fixer
import { PDFDocument } from 'pdf-lib';
export const path = '/documents/pdf-scan-fixer/';
// pages: 'blank' = empty, otherwise a big block of ink at a position that differs per label
const mk = async (labels) => {
  const d = await PDFDocument.create();
  labels.forEach((l) => {
    const p = d.addPage([300, 400]);
    if (l !== 'blank') { const k = [...l].reduce((a, c) => a + c.charCodeAt(0), 0); p.drawRectangle({ x: 20 + (k % 7) * 20, y: 30 + (k % 5) * 40, width: 120, height: 100 }); }
  });
  return Buffer.from(await d.save());
};
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/documents/pdf-scan-fixer/`); await page.waitForTimeout(300);
  check(!(await page.isVisible('.psf .psf-res')), 'pdf-scan-fixer: pages hidden until a PDF is checked');
  await page.setInputFiles('.psf .psf-a', { name: 'fronts.pdf', mimeType: 'application/pdf', buffer: await mk(['a', 'b', 'c']) });
  await page.setInputFiles('.psf .psf-b', { name: 'backs.pdf', mimeType: 'application/pdf', buffer: await mk(['z', 'blank', 'y']) });
  await page.click('.psf .psf-go'); await page.waitForTimeout(2500);
  let t = await page.innerText('.psf .psf-sum');
  check(t.includes('6 pages found') && t.includes('5 will be saved'), 'pdf-scan-fixer: interleaves 3 + 3 pages and drops the blank one');
  const labs = await page.locator('.psf .psf-card').allInnerTexts();
  check(labs[0].includes('fronts.pdf p1') && labs[1].includes('backs.pdf p3'), 'pdf-scan-fixer: reversed backs come after the first front');
  await page.uncheck('.psf .psf-blank');
  check((await page.innerText('.psf .psf-sum')).includes('6 will be saved'), 'pdf-scan-fixer: switching off blank removal keeps every page');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.psf .psf-save')]);
  check(dl.suggestedFilename() === 'fronts-fixed.pdf', 'pdf-scan-fixer: downloads the fixed PDF');
};
