// #T2380 childcare-cost-calculator
export const path = '/money/childcare-cost-calculator/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}${path}`); await page.waitForFunction(() => document.querySelector('.ccc .ft-big')?.textContent);
  const t = async (s) => (await page.textContent(`.ccc ${s}`)).trim(), all = () => page.textContent('.ccc .ft-report');
  check((await t('.ft-big')) === 'Cheapest: daycare or nursery, $24,360.00 a year' && (await t('.ft-mean')).includes('$2,030.00 a month'), 'childcare: daycare 24,360');
  check((await all()).includes('$13,140.00 a year better off'), 'childcare: working is 13,140 better');
  await page.fill('.ccc [data-k="pay"]', '15000'); check((await t('.ft-big')).startsWith('Cheapest: a parent stays home, $14,500.00'), 'childcare: lower pay flips it');
  await page.fill('.ccc [data-k="kids"]', '1.5'); check((await t('.ft-big')).startsWith('Type how many children'), 'childcare: 1.5 children gives a message');
  check(!(await page.textContent('.ccc .ft-out')).includes('NaN'), 'childcare-cost-calculator: no NaN');
};
