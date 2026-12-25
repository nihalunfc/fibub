// #T1640 Propensity matching
export const path = '/science/propensity-matching/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/propensity-matching/`); await page.waitForSelector('.pm .pm-big', { state: 'visible', timeout: 60000 });
  const txt = async (s) => (await page.textContent(`.pm ${s}`)).trim();
  check((await txt('.pm-big')).includes('3107') && (await txt('.pm-big')).includes('649.3'), 'propensity-matching: example gives effect 3107 (CI from 649.3)');
  check((await txt('.pm-facts')).includes('Treated matched18 of 24'), 'propensity-matching: 18 of 24 treated matched with caliper 0.2');
  check((await txt('.pm-bal')).includes('0.675') && (await txt('.pm-bal')).includes('0.178'), 'propensity-matching: SMD for age 0.675 before, 0.178 after');
  check((await page.locator('.pm .pm-love').evaluate((c) => c.width)) > 100 && (await page.locator('.pm .pm-ovl').evaluate((c) => c.width)) > 100, 'propensity-matching: Love plot and overlap figures drawn');
  await page.fill('.pm .pm-cal', '0');
  await page.waitForTimeout(600);
  check((await txt('.pm-facts')).includes('24 of 24'), 'propensity-matching: no caliper matches all 24');
  await page.selectOption('.pm .pm-k', '2'); await page.locator('.pm .pm-rep').check(); await page.waitForTimeout(500);
  check((await txt('.pm-facts')).includes('Treated matched24 of 24') && !(await txt('.pm-facts')).includes('Controls used0'), 'propensity-matching: 1:2 with replacement works');
  await page.locator('.pm .pm-w').check(); await page.waitForTimeout(500);
  check((await txt('.pm-bal')).includes('SMD (weighted)') && (await txt('.pm-eff')).includes('Weighted sample'), 'propensity-matching: weights add a weighted balance column and effect');
  const dl = page.waitForEvent('download'); await page.locator('.pm .pm-csv1').scrollIntoViewIfNeeded(); await page.locator('.pm .pm-csv1').click();
  const d = await dl; check(d.suggestedFilename() === 'matched-sample.csv', 'propensity-matching: matched sample CSV downloads');
  // Edge cases: one group only, and no covariates
  await page.fill('.pm .pm-in', 'treated,x,y\n1,2,3\n1,3,4\n1,4,5\n1,5,6'); await page.waitForTimeout(700);
  check((await txt('.pm-err')).includes('only one value') && !(await page.textContent('.pm')).includes('NaN'), 'propensity-matching: one-group treatment gives a friendly message');
  await page.fill('.pm .pm-in', ''); await page.waitForTimeout(600);
  check((await txt('.pm-err')).includes('Paste a table'), 'propensity-matching: empty input gives a message');
};
