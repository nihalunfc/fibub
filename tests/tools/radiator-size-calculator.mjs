// #T1866 Radiator size calculator
export const path = '/everyday/radiator-size-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/radiator-size-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.rs .${s}`)).trim();
  // 4 x 3.5 x 2.4 = 33.6 m3 x 45 W = 1,512 W = 5,159 BTU/h
  check((await t('rs-need')) === 'Heat need about 1,512 W (5,159 BTU/h)', 'radiator-size-calculator: 33.6 m3 x 45 W/m3 = 1,512 W = 5,159 BTU/h');
  // 75/65 in a 21 C room: 49 K, (49/50)^1.3 = 0.974 -> 974 W each, 2 radiators
  check((await t('rs-out')).includes('974 W at 49 K') && (await t('rs-cnt')) === 'You need 2 of them', 'radiator-size-calculator: 75/65 gives 974 W per 1,000 W radiator, 2 needed');
  await page.selectOption('.rs [data-k="water"]', '5545');
  check((await t('rs-out')).includes('493 W at 29 K') && (await t('rs-cnt')) === 'You need 4 of them', 'radiator-size-calculator: 55/45 gives 493 W per radiator, 4 needed');
  check((await page.textContent('.rs .rs-list li.pick')).includes('1 radiator') === false && (await page.textContent('.rs .rs-list li.pick')).includes('4 radiators'), 'radiator-size-calculator: list marks 4 radiators');
  await page.selectOption('.rs [data-k="glazing"]', 'single');
  // glass: 2 m2 x (4.8 - 1.6) x 22 K = 140.8 W extra -> 1,653 W
  check((await t('rs-need')).startsWith('Heat need about 1,653 W'), 'radiator-size-calculator: single glazing adds 141 W');
  await page.selectOption('.rs [data-k="walls"]', '2');
  check((await t('rs-need')).startsWith('Heat need about 1,804 W'), 'radiator-size-calculator: corner room 1,512 x 1.1 + 141 = 1,804 W');
  await page.fill('.rs [data-k="flow"]', '15'); await page.fill('.rs [data-k="ret"]', '10');
  check((await t('rs-say')).includes('not hotter than the room'), 'radiator-size-calculator: cold water gives a message');
  await page.fill('.rs [data-k="len"]', '-4');
  check((await t('rs-say')).includes('more than 0') && !(await page.textContent('.rs')).includes('NaN'), 'radiator-size-calculator: negative size gives a message, no NaN');
};
