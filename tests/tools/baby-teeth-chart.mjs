// #T1853 Baby teeth chart
export const path = '/everyday/baby-teeth-chart/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/baby-teeth-chart/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.bt .${s}`)).trim();
  check((await page.locator('.bt-jaw button').count()) === 20, 'baby-teeth-chart: 20 teeth drawn');
  check((await t('bt-sum')).startsWith('Usually 10 of 20'), 'baby-teeth-chart: at 18 months 10 teeth are usually in (both centrals, laterals and lower first molars)');
  await page.click('.bt-jaw[data-jaw="lower"] button >> nth=5');
  check((await t('bt-name')) === 'Lower left central incisor' && (await t('bt-range')).includes('6 to 10 months') && (await t('bt-range')).includes('6 to 7 years'), 'baby-teeth-chart: lower central incisor 6 to 10 months, falls out 6 to 7 years');
  await page.fill('.bt [data-k="y"]', '7'); await page.fill('.bt [data-k="m"]', '0');
  check((await t('bt-state')).includes('wobble'), 'baby-teeth-chart: at 7 years a lower central may be wobbly');
  await page.fill('.bt [data-k="in"]', '2026-03-05'); await page.dispatchEvent('.bt [data-k="in"]', 'change');
  check((await t('bt-log')).includes('in 2026-03-05') && (await page.locator('.bt-jaw button.logged').count()) === 1, 'baby-teeth-chart: date logged');
  check((await page.evaluate(() => localStorage.getItem('fibub-baby-teeth-v1'))) === null, 'baby-teeth-chart: nothing kept unless the box is ticked');
  await page.click('.bt-clear'); check((await t('bt-log')) === 'No dates noted yet.', 'baby-teeth-chart: clear works');
  await page.fill('.bt [data-k="y"]', '40');
  check((await t('bt-sum')).includes('Type an age') && !(await page.textContent('.bt')).includes('NaN'), 'baby-teeth-chart: age 40 gives a message');
};
