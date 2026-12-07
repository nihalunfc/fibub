// #T1219 Grout and caulk calculator
export const path = '/everyday/grout-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/grout-calculator/`); await page.waitForTimeout(400);
  const t = async (s) => (await page.textContent(`.grc .${s}`)).trim();
  const f = (k, v) => page.fill(`.grc [data-k="${k}"]`, v);
  // 100 sq ft of 12 in tile, 1/8 x 3/8 in joints: 1.84 L; x1.6 kg/L x1.1 = 3.24 kg = 7.2 lb -> 1 bag of 10 lb
  check((await t('grc-g')).includes('1.84 litres') && (await t('grc-g')).includes('7.2 lb') && (await t('grc-g')).includes('1 bag of 10 lb'), 'grout-calculator: 100 sq ft 12 in tile = 1.84 L, 7.2 lb, 1 bag');
  await f('jw', '0.25');
  check((await t('grc-g')).includes('3.69 litres'), 'grout-calculator: doubling joint width doubles the grout (3.69 L)');
  await f('area', '1000');
  check((await t('grc-g')).includes('36.87 litres') && (await t('grc-g')).includes('15 bags'), 'grout-calculator: 1,000 sq ft needs 15 bags of 10 lb');
  // Caulk: 20 ft = 6.096 m x 6 x 6 mm = 219 mL, 241 mL with 10% -> 1 cartridge of 300 mL, fills about 27 ft
  check((await t('grc-c')).includes('219 mL') && (await t('grc-c')).includes('1 cartridge') && (await t('grc-c')).includes('27 ft'), 'grout-calculator: 20 ft bead = 219 mL = 1 cartridge');
  await f('cl', '100');
  check((await t('grc-c')).includes('5 cartridges'), 'grout-calculator: 100 ft bead = 5 cartridges');
  // Foam: 200 sq ft x 2 in = 400 board feet; 600 bf kit -> 1 kit
  check((await t('grc-f')).includes('400 board feet') && (await t('grc-f')).includes('1 kit'), 'grout-calculator: 400 board feet = 1 kit');
  await f('kit', '200');
  check((await t('grc-f')).includes('2 kits'), 'grout-calculator: 200 bf kits -> 2');
  await page.selectOption('.grc [data-k="units"]', 'm');
  check((await t('grc-g')).includes('kg') && !(await page.textContent('.grc')).includes('NaN'), 'grout-calculator: metric switch shows kg');
  await f('area', '-2');
  check((await t('grc-g')).includes('above 0'), 'grout-calculator: negative area gives a message');
};
