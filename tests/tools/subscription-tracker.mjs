// #T1167 Subscription tracker
export const path = '/money/subscription-tracker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/subscription-tracker/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.sb .${s}`)).trim();
  check((await t('sb-big')) === '90.48 a month' && (await t('sb-say')).includes('1,085.75 a year across 5'), 'subscription-tracker: examples total 90.48 a month, 1,085.75 a year');
  check((await t('sb-cut')).includes('saves 10.99 a month, 131.88 a year') && (await t('sb-cut')).includes('79.49'), 'subscription-tracker: cut saves 10.99 / 131.88');
  const up = await t('sb-up');
  check(up.includes('4 charges totalling 70.48') && up.indexOf('News site') < up.indexOf('Video streaming'), 'subscription-tracker: 4 renewals in 30 days, sorted by date');
  check(!(await page.isChecked('.sb .sb-remember')) && (await page.evaluate(() => localStorage.getItem('fibub-subs-v1'))) === null, 'subscription-tracker: remember box off, nothing stored');
  await page.click('.sb .sb-empty');
  check((await t('sb-big')) === 'No subscriptions yet', 'subscription-tracker: empty list message');
  await page.evaluate(() => document.querySelectorAll('.tool-ui details').forEach((d) => (d.open = true)));
  await page.fill('.sb .sb-paste', 'name,cost,cycle,renewal,category,plan\nWeekly thing,2,weekly,2020-01-01,Fun,keep\nBad row,abc,monthly,,,\n"Cloud, big",120,yearly,2020-03-15,Software,cut');
  await page.click('.sb .sb-imp');
  check((await t('sb-msg')).includes('Imported 2 rows; skipped 1'), 'subscription-tracker: CSV import 2 rows, 1 skipped');
  check((await t('sb-big')) === '18.67 a month' && (await t('sb-say')).includes('224.00 a year'), 'subscription-tracker: weekly 2 + yearly 120 = 18.67 a month, 224 a year');
  check((await t('sb-list')).includes('Cloud, big'), 'subscription-tracker: comma inside quotes kept');
  await page.check('.sb .sb-remember');
  check((await page.evaluate(() => JSON.parse(localStorage.getItem('fibub-subs-v1') || '[]').length)) === 2, 'subscription-tracker: ticking remember stores the list');
  await page.click('.sb .sb-clear');
  check((await page.evaluate(() => localStorage.getItem('fibub-subs-v1'))) === null, 'subscription-tracker: Clear removes it');
  await page.fill('.sb [data-k="name"]', 'Mag'); await page.fill('.sb [data-k="cost"]', '-3'); await page.click('.sb .sb-add');
  check((await t('sb-msg')).includes('0 or more') && !(await page.textContent('.sb')).includes('NaN'), 'subscription-tracker: negative cost gives a message, no NaN');
};
