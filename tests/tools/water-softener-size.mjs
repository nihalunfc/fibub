// #T1851 Water softener size
export const path = '/everyday/water-softener-size/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/water-softener-size/`); await page.waitForTimeout(400);
  const t = async (s) => (await page.textContent(`.wss .${s}`)).trim();
  const open = () => page.evaluate(() => document.querySelectorAll('.tool-ui details').forEach((d) => (d.open = true)));
  // 4 people x 75 gal x 15 gpg = 4,500 grains a day; 7 days = 31,500; standard 9 lb setting: 40,000 grain unit holds 32,000 -> 7.1 days
  check((await t('wss-big')) === '4,500 grains of hardness a day', `wss: 4,500 grains a day (${await t('wss-big')})`);
  check((await t('wss-pick')).includes('40,000 grain') && (await t('wss-pick')).includes('every 7.1 days') && (await t('wss-pick')).includes('12 lb'), `wss: 40,000 grain unit, 7.1 days, 12 lb (${await t('wss-pick')})`);
  check((await t('wss-cls')).includes('very hard'), 'wss: 15 gpg is very hard (USGS)');
  await open();
  await page.fill('.wss [data-k="iron"]', '1');
  check((await t('wss-big')) === '6,000 grains of hardness a day', 'wss: 1 ppm iron adds 5 gpg -> 6,000');
  await page.fill('.wss [data-k="iron"]', '0'); await page.selectOption('.wss [data-k="hu"]', 'mgl'); await page.fill('.wss [data-k="hard"]', '171.18');
  check((await t('wss-big')) === '3,000 grains of hardness a day', 'wss: 171.18 mg/L = 10 gpg -> 3,000');
  await page.selectOption('.wss [data-k="vu"]', 'l');
  check(Math.abs(+(await page.inputValue('.wss [data-k="water"]')) - 284) <= 1, 'wss: 75 gal switches to about 284 litres');
  await page.fill('.wss [data-k="hard"]', '0');
  check((await t('wss-pick')).includes('no hardness'), 'wss: zero hardness needs no softener');
  await page.fill('.wss [data-k="people"]', '0');
  check((await t('wss-say')).includes('how many people') && !(await page.textContent('.wss')).includes('NaN'), 'wss: zero people gives a message, no NaN');
  await page.fill('.wss [data-k="people"]', '60'); await page.fill('.wss [data-k="hard"]', '30'); await page.selectOption('.wss [data-k="hu"]', 'gpg');
  check((await t('wss-pick')).includes('bigger than'), 'wss: huge demand says ask an installer');
};
