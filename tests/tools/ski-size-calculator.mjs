// #T1735 Ski size calculator
export const path = '/everyday/ski-size-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/ski-size-calculator/`); await page.waitForTimeout(400);
  const big = async () => (await page.textContent('.ssc .ssc-big')).trim();
  const sub = async () => (await page.textContent('.ssc .ssc-sub')).trim();
  check((await big()) === 'Skis about 175 cm' && (await sub()).includes('Poles about 125 cm') && (await sub()).includes('170 to 180'), 'ski-size-calculator: 178 cm, 70 kg intermediate -> 175 cm, poles 125');
  await page.selectOption('.ssc [data-k="ability"]', 'beginner');
  check((await big()) === 'Skis about 165 cm', 'ski-size-calculator: beginner -> 165');
  await page.selectOption('.ssc [data-k="ability"]', 'expert'); await page.selectOption('.ssc [data-k="style"]', 'powder');
  check((await big()) === 'Skis about 190 cm', 'ski-size-calculator: expert + powder -> 190');
  await page.selectOption('.ssc [data-k="style"]', 'allmountain'); await page.fill('.ssc [data-k="weight"]', '95');
  check((await big()) === 'Skis about 190 cm' && (await page.textContent('.ssc-notes')).includes('Heavier'), 'ski-size-calculator: heavy skier +5');
  await page.fill('.ssc [data-k="height"]', '120'); await page.fill('.ssc [data-k="age"]', '8');
  check((await big()) === 'Skis about 110 cm', 'ski-size-calculator: 120 cm child aged 8 -> 110');
  await page.fill('.ssc [data-k="height"]', 'abc');
  check((await page.textContent('.ssc .ssc-say')).length > 0 && !(await page.textContent('.ssc')).includes('NaN'), 'ski-size-calculator: bad height gives a message, no NaN');
};
