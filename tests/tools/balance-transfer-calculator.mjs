// #T1164 Balance transfer
export const path = '/money/balance-transfer-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/balance-transfer-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.bt .${s}`)).trim();
  check((await t('bt-big')) === 'The transfer saves about 1,188.15', 'balance-transfer-calculator: saves 1,188.15');
  const say = await t('bt-say');
  check(say.includes('35 months, 1,859.78 interest') && say.includes('29 months, 521.63 interest plus 150.00 fee'), 'balance-transfer-calculator: 35 vs 29 months, interest figures');
  check((await t('bt-be')).includes('after month 2'), 'balance-transfer-calculator: break-even month 2');
  check((await t('bt-end')).includes('2,750.00'), 'balance-transfer-calculator: 2,750 left when promo ends');
  await page.fill('.bt [data-k="pay"]', '50');
  check((await t('bt-big')).includes('Neither plan pays the card off'), 'balance-transfer-calculator: 50 a month never pays off');
  await page.fill('.bt [data-k="pay"]', '200'); await page.fill('.bt [data-k="fee"]', '0'); await page.fill('.bt [data-k="apr"]', '0');
  check((await t('bt-big')).includes('costs about') || (await t('bt-big')).includes('same'), 'balance-transfer-calculator: 0% current card, transfer does not win');
  await page.fill('.bt [data-k="bal"]', '-1');
  check((await t('bt-say')).includes('more than 0') && !(await page.textContent('.bt')).includes('NaN'), 'balance-transfer-calculator: negative balance gives a message, no NaN');
};
