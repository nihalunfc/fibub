// #T1734 Bike size calculator
export const path = '/everyday/bike-size-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/bike-size-calculator/`); await page.waitForTimeout(400);
  const big = async () => (await page.textContent('.bsc .bsc-big')).trim();
  check((await big()).includes('about 49') === false && (await big()).includes('size L'), 'bike-size-calculator: 178 cm gives size L');
  await page.fill('.bsc [data-k="inseam"]', '80');
  check((await big()) === 'Frame about 52 cm (20.5 in), size L', 'bike-size-calculator: road, 80 cm inseam -> 52 cm / 20.5 in');
  await page.selectOption('.bsc [data-k="kind"]', 'mountain');
  check((await big()) === 'Frame about 45.5 cm (18 in), size L', 'bike-size-calculator: mountain -> 18 in');
  await page.selectOption('.bsc [data-k="kind"]', 'hybrid');
  check((await big()) === 'Frame about 48 cm (19 in), size L', 'bike-size-calculator: hybrid -> 48 cm');
  await page.selectOption('.bsc [data-k="kind"]', 'road');
  await page.fill('.bsc [data-k="stand"]', '74');
  check((await page.textContent('.bsc-sres')).includes('Clearance: 6 cm') && (await page.textContent('.bsc-sres')).includes('enough'), 'bike-size-calculator: standover 74 leaves 6 cm');
  await page.selectOption('.bsc [data-k="unit"]', 'imperial');
  await page.fill('.bsc [data-k="height"]', "5'10"); await page.fill('.bsc [data-k="inseam"]', '31.5'); await page.fill('.bsc [data-k="stand"]', '');
  check((await big()).startsWith('Frame about 52 cm'), 'bike-size-calculator: 5\'10 and 31.5 in inseam -> 52 cm');
  await page.selectOption('.bsc [data-k="unit"]', 'metric');
  await page.fill('.bsc [data-k="height"]', '110');
  check((await big()) === '16 inch wheels', 'bike-size-calculator: 110 cm child -> 16 inch wheels');
  await page.fill('.bsc [data-k="height"]', '0');
  check((await page.textContent('.bsc .bsc-say')).length > 0 && !(await page.textContent('.bsc')).includes('NaN'), 'bike-size-calculator: zero height gives a message, no NaN');
};
