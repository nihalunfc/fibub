// #T1797 3D print cost
export const path = '/everyday/3d-print-cost/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/3d-print-cost/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.pc3 .${s}`)).trim();
  check((await t('pc3-out')) === 'Cost to make: 2.50 per print', '3d-print-cost: example costs 2.50 per print');
  check((await t('pc3-sell')).includes('3.75') && (await t('pc3-batch')).includes('cost 10.00, sell for 15.00'), '3d-print-cost: 50% markup 3.75; batch of 4 costs 10.00, sells 15.00');
  const parts = await page.locator('.pc3 .pc3-parts li').allTextContents();
  check(parts[0] === 'Filament (89.3 g): 1.79' && parts[1].includes('0.09') && parts[2].endsWith('0.50') && parts[3].endsWith('0.13'), '3d-print-cost: parts 1.79 + 0.09 + 0.50 + 0.13');
  await page.fill('.pc3 [data-k="f"]', '0'); await page.fill('.pc3 [data-k="m"]', '0');
  check((await t('pc3-out')) === 'Cost to make: 2.38 per print', '3d-print-cost: no failures gives 2.38');
  await page.fill('.pc3 [data-k="g"]', '0');
  check((await t('pc3-say')).includes('grams') && !(await page.textContent('.pc3')).includes('NaN'), '3d-print-cost: 0 g gives a message, no NaN');
};
