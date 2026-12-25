// #T2014 Paddle length calculator
export const path = '/everyday/paddle-length-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/paddle-length-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.plc .${s}`)).trim();
  check((await t('plc-big')) === '220 cm (86.6 in)', "paddle-length-calculator: 5'10 and 24 in boat, low angle -> 220 cm");
  await page.selectOption('.plc [data-k="angle"]', 'high');
  check((await t('plc-big')) === '210 cm (82.7 in)', 'paddle-length-calculator: high angle is 10 cm shorter -> 210 cm');
  await page.fill('.plc [data-k="cut"]', '5');
  check((await t('plc-big')) === '215 cm (84.6 in)', 'paddle-length-calculator: high-angle cut of 5 -> 215 cm');
  await page.selectOption('.plc [data-k="angle"]', 'low');
  await page.fill('.plc [data-k="width"]', '34');
  check((await t('plc-big')) === '250 cm (98.4 in)', 'paddle-length-calculator: 34 in wide boat, 5 ft 10 -> 250 cm');
  await page.selectOption('.plc [data-k="craft"]', 'sup');
  check((await t('plc-big')).startsWith('About 198 cm (78 in)'), 'paddle-length-calculator: SUP all-round, 5 ft 10 -> about 198 cm');
  await page.selectOption('.plc [data-k="style"]', 'surf');
  check((await t('plc-big')).startsWith('About 190 cm'), 'paddle-length-calculator: SUP surf -> about 190 cm');
  await page.fill('.plc [data-k="height"]', '-3');
  check((await t('plc-say')).includes('Type your height') && !(await page.textContent('.plc')).includes('NaN'), 'paddle-length-calculator: bad height gives a message, no NaN');
};
