// #T1432 Electronics calculator
export const path = '/everyday/electronics-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/electronics-calculator/`); await page.waitForTimeout(300);
  const t = async (o) => (await page.textContent(`.ec [data-o="${o}"]`)).trim();
  check((await t('astable')).includes('687 Hz') && (await t('astable')).includes('52.38%'), 'electronics-calculator: 555 with 1k, 10k, 100n = 687 Hz, 52.38% duty');
  await page.fill('.ec [data-k="a2"]', '20k');
  check(!(await t('astable')).includes('687 Hz'), 'electronics-calculator: changing R2 changes the frequency');
  await page.click('.ec [data-tab="div"]');
  check((await t('div')).includes('Output 4 V'), 'electronics-calculator: divider 12 V, 10k, 5k = 4 V');
  await page.click('.ec [data-tab="smd"]');
  check((await t('rdec')).includes('4.7 kohm'), 'electronics-calculator: SMD code 472 = 4.7 kohm');
  await page.fill('.ec [data-k="ccode"]', '104');
  check((await t('cdec')).includes('100 nF'), 'electronics-calculator: capacitor code 104 = 100 nF');
  await page.click('.ec [data-tab="lc"]');
  check((await t('lc')).includes('5.033 MHz'), 'electronics-calculator: 10 uH with 100 pF resonates at 5.033 MHz');
};
