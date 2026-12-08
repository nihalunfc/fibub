// #T2015 mortgage-stress-test mortgage-stress-test
export const path = '/money/mortgage-stress-test/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/mortgage-stress-test/`); await page.waitForTimeout(500);
  const all = async () => (await page.textContent('.mc-out')).trim();
  const set = async (k, v) => { await page.fill(`.mc [data-k="${k}"]`, v); await page.waitForTimeout(100); };
  let a = await all();
  check(a.includes('$512,074.98') && a.includes('$612,074.98') && a.includes('6.50%'), 'mortgage-stress-test: worked example loan 512,074.98, price 612,074.98, qualifying 6.50%');
  check(a.includes('$2,834.20'), 'mortgage-stress-test: payment at contract rate 2,834.20');
  await set('rate', '2');
  check((await all()).includes('5.25%') && (await all()).includes('floor'), 'mortgage-stress-test: floor of 5.25% applies at a 2% contract rate');
  await set('rate', '4.5'); await set('price', '700000');
  a = await all();
  check(a.includes('does not pass') && a.includes('44.9%') && a.includes('49.9%'), 'mortgage-stress-test: 700,000 home fails with GDS 44.9% and TDS 49.9%');
  await set('price', ''); await set('debts', '1500');
  check((await all()).includes('TDS limit'), 'mortgage-stress-test: big debts make TDS the tighter limit');
  await set('debts', '50000');
  check((await all()).includes('no room'), 'mortgage-stress-test: huge debts give a friendly message');
  await set('income', '');
  check((await all()).includes('Type your household income') && !(await all()).includes('NaN'), 'mortgage-stress-test: blank income gives a message');
};
