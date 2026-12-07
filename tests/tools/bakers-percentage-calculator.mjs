// #T1226 Baker's percentage calculator
import { fromDough } from '../../src/lib/everyday/bakers-percentage-calculator.ts';
export const path = '/everyday/bakers-percentage-calculator/';
export default async ({ page, check, BASE }) => {
  const F = { hydration: 70, salt: 2, yeast: 0, starter: 20, starterHyd: 100, extras: [] }, x = fromDough(1000, F);
  check(Math.round(x.flour) === 581 && Math.round(x.mixFlour) === 523 && Math.round(x.mixWater) === 349, 'bakers-percentage: (no browser) 1000 g at 70/2 with 20% starter -> add 523 g flour, 349 g water');
  check(fromDough(1000, { ...F, starter: 160 }).mixWater < 0, 'bakers-percentage: (no browser) 160% starter at 100% holds more water than 70% hydration');
  await page.goto(`${BASE}/everyday/bakers-percentage-calculator/`); await page.waitForTimeout(400);
  const rows = async () => (await page.locator('.bp .bp-tbl tbody tr').allInnerTexts()).map((r) => r.replace(/\s+/g, ' ').trim());
  let r = await rows();
  check(r[0] === 'Flour 100% 580 g' && r[1] === 'Water 70% 406 g' && r[2] === 'Salt 2% 11.6 g' && r[3] === 'Yeast 0.5% 2.9 g', 'bakers-percentage: 1000 g dough at 70/2/0.5 -> 580 / 406 / 11.6 / 2.9 g');
  check(r[4] === 'Total dough 172.5% 1,000 g', 'bakers-percentage: formula totals 172.5%');
  await page.fill('.bp [data-k="starter"]', '20');
  r = await rows();
  check(r[0] === 'Flour 100% 580 g 522 g' && r[1] === 'Water 70% 406 g 348 g' && r.some((x) => x.startsWith('Starter (100% hydration) 20% 116 g')), 'bakers-percentage: 20% starter at 100% -> add 522 g flour, 348 g water, 116 g starter');
  await page.selectOption('.bp [data-k="by"]', 'loaves');
  check((await page.textContent('.bp .bp-sum')).includes('Dough 1,600 g'), 'bakers-percentage: 2 loaves x 800 g = 1,600 g dough');
  await page.selectOption('.bp [data-k="by"]', 'flour'); await page.fill('.bp [data-k="flour"]', '500'); await page.fill('.bp [data-k="starter"]', '0');
  r = await rows();
  check(r[1] === 'Water 70% 350 g' && r[2] === 'Salt 2% 10 g', 'bakers-percentage: 500 g flour -> 350 g water, 10 g salt');
  await page.fill('.bp [data-k="extras"]', 'seeds 10');
  check((await rows()).some((x) => x === 'seeds 10% 50 g'), 'bakers-percentage: extra ingredient seeds 10% = 50 g');
  await page.fill('.bp [data-k="flour"]', '0');
  check((await page.textContent('.bp .bp-sum')).includes('more than 0') && !(await page.textContent('.bp')).includes('NaN'), 'bakers-percentage: zero flour gives a message, no NaN');
  await page.fill('.bp [data-k="flour"]', '500'); await page.fill('.bp [data-k="starter"]', '160');
  check((await page.textContent('.bp .bp-sum')).includes('holds more water') && (await rows()).length === 0, 'bakers-percentage: starter wetter than the hydration gives a message, not negative grams');
  await page.fill('.bp [data-k="starter"]', '0'); await page.fill('.bp [data-k="hyd"]', '-5');
  check((await page.textContent('.bp .bp-sum')).includes('0 or more'), 'bakers-percentage: negative hydration gives a message');
};
