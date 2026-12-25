// #T1855 Sleep debt
export const path = '/everyday/sleep-debt-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/sleep-debt-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.sd .${s}`)).trim();
  const night = (i) => `.sd-nights input >> nth=${i}`;
  check((await t('sd-main')) === 'Sleep debt: about 7 h 00 min', 'sleep-debt-calculator: example week = 7 h 00 min net debt');
  check((await t('sd-detail')).includes('5 nights short by 8 h 00 min') && (await t('sd-detail')).includes('gave back 1 h 00 min'), 'sleep-debt-calculator: 5 short nights 8 h, surplus 1 h');
  check((await t('sd-plan')).includes('in about 7 nights'), 'sleep-debt-calculator: 60 extra min repays 7 h in 7 nights');
  await page.fill('.sd [data-k="extra"]', '45');
  check((await t('sd-plan')).includes('in about 10 nights'), 'sleep-debt-calculator: 45 min extra -> 10 nights (420/45 = 9.3)');
  await page.selectOption('.sd [data-k="age"]', 'teen');
  check((await page.inputValue('.sd [data-k="need"]')) === '9', 'sleep-debt-calculator: teen need 9 h');
  for (let i = 0; i < 7; i++) await page.fill(night(i), '9');
  check((await t('sd-main')) === 'No sleep debt', 'sleep-debt-calculator: 9 h every night = no debt');
  await page.fill(night(0), '12');
  check((await t('sd-main')).includes('ahead'), 'sleep-debt-calculator: surplus shows ahead');
  await page.fill(night(0), '30');
  check((await t('sd-say')).includes('between 0 and 24') && !(await page.textContent('.sd')).includes('NaN'), 'sleep-debt-calculator: 30 h gives a message, no NaN');
  await page.fill('.sd [data-k="need"]', '0');
  check((await t('sd-say')).includes('more than 0'), 'sleep-debt-calculator: need 0 gives a message');
};
