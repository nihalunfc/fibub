// #T1581 Calories burned
export const path = '/everyday/calories-burned/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/calories-burned/`); await page.waitForTimeout(300);
  const txt = async (s) => (await page.innerText(`.cb ${s}`)).replace(/\s+/g, ' ');
  check((await txt('.cb-total')).includes('305 kcal'), 'calories-burned: 70 kg, 5 mph running, 30 min = 305 kcal gross');
  check((await txt('.cb-facts')).includes('Net calories 268 kcal'), 'calories-burned: net is 268 kcal');
  await page.fill('.cb .cb-min', '60'); await page.waitForTimeout(100);
  check((await txt('.cb-total')).includes('610 kcal'), 'calories-burned: 60 minutes doubles it');
  await page.fill('.cb .cb-min', '30'); await page.click('.cb .cb-add'); await page.waitForTimeout(100);
  check((await txt('.cb-total')).includes('463 kcal'), 'calories-burned: adding 30 min brisk walking gives 463 kcal');
  await page.selectOption('.cb .cb-u', 'lb'); await page.waitForTimeout(100);
  check((await txt('.cb-total')).includes('463 kcal') || (await txt('.cb-total')).includes('462 kcal'), 'calories-burned: switching to pounds keeps the same weight');
};
