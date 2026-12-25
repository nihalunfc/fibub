// #T1189 property-tax-calculator
export const path = '/money/property-tax-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/property-tax-calculator/`); await page.waitForTimeout(400);
  const line = async () => (await page.textContent('.mc .mc-line')).trim();
  const all = async () => (await page.textContent('.mc-out')).trim();
  const set = async (k, v) => { await page.fill(`.mc [data-k="${k}"]`, v); await page.waitForTimeout(80); };
  const a = await all();
  check((await line()).includes('$4,800.00 a year') && a.includes('$400.00'), 'property-tax-calculator: 400k at 1.2% is 4,800 a year, 400 a month');
  await set('exempt', '50000');
  check((await line()).includes('$4,200.00') && (await all()).includes('$450.00'), 'property-tax-calculator: 50k exemption gives 4,200, escrow 450');
  await page.selectOption('.mc [data-k="kind"]', 'mills'); await set('rate', '12');
  check((await line()).includes('$4,200.00'), 'property-tax-calculator: 12 mills equals 1.2%');
  check((await all()).includes('$4,457.07'), 'property-tax-calculator: year 3 bill 4,457.07');
  await set('value', '0');
  check((await line()).includes('Type your home value') && !(await all()).includes('NaN'), 'property-tax-calculator: zero value gives a message');
};
