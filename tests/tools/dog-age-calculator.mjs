// #T1263 Dog age calculator
export const path = '/everyday/dog-age-calculator/';
import { dogFormula, dogChart } from '../../src/lib/everyday/dog-age-calculator.ts';
export default async ({ page, check, BASE }) => {
  // the maths on its own: Connolly et al. (2020), 4,804 Iditarod sled dogs (blog: sled-dog-blood-tests-dog-years-to-human-years-patronek-table-vs-epigenetic-formula)
  const near = (a, b, t) => Math.abs(a - b) <= t;
  check(near(dogChart(6.6, 1), 45, 1e-9) && near(dogChart(7.8, 1), 50.2, 1e-9) && near(dogChart(6.6, 2), 48, 1e-9), 'dog-age-calculator: AVMA medium 6.6 y -> 45.0, 7.8 y -> 50.2; large 6.6 y -> 48.0');
  check(near(dogFormula(6.6), 16 * Math.log(6.6) + 31, 1e-12) && near(dogFormula(Math.exp(13 / 16)), 44, 1e-9), 'dog-age-calculator: formula at 6.6 y is 16 ln 6.6 + 31; a dog of e^(13/16) years is 44 human years');
  if (!page) return;
  await page.goto(`${BASE}/everyday/dog-age-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.dac .dac-${s}`)).trim();
  check((await t('main')).includes('About 36 human years') && (await t('two')).includes('56.8'), 'dog-age-calculator: medium dog 5 y -> 36 (AVMA), 56.8 (16 ln 5 + 31)');
  check((await t('stage')) === 'Life stage: Mature adult', 'dog-age-calculator: medium 5 y is a mature adult');
  await page.selectOption('.dac [data-k="size"]', '2'); await page.fill('.dac [data-k="y"]', '7');
  check((await t('main')).includes('About 50 human years') && (await t('stage')).includes('Senior'), 'dog-age-calculator: large 7 y -> 50, senior');
  await page.fill('.dac [data-k="y"]', '0'); await page.fill('.dac [data-k="m"]', '2');
  check((await t('two')).includes('at least 3 months') && !(await page.textContent('.dac')).includes('NaN'), 'dog-age-calculator: 2 months gives a plain message for the formula');
  await page.selectOption('.dac [data-k="pet"]', 'cat'); await page.fill('.dac [data-k="y"]', '5'); await page.fill('.dac [data-k="m"]', '0');
  check((await t('main')) === 'About 36 human years' && (await t('stage')).includes('Prime'), 'dog-age-calculator: cat 5 y -> 24 + 3 x 4 = 36, prime');
  await page.fill('.dac [data-k="y"]', '-1');
  check((await t('main')).length > 0 && !(await page.textContent('.dac')).includes('NaN'), 'dog-age-calculator: negative age gives a message, no NaN');
};
