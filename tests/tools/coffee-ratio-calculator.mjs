// #T1231 Coffee ratio calculator
export const path = '/everyday/coffee-ratio-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/coffee-ratio-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.cof .${s}`)).trim();
  check((await t('cof-big')) === '20 g coffee + 320 ml water' && (await t('cof-str')).includes('stronger than the SCA Golden Cup (63 g per litre'), 'coffee-ratio-calculator: pour-over 1:16, 20 g -> 320 ml, 63 g/L is stronger than SCA 55');
  await page.selectOption('.cof [data-k="mode"]', 'cups'); await page.fill('.cof [data-k="v"]', '2');
  check((await t('cof-big')) === '30 g coffee + 480 ml water', 'coffee-ratio-calculator: 2 cups of 240 ml at 1:16 -> 30 g + 480 ml');
  await page.selectOption('.cof [data-k="m"]', 'espresso'); await page.selectOption('.cof [data-k="mode"]', 'coffee'); await page.fill('.cof [data-k="v"]', '18');
  check((await t('cof-big')) === '18 g coffee + 36 ml water' && (await t('cof-str')).includes('classic espresso') && (await t('cof-time')).includes('25 to 35'), 'coffee-ratio-calculator: espresso 18 g at 1:2 -> 36 ml, classic, 25-35 s');
  await page.selectOption('.cof [data-k="m"]', 'cold');
  check((await page.inputValue('.cof [data-k="r"]')) === '8' && (await t('cof-big')).includes('144 ml'), 'coffee-ratio-calculator: cold brew sets 1:8 -> 144 ml');
  await page.fill('.cof [data-k="r"]', '18.18'); await page.selectOption('.cof [data-k="m"]', 'pour'); await page.fill('.cof [data-k="r"]', '18.18');
  check((await t('cof-str')).includes('within 10% of the SCA Golden Cup (55 g'), 'coffee-ratio-calculator: 1:18.18 matches SCA 55 g/L');
  await page.fill('.cof [data-k="v"]', '0');
  check((await t('cof-say')).includes('more than 0') && !(await page.textContent('.cof')).includes('NaN'), 'coffee-ratio-calculator: zero gives a message, no NaN');
};
