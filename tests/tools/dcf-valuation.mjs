// #T1403 DCF Valuation
export const path = '/money/dcf-valuation/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/dcf-valuation/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.dcf .${s}`)).trim();
  await page.fill('.dcf [data-k="list"]', '100, 110, 121');
  check((await t('dcf-main')) === 'Value per share 24.64', 'dcf-valuation: worked example is 24.64 a share');
  check((await t('dcf-l2')).includes('1,431.8'), 'dcf-valuation: enterprise value 1,431.81');
  await page.fill('.dcf [data-k="rate"]', '2');
  check((await t('dcf-main')).includes('higher'), 'dcf-valuation: rate not above growth gives a message');
  await page.fill('.dcf [data-k="rate"]', '10'); await page.selectOption('.dcf [data-k="tv"]', 'multiple'); await page.fill('.dcf [data-k="mult"]', '8');
  check((await t('dcf-l1')).includes('968.00'), 'dcf-valuation: exit multiple value 968.00');
  check((await page.locator('.dcf .dcf-s td').count()) === 25, 'dcf-valuation: sensitivity row shown');
};
