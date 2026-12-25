// #T1343 Missing data
export const path = '/science/missing-data/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/missing-data/`); await page.waitForTimeout(800);
  const t = async (s) => (await page.textContent(s)).trim();
  check((await t('.md .md-big')).startsWith('7 of 80 cells missing (8.8 %). 10 of 16 rows are complete.'), 'missing-data: example has 7 of 80 cells missing, 10 complete rows');
  check((await page.locator('.md .md-pat tbody tr').count()) === 5, 'missing-data: 5 gap patterns');
  check((await t('.md .md-mres')).startsWith('χ² = 8.04, df = 7, p = 0.3292'), 'missing-data: Little MCAR chi2 8.04, df 7, p 0.3292');
  check((await t('.md .md-ibig')).startsWith('7 cells filled'), 'missing-data: default mean fill fills all 7 gaps');
  await page.evaluate(() => document.querySelectorAll('.md .md-colpick input').forEach((c) => { c.checked = c.parentElement.textContent.includes('height_cm'); }));
  await page.selectOption('.md .md-method', 'mean'); await page.waitForTimeout(100);
  check((await t('.md .md-prev tbody tr:nth-child(3)')).includes('13.0923076923'), 'missing-data: mean fill 13.0923 for P03');
  await page.selectOption('.md .md-method', 'group'); await page.waitForTimeout(100);
  check((await t('.md .md-prev tbody tr:nth-child(3)')).includes('13.18'), 'missing-data: group mean 13.18 for north');
  await page.fill('.md .md-codes', 'NA'); await page.waitForTimeout(600);
  check((await t('.md .md-big')).startsWith('5 of 80'), 'missing-data: with only NA as a code, 5 cells are missing (blank and NA)');
  await page.fill('.md .md-in', 'a,b\n1,2\n3,4'); await page.waitForTimeout(600);
  check((await t('.md .md-mres')).includes('Nothing is missing') && !(await page.textContent('.md')).includes('NaN'), 'missing-data: complete table says nothing to fill');
};
