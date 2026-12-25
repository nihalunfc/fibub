// #T1193 UAE tax
export const path = '/money/uae-tax-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/uae-tax-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.ut ${s}`)).trim();
  check((await t('.ut-vvat')) === 'AED 50.00' && (await t('.ut-vgross')) === 'AED 1,050.00', 'uae-tax-calculator: VAT on 1,000 -> 50, total 1,050');
  await page.selectOption('.ut [data-k="vmode"]', 'remove'); await page.fill('.ut [data-k="vamt"]', '1050');
  check((await t('.ut-vnet')) === 'AED 1,000.00' && (await t('.ut-vvat')) === 'AED 50.00', 'uae-tax-calculator: remove VAT from 1,050 -> 1,000 + 50');
  check((await t('.ut-ctax')) === 'AED 56,250.00', 'uae-tax-calculator: profit 1,000,000 -> tax 56,250');
  await page.fill('.ut [data-k="profit"]', '300000');
  check((await t('.ut-ctax')) === 'AED 0.00', 'uae-tax-calculator: profit 300,000 is under the threshold -> 0');
  await page.fill('.ut [data-k="profit"]', '1000000'); await page.fill('.ut [data-k="rev"]', '2500000'); await page.check('.ut [data-k="relief"]');
  check((await t('.ut-ctax')) === 'AED 0.00', 'uae-tax-calculator: small business relief -> 0');
  await page.fill('.ut [data-k="rev"]', '4000000');
  check((await t('.ut-ctax')) === 'AED 56,250.00', 'uae-tax-calculator: revenue over 3m -> relief not applied');
  await page.fill('.ut [data-k="vamt"]', '-4');
  check((await t('.ut-vsay')).includes('more than 0') && !(await page.textContent('.ut')).includes('NaN'), 'uae-tax-calculator: negative price gives a message');
};
