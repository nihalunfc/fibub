// #T1572 Sound meter
export const path = '/everyday/sound-meter/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/sound-meter/`); await page.waitForTimeout(300);
  const txt = await page.innerText('.sm');
  check(txt.includes('NIOSH') && txt.includes('Normal conversation'), 'sound-meter: reference table shown');
  check(await page.inputValue('.sm .sm-off') === '94', 'sound-meter: default offset 94');
  await page.fill('.sm .sm-off', '100');
  check(await page.inputValue('.sm .sm-off') === '100', 'sound-meter: offset editable');
  check((await page.innerText('.sm .sm-big')).includes('--'), 'sound-meter: no level before start');
  check((await page.innerText('.sm')).includes('never recorded'), 'sound-meter: states nothing recorded');
};
