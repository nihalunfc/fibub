// #T1852 Propane tank
export const path = '/everyday/propane-tank-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/propane-tank-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.ptc .${s}`)).trim();
  check((await t('ptc-main')).startsWith('About 2.36 gallons left (50% full)'), 'propane-tank-calculator: 20 lb tank at 50% = 2.36 gal');
  check((await t('ptc-conv')).includes('10 lb') && (await t('ptc-conv')).includes('216k BTU') && (await t('ptc-hours')).includes('7 h 12 min'), 'propane-tank-calculator: 10 lb, 216k BTU, 7 h 12 min at 30,000 BTU/h');
  await page.selectOption('.ptc [data-k="mode"]', 'weight'); await page.fill('.ptc [data-k="gross"]', '22');
  check((await t('ptc-conv')).includes('5 lb') && (await t('ptc-main')).includes('25% full'), 'propane-tank-calculator: scale 22 lb - 17 lb tare = 5 lb, 25%');
  await page.selectOption('.ptc [data-k="units"]', 'kg');
  check((await page.inputValue('.ptc [data-k="gross"]')) === '10' && (await t('ptc-conv')).includes('5.1 lb'), 'propane-tank-calculator: kg switch converts 22 lb to 10 kg, about the same answer');
  await page.fill('.ptc [data-k="gross"]', '7');
  check((await t('ptc-say')).includes('empty'), 'propane-tank-calculator: weight under tare says empty');
  await page.fill('.ptc [data-k="gross"]', '30');
  check((await t('ptc-say')).includes('more than a full tank'), 'propane-tank-calculator: overweight message');
  await page.selectOption('.ptc [data-k="mode"]', 'gauge'); await page.fill('.ptc [data-k="pct"]', '150');
  check((await t('ptc-say')).includes('0 to 100') && !(await page.textContent('.ptc')).includes('NaN'), 'propane-tank-calculator: 150% gives a message, no NaN');
  await page.fill('.ptc [data-k="pct"]', '100'); await page.fill('.ptc [data-k="btu"]', '0');
  check((await t('ptc-hours')).includes('BTU per hour'), 'propane-tank-calculator: BTU 0 gives a message');
};
