// #T1164 Emergency fund calculator
export const path = '/money/emergency-fund-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/emergency-fund-calculator/`); await page.waitForTimeout(400);
  await page.selectOption('.efc [data-k="cur"]', 'USD');
  const t = async (c) => (await page.textContent(`.efc ${c}`)).replace(/\s/g, ' ').trim();
  check((await t('.efc-s-cost')).includes('2,800') && (await t('.efc-s-tgt')).includes('16,800') && (await t('.efc-s-gap')).includes('14,800'), 'emergency-fund-calculator: 2,800 x 6 = 16,800, gap 14,800');
  check((await t('.efc-s-time')) === '3 years 1 month', 'emergency-fund-calculator: 14,800 / 400 = 37 months = 3 years 1 month');
  await page.selectOption('.efc [data-k="job"]', '3');
  check((await page.inputValue('.efc [data-k="mon"]')) === '9' && (await t('.efc-s-tgt')).includes('25,200'), 'emergency-fund-calculator: gig work -> 9 months = 25,200');
  await page.fill('.efc [data-k="have"]', '30000');
  check((await t('.efc-s-time')) === 'Done' && (await t('.efc-s-gap')).includes('0'), 'emergency-fund-calculator: savings above target -> Done');
  await page.fill('.efc [data-k="have"]', '0'); await page.fill('.efc [data-k="add"]', '0');
  check((await t('.efc-s-time')).includes('Add a saving'), 'emergency-fund-calculator: no monthly saving gives a hint');
  await page.$$eval('.efc [data-c]', (els) => els.forEach((e) => (e.value = '')));
  await page.dispatchEvent('.efc [data-c] >> nth=0', 'input');
  check((await t('.efc-msg')).includes('at least one') && !(await page.textContent('.efc')).includes('NaN'), 'emergency-fund-calculator: no costs gives a message, no NaN');
};
