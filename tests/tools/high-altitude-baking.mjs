// #T1863 High altitude baking
export const path = '/everyday/high-altitude-baking/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/high-altitude-baking/`); await page.waitForTimeout(400);
  const t = async (s) => (await page.textContent(`.hab .${s}`)).trim();
  const f = (k, v) => page.fill(`.hab [data-k="${k}"]`, v);
  // 5,000 ft: baking powder 2 tsp less 1/8 to 1/4 per tsp = 1 1/2 to 1 3/4; sugar 1 cup less 0 to 2 Tbsp; liquid +2 to 4 Tbsp; oven +20 F; time -10%; boils at 202 F
  check((await t('hab-bpl')).includes('1½ to 1¾ tsp instead of 2 tsp'), 'high-altitude-baking: 5,000 ft, 2 tsp baking powder -> 1 1/2 to 1 3/4 tsp');
  check((await t('hab-sugarl')).includes('14 Tbsp to 1 cup') || (await t('hab-sugarl')).includes('14 Tbsp'), 'high-altitude-baking: sugar 1 cup -> 14 Tbsp to 1 cup');
  check((await t('hab-liquidl')).includes('1 cup + 2 Tbsp to 1 cup + 4 Tbsp') && (await t('hab-liquidl')).includes('add 2 to 4 Tbsp'), 'high-altitude-baking: liquid +2 to 4 Tbsp');
  check((await t('hab-oven')).includes('370 °F instead of 350 °F') && (await t('hab-oven')).includes('27 minutes instead of 30'), 'high-altitude-baking: oven 370 F, 27 minutes');
  check((await t('hab-boil')).includes('202 °F'), 'high-altitude-baking: water boils at 202 F at 5,000 ft');
  // metres: 1,524 m = 5,000 ft
  await page.selectOption('.hab [data-k="altu"]', 'm'); await f('alt', '1524');
  check((await t('hab-bpl')).includes('1½ to 1¾ tsp'), 'high-altitude-baking: 1,524 m is the same as 5,000 ft');
  // Edge: sea level needs nothing; negative gives a message
  await page.selectOption('.hab [data-k="altu"]', 'ft'); await f('alt', '500');
  check((await t('hab-main')).includes('no changes needed') && (await t('hab-bpl')) === '', 'high-altitude-baking: 500 ft needs no changes');
  await f('alt', '-5');
  check((await t('hab-main')).includes('0 or more') && !(await page.textContent('.hab')).includes('NaN'), 'high-altitude-baking: negative altitude gives a message, no NaN');
  // Soda line and Celsius oven
  await f('alt', '7000'); await f('soda', '1'); await page.selectOption('.hab [data-k="tempu"]', 'C'); await f('temp', '180');
  check((await t('hab-sodal')).includes('¾ to ¾ tsp') === false && (await t('hab-sodal')).includes('tsp instead of 1 tsp'), 'high-altitude-baking: baking soda line shows at 7,000 ft');
  check((await t('hab-oven')).includes('°C instead of 180 °C'), 'high-altitude-baking: Celsius oven works');
};
