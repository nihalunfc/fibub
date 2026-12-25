// #T1115 Body fat
export const path = '/everyday/body-fat-calculator/';
import { deurenberg } from '../../src/lib/everyday/bodyfat.ts';
export default async ({ page, check, BASE }) => {
  // the maths on its own: Velazquez-Alva et al. (2022), 121 older women (blog: older-women-deurenberg-body-fat-43-8-against-dxa-40-3-recomputed-from-mean-bmi)
  const near = (a, b, t) => Math.abs(a - b) <= t;
  check(near(deurenberg('f', 26.9 * 1.51 ** 2, 151, 73.7), 43.83, 0.005) && near(deurenberg('f', 61.4, 151, 73.7), 43.87, 0.005), 'body-fat-calculator: Deurenberg at the paper means (BMI 26.9, age 73.7) -> 43.83 %, at 61.4 kg and 151 cm -> 43.87 %');
  const sd = Math.hypot(1.2 * 3.6, 0.23 * 5.8), r = (4.5 ** 2 + 4.7 ** 2 - 3.7 ** 2) / (2 * 4.5 * 4.7);
  check(near(sd, 4.52, 0.005) && near(r, 0.677, 0.0005) && near(2 * r * 4.5 * 4.7 / (4.5 ** 2 + 4.7 ** 2 + 3.5 ** 2), 0.525, 0.0005), 'body-fat-calculator: Deurenberg SD 4.52 from the BMI and age SDs; Lin concordance 0.525 with a 3.5-point bias');
  if (!page) return;
  await page.goto(`${BASE}/everyday/body-fat-calculator/`); await page.waitForTimeout(400);
  const t = async (s) => (await page.textContent(`.bfc ${s}`)).trim();
  check((await t('.bfc-big')) === 'About 20.1% body fat (Navy method)' && (await t('.bfc-sum')).startsWith('Average. Fat mass about 16.1 kg, lean mass about 63.9 kg'), 'body-fat-calculator: man 178/38/90/80 kg -> 20.1%, 16.1 kg fat');
  check((await t('.bfc-bmi')).includes('21% (BMI 25.2)'), 'body-fat-calculator: Deurenberg 21%, BMI 25.2');
  await page.selectOption('.bfc [data-k="sex"]', 'f');
  for (const [k, v] of [['ht', '165'], ['neck', '32'], ['waist', '75'], ['hip', '98'], ['wt', '60']]) await page.fill(`.bfc [data-k="${k}"]`, v);
  check((await t('.bfc-big')) === 'About 28.9% body fat (Navy method)' && (await t('.bfc-bmi')).includes('27.9%'), 'body-fat-calculator: woman 165/32/75/98 -> 28.9%, Deurenberg 27.9%');
  check((await page.locator('.bfc tr.now').count()) === 1 && (await t('tr.now')).startsWith('Average'), 'body-fat-calculator: Average row highlighted');
  await page.selectOption('.bfc [data-k="u"]', 'in');
  check((await t('.bfc-big')).startsWith('About 28.') && (await t('.bfc-sum')).includes('lb'), 'body-fat-calculator: switching to inches keeps the answer, shows lb');
  await page.selectOption('.bfc [data-k="u"]', 'cm'); await page.fill('.bfc [data-k="waist"]', '20');
  check((await t('.bfc-say')).length > 0 && !(await page.textContent('.bfc')).includes('NaN'), 'body-fat-calculator: silly waist gives a message, no NaN');
  await page.selectOption('.bfc [data-k="u"]', 'cm');
  for (const [k, v] of [['age', '73.7'], ['wt', '61.4'], ['ht', '151'], ['neck', '33'], ['waist', '91.7'], ['hip', '103.6']]) await page.fill(`.bfc [data-k="${k}"]`, v);
  check((await t('.bfc-bmi')).startsWith('BMI-based estimate (Deurenberg): 43.9% (BMI 26.9)') && (await t('.bfc-big')) === 'About 43.2% body fat (Navy method)', 'body-fat-calculator: the paper mean woman -> Deurenberg 43.9%, Navy 43.2% with a 33 cm neck');
  await page.fill('.bfc [data-k="age"]', '-1');
  check((await t('.bfc-say')).includes('more than 0') || (await t('.bfc-say')).includes('adults'), 'body-fat-calculator: negative age gives a message');
};
