// #T2012 Extension cord gauge
export const path = '/everyday/extension-cord-gauge/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/extension-cord-gauge/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.ecg .${s}`)).trim();
  // 10 A, 50 ft, 120 V, 5%: 16 AWG drop = 2*50*4.016/1000*10 = 4.016 V = 3.35% but 16 AWG is rated 10 A, so 16 fits
  check((await t('ecg-out')) === 'Use 16 AWG or thicker', 'extension-cord-gauge: 10 A, 50 ft -> 16 AWG');
  check((await t('ecg-more')).includes('3.3%'), 'extension-cord-gauge: 16 AWG drop 3.3%');
  await page.fill('.ecg [data-k="len"]', '100');
  check((await t('ecg-out')) === 'Use 14 AWG or thicker', 'extension-cord-gauge: 10 A, 100 ft -> 14 AWG (16 AWG drops 6.7%)');
  await page.check('.ecg [data-k="cont"]');
  check((await t('ecg-out')) === 'Use 14 AWG or thicker', 'extension-cord-gauge: continuous 10 A still 14 AWG (rated 15 x 0.8 = 12)');
  await page.selectOption('.ecg [data-k="known"]', 'watts'); await page.fill('.ecg [data-k="val"]', '1800'); await page.fill('.ecg [data-k="len"]', '25');
  check((await t('ecg-more')).startsWith('15 A over 25 ft'), 'extension-cord-gauge: 1800 W at 120 V = 15 A');
  await page.fill('.ecg [data-k="len"]', '-3');
  check((await t('ecg-say')).includes('more than 0') && !(await page.textContent('.ecg')).includes('NaN'), 'extension-cord-gauge: negative length gives a message, no NaN');
};
