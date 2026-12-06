// #T1221 Aquarium calculator
export const path = '/everyday/aquarium-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/aquarium-calculator/`); await page.waitForTimeout(400);
  const t = async (s) => (await page.textContent(`.aqc .${s}`)).trim();
  const f = (k, v) => page.fill(`.aqc [data-k="${k}"]`, v);
  // 48 x 13 x 21 in = 214.7 L full; waterline 204.5 L; substrate 20.5 L x 0.6 = 12.3 L; decor 5% = 10.2 L -> 182.0 L = 48.1 gal
  check((await t('aqc-main')).includes('182 litres') && (await t('aqc-main')).includes('48.1 US gallons'), 'aquarium-calculator: 48x13x21 in tank = 182 L = 48.1 gal real water');
  check((await t('aqc-l7')).includes('214.7 L') && (await t('aqc-l8')).includes('473 lb'), 'aquarium-calculator: 214.7 L to the rim, 473 lb water and substrate');
  // heater: 5.6 C lift x 0.1 x 182 L = 101 W -> 150 W; filter 5 x 182 = 910 L/h; 25% change = 45.5 L
  check((await t('aqc-eq')).includes('about 101 W') && (await t('aqc-eq')).includes('150 W') && (await t('aqc-eq')).includes('910 L/h') && (await t('aqc-eq')).includes('45.5 L'), 'aquarium-calculator: heater 101 W -> 150 W, filter 910 L/h, change 45.5 L');
  check((await t('aqc-fishline')).includes('about 48 in'), 'aquarium-calculator: slim fish at 1 in per gallon, 48.1 gal -> about 48 in total');
  await page.selectOption('.aqc [data-k="fish"]', '0.2');
  check((await t('aqc-fishline')).includes('about 10 in'), 'aquarium-calculator: large fish at 1 in per 5 gallons -> about 10 in');
  await page.selectOption('.aqc [data-k="shape"]', 'cyl'); await f('a', '20'); await f('h', '24');
  check((await t('aqc-main')).includes('real water'.slice(0, 0) + 'Real water'), 'aquarium-calculator: cylinder works');
  await page.selectOption('.aqc [data-k="units"]', 'm');
  check((await t('aqc-l8')).includes('kg') && !(await page.textContent('.aqc')).includes('NaN'), 'aquarium-calculator: metric shows kg');
  await f('want', '15');
  check((await t('aqc-eq')).includes('no heater is needed'), 'aquarium-calculator: warm room needs no heater');
  await f('a', '0');
  check((await t('aqc-main')).includes('above 0'), 'aquarium-calculator: zero size gives a message');
};
