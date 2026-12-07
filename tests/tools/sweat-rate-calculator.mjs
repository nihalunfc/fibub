// #T1206 Sweat rate calculator
export const path = '/everyday/sweat-rate-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/sweat-rate-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.sw .${s}`)).trim();
  check((await t('sw-rate')) === 'Sweat rate: 1.5 L per hour', 'sweat-rate-calculator: 1 kg lost + 0.5 L drunk over 1 h = 1.5 L/h');
  check((await t('sw-pct')).includes('1.43%') && (await t('sw-pct')).includes('Under the 2% guide'), 'sweat-rate-calculator: 1/70 = 1.43%');
  check((await t('sw-plan')).includes('1.2 L per hour') && (await t('sw-after')).includes('1.25 L to 1.5 L'), 'sweat-rate-calculator: plan 80% of 1.5 = 1.2 L/h; recovery 1.25 to 1.5 L');
  await page.fill('.sw [data-k="post"]', '67.5'); await page.fill('.sw [data-k="min"]', '90');
  check((await t('sw-rate')) === 'Sweat rate: 2 L per hour' && (await t('sw-pct')).includes('Above the 2% guide'), 'sweat-rate-calculator: 2.5 kg + 0.5 L over 90 min = 2 L/h, 3.57% flagged');
  await page.fill('.sw [data-k="urine"]', '300');
  check((await t('sw-loss')).includes('2.7 L'), 'sweat-rate-calculator: urine 0.3 L subtracted -> 2.7 L');
  await page.fill('.sw [data-k="post"]', '70'); await page.fill('.sw [data-k="urine"]', '0');
  check((await t('sw-pct')).startsWith('Body mass lost: 0%') && !(await t('sw-pct')).includes('heavier'), 'sweat-rate-calculator: no weight change is not called a gain');
  await page.fill('.sw [data-k="post"]', '72'); await page.fill('.sw [data-k="drunk"]', '0'); await page.fill('.sw [data-k="urine"]', '0');
  check((await t('sw-say')).includes('negative sweat loss') && !(await page.textContent('.sw')).includes('NaN'), 'sweat-rate-calculator: negative loss gives a message, no NaN');
  await page.fill('.sw [data-k="min"]', '0');
  check((await t('sw-say')).includes('exercise time'), 'sweat-rate-calculator: zero minutes gives a message');
};
