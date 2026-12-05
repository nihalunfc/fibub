// #T1196 Ideal weight
export const path = '/everyday/ideal-weight-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/ideal-weight-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.iw ${s}`)).trim();
  check((await t('.iw-range')) === '56.7 kg to 76.3 kg', 'ideal-weight-calculator: 175 cm -> 56.7 to 76.3 kg');
  const body = (await t('.iw-body')).replace(/\s+/g, ' ');
  check(body.includes('Devine (1974)70.5 kg') && body.includes('Hamwi (1964)72.0 kg') && body.includes('Miller (1983)68.7 kg'), 'ideal-weight-calculator: Devine 70.5, Miller 68.7, Hamwi 72.0');
  await page.check('.iw [data-k="asian"]');
  check((await t('.iw-range')) === '56.7 kg to 70.1 kg', 'ideal-weight-calculator: Asian cut-off tops at 22.9 -> 70.1 kg');
  await page.uncheck('.iw [data-k="asian"]'); await page.selectOption('.iw [data-k="sex"]', 'f'); await page.fill('.iw [data-k="cm"]', '165');
  check((await t('.iw-range')) === '50.4 kg to 67.8 kg' && (await t('.iw-body')).replace(/\s+/g, ' ').includes('Devine (1974)56.9 kg'), 'ideal-weight-calculator: woman 165 cm -> 50.4 to 67.8 kg, Devine 56.9');
  await page.fill('.iw [data-k="now"]', '70');
  check((await t('.iw-bmi')).startsWith('25.7') && (await t('.iw-bmi')).includes('overweight'), 'ideal-weight-calculator: 70 kg at 165 cm -> BMI 25.7 overweight');
  await page.selectOption('.iw [data-k="hunit"]', 'ft'); await page.fill('.iw [data-k="ft"]', '5'); await page.fill('.iw [data-k="in"]', '10');
  check((await t('.iw-say')).includes('178 cm'), 'ideal-weight-calculator: 5 ft 10 in = 178 cm');
  await page.selectOption('.iw [data-k="hunit"]', 'cm'); await page.fill('.iw [data-k="cm"]', '-3');
  check((await t('.iw-say')).includes('more than 0') && !(await page.textContent('.iw')).includes('NaN'), 'ideal-weight-calculator: negative height gives a message');
};
