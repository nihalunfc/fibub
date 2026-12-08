// #T1469 Raised bed soil
export const path = '/everyday/raised-bed-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/raised-bed-calculator/`); await page.waitForTimeout(300);
  const t = async (c) => (await page.innerText(`.rb .${c}`)).trim();
  await page.fill('.rb .rb-extra', '0');
  check((await t('rb-main')) === '864 litres', 'raised-bed-calculator: 2.4 x 1.2 x 30 cm is 864 litres');
  check((await t('rb-vols')).includes('0.864 m³') && (await t('rb-vols')).includes('30.5 cubic feet'), 'raised-bed-calculator: m3 and cubic feet shown');
  check((await t('rb-bags')).startsWith('22 bags'), 'raised-bed-calculator: 22 bags of 40 L');
  check((await t('rb-rtbl')).includes('518'), 'raised-bed-calculator: topsoil share 518 litres');
  check((await t('rb-plants')).includes('About 32 plants'), 'raised-bed-calculator: 32 plants at 30 cm');
  await page.fill('.rb .rb-bag', '20');
  check((await t('rb-bags')).startsWith('44 bags'), 'raised-bed-calculator: bag size changes the count');
  await page.click('.rb .rb-add');
  check((await page.locator('.rb .rb-bed').count()) === 2 && (await t('rb-main')) === '1,728 litres', 'raised-bed-calculator: second bed doubles the soil');
  await page.fill('.rb [data-m="grass"]', '10');
  check((await t('rb-cn')).includes(':1'), 'raised-bed-calculator: compost C:N shown');
};
