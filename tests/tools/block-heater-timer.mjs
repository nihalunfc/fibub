// #T2200 Block heater timer
export const path = '/vehicles/block-heater-timer/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/vehicles/block-heater-timer/`); await page.waitForTimeout(300);
  await page.evaluate(() => document.querySelectorAll('.tool-ui details').forEach((d) => { d.open = true; }));
  const t = async (c) => (await page.textContent(`.bht .${c}`)).trim();
  // -22 C, leave 07:30, 600 W, 0.15: cold level, 2 h -> 05:30, 1.2 kWh, 0.18; overnight 6 kWh
  check((await t('bht-plug')) === 'Plug in at 05:30', 'block-heater-timer: -22 C, leave 07:30 -> plug in 05:30');
  check((await t('bht-use')).includes('1.2 kWh') && (await t('bht-use')).includes('0.18'), 'block-heater-timer: 600 W x 2 h = 1.2 kWh, 0.18');
  check((await t('bht-save')).includes('4.8 kWh') && (await t('bht-save')).includes('0.72'), 'block-heater-timer: saves 4.8 kWh (0.72) vs 10 h');
  check((await t('bht-season')).includes('192 kWh') && (await t('bht-season')).includes('29'), 'block-heater-timer: 40 mornings -> 192 kWh');
  await page.fill('.bht [data-k="t"]', '-30');
  check((await t('bht-plug')) === 'Plug in at 04:30', 'block-heater-timer: very cold -> 3 h -> 04:30');
  await page.fill('.bht [data-k="t"]', '5');
  check((await t('bht-plug')) === 'No need to plug in.', 'block-heater-timer: 5 C needs no heater');
  await page.fill('.bht [data-k="t"]', '-22'); await page.fill('.bht [data-k="leave"]', '01:00');
  check((await t('bht-plug')).includes('(evening before)'), 'block-heater-timer: 01:00 start gives 23:00 evening before');
  await page.fill('.bht [data-k="w"]', '0');
  check((await t('bht-plug')).includes('between 1 and 5000') && !(await page.textContent('.bht')).includes('NaN'), 'block-heater-timer: 0 W gives a message, no NaN');
};
