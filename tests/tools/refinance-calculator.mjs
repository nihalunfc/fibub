// #T2002 Refinance calculator
export const path = '/money/refinance-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/refinance-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.rf ${s}`)).trim();
  const set = (k, v) => page.fill(`.rf [data-k="${k}"]`, v);
  check((await t('.rf-big')) === 'New payment 1,842.26 a month, 278.08 less', 'refinance-calculator: 300,000 at 5.5%/25y = 1,842.26, 278.08 below 2,120.34');
  check((await t('.rf-sub')).includes('month 15'), 'refinance-calculator: 4,000 / 278.08 -> break-even month 15');
  check((await t('.rf-rows')).includes('79,423') && (await t('.rf-rows')).includes('2,120.34'), 'refinance-calculator: saved 79,423 over the loan after costs');
  await set('newy', '30');
  check((await t('.rf-big')).includes('1,703.37') && (await t('.rf-warn')).includes('longer'), 'refinance-calculator: 30-year term lowers payment to 1,703.37 and warns');
  await set('newy', '25'); await set('cost', '3000'); await set('pen', '1000'); await page.check('.rf [data-k="roll"]');
  check((await t('.rf-rows')).includes('304,000') && (await t('.rf-big')).includes('1,866.83'), 'refinance-calculator: rolling 4,000 in makes a 304,000 loan, payment 1,866.83');
  await page.check('.rf [data-k="ca"]');
  check((await t('.rf-ca')).includes('5,205') , 'refinance-calculator: Canada note shows three months interest 5,205');
  await set('newr', '8'); await page.uncheck('.rf [data-k="roll"]');
  check((await t('.rf-sub')).includes('no break-even'), 'refinance-calculator: higher new rate -> no break-even');
  await set('bal', '0');
  check((await t('.rf-warn')).includes('balance') && !(await t('')).includes('NaN'), 'refinance-calculator: zero balance gives a message');
};
