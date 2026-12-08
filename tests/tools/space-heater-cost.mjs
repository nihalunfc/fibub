// #T2010 Space heater cost
export const path = '/everyday/space-heater-cost/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/space-heater-cost/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.shc .${s}`)).trim();
  // 1,500 W x 8 h = 12 kWh x 0.16 = 1.92 a day; 0.24 an hour
  check((await t('shc-out')) === '0.24 an hour · 1.92 a day', 'space-heater-cost: 1500 W, 8 h, 0.16 -> 0.24 an hour, 1.92 a day');
  check((await t('shc-more')).startsWith('58.37 a month · 230.40 a heating season (1,440 kWh)'), 'space-heater-cost: 58.37 a month, 230.40 a season');
  await page.evaluate(() => document.querySelectorAll('.tool-ui details').forEach((d) => (d.open = true)));
  check((await t('shc-cmp')).includes('heat pump about 0.64') && (await t('shc-cmp')).includes('gas furnace about 0.56'), 'space-heater-cost: heat pump 0.64, gas 0.56 a day');
  await page.fill('.shc [data-k="duty"]', '50');
  check((await t('shc-out')) === '0.12 an hour · 0.96 a day', 'space-heater-cost: 50% on halves the cost');
  await page.selectOption('.shc [data-k="set"]', '750');
  check((await page.inputValue('.shc [data-k="watts"]')) === '750' && (await t('shc-out')) === '0.06 an hour · 0.48 a day', 'space-heater-cost: low setting 750 W');
  await page.fill('.shc [data-k="hours"]', '0');
  check((await t('shc-say')).includes('Hours per day') && !(await page.textContent('.shc')).includes('NaN'), 'space-heater-cost: 0 hours gives a message, no NaN');
};
