// #T1868 Sod calculator
export const path = '/everyday/sod-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/sod-calculator/`); await page.waitForTimeout(400);
  const t = async (s) => (await page.textContent(`.sod .${s}`)).trim();
  const part = (i, k, v) => page.locator(`.sod .sod-part:nth-child(${i}) [data-p="${k}"]`).fill(v);
  const sel = (i, k, v) => page.locator(`.sod .sod-part:nth-child(${i}) [data-p="${k}"]`).selectOption(v);
  // 30 x 40 = 1,200 sq ft + 5% = 1,260 -> 126 rolls of 10 sq ft
  check((await t('sod-main')) === 'Order 126 rolls' && (await t('sod-area')).includes('Lawn 1,200 sq ft'), 'sod-calculator: 30x40 ft + 5% waste = 126 rolls');
  check((await t('sod-pal')).includes('2.8 pallets') && (await t('sod-pal')).includes('2 full pallets and 36 loose rolls'), 'sod-calculator: 1,260 sq ft = 2.8 pallets, 2 full + 36 loose rolls');
  // add a circle (10 ft across = 78.54), a triangle (12 x 8 / 2 = 48) and take off a 20 x 10 house = 200: 1,126.54 sq ft; +5% = 1,182.87; 119 rolls
  await page.click('.sod .sod-add'); await sel(2, 'shape', 'circle'); await part(2, 'a', '10');
  await page.click('.sod .sod-add'); await sel(3, 'shape', 'triangle'); await part(3, 'a', '12'); await part(3, 'b', '8');
  await page.click('.sod .sod-add'); await part(4, 'a', '20'); await part(4, 'b', '10'); await sel(4, 'rem', '1');
  check((await t('sod-area')).includes('Lawn 1,126.5 sq ft') && (await t('sod-main')) === 'Order 119 rolls', 'sod-calculator: rectangle + circle + triangle - house = 1,126.5 sq ft, 119 rolls');
  await page.fill('.sod [data-k="waste"]', '10'); await page.fill('.sod [data-k="price"]', '6.5');
  // 1,126.54 x 1.1 = 1,239.19 -> 124 rolls x 6.5 = 806
  check((await t('sod-main')) === 'Order 124 rolls' && (await t('sod-cost')).includes('806'), 'sod-calculator: 10% waste = 124 rolls, 806 cost');
  // metric UK roll: pick the UK roll; 1 m2 each
  await page.selectOption('.sod [data-k="units"]', 'm'); await page.selectOption('.sod [data-k="roll"]', 'uk-roll');
  check((await page.inputValue('.sod [data-k="rollA"]')) === '1' && (await page.inputValue('.sod [data-k="palA"]')) === '50' && (await t('sod-area')).includes('m2'), 'sod-calculator: metric UK roll is 1 m2, pallet 50 m2');
  // edge: take off more than the lawn
  await page.selectOption('.sod [data-k="units"]', 'ft'); await part(4, 'a', '200');
  check((await t('sod-main')).includes('nothing left') && !(await page.textContent('.sod')).includes('NaN'), 'sod-calculator: taking off more than the lawn gives a message');
  await part(4, 'a', ''); 
  check((await t('sod-main')).includes('above 0'), 'sod-calculator: a blank size gives a message');
};
