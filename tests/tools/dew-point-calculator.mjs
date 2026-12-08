// #T1727 Dew point calculator
export const path = '/science/dew-point-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/dew-point-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.dpc .${s}`)).trim();
  check((await t('dpc-big')) === 'Dew point 16.7 °C' && (await t('dpc-comfort')).startsWith('A little humid'), 'dew-point-calculator: 25 C at 60 % = 16.7 C, a little humid');
  await page.selectOption('.dpc [data-k="u"]', 'F');
  await page.fill('.dpc [data-k="t"]', '86'); await page.fill('.dpc [data-k="x"]', '70');
  check((await t('dpc-big')) === 'Dew point 75.1 °F' && (await t('dpc-comfort')).startsWith('Oppressive'), 'dew-point-calculator: 86 F at 70 % = 75.1 F, oppressive');
  await page.selectOption('.dpc [data-k="u"]', 'C');
  await page.fill('.dpc [data-k="t"]', '5'); await page.fill('.dpc [data-k="x"]', '95');
  check((await t('dpc-big')) === 'Dew point 4.3 °C' && (await t('dpc-gap')).includes('fog or heavy dew is likely'), 'dew-point-calculator: 5 C at 95 % = 4.3 C, fog warning');
  await page.selectOption('.dpc [data-k="mode"]', 'rh');
  await page.fill('.dpc [data-k="t"]', '25'); await page.fill('.dpc [data-k="x"]', '16.7');
  check((await t('dpc-big')) === 'Relative humidity 60 %', 'dew-point-calculator: reverse, 25 C and dew point 16.7 C = 60 %');
  await page.fill('.dpc [data-k="x"]', '30');
  check((await t('dpc-say')).includes('cannot be higher') && (await t('dpc-big')) === 'Relative humidity 100 %', 'dew-point-calculator: dew point above air gives a message and 100 %');
  await page.selectOption('.dpc [data-k="mode"]', 'td'); await page.fill('.dpc [data-k="x"]', '0');
  check((await t('dpc-say')).includes('more than 0') && !(await page.textContent('.dpc')).includes('NaN'), 'dew-point-calculator: 0 % humidity gives a message, no NaN');
};
