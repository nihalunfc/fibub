// #T1109 Leave encashment
export const path = '/money/leave-encashment-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/leave-encashment-calculator/`); await page.waitForTimeout(400);
  const big = async () => (await page.textContent('.lec .lec-big')).trim();
  check((await big()) === 'Tax-free: ₹5,00,000 · Taxable: ₹0', 'leave-encashment-calculator: 150 days at 1,00,000 -> 5,00,000 tax-free');
  await page.fill('.lec [data-k="avg"]', '300000'); await page.fill('.lec [data-k="days"]', '300');
  check((await big()) === 'Tax-free: ₹25,00,000 · Taxable: ₹5,00,000', 'leave-encashment-calculator: 30 lakh received, 25 lakh limit bites');
  await page.selectOption('.lec [data-k="who"]', 'govt');
  check((await big()) === 'Tax-free: ₹30,00,000 · Taxable: ₹0', 'leave-encashment-calculator: government employee fully exempt');
  await page.selectOption('.lec [data-k="who"]', 'other'); await page.selectOption('.lec [data-k="when"]', 'working');
  check((await big()) === 'Tax-free: ₹0 · Taxable: ₹30,00,000', 'leave-encashment-calculator: while working fully taxable');
  await page.selectOption('.lec [data-k="when"]', 'leaving'); await page.evaluate(() => document.querySelectorAll('.lec details').forEach((d) => (d.open = true)));
  await page.fill('.lec [data-k="yrs"]', '5'); await page.fill('.lec [data-k="bal"]', '300');
  check((await big()) === 'Tax-free: ₹15,00,000 · Taxable: ₹15,00,000', 'leave-encashment-calculator: 5 years caps leave at 150 days -> 15 lakh');
  await page.fill('.lec [data-k="days"]', '0'); await page.fill('.lec [data-k="avg"]', '-4');
  const s = await page.textContent('.lec');
  check(!s.includes('NaN') && s.includes('0 or more'), 'leave-encashment-calculator: negative gives a message, no NaN');
};
