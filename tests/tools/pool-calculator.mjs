// #T1220 Pool calculator
export const path = '/everyday/pool-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/pool-calculator/`); await page.waitForTimeout(400);
  const t = async (s) => (await page.textContent(`.plc .${s}`)).trim();
  const f = (k, v) => page.fill(`.plc [data-k="${k}"]`, v);
  // 32 x 16 ft, 3.5 to 5.5 ft deep: 512 sq ft x 4.5 ft = 2,304 cu ft = 65,242 L = 17,235 gal
  check((await t('plc-vol')).includes('65,242 litres') && (await t('plc-vol')).includes('17,235 US gallons'), 'pool-calculator: 32x16 ft pool = 65,242 L = 17,235 gal');
  // 2 ppm in 65,242 L = 130.5 g chlorine; 12.5% liquid = 125 g/L -> 1,044 mL = 35.3 fl oz
  check((await t('plc-cl')).includes('1,044 mL') && (await t('plc-cl')).includes('35.3 US fl oz'), 'pool-calculator: +2 ppm with 12.5% liquid = 1,044 mL');
  await page.selectOption('.plc [data-k="prod"]', 'cal65');
  check((await t('plc-cl')).includes('201 g') && (await t('plc-cl')).includes('7.1 oz'), 'pool-calculator: cal-hypo 65% = 201 g (7.1 oz)');
  // alkalinity +20 ppm: 20 x 1.68 mg/L x 65,242 L = 2,192 g
  check((await t('plc-al')).includes('2,192 g'), 'pool-calculator: +20 ppm alkalinity = 2,192 g baking soda');
  check((await t('plc-ph')).includes('3 steps') && (await t('plc-ph')).includes('62'), 'pool-calculator: pH 7.9 -> 7.4 is 3 steps of 0.2');
  await page.selectOption('.plc [data-k="shape"]', 'round'); await f('a', '15');
  // round 15 ft: area 176.7 sq ft x 4.5 = 795 cu ft = 5,949 gal
  check((await t('plc-vol')).includes('5,949 US gallons'), 'pool-calculator: round 15 ft pool = 5,949 gal');
  await f('ct', '0.5');
  check((await t('plc-cl')).includes('no chlorine needed'), 'pool-calculator: target below now gives a message');
  await f('ct', '0');
  check((await t('plc-cl')).includes('no chlorine needed') && !(await t('plc-cl')).includes('-'), 'pool-calculator: a target of 0 ppm gives a message, never a negative dose');
  await f('sh', '0');
  check((await t('plc-vol')).includes('above 0') && !(await page.textContent('.plc')).includes('NaN'), 'pool-calculator: zero depth gives a message, no NaN');
};
