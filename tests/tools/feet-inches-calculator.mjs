// #T2136 Feet and inches calculator
export const path = '/everyday/feet-inches-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/feet-inches-calculator/`); await page.waitForTimeout(400);
  const t = async (s) => (await page.textContent(`.fic .${s}`)).trim();
  const set = async (a, op, b) => { await page.fill('.fic [data-k="a"]', a); await page.selectOption('.fic [data-k="op"]', op); await page.fill('.fic [data-k="b"]', b); };
  check((await t('fic-big')) === `7' 11 1/4"` && (await t('fic-also')).includes('7.9375 ft'), 'feet-inches-calculator: 5\' 3 1/2" + 2\' 7 3/4" = 7\' 11 1/4"');
  check((await t('fic-also')).includes('2,419.4 mm') || (await t('fic-also')).includes('2,419.3 mm'), 'feet-inches-calculator: 95.25 in is about 2,419.35 mm');
  await set(`10'`, 'sub', `3' 4 5/8"`);
  check((await t('fic-big')) === `6' 7 3/8"`, 'feet-inches-calculator: 10\' - 3\' 4 5/8" = 6\' 7 3/8"');
  await set(`8' 3 1/4"`, 'mul', '3');
  check((await t('fic-big')) === `24' 9 3/4"`, 'feet-inches-calculator: 8\' 3 1/4" x 3 = 24\' 9 3/4"');
  await set(`12' 5"`, 'div', '7');
  check((await t('fic-big')) === `1' 9 5/16"` && (await t('fic-say')).includes('0.68 mm'), 'feet-inches-calculator: 12\' 5" / 7 = 1\' 9 5/16", rounding shown');
  await set(`3'`, 'sub', `3' 1/16"`);
  check((await t('fic-big')) === `-1/16"`, 'feet-inches-calculator: negative result keeps its sign');
  await set(`5 ft 3-1/2 in`, 'add', '6');
  check((await t('fic-big')) === `5' 9 1/2"`, 'feet-inches-calculator: words and a bare number (inches) work');
  await set(`5'`, 'div', '0');
  check((await t('fic-say')).includes('divide by 0') && !(await page.textContent('.fic')).includes('NaN'), 'feet-inches-calculator: divide by 0 gives a message, no NaN');
};
