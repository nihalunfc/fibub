// #T1864 Plant spacing
export const path = '/everyday/plant-spacing-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/plant-spacing-calculator/`); await page.waitForTimeout(400);
  const t = async (s) => (await page.textContent(`.psc .${s}`)).trim();
  const f = (k, v) => page.fill(`.psc [data-k="${k}"]`, v);
  // 8 x 4 ft bed, 12 in spacing, 6 in edge: usable 7 x 3 ft -> 8 per row, 4 rows = 32
  check((await t('psc-main')) === '32 plants' && (await t('psc-rows')).includes('4 rows') && (await t('psc-rows')).includes('8 plants in each'), 'plant-spacing-calculator: 8x4 ft at 12 in = 32 plants, 4 rows of 8');
  check((await t('psc-cmp')).includes('Triangular pattern in this bed: 30') && (await t('psc-cmp')).includes('estimate with no edges (area / spacing squared): 32'), 'plant-spacing-calculator: triangular 30 in this narrow bed, area estimate 32');
  check((await t('psc-edge')) === 'Edging around one bed: 24 ft.', 'plant-spacing-calculator: edging 2 x (8+4) = 24 ft');
  await page.selectOption('.psc [data-k="layout"]', 'triangular');
  check((await t('psc-main')) === '30 plants' && (await t('psc-rows')).includes('8 and 7'), 'plant-spacing-calculator: triangular layout 30 plants, rows of 8 and 7');
  await page.selectOption('.psc [data-k="layout"]', 'square'); await f('beds', '3'); await f('price', '2.5');
  check((await t('psc-main')).includes('96 in 3 beds') && (await t('psc-cost')).includes('240') && (await t('psc-edge')).includes('72'), 'plant-spacing-calculator: 3 beds = 96 plants, cost 240, edging 72 ft');
  await f('beds', '1'); await page.selectOption('.psc [data-k="plant"]', '24');
  check((await page.inputValue('.psc [data-k="sp"]')) === '24' && (await t('psc-main')) === '8 plants', 'plant-spacing-calculator: tomato 24 in -> 8 plants (edge 12 in: 1 usable... 4 cols x 2 rows)');
  await f('edge', '30');
  check((await t('psc-main')).includes('No plant fits') && !(await page.textContent('.psc')).includes('NaN'), 'plant-spacing-calculator: edge bigger than the bed gives a message');
  await f('edge', ''); await f('len', '0');
  check((await t('psc-main')).includes('above 0'), 'plant-spacing-calculator: zero length gives a message');
};
