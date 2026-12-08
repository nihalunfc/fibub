// #T2159 UK inheritance tax
export const path = '/money/uk-inheritance-tax/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/uk-inheritance-tax/`); await page.waitForTimeout(400);
  const t = async (s) => (await page.textContent(`.iht ${s}`)).trim();
  check((await t('.iht-tax')) === '£120,000' && (await t('.iht-taxable')) === '£300,000', 'uk-inheritance-tax: 800k estate, 500k home -> £300,000 taxable, £120,000 tax');
  await page.fill('.iht [data-k="charity"]', '40000');
  check((await t('.iht-tax')) === '£93,600', 'uk-inheritance-tax: 40,000 to charity (over 10% of baseline 300,000) -> 36% -> £93,600');
  await page.fill('.iht [data-k="charity"]', '20000');
  check((await t('.iht-tax')) === '£112,000', 'uk-inheritance-tax: 20,000 charity is under 10%: 40% on 280,000 = £112,000');
  await page.fill('.iht [data-k="charity"]', '0');
  await page.fill('.iht [data-k="estate"]', '2400000'); await page.fill('.iht [data-k="home"]', '1000000'); await page.fill('.iht [data-k="unb"]', '100'); await page.fill('.iht [data-k="urb"]', '100');
  check((await t('.iht-tax')) === '£640,000' && (await t('.iht-steps')).includes('£200,000'), 'uk-inheritance-tax: 2.4m estate, taper cut 200,000, transferred bands -> £640,000');
  await page.fill('.iht [data-k="estate"]', '300000'); await page.fill('.iht [data-k="home"]', '0'); await page.fill('.iht [data-k="unb"]', '0'); await page.fill('.iht [data-k="urb"]', '0');
  check((await t('.iht-say')).startsWith('No inheritance tax'), 'uk-inheritance-tax: 300,000 estate is under the band, no tax');
  await page.fill('.iht [data-k="estate"]', '-5');
  check((await t('.iht-err')).includes('more than 0') && !(await page.textContent('.iht')).includes('NaN'), 'uk-inheritance-tax: negative estate gives a message, no NaN');
};
