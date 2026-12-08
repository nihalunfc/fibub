// #T2161 India property gains
export const path = '/money/india-property-capital-gains/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/india-property-capital-gains/`); await page.waitForTimeout(400);
  await page.evaluate(() => document.querySelectorAll('.tool-ui details').forEach((d) => (d.open = true)));
  const t = async (s) => (await page.textContent(`.ipg ${s}`)).trim();
  const d = (n) => n.toLocaleString('en-IN');
  check((await t('.ipg-tax')) === '₹' + d(1287000) && (await t('.ipg-gain')) === '₹' + d(9900000), 'india-property-capital-gains: 50 lakh -> 1.5 crore, 12.5% + cess = ₹12,87,000');
  check((await t('.ipg-steps')).includes('₹15,50,866'), 'india-property-capital-gains: indexed tax about ₹15,50,866 shown, higher, so 12.5% route used');
  await page.fill('.ipg [data-k="cb"]', '100');
  check((await t('.ipg-tax')) === '₹0', 'india-property-capital-gains: buy-year index 100 makes the indexed cost exceed the price, so the indexed route gives a loss and no tax');
  await page.fill('.ipg [data-k="cb"]', '254');
  await page.fill('.ipg [data-k="s54ec"]', '5000000');
  // gain 9,900,000 - 5,000,000 = 4,900,000 x 12.5% = 612,500; x1.04 = 637,000
  check((await t('.ipg-tax')) === '₹' + d(637000), 'india-property-capital-gains: 54EC bonds of 50 lakh cut the tax to ₹6,37,000');
  await page.fill('.ipg [data-k="s54ec"]', '0');
  await page.fill('.ipg [data-k="sd"]', '2016-05-10');
  check((await t('.ipg-steps')).includes('short-term'), 'india-property-capital-gains: sold before 24 months is short-term');
  await page.fill('.ipg [data-k="sp"]', '0');
  check((await t('.ipg-err')).includes('more than 0') && !(await page.textContent('.ipg')).includes('NaN'), 'india-property-capital-gains: zero price gives a message, no NaN');
};
