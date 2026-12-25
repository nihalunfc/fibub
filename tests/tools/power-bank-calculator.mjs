// #T1782 Power bank
export const path = '/everyday/power-bank-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/power-bank-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.pbk .${s}`)).trim();
  check((await t('pbk-wh')).includes('= 74 Wh') && (await t('pbk-fly')).includes('Under the usual 100 Wh'), 'power-bank-calculator: 20,000 mAh at 3.7 V = 74 Wh, under 100 Wh');
  check((await t('pbk-out')) === 'About 3 full charges', 'power-bank-calculator: 74 Wh x 70% / 17.3 Wh = 2.99 charges');
  await page.fill('.pbk [data-k="bmah"]', '30000');
  check((await t('pbk-wh')).includes('= 111 Wh') && (await t('pbk-fly')).includes('approval'), 'power-bank-calculator: 30,000 mAh = 111 Wh needs approval');
  await page.fill('.pbk [data-k="bmah"]', '50000');
  check((await t('pbk-fly')).includes('Over 160 Wh'), 'power-bank-calculator: 185 Wh is over 160 Wh');
  await page.selectOption('.pbk [data-k="dev"]', 'laptop');
  check((await page.inputValue('.pbk [data-k="dmah"]')) === '13000' && (await t('pbk-out')).includes('charges'), 'power-bank-calculator: laptop preset fills the battery');
  await page.fill('.pbk [data-k="eff"]', '0');
  check((await t('pbk-say')).includes('above 0') && !(await page.textContent('.pbk')).includes('NaN'), 'power-bank-calculator: 0% efficiency gives a message, no NaN');
};
