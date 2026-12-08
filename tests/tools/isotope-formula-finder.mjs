// #T1708 Formula finder
import fs from 'node:fs';
export const path = '/science/isotope-formula-finder/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/isotope-formula-finder/`); await page.waitForTimeout(800);
  check((await page.textContent('.iff .iff-big')).includes('C8H10N4O2'), 'isotope-formula-finder: caffeine example ranks C8H10N4O2 first');
  check((await page.locator('.iff-tab tbody tr').count()) >= 2 && (await page.textContent('.iff .iff-tab')).includes('Pattern %'), 'isotope-formula-finder: candidate table has an isotope column');
  check(await page.locator('canvas.iff-fig').evaluate((c) => c.width > 100), 'isotope-formula-finder: the measured-vs-calculated figure is drawn');
  await page.fill('.iff .iff-mz', '203.0526'); await page.selectOption('.iff .iff-ad', 'M+Na'); await page.fill('.iff .iff-peaks', '203.0526 100\n204.0559 6.8\n205.0583 1.3'); await page.waitForTimeout(700);
  check((await page.textContent('.iff .iff-big')).includes('C6H12O6'), 'isotope-formula-finder: glucose [M+Na]+ gives C6H12O6');
  await page.fill('.iff .iff-mz', 'abc'); await page.waitForTimeout(500);
  check((await page.textContent('.iff .iff-err')).includes('positive number') && !(await page.textContent('.iff')).includes('NaN'), 'isotope-formula-finder: bad input gives a friendly message, no NaN');
  await page.fill('.iff .iff-mz', '195.0877'); await page.selectOption('.iff .iff-ad', 'M+H'); await page.fill('.iff .iff-ppm', '0.001'); await page.waitForTimeout(600);
  check((await page.textContent('.iff .iff-sum')).includes('Nothing fits'), 'isotope-formula-finder: a very tight tolerance says nothing fits');
  await page.fill('.iff .iff-ppm', '5'); await page.waitForTimeout(600);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.iff .iff-csv')]);
  check(fs.readFileSync(await dl.path(), 'utf8').includes('C8H10N4O2'), 'isotope-formula-finder: CSV download lists the candidates');
};
