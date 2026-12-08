// #T1589 EC50 compare
export const path = '/science/ec50-compare/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/ec50-compare/`); await page.waitForSelector('.ec .ec-big', { state: 'visible', timeout: 60000 });
  const txt = async (s) => (await page.textContent(`.ec ${s}`)).trim();
  check((await txt('.ec-big')).includes('F(2, 42) = 67.20') && (await txt('.ec-big')).includes('p < 0.0001'), 'ec50-compare: example EC50 test F(2, 42) = 67.20, p < 0.0001');
  check((await txt('.ec-par')).includes('4.5') && (await txt('.ec-pot')).includes('0.37'), 'ec50-compare: EC50 about 4.57 nM for Drug A and relative potency about 0.379 for Drug B');
  check((await page.locator('.ec .ec-fig').evaluate((c) => c.width)) > 100, 'ec50-compare: figure drawn');
  await page.selectOption('.ec .ec-test', 'hill');
  await page.waitForTimeout(400);
  check((await txt('.ec-big')).includes('F(2, 42) = 0.9365') && (await txt('.ec-mean')).includes('No clear difference'), 'ec50-compare: Hill slope test F = 0.9365, no clear difference');
  await page.selectOption('.ec .ec-test', 'all'); await page.waitForTimeout(400);
  check((await txt('.ec-big')).includes('F(8, 42) = 37.69'), 'ec50-compare: all parameters F(8, 42) = 37.69');
  await page.selectOption('.ec .ec-test', 'ec50'); await page.locator('.ec .ec-tb').check(); await page.waitForTimeout(400);
  check((await txt('.ec-big')).includes('F(2, 46) = 16'), 'ec50-compare: shared top and bottom gives F(2, 46) = 160.95');
  await page.selectOption('.ec .ec-ref', '1'); await page.waitForTimeout(400);
  check((await txt('.ec-pot')).includes('Drug B (reference)'), 'ec50-compare: reference curve can be changed');
  const dl = page.waitForEvent('download'); await page.locator('.ec .ec-csv').scrollIntoViewIfNeeded(); await page.locator('.ec .ec-csv').click();
  check((await dl).suggestedFilename() === 'ec50-compare.csv', 'ec50-compare: parameters CSV downloads');
  await page.fill('.ec .ec-in', 'dose\tA\n1\t5\n2\t6\n3\t7\n4\t8'); await page.waitForTimeout(700);
  check((await txt('.ec-err')).includes('Only one curve') && !(await page.textContent('.ec')).includes('NaN'), 'ec50-compare: one curve gives a friendly message');
};
