// #T1267 EV charging calculator
export const path = '/vehicles/ev-charging-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/vehicles/ev-charging-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.evc .evc-${s}`)).trim();
  check((await t('main')).startsWith('About 5 h 24 min') && (await t('energy')).includes('36.0 kWh') && (await t('energy')).includes('40.0 kWh'), 'ev-charging-calculator: 60 kWh 20-80% at 7.4 kW, 10% losses -> 5 h 24 min, 36 kWh, 40 kWh grid');
  check((await t('cost')).includes('6.00 at home') && (await t('cost')).includes('18.00 at a public'), 'ev-charging-calculator: 6.00 home, 18.00 public');
  check((await t('per')).includes('2.67 electric at home') && (await t('per')).includes('8.00 electric public') && (await t('per')).includes('10.50 petrol'), 'ev-charging-calculator: per 100 km 2.67 / 8.00 / 10.50');
  check((await t('energy')).includes('225 km'), 'ev-charging-calculator: 36 kWh at 16 kWh/100 km = 225 km');
  await page.selectOption('.evc [data-k="ch"]', '150|1'); await page.fill('.evc [data-k="t"]', '100');
  check((await t('main')).startsWith('About 32 min'), 'ev-charging-calculator: DC 150 kW 20-100% with taper -> 32 min');
  await page.fill('.evc [data-k="t"]', '10');
  check((await t('main')).includes('higher than the start') && !(await page.textContent('.evc')).includes('NaN'), 'ev-charging-calculator: target below start gives a message');
  await page.fill('.evc [data-k="t"]', '80'); await page.fill('.evc [data-k="kw"]', '0');
  check((await t('main')).includes('charger power'), 'ev-charging-calculator: zero power gives a message');
};
