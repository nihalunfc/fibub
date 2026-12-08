// #T1196 Ideal weight
export const path = '/everyday/ideal-weight-calculator/';
import { formulas } from '../../src/lib/health/ideal-weight.ts';
export default async ({ page, check, BASE }) => {
  // the maths on its own: Self et al. (2023), low tidal-volume ventilation in 1,029 ED patients (blog: low-tidal-volume-ventilation-women-and-short-patients-devine-ideal-weight-500-ml-check)
  const near = (a, b, t) => Math.abs(a - b) <= t;
  const dev = (cm, sex) => formulas(cm, sex).find((x) => x.id === 'devine').kg;
  check(near(dev((60 + 17 / 2.3) * 2.54, 'f'), 62.5, 1e-9) && near(dev(152.4, 'm'), 50, 1e-9), 'ideal-weight-calculator: Devine woman at 60 + 17/2.3 in -> 62.5 kg (500 mL = 8 mL/kg); man at 152.4 cm -> 50 kg (400 mL = 8 mL/kg)');
  check(near(dev(171, 'f') - dev(170, 'f'), 2.3 / 2.54, 1e-9) && near(dev(165, 'm') - dev(165, 'f'), 4.5, 1e-9), 'ideal-weight-calculator: Devine slope 2.3/2.54 kg per cm; men 4.5 kg above women at the same height');
  if (!page) return;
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
