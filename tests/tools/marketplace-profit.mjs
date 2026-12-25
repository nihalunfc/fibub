// #T1409 marketplace-profit

export const path = '/money/marketplace-profit/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/marketplace-profit/`); await page.waitForTimeout(300);
  const txt = async (s) => (await page.innerText(`.mp ${s}`)).replace(/\s+/g, ' ');
  const fill = (k, v) => page.fill(`.mp [data-k="${k}"]`, v);
  check((await txt('.mp-main')).includes('Profit per order 344.80 (34.5% margin)'), 'marketplace-profit: worked example 344.80');
  check((await txt('.mp-rows')).includes('598.32') && (await txt('.mp-rows')).includes('780.07'), 'marketplace-profit: break-even 598.32 and 20% price 780.07');
  await fill('returnsPct', '10'); await fill('returnLoss', '100');
  check((await txt('.mp-main')).includes('300.32'), 'marketplace-profit: returns lower profit to 300.32');
  await page.selectOption('.mp [data-k="preset"]', 'a');
  check((await page.inputValue('.mp [data-k="feeTaxPct"]')) === '0', 'marketplace-profit: example preset sets tax on fees to 0');
};
