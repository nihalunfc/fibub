// #T1166 Rule of 72
export const path = '/money/rule-of-72-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/rule-of-72-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.r7 .${s}`)).trim();
  check((await t('r7-main')) === 'About 9.01 years to double at 8%', 'rule-of-72-calculator: 8% exact 9.01 years');
  check((await t('r7-say')).includes('72 ÷ 8 = 9 years'), 'rule-of-72-calculator: rule of 72 gives 9 years');
  check((await page.textContent('.r7 .r7-m tbody')).includes('-0.1%') || (await page.textContent('.r7 .r7-m tbody')).includes('-0.07%') || (await page.textContent('.r7 .r7-m tbody')).includes('-0.1'), 'rule-of-72-calculator: error shown for the rule of 72');
  check((await t('r7-triple')).includes('14.25') && (await t('r7-triple')).includes('14.27'), 'rule-of-72-calculator: tripling 14.25 vs 14.27');
  check((await t('r7-need2')).includes('7.18%') && (await t('r7-need2')).includes('7.2%'), 'rule-of-72-calculator: 10 years needs 7.18% (rule 7.2%)');
  await page.fill('.r7 [data-k="rate"]', '1');
  check((await t('r7-main')) === 'About 69.66 years to double at 1%', 'rule-of-72-calculator: 1% exact 69.66 years');
  await page.fill('.r7 [data-k="rate"]', '0');
  check((await t('r7-say')).includes('more than 0') && !(await page.textContent('.r7')).includes('NaN'), 'rule-of-72-calculator: 0% gives a message, no NaN');
  await page.fill('.r7 [data-k="rate"]', '-5');
  check((await t('r7-say')).includes('more than 0'), 'rule-of-72-calculator: negative rate gives a message');
  check((await page.locator('.r7 .r7-t tbody tr').count()) === 15, 'rule-of-72-calculator: table of 15 rates');
};
