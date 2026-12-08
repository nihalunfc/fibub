// #T2157 Countertop calculator
export const path = '/everyday/countertop-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/countertop-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.ctc .${s}`)).trim();
  check((await t('ctc-big')) === 'Order about 42.9 sq ft', 'countertop-calculator: L 120 x 96, 25.5 deep, 4 in splash, 10% -> 42.9 sq ft');
  check((await t('ctc-conv')).includes('Finished top 39 sq ft (counter 33.7 sq ft + backsplash 5.3 sq ft), 35.3 sq ft after cut-outs'), 'countertop-calculator: 33.7 + 5.3 = 39.0, 35.3 net');
  check((await t('ctc-list')).includes('about 1') && (await t('ctc-list')).includes('2,342'), 'countertop-calculator: 1 slab, cost 2,342');
  await page.selectOption('.ctc [data-k="shape"]', 'straight');
  check((await t('ctc-conv')).includes('counter 21.3 sq ft'), 'countertop-calculator: straight 120 x 25.5 = 21.3 sq ft');
  await page.selectOption('.ctc [data-k="shape"]', 'u'); await page.fill('.ctc [data-k="a"]', '100'); await page.fill('.ctc [data-k="b"]', '130'); await page.fill('.ctc [data-k="c"]', '100'); await page.fill('.ctc [data-k="splash"]', '0');
  check((await t('ctc-conv')).includes('Finished top 49.4 sq ft'), 'countertop-calculator: U 100/130/100 -> 49.4 sq ft');
  await page.fill('.ctc [data-k="a"]', '10');
  check((await t('ctc-say')).includes('shorter than the counter') && !(await page.textContent('.ctc')).includes('NaN'), 'countertop-calculator: run shorter than depth gives a message, no NaN');
};
