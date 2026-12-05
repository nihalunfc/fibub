// #T1112 Body fat
export const path = '/everyday/body-fat-calculator/';
export default async ({ page, check, BASE }) => {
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
  await page.fill('.bfc [data-k="age"]', '-1');
  check((await t('.bfc-say')).includes('more than 0') || (await t('.bfc-say')).includes('adults'), 'body-fat-calculator: negative age gives a message');
};
