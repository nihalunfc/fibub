// #T1108 Margin calculator
export const path = '/money/margin-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/margin-calculator/`); await page.waitForTimeout(400);
  const v = (k) => page.inputValue(`.mc [data-k="${k}"]`);
  const t = async (s) => (await page.textContent(`.mc .${s}`)).trim();
  check((await v('price')) === '75' && (await v('profit')) === '15' && (await v('margin')) === '20', 'margin-calculator: cost 60 + markup 25% -> price 75, profit 15, margin 20%');
  check((await t('mc-main')) === 'Margin 20.00% · Markup 25.00%', 'margin-calculator: headline shows margin 20% and markup 25%');
  await page.fill('.mc [data-k="margin"]', '40');
  check((await v('price')) === '100' && (await v('markup')) === '66.6667', 'margin-calculator: cost 60 + margin 40% -> price 100, markup 66.67%');
  await page.fill('.mc [data-k="price"]', '75'); await page.fill('.mc [data-k="cost"]', '60');
  await page.evaluate(() => document.querySelector('.mc-more').open = true);
  await page.fill('.mc [data-k="tax"]', '18');
  check((await t('mc-taxl')).includes('88.50'), 'margin-calculator: 18% tax on 75 -> customer pays 88.50');
  await page.selectOption('.mc [data-k="tmode"]', 'in');
  check((await v('price')) === '75' && (await t('mc-taxl')).includes('75.00') , 'margin-calculator: tax-included 75 keeps the box at 75');
  await page.fill('.mc [data-k="tax"]', '');
  await page.selectOption('.mc [data-k="tmode"]', 'ex');
  await page.fill('.mc [data-k="markup"]', '30'); await page.fill('.mc [data-k="margin"]', '20');
  check((await v('markup')) === '25' && (await v('margin')) === '20' && (await v('cost')) === '60', 'margin-calculator: markup 30 then margin 20 pairs margin with cost 60 (markup becomes 25)');
  await page.fill('.mc [data-k="margin"]', '100');
  check((await t('mc-say')).includes('below 100') && !(await page.textContent('.mc')).includes('NaN'), 'margin-calculator: 100% margin gives a message, no NaN');
  check((await page.locator('.mc-tbl tbody tr').count()) === 10, 'margin-calculator: markup table has 10 rows');
};
