// #T2022 Car lease
export const path = '/vehicles/car-lease-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/vehicles/car-lease-calculator/`); await page.waitForTimeout(400);
  const t = async (s) => (await page.textContent(`.cl .${s}`)).trim();
  const set = async (k, v) => { await page.fill(`.cl [data-k="${k}"]`, v); await page.waitForTimeout(100); };
  check((await t('cl-big')).startsWith('465.48 a month'), `car-lease-calculator: worked example 465.48 (${await t('cl-big')})`);
  const rows = await t('cl-rows');
  check(rows.includes('31,900.00') && rows.includes('10,900.00') && rows.includes('2,465.48') && rows.includes('18,757.27'), 'car-lease-calculator: cap cost, depreciation, signing and total');
  await page.selectOption('.cl [data-k="mode"]', 'apr'); await set('rate', '6');
  check((await t('cl-big')).startsWith('465.48 a month'), 'car-lease-calculator: 6% APR = money factor 0.0025');
  await page.uncheck('.cl [data-k="roll"]'); await page.waitForTimeout(100);
  check((await t('cl-rows')).includes('3,'), 'car-lease-calculator: fees paid at signing change the signing amount') ;
  await set('tax', '0'); await set('rate', '0'); await set('down', '0'); await set('fees', '0'); await set('res', '50'); await set('months', '36'); await set('msrp', '36000'); await set('price', '36000');
  check((await t('cl-big')).startsWith('500.00 a month'), `car-lease-calculator: 0% rate, half residual = 500 (${await t('cl-big')})`);
  await page.selectOption('.cl [data-k="mode"]', 'mf'); await set('rate', '6');
  check((await t('cl-warn')).includes('money factor is a tiny number'), 'car-lease-calculator: a 6% typed as money factor is flagged');
  await set('price', '');
  check(!/NaN/.test(await page.textContent('.cl')) && (await t('cl-warn')).length > 0, 'car-lease-calculator: blank price gives a message');
};
