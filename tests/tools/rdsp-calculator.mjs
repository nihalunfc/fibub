// #T2016 rdsp-calculator rdsp-calculator
export const path = '/money/rdsp-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/rdsp-calculator/`); await page.waitForTimeout(500);
  const all = async () => (await page.textContent('.mc-out')).trim();
  const set = async (k, v) => { await page.fill(`.mc [data-k="${k}"]`, v); await page.waitForTimeout(100); };
  let a = await all();
  check(a.includes('$400,976.90') && a.includes('$70,000.00') && a.includes('$12,604.26'), 'rdsp-calculator: worked example 400,976.90 at 60, 70,000 grants, 12,604.26 bonds');
  check(a.includes('$3,500.00') && a.includes('$420.14'), 'rdsp-calculator: first year grant 3,500 and bond 420.14');
  await set('income', '150000'); await set('put', '1000');
  a = await all();
  check(a.includes('$169,601.46') && a.includes('$29,000.00'), 'rdsp-calculator: income above 117,045 gives 1 for 1 and no bond (169,601.46)');
  await set('income', '30000'); await set('put', '0');
  check((await all()).includes('$1,000.00'), 'rdsp-calculator: low income gets the full 1,000 bond with no contribution');
  await set('age', '55'); await set('put', '1500'); await set('income', '50000'); await set('wd', '1000'); await set('wage', '58');
  check((await all()).includes('repay'), 'rdsp-calculator: repayment rule line shows');
  await set('age', '75');
  check((await all()).includes('Type an age from 0 to 59') && !(await all()).includes('NaN'), 'rdsp-calculator: age 75 gives a message');
};
