// #T2023 Horsepower and torque converter
export const path = '/vehicles/horsepower-torque-converter/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/vehicles/horsepower-torque-converter/`); await page.waitForTimeout(400);
  const t = async (s) => (await page.textContent(`.hq .${s}`)).trim();
  const set = async (k, v) => { await page.fill(`.hq [data-k="${k}"]`, v); await page.waitForTimeout(100); };
  check((await t('hq-big')).startsWith('300.0 hp and 300.0 lb-ft at 5,252 rpm'), `horsepower-torque-converter: 300 hp at 5252 = 300 lb-ft (${await t('hq-big')})`);
  check((await t('hq-rows')).includes('406.7 Nm') && (await t('hq-rows')).includes('223.7 kW'), 'horsepower-torque-converter: 406.7 Nm and 223.7 kW');
  await page.selectOption('.hq [data-k="what"]', 'torque'); await page.selectOption('.hq [data-k="u"]', 'nm'); await set('v', '400'); await set('rpm', '4000');
  check((await t('hq-big')).startsWith('224.7 hp and 295.0 lb-ft'), `horsepower-torque-converter: 400 Nm at 4000 rpm (${await t('hq-big')})`);
  await page.selectOption('.hq [data-k="what"]', 'power'); await set('v', '300'); await set('rpm', '5252');
  await page.selectOption('.hq [data-k="loss"]', '17');
  check((await t('hq-rows')).includes('249.0 hp'), 'horsepower-torque-converter: 17% loss gives 249 hp at the wheels');
  await page.selectOption('.hq [data-k="at"]', 'wheel'); await set('v', '250');
  check((await t('hq-rows')).includes('301.2 hp'), 'horsepower-torque-converter: 250 wheel hp = 301.2 at the crank');
  await set('rpm', '0');
  check(!/NaN/.test(await page.textContent('.hq')) && (await t('hq-warn')).includes('rpm'), 'horsepower-torque-converter: rpm 0 gives a message');
};
