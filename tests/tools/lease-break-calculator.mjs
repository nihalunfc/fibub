// #T2371 lease-break-calculator
export const path = '/money/lease-break-calculator/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}${path}`); await page.waitForFunction(() => document.querySelector('.lbc .ft-big')?.textContent);
  const t = async (s) => (await page.textContent(`.lbc ${s}`)).trim(), all = () => page.textContent('.lbc .ft-report');
  check((await t('.ft-big')) === 'Cheapest: sublet or assign, about $2,850.00' && (await t('.ft-mean')).includes('$9,750.00'), 'lease: sublet 2,850, saves 9,750');
  check((await all()).includes('under 2.7 months'), 'lease: re-letting beats the fee under 2.7 months');
  await page.fill('.lbc [data-k="subRent"]', '0'); check((await t('.ft-big')).endsWith('$4,100.00'), 'lease: no sublet, re-let 4,100');
  await page.fill('.lbc [data-k="rent"]', 'abc'); check((await t('.ft-big')).startsWith('Type your monthly rent'), 'lease: bad rent gives a message');
  check(!(await page.textContent('.lbc .ft-out')).includes('NaN'), 'lease-break-calculator: no NaN');
};
