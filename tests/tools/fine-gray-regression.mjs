// #T1880 Fine-Gray model
export const path = '/science/fine-gray-regression/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/fine-gray-regression/`); await page.waitForSelector('.fgr .fgr-out:not([hidden]) .fgr-coef tbody tr', { timeout: 120000 });
  const t = (c) => page.textContent('.fgr ' + c);
  check((await t('.fgr-coef')).includes('treatment') && (await t('.fgr-coef')).includes('age') && /Wald/.test(await t('.fgr-tests')), 'fine-gray-regression: example shows hazard ratios and tests');
  check(await page.$eval('.fgr .fgr-fig', (c) => c.width > 0) && (await t('.fgr-pred')).includes('%'), 'fine-gray-regression: predicted curves and a table drawn');
  const before = await t('.fgr-coef');
  await page.click('.fgr .fgr-xs input[value="age"]'); await page.waitForTimeout(600);
  check((await t('.fgr-coef')) !== before && !(await t('.fgr-coef')).includes('age'), 'fine-gray-regression: untick age changes the model');
  await page.selectOption('.fgr .fgr-cause', '2'); await page.waitForTimeout(600);
  check((await t('.fgr-say')).includes('status 2'), 'fine-gray-regression: switching the cause of interest refits');
  await page.fill('.fgr .fgr-data', 'time,status,x\n1,0,1\n2,0,2\n3,0,3\n4,0,4\n5,0,5\n6,0,6\n7,0,7\n8,0,8\n9,0,9\n10,0,10\n'); await page.waitForTimeout(900);
  check((await t('.fgr-err')).includes('No row has an event'), 'fine-gray-regression: all-censored data gives a friendly message');
  check(!/NaN/.test(await page.textContent('.fgr')), 'fine-gray-regression: no NaN on screen');
  await page.selectOption('.fgr .fgr-ex', ''); await page.selectOption('.fgr .fgr-ex', 'ex'); await page.waitForSelector('.fgr .fgr-out:not([hidden]) .fgr-coef tbody tr');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.fgr .fgr-csv')]); const f = OUT + 'fgr.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').includes('sHR'), 'fine-gray-regression: CSV download'); }
};
