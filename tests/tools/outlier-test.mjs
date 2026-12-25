// #T1293 Outlier test
export const path = '/science/outlier-test/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/outlier-test/`); await page.waitForTimeout(800);
  const big = async () => (await page.textContent('.ot .ot-big')).trim();
  const tab = async () => (await page.textContent('.ot .ot-tab')).replace(/\s+/g, ' ');
  // Worked example: plain Grubbs flags 14.8 (G 2.7599 vs 2.5483, p 0.0139), repeated adds 5.9
  check((await big()) === '1 outlier flagged: 14.8' && (await tab()).includes('2.7599') && (await tab()).includes('2.5483'), 'outlier-test: Grubbs flags 14.8, G 2.7599 vs 2.5483');
  await page.selectOption('.ot .ot-method', 'grubbs-it');
  await page.waitForTimeout(500);
  check((await big()) === '2 outliers flagged: 14.8, 5.9' && (await tab()).includes('3.386'), 'outlier-test: repeated Grubbs flags 14.8 and 5.9');
  await page.selectOption('.ot .ot-method', 'esd');
  await page.waitForTimeout(500);
  check((await big()).startsWith('2 outliers') && (await tab()).includes('2.5073'), 'outlier-test: ESD finds 2, lambda2 2.5073');
  await page.selectOption('.ot .ot-method', 'iqr');
  await page.waitForTimeout(500);
  check((await tab()).includes('9.25') && (await tab()).includes('10.85') && (await big()).startsWith('2 outliers'), 'outlier-test: IQR fences 9.25 and 10.85');
  await page.selectOption('.ot .ot-k', '3');
  await page.waitForTimeout(500);
  check((await big()).startsWith('2 outliers') && (await tab()).includes('8.65'), 'outlier-test: 3 x IQR fences 8.65 and 11.45');
  await page.selectOption('.ot .ot-method', 'mz');
  await page.waitForTimeout(500);
  check((await tab()).includes('15.851') && (await tab()).includes('-14.164'), 'outlier-test: modified z 15.851 and -14.164');
  check((await page.textContent('.ot .ot-cmp')).includes('Generalised ESD test') && (await page.textContent('.ot')).includes('Do not delete a point'), 'outlier-test: comparison table and the deletion warning');
  await page.fill('.ot .ot-data', '1\n2');
  await page.selectOption('.ot .ot-method', 'grubbs');
  await page.waitForTimeout(500);
  check((await page.textContent('.ot .ot-err')).includes('at least 3') && !(await page.textContent('.ot')).includes('NaN'), 'outlier-test: 2 values give a message');
  await page.fill('.ot .ot-data', '4\n4\n4\n4');
  await page.waitForTimeout(500);
  check((await page.textContent('.ot .ot-err')).includes('same'), 'outlier-test: identical values give a message');
};
