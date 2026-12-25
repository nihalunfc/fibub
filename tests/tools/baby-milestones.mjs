// #T1997 Baby milestones
export const path = '/everyday/baby-milestones/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/baby-milestones/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.bms .${s}`)).trim();
  check((await page.inputValue('.bms [data-k="stage"]')) === '9' && (await page.locator('.bms-it').count()) === 13, 'baby-milestones: 9 months list has 13 items');
  check((await t('bms-prog')).startsWith('9 months: 0 of 13 ticked.'), 'baby-milestones: 0 of 13 at start');
  await page.locator('.bms-it input').nth(0).check(); await page.locator('.bms-it input').nth(1).check();
  check((await t('bms-prog')).startsWith('9 months: 2 of 13 ticked.') && (await t('bms-ask')).includes('Sits without support') && !(await t('bms-ask')).includes('Is shy'), 'baby-milestones: ticks counted and left out of the ask list');
  check((await page.evaluate(() => localStorage.getItem('fibub-baby-milestones-v1'))) === null, 'baby-milestones: nothing kept unless the box is ticked');
  await page.fill('.bms [data-k="y"]', '3'); await page.fill('.bms [data-k="m"]', '2');
  check((await page.inputValue('.bms [data-k="stage"]')) === '36' && (await page.locator('.bms-it').count()) === 12, 'baby-milestones: 3 years 2 months shows the 3 year list');
  check((await page.textContent('.bms-act')).includes('Not a diagnosis'), 'baby-milestones: not-a-diagnosis note is shown');
  await page.fill('.bms [data-k="y"]', '0'); await page.fill('.bms [data-k="m"]', '1');
  check((await t('bms-sum')).includes('Under 2 months'), 'baby-milestones: under 2 months message');
  await page.fill('.bms [data-k="y"]', '9');
  check((await t('bms-sum')).includes('Type an age') && !(await page.textContent('.bms')).includes('NaN'), 'baby-milestones: age 9 gives a message');
  await page.click('.bms-clear');
};
