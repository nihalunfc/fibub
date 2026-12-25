// #T2195 Hydroponic nutrients
export const path = '/everyday/hydroponic-nutrient-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/hydroponic-nutrient-calculator/`); await page.waitForTimeout(300);
  const t = async (c) => (await page.textContent(`.hy .${c}`)).trim();
  const conv = await t('hy-conv');
  check(conv.includes('700 ppm on the 500 scale') && conv.includes('896 ppm on the 640 scale') && conv.includes('980 ppm on the 700 scale'), 'hydroponic: EC 1.4 -> 700, 896, 980 ppm');
  check((await t('hy-dose')).includes('2.4 mL per litre') && (await t('hy-dose')).includes('48 mL in all'), 'hydroponic: (1.4-0.2)/0.5 = 2.4 mL/L, 48 mL in 20 L');
  check((await t('hy-adj')).includes('add 10 L of plain water'), 'hydroponic: EC 2.0 -> 1.4 in 20 L needs 10 L water');
  await page.fill('.hy [data-k="now"]', '0.9');
  check((await t('hy-adj')).includes('add 7.14 L of fresh mix'), 'hydroponic: EC 0.9 -> 1.4 with a 2.8 mix needs 7.14 L');
  await page.selectOption('.hy [data-k="vu"]', 'gal'); await page.fill('.hy [data-k="vol"]', '10');
  check((await t('hy-dose')).includes('90.8 mL in all'), 'hydroponic: 10 US gal -> 90.8 mL');
  await page.fill('.hy [data-k="ppm"]', '1400');
  check((await page.inputValue('.hy [data-k="ec"]')) === '2', 'hydroponic: 1400 ppm on 700 scale -> EC 2');
  await page.selectOption('.hy [data-k="crop"]', 'lettuce');
  check((await page.inputValue('.hy [data-k="target"]')) === '1' && (await t('hy-crop')).includes('pH 5.5 to 6.5'), 'hydroponic: lettuce sets target 1.0 and shows pH');
  await page.fill('.hy [data-k="rise"]', '0');
  check(!(await page.textContent('.hy')).includes('NaN') && (await t('hy-dose2')).includes('more than 0'), 'hydroponic: zero rise gives a message, no NaN');
};
