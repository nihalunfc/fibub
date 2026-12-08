// #T2047 Asphalt calculator
export const path = '/everyday/asphalt-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/asphalt-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.asp .${s}`)).trim();
  check((await t('asp-big')) === 'About 13.3 US tons of asphalt', 'asphalt-calculator: 50x20 ft, 2 in, 10% -> 13.3 US tons');
  check((await t('asp-conv')).includes('12.1 tonnes') && (await t('asp-conv')).includes('6.2 cubic yards') && (await t('asp-conv')).includes('Without the extra: 12.1'), 'asphalt-calculator: 12.1 tonnes, 6.2 yd3');
  check((await t('asp-cost')).includes('1,329'), 'asphalt-calculator: cost 13.29 x 100 = 1,329');
  check((await t('asp-say')).includes('1 truck load'), 'asphalt-calculator: 1 truck load');
  await page.fill('.asp [data-k="th"]', '3');
  check((await t('asp-big')) === 'About 19.9 US tons of asphalt', 'asphalt-calculator: 3 in -> 19.9 tons');
  await page.fill('.asp [data-k="th"]', '0');
  check((await t('asp-say')).includes('thickness') && !(await page.textContent('.asp')).includes('NaN'), 'asphalt-calculator: zero thickness gives a message, no NaN');
};
