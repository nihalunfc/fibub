// #T1197 Macro calculator
export const path = '/everyday/macro-calculator/';
import { macros } from '../../src/lib/health/macros.ts';
export default async ({ page, check, BASE }) => {
  // the maths on its own: Ghazzawi et al. (2026), footballers' diet table (blog: football-players-time-restricted-feeding-macros-atwater-check-height-and-mass-swapped)
  const near = (a, b, t) => Math.abs(a - b) <= t;
  const base = macros({ kcal: 2502, weightKg: 132 / 1.73, proteinPerKg: 1.73, fatPct: 31, meals: 3, snacks: 0, snackPct: 10 });
  check(near(base.total.p, 132, 1e-9) && near(base.total.f, 86.18, 0.01) && near(base.total.c, 299.6, 0.05) && near(base.carbPct, 47.9, 0.05), 'macro-calculator: 2502 kcal, 132 g protein, 31 % fat -> 86 g fat, 300 g carbohydrate (47.9 %)');
  const rx = macros({ kcal: 45 * 73.5, weightKg: 73.5, proteinPerKg: 1.7, fatPct: 30, meals: 3, snacks: 0, snackPct: 10 });
  check(near(rx.total.c, 454.0, 0.5) && near(rx.total.c / 73.5, 6.17, 0.005) && near(132 / 1.73, 307 / 4.02, 0.5), 'macro-calculator: 45 kcal/kg at 73.5 kg, 1.7 g/kg, 30 % fat -> 454 g carbohydrate (6.17 g/kg); 132/1.73 and 307/4.02 imply the same 76 kg');
  if (!page) return;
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
  await page.selectOption('.mc [data-k="wunit"]', 'kg'); await page.selectOption('.mc [data-k="snacks"]', '0');
  for (const [k, v] of [['kcal', '2502'], ['wt', '76.3'], ['pk', '1.73'], ['fat', '31']]) await page.fill(`.mc [data-k="${k}"]`, v);
  check((await t('.mc-p')) === '132 g' && (await t('.mc-f')) === '86 g' && (await t('.mc-c')) === '300 g' && (await t('.mc-share')) === '21 / 31 / 48 %', 'macro-calculator: Ghazzawi et al. baseline -> 132 / 86 / 300 g, 21 / 31 / 48 %');
  await page.fill('.mc [data-k="kcal"]', '600');
  check((await t('.mc-say')).includes('already use more than 600'), 'macro-calculator: too little calories gives a message');
  await page.fill('.mc [data-k="kcal"]', '-5');
  check((await t('.mc-say')).includes('negative') && !(await page.textContent('.mc')).includes('NaN'), 'macro-calculator: negative gives a message, no NaN');
};
