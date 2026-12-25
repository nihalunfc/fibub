// #T1736 Snowboard size calculator
export const path = '/everyday/snowboard-size-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/snowboard-size-calculator/`); await page.waitForTimeout(400);
  const big = async () => (await page.textContent('.snc .snc-big')).trim();
  check((await big()) === 'Board about 156 cm' && (await page.textContent('.snc-w')).includes('255 to 260 mm'), 'snowboard-size-calculator: 70 kg, US 10 -> 156 cm, 255-260 mm');
  await page.selectOption('.snc [data-k="style"]', 'freestyle'); await page.check('.snc [data-k="beginner"]');
  check((await big()) === 'Board about 151 cm', 'snowboard-size-calculator: freestyle beginner -> 151');
  await page.uncheck('.snc [data-k="beginner"]'); await page.selectOption('.snc [data-k="style"]', 'freeride');
  check((await big()) === 'Board about 159 cm', 'snowboard-size-calculator: freeride -> 159');
  await page.fill('.snc [data-k="boot"]', '12');
  check((await page.textContent('.snc-w')).includes('260 to 265 mm or a wide board'), 'snowboard-size-calculator: US 12 -> wide board');
  await page.selectOption('.snc [data-k="unit"]', 'imperial'); await page.fill('.snc [data-k="weight"]', '115');
  check((await big()) === 'Board about 135 cm', 'snowboard-size-calculator: 115 lb freeride -> 132 + 3 = 135');
  await page.fill('.snc [data-k="weight"]', '');
  check((await page.textContent('.snc .snc-say')).includes('weight') && !(await page.textContent('.snc')).includes('NaN'), 'snowboard-size-calculator: no weight gives a message');
};
