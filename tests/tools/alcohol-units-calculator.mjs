// #T1208 Alcohol units calculator
export const path = '/everyday/alcohol-units-calculator/';
export default async ({ page, check, BASE }) => {
  // the maths on its own, copied from Tool.astro calc(): Mantzari et al. (2024) wine-glass trial (blog: removing-250-ml-wine-glass-421-ml-less-wine-a-day-is-5-uk-units-and-4-ten-gram-drinks)
  const alc = (ml, abv) => { const pure = ml * (abv / 100); const g = pure * 0.789; return { units: pure / 10, us: g / 14, ca: pure / 17.05, ten: g / 10 }; };
  const near = (a, b, t) => Math.abs(a - b) <= t;
  const w12 = alc(420.8, 12), w14 = alc(420.8, 14);
  check(near(w12.units, 5.05, 0.005) && near(w12.ten, 3.98, 0.005) && near(w12.us, 2.85, 0.005) && near(w12.ca, 2.96, 0.005), 'alcohol-units-calculator: 420.8 ml of 12 % wine = 5.05 UK units, 3.98 drinks of 10 g, 2.85 US, 2.96 Canadian');
  check(near(w14.units, 5.89, 0.005) && near(alc(250, 12).units, 3, 1e-9), 'alcohol-units-calculator: 420.8 ml at 14 % = 5.89 units; a 250 ml glass at 12 % = 3 units');
  if (!page) return;
  await page.goto(`${BASE}/everyday/alcohol-units-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.al .${s}`)).trim();
  check((await t('al-units')) === '15.9 UK units in the week', 'alcohol-units-calculator: 4 pints 4% + 3 wines 13% = 15.9 units');
  check((await t('al-us')).startsWith('9 US standard drinks') && (await t('al-ca')).startsWith('9.3 Canadian'), 'alcohol-units-calculator: 9.0 US and 9.3 Canadian standard drinks');
  check((await t('al-kcal')).includes('879 kcal') && (await t('al-pure')).includes('159.1 mL (125.6 g)'), 'alcohol-units-calculator: 159.1 mL pure, 125.6 g, 879 kcal');
  check((await t('al-uk')).includes('1.9 units over') && (await t('al-caw')).includes('increasingly high'), 'alcohol-units-calculator: 1.9 over the UK 14 units; Canada 7+ band');
  await page.fill('.al .al-list li:nth-child(1) .al-q', '0'); await page.fill('.al .al-list li:nth-child(2) .al-q', '1');
  check((await t('al-units')) === '2.3 UK units in the week' && (await t('al-caw')).includes('low'), 'alcohol-units-calculator: one wine = 2.3 units, 1.33 Canadian drinks -> low risk');
  await page.selectOption('.al [data-k="vu"]', 'oz');
  check((await page.inputValue('.al .al-list li:nth-child(2) .al-v')) === '5.9' && (await t('al-units')) === '2.3 UK units in the week', 'alcohol-units-calculator: switching to fl oz keeps the result');
  await page.fill('.al .al-list li:nth-child(2) .al-a', '120');
  check((await t('al-say')).includes('96%') && !(await page.textContent('.al')).includes('NaN'), 'alcohol-units-calculator: ABV 120 gives a message');
};
