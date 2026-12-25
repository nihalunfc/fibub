// #T2379 foreign-transaction-fee-calculator
export const path = '/money/foreign-transaction-fee-calculator/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}${path}`); await page.waitForFunction(() => document.querySelector('.ftf .ft-big')?.textContent);
  const t = async (s) => (await page.textContent(`.ftf ${s}`)).trim(), all = () => page.textContent('.ftf .ft-report');
  check((await t('.ft-big')) === 'Your card adds $44.92 (2.8%)', 'foreign: card adds 44.92');
  check((await all()).includes('that saves $77.08'), 'foreign: local currency saves 77.08');
  await page.fill('.ftf [data-k="cardFee"]', '0'); check((await t('.ft-big')) === 'Your card adds $4.80 (0.3%)', 'foreign: no card fee');
  await page.fill('.ftf [data-k="amount"]', '0'); check((await t('.ft-big')).startsWith('Type how much'), 'foreign: 0 gives a message');
  check(!(await page.textContent('.ftf .ft-out')).includes('NaN'), 'foreign-transaction-fee-calculator: no NaN');
};
