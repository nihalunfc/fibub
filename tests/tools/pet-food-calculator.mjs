// #T1264 Pet food calculator
import { rer, plan } from '../../src/lib/everyday/pet-food-calculator.ts';
export const path = '/everyday/pet-food-calculator/';
export default async ({ page, check, BASE }) => {
  // the maths on its own: Marchi et al. (2025), 438 dogs (blog: dog-energy-needs-brazil-438-dogs-85-kcal-neutered-below-rer-factors)
  const near = (a, b, t) => Math.abs(a - b) <= t;
  const a = plan(15, 1.6, 3600, 'kg', 2, 10), b = plan(15, 84.98 / 70, 3600, 'kg', 2, 10);
  check(near(rer(15), 533.5, 0.05) && near(a.der, 853.7, 0.05) && near(a.amount, 213.4, 0.05), 'pet-food-calculator: 15 kg neutered dog -> RER 533.5, 853.7 kcal, 213.4 g (3,600 kcal/kg, 10% treats)');
  check(near(b.der, 647.7, 0.05) && near(b.amount, 161.9, 0.05) && near((1.6 * 70) / 84.98 - 1, 0.318, 0.0005), 'pet-food-calculator: paper neutered mean 84.98 kcal/kg^0.75 -> 647.7 kcal, 161.9 g; factor 1.6 is 31.8% higher');
  if (!page) return;
  await page.goto(`${BASE}/everyday/pet-food-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.pfc .pfc-${s}`)).trim();
  check((await t('main')) === 'About 157 g of food a day' && (await t('per')).includes('79 g'), 'pet-food-calculator: 10 kg neutered dog, 3,600 kcal/kg -> 157 g a day, 79 g a meal');
  check((await t('work')).includes('393.6 kcal') && (await t('work')).includes('629.8'), 'pet-food-calculator: RER 393.6, daily 629.8 kcal');
  check((await t('treat')).includes('63 kcal'), 'pet-food-calculator: 10% treats = 63 kcal');
  await page.selectOption('.pfc [data-k="eu"]', 'cup');
  check((await t('main')) === 'About 1.62 cups of food a day', 'pet-food-calculator: 350 kcal per cup -> 1.62 cups');
  await page.selectOption('.pfc [data-k="eu"]', 'kg'); await page.selectOption('.pfc [data-k="pet"]', 'cat'); await page.fill('.pfc [data-k="w"]', '4');
  check((await t('work')).includes('= 198 kcal') && (await t('work')).includes('237.6'), 'pet-food-calculator: 4 kg neutered cat factor 1.2 -> 237.6 kcal');
  await page.fill('.pfc [data-k="w"]', '0');
  check((await t('main')).includes('more than 0') && !(await page.textContent('.pfc')).includes('NaN'), 'pet-food-calculator: zero weight gives a message');
  await page.fill('.pfc [data-k="w"]', '4'); await page.fill('.pfc [data-k="e"]', '0');
  check((await t('main')).includes('label'), 'pet-food-calculator: zero label energy gives a message');
};
