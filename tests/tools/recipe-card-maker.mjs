// #T1569 Recipe card maker
import fs from 'node:fs';
export const path = '/everyday/recipe-card-maker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/recipe-card-maker/`); await page.waitForTimeout(800);
  const st = async () => ((await page.textContent('.rc .rc-status')) || '').trim();
  check((await st()).startsWith('Fits on 1 card (text size 11 pt)'), 'recipe-card-maker: sample recipe fits one 4x6 card at 11 pt (' + (await st()) + ')');
  const prev = (await page.textContent('.rc .rc-prev')) || '';
  check(prev.includes('Banana bread') && prev.includes('Serves 8 | Prep 10 min | Cook 55 min') && (await page.locator('.rc .rc-prev ol li').count()) === 5 && (await page.locator('.rc .rc-prev ul li').count()) === 7, 'recipe-card-maker: preview has 7 ingredients and 5 steps');
  await page.fill('.rc [data-k="steps"]', '1. Mix.\n2) Bake.\nStep 3: Eat.');
  check((await page.locator('.rc .rc-prev ol li').allTextContents()).join('|') === 'Mix.|Bake.|Eat.', 'recipe-card-maker: step numbers typed by hand are removed and renumbered');
  const dl = page.waitForEvent('download'); await page.click('.rc .rc-pdf'); const d = await dl;
  const buf = fs.readFileSync(await d.path());
  check(buf.subarray(0, 5).toString() === '%PDF-' && d.suggestedFilename() === 'banana-bread-card.pdf', 'recipe-card-maker: PDF downloads as banana-bread-card.pdf');
  const { PDFDocument } = await import('pdf-lib'); const pd = await PDFDocument.load(buf); const sz = pd.getPage(0).getSize();
  check(pd.getPageCount() === 1 && Math.round(sz.width) === 432 && Math.round(sz.height) === 288, 'recipe-card-maker: 4x6 wide card is 432 x 288 pt, one page ' + sz.width + 'x' + sz.height);
  await page.fill('.rc [data-k="steps"]', Array.from({ length: 40 }, (_, i) => `Step number ${i} do the thing carefully until done`).join('\n'));
  await page.selectOption('.rc [data-k="size"]', '3x5'); await page.waitForTimeout(700);
  check((await st()).startsWith('Too long for one card') && /makes [23] cards/.test(await st()), 'recipe-card-maker: very long method says it needs more cards (' + (await st()) + ')');
  await page.selectOption('.rc [data-k="size"]', 'letter'); await page.selectOption('.rc [data-k="dir"]', 'port'); await page.waitForTimeout(700);
  check((await st()).startsWith('Fits on 1 card'), 'recipe-card-maker: the same recipe fits a full page (' + (await st()) + ')');
  await page.fill('.rc [data-k="ingredients"]', ''); await page.fill('.rc [data-k="steps"]', ''); await page.fill('.rc [data-k="title"]', ''); await page.waitForTimeout(600);
  check((await st()).includes('Add ingredients or steps') && !(await page.textContent('.rc')).includes('NaN'), 'recipe-card-maker: empty recipe gives a friendly message');
};
