// #T1730 Allowance calculator
export const path = '/money/allowance-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/allowance-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.alw .${s}`)).trim();
  await page.fill('.alw [data-k="gd"]', '2026-12-08');
  check((await t('alw-big')) === '10.5 a week' && (await t('alw-work')).includes('Age 9 × 1 = 9 a week, plus 3 chores × 0.5 = 1.5'), 'allowance-calculator: age 9 + 3 chores at 0.5 = 10.5 a week');
  check((await t('alw-split')) === 'Each payment: spend 5.25, save 4.2, give 1.05.', 'allowance-calculator: 50/40/10 split of 10.5');
  check((await t('alw-goal')).includes('takes 27 weeks, around 15 June 2027') && (await t('alw-goal')).includes('110 still to go'), 'allowance-calculator: bike 120, 10 saved, 4.2 a week = 27 weeks, 15 June 2027');
  await page.selectOption('.alw [data-k="f"]', 'month');
  check((await t('alw-big')) === '45.5 a month', 'allowance-calculator: monthly = 10.5 x 52 / 12 = 45.5');
  await page.fill('.alw [data-k="sp"]', '60');
  check((await t('alw-say')).includes('add up to 100 (now 110)'), 'allowance-calculator: percentages not adding to 100 give a message');
  await page.fill('.alw [data-k="sp"]', '60'); await page.fill('.alw [data-k="sv"]', '0'); await page.fill('.alw [data-k="gv"]', '40');
  check((await t('alw-goal')).includes('never reached'), 'allowance-calculator: 0 % saved never reaches the goal');
  await page.fill('.alw [data-k="age"]', '-2');
  check((await t('alw-say')).includes('0 to 25') && !(await page.textContent('.alw')).includes('NaN'), 'allowance-calculator: negative age gives a message, no NaN');
};
