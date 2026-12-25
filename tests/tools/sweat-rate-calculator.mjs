// #T1206 Sweat rate calculator
export const path = '/everyday/sweat-rate-calculator/';
// The working lines from Tool.astro (calc), metric branch, copied unchanged so they can be checked without a browser.
const calcFn = (pre, post, drunk, urine, min) => { const lostKg = pre - post, hours = min / 60; const sweat = lostKg + drunk - urine; return { sweat, rate: sweat / hours, pct: (lostKg / pre) * 100 }; };
export default async ({ page, check, BASE }) => {
  // the maths on its own: Bandiera et al. (2026), 23 riders in hot rooms (blog: heat-cycling-sweat-loss-scale-method-1-3-litres-sensor-and-online-calculator-checked)
  const near = (a, b, t) => Math.abs(a - b) <= t;
  const loss = 0.0064 * 66.3, a = calcFn(66.3, 66.3 - loss, 1.002, 0, 73.5), b = calcFn(66.3, 66.3 - loss, 1.002, 0.132, 73.5);
  check(near(a.sweat, 1.426, 0.0005) && near(a.rate, 1.164, 0.0005) && near(b.sweat, 1.294, 0.0005), 'sweat-rate-calculator: 0.64% of 66.3 kg + 1.002 L -> 1.426 L (1.164 L/h over 73.5 min); with 0.132 L non-sweat loss as urine -> 1.294 L');
  check(near(1.317 - 1.300, 0.017, 1e-9) && near(1.317 - 1.021, 0.296, 1e-9) && near(0.296 + 1.96 * 0.271, 0.828, 0.0015), 'sweat-rate-calculator: paper biases 0.017 and 0.296 kg and the 0.828 kg upper limit follow from its means');
  if (!page) return;
  await page.goto(`${BASE}/everyday/sweat-rate-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.sw .${s}`)).trim();
  check((await t('sw-rate')) === 'Sweat rate: 1.5 L per hour', 'sweat-rate-calculator: 1 kg lost + 0.5 L drunk over 1 h = 1.5 L/h');
  check((await t('sw-pct')).includes('1.43%') && (await t('sw-pct')).includes('Under the 2% guide'), 'sweat-rate-calculator: 1/70 = 1.43%');
  check((await t('sw-plan')).includes('1.2 L per hour') && (await t('sw-after')).includes('1.25 L to 1.5 L'), 'sweat-rate-calculator: plan 80% of 1.5 = 1.2 L/h; recovery 1.25 to 1.5 L');
  await page.fill('.sw [data-k="post"]', '67.5'); await page.fill('.sw [data-k="min"]', '90');
  check((await t('sw-rate')) === 'Sweat rate: 2 L per hour' && (await t('sw-pct')).includes('Above the 2% guide'), 'sweat-rate-calculator: 2.5 kg + 0.5 L over 90 min = 2 L/h, 3.57% flagged');
  await page.fill('.sw [data-k="urine"]', '300');
  check((await t('sw-loss')).includes('2.7 L'), 'sweat-rate-calculator: urine 0.3 L subtracted -> 2.7 L');
  // Bandiera et al. (2026) group averages
  for (const [k, v] of [['pre', '66.3'], ['post', '65.88'], ['drunk', '1002'], ['urine', '0'], ['min', '74']]) await page.fill(`.sw [data-k="${k}"]`, v);
  check((await t('sw-rate')) === 'Sweat rate: 1.15 L per hour' && (await t('sw-loss')).includes('1.42 L'), 'sweat-rate-calculator: paper averages -> 1.15 L/h, 1.42 L');
  await page.fill('.sw [data-k="urine"]', '132');
  check((await t('sw-rate')) === 'Sweat rate: 1.05 L per hour', 'sweat-rate-calculator: 132 mL non-sweat loss in the urine box -> 1.05 L/h');
  for (const [k, v] of [['pre', '70'], ['drunk', '500'], ['min', '90']]) await page.fill(`.sw [data-k="${k}"]`, v);
  await page.fill('.sw [data-k="post"]', '70'); await page.fill('.sw [data-k="urine"]', '0');
  check((await t('sw-pct')).startsWith('Body mass lost: 0%') && !(await t('sw-pct')).includes('heavier'), 'sweat-rate-calculator: no weight change is not called a gain');
  await page.fill('.sw [data-k="post"]', '72'); await page.fill('.sw [data-k="drunk"]', '0'); await page.fill('.sw [data-k="urine"]', '0');
  check((await t('sw-say')).includes('negative sweat loss') && !(await page.textContent('.sw')).includes('NaN'), 'sweat-rate-calculator: negative loss gives a message, no NaN');
  await page.fill('.sw [data-k="min"]', '0');
  check((await t('sw-say')).includes('exercise time'), 'sweat-rate-calculator: zero minutes gives a message');
};
