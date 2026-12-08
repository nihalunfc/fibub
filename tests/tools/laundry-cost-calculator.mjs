// #T2204 Laundry cost calculator
export const path = '/everyday/laundry-cost-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/laundry-cost-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.lcc .${s}`)).trim();
  // defaults: motor 0.045 + heating 0.153 + water 0.15 + soap 0.25 + dryer 0.375 = 0.97 a load; 5 loads x 52 = 252.88 a year
  check((await t('lcc-big')) === '$0.97 a load' && (await t('lcc-sub')).includes('$4.86 a week, $21.07 a month, $252.88 a year'), 'laundry-cost: default load 0.97, 252.88 a year');
  check((await t('lcc-save')).includes('save $39.68 a year') && (await t('lcc-save')).includes('save $97.50 a year') && (await t('lcc-save')).includes('$137.18'), 'laundry-cost: cold 39.68, line-dry 97.50, both 137.18');
  check((await t('lcc-lm')).includes('$6.00 a load, $1,560.00 a year') && (await t('lcc-lm')).includes('$1,307.12 a year cheaper'), 'laundry-cost: laundromat 6.00 a load, 1,560 a year');
  await page.selectOption('.lcc [data-k="temp"]', 'cold');
  check((await t('lcc-sub')).includes('$213.20 a year'), 'laundry-cost: cold wash = 0.82 a load, 213.20 a year');
  await page.selectOption('.lcc [data-k="dryer"]', 'none');
  check((await page.inputValue('.lcc [data-k="dryKwh"]')) === '0' && (await t('lcc-sub')).includes('$115.70 a year'), 'laundry-cost: line-dry sets dryer to 0, 115.70 a year');
  await page.fill('.lcc [data-k="loads"]', '0');
  check((await t('lcc-lm')).includes('more than 0') && !(await page.textContent('.lcc')).includes('NaN'), 'laundry-cost: zero loads gives a message, no NaN');
};
