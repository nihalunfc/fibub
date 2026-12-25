// #T2240 Shower cost calculator
export const path = '/everyday/shower-cost-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/shower-cost-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.scc .${s}`)).trim();
  // 9 L/min x 8 min = 72 L; 72 x 4.186 x 28 / 3600 = 2.344 kWh; / 0.9 = 2.60 kWh x 0.15 = 0.39; water 0.288; 0.68 a shower
  check((await t('scc-big')) === '$0.68 a shower', 'shower-cost: default 0.68 a shower');
  check((await t('scc-sub')).includes('72 litres (19 US gal) and 2.6 kWh of electricity: $0.39 to heat it and $0.29 for the water') && (await t('scc-sub')).includes('$4.75 a week and $247.04 a year'), 'shower-cost: 72 L, 2.6 kWh, 247.04 a year at 7 a week');
  check((await t('scc-save')).includes('saves $38.43 a year') && (await t('scc-save')).includes('2 minutes shorter saves $61.76') && (await t('scc-save')).includes('Both: $90.58 and 9,610 litres'), 'shower-cost: low-flow 38.43, 2 min shorter 61.76, both 90.58');
  await page.selectOption('.scc [data-k="heater"]', 'gas');
  check((await page.inputValue('.scc [data-k="eff"]')) === '80' && (await t('scc-sub')).includes('2.93 kWh of gas') && (await t('scc-sub')).includes('$168.83 a year'), 'shower-cost: gas at 80% -> 2.93 kWh, 168.83 a year');
  await page.selectOption('.scc [data-k="heater"]', 'heatpump');
  check((await t('scc-sub')).includes('0.78 kWh of electricity') && (await t('scc-sub')).includes('$147.50 a year'), 'shower-cost: heat pump COP 3 -> 0.78 kWh, 147.50 a year');
  // US gallons: 2.5 gal/min x 8 min = 75.7 L
  await page.selectOption('.scc [data-k="funit"]', 'g');
  check((await page.inputValue('.scc [data-k="lowFlow"]')) === '2', 'shower-cost: 7.6 L/min shows as 2 gal/min');
  await page.fill('.scc [data-k="flow"]', '2.5');
  check((await t('scc-sub')).startsWith('76 litres (20 US gal)'), 'shower-cost: 2.5 gal/min x 8 min = 76 litres');
  await page.evaluate(() => document.querySelectorAll('.tool-ui details').forEach((d) => (d.open = true)));
  await page.fill('.scc [data-k="showerC"]', '10');
  check((await t('scc-big')).includes('warmer than the cold water') && !(await page.textContent('.scc')).includes('NaN'), 'shower-cost: shower colder than mains gives a message, no NaN');
};
