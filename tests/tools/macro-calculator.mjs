// #T1197 Macro calculator
export const path = '/everyday/macro-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/macro-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.mc ${s}`)).trim();
  check((await t('.mc-p')) === '120 g' && (await t('.mc-f')) === '67 g' && (await t('.mc-c')) === '230 g', 'macro-calculator: 2000 kcal, 75 kg, 1.6 g/kg, 30% fat -> 120 / 67 / 230 g');
  check((await t('.mc-share')) === '24 / 30 / 46 %', 'macro-calculator: shares 24 / 30 / 46 %');
  const rows = async () => await page.$$eval('.mc .mc-body tr', (trs) => trs.map((r) => [...r.cells].map((c) => c.textContent.trim()).join(' ')));
  let r = await rows();
  check(r.length === 4 && r[0] === 'Meal 1 667 40 g 22 g 77 g', 'macro-calculator: 3 meals -> 667 kcal, 40/22/77 g each');
  await page.selectOption('.mc [data-k="snacks"]', '1');
  r = await rows();
  check(r.length === 5 && r[0].startsWith('Meal 1 600 36 g 20 g 69 g') && r[3].startsWith('Snack 200 12 g 7 g 23 g'), 'macro-calculator: with a snack, meals 600 kcal and snack 200 kcal');
  await page.selectOption('.mc [data-k="wunit"]', 'lb'); await page.fill('.mc [data-k="wt"]', '165.35');
  check((await t('.mc-p')) === '120 g', 'macro-calculator: 165.35 lb = 75 kg -> 120 g protein');
  await page.fill('.mc [data-k="kcal"]', '600');
  check((await t('.mc-say')).includes('already use more than 600'), 'macro-calculator: too little calories gives a message');
  await page.fill('.mc [data-k="kcal"]', '-5');
  check((await t('.mc-say')).includes('negative') && !(await page.textContent('.mc')).includes('NaN'), 'macro-calculator: negative gives a message, no NaN');
};
