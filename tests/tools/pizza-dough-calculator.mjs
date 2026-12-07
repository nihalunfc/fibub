// #T1227 Pizza dough calculator
import { recipe, idyPercent } from '../../src/lib/everyday/pizza-dough-calculator.ts';
export const path = '/everyday/pizza-dough-calculator/';
export default async ({ page, check, BASE }) => {
  // the maths on its own: Covino et al. (2023) Neapolitan dough, 0.04 % fresh yeast at 22 C (blog: neapolitan-pizza-dough-0-04-percent-fresh-yeast-22-c-leavening-yeast-rule-check)
  const near = (a, b, t) => Math.abs(a - b) <= t;
  const nd = recipe({ balls: 4, ball: 250, hyd: 62.5, salt: 3.12, oil: 0, sugar: 0, hours: 24, tempC: 22, yeast: 'fresh' });
  const paperYeast = (100 * 0.04) / 60.35; // fresh yeast as % of flour
  check(near(nd.flour, 602.84, 0.01) && near(nd.water, 376.78, 0.01) && near(nd.salt, 18.81, 0.01) && near(nd.yeastPct, 0.2612, 0.0001) && near(nd.yeastPct / paperYeast, 3.94, 0.005), 'pizza-dough: paper dough 4 x 250 g, 62.5 % water, 3.12 % salt, 24 h at 22 C -> 603 / 377 / 18.8 g, fresh yeast 0.261 % = 3.94 x the paper');
  check(near(3 * idyPercent(94.6, 22), paperYeast, 0.0001), 'pizza-dough: the rule meets the paper\'s 0.0663 % fresh yeast only at about 94.6 h at 22 C');
  if (!page) return;
  await page.goto(`${BASE}/everyday/pizza-dough-calculator/`); await page.waitForTimeout(400);
  const rows = async () => (await page.locator('.pz .pz-tbl tbody tr').allInnerTexts()).map((r) => r.replace(/\s+/g, ' ').trim());
  let r = await rows();
  check(r[0] === 'Flour 669 g 100%' && r[1] === 'Water 415 g 62%' && r[2] === 'Salt 13.4 g 2%' && r[3] === 'Oil 13.4 g 2%' && r[4] === 'Sugar 6.7 g 1%', 'pizza-dough: 4 x 280 g New York -> 669 / 415 / 13.4 / 13.4 / 6.7 g');
  check(r[5] === 'Yeast (instant dry) 2 g 0.3%' && r[6] === 'Total dough 1,120 g 167.3%', 'pizza-dough: yeast 2 g (0.3%), total 1,120 g');
  await page.fill('.pz [data-k="temp"]', '20');
  check((await rows())[5].includes('0.1%'), 'pizza-dough: 24 h at 20 C needs 0.1% yeast');
  await page.selectOption('.pz [data-k="yeast"]', 'fresh');
  check((await rows())[5].startsWith('Yeast (fresh)') && (await rows())[5].includes('0.3%'), 'pizza-dough: fresh yeast is 3 times (0.3%)');
  await page.selectOption('.pz [data-k="style"]', 'neapolitan');
  r = await rows();
  check((await page.textContent('.pz .pz-sum')).includes('4 balls of 250 g = 1,000 g') && r[0].startsWith('Flour 603 g') && r.length === 5, 'pizza-dough: Neapolitan preset 4 x 250 g (fresh yeast kept), no oil or sugar row, flour 603 g');
  await page.selectOption('.pz [data-k="tu"]', 'f');
  check((await page.inputValue('.pz [data-k="temp"]')) === '39', 'pizza-dough: 4 C converts to 39 F');
  await page.fill('.pz [data-k="hours"]', '0');
  check((await page.textContent('.pz .pz-sum')).includes('above 0 hours') && !(await page.textContent('.pz')).includes('NaN'), 'pizza-dough: 0 hours gives a message, no NaN');
  await page.fill('.pz [data-k="hours"]', '24'); await page.fill('.pz [data-k="balls"]', '0');
  check((await page.textContent('.pz .pz-sum')).includes('1 or more'), 'pizza-dough: 0 balls gives a message');
};
