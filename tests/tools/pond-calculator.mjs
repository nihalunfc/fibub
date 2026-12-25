// #T1865 Pond calculator
export const path = '/everyday/pond-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/pond-calculator/`); await page.waitForTimeout(400);
  const t = async (s) => (await page.textContent(`.pnd .${s}`)).trim();
  const f = (k, v) => page.fill(`.pnd [data-k="${k}"]`, v);
  // 10 x 6 x 2 ft = 120 cu ft = 897.66 US gal = 3,398 L
  check((await t('pnd-main')) === 'Volume: about 898 US gallons (3,398 litres)', 'pond-calculator: 10x6x2 ft = 898 gal = 3,398 L');
  check((await t('pnd-lin')).includes('16 ft x 12 ft'), 'pond-calculator: liner 10+4+2 = 16 by 6+4+2 = 12 ft');
  check((await t('pnd-pump')).includes('about 898 US gallons an hour') && (await t('pnd-fishl')).includes('roughly 90 inches'), 'pond-calculator: pump 898 gal/h, small fish 90 in');
  await page.selectOption('.pnd [data-k="fish"]', '25'); await page.selectOption('.pnd [data-k="turn"]', '2');
  check((await t('pnd-fishl')).includes('roughly 36 inches') && (await t('pnd-pump')).includes('1,795 US gallons'), 'pond-calculator: koi 36 in, koi pump 1,795 gal/h');
  await page.selectOption('.pnd [data-k="shape"]', 'free');
  check((await t('pnd-main')).includes('628 US gallons'), 'pond-calculator: irregular = 70% of the box = 628 gal');
  await page.selectOption('.pnd [data-k="shape"]', 'round'); await f('len', '8');
  // pi/4 x 64 x 2 = 100.53 cu ft = 752 gal
  check((await t('pnd-main')).includes('752 US gallons') && (await t('pnd-lin')).includes('14 ft x 14 ft'), 'pond-calculator: round 8 ft = 752 gal, liner 14 x 14 ft');
  await f('dep', '1');
  check((await t('pnd-warn')).includes('Heads-up: under 1.5 ft'), 'pond-calculator: shallow warning');
  await f('dep', '-1');
  check((await t('pnd-main')).includes('above 0') && !(await page.textContent('.pnd')).includes('NaN'), 'pond-calculator: negative depth gives a message');
};
