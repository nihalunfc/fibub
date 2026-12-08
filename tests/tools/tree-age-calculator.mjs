// #T1978 Tree age calculator
import { treeAge, SPECIES } from '../../src/lib/everyday/tree-age-calculator.ts';
export const path = '/everyday/tree-age-calculator/';
export default async ({ page, check, BASE }) => {
  const r = treeAge(188, 'cm', 4);
  check(Math.round(r.age) === 94 && Math.round(r.diameterCm) === 60, 'tree-age-calculator: 188 cm red oak (factor 4) is about 94 years, 60 cm wide');
  const a = treeAge(74, 'in', 4.5), b = treeAge(74 * 2.54, 'cm', 4.5);
  check(Math.abs(a.age - b.age) < 1e-9 && Math.round(a.age) === 106, 'tree-age-calculator: inches and cm agree (74 in, factor 4.5 = 106 years)');
  check(Math.round(treeAge(100, 'cm', 4).low) === Math.round(treeAge(100, 'cm', 4).age * 0.8), 'tree-age-calculator: low end is 20% under');
  check('error' in treeAge(0, 'cm', 4) && 'error' in treeAge(-5, 'cm', 4) && 'error' in treeAge(100, 'cm', 0) && 'error' in treeAge(NaN, 'in', 4) && 'error' in treeAge(9000, 'cm', 4), 'tree-age-calculator: zero, negative, NaN and huge give a message');
  check(SPECIES.every((s) => s.factor > 0) && new Set(SPECIES.map((s) => s.id)).size === SPECIES.length, 'tree-age-calculator: species ids unique, factors positive');
  await page.goto(`${BASE}/everyday/tree-age-calculator/`); await page.waitForTimeout(400);
  const t = async (c) => (await page.textContent(`.tac .${c}`)).trim();
  check((await t('tac-age')) === 'About 94 years old', 'tree-age-calculator: default shows about 94 years');
  await page.selectOption('.tac [data-k="sp"]', 'shagbark-hickory');
  check((await page.inputValue('.tac [data-k="f"]')) === '7.5' && (await t('tac-age')) === 'About 177 years old', 'tree-age-calculator: shagbark hickory fills factor 7.5 -> 177 years');
  await page.fill('.tac [data-k="c"]', '0');
  check((await t('tac-age')) === 'Check the numbers' && !(await page.textContent('.tac')).includes('NaN'), 'tree-age-calculator: 0 circumference gives a message');
};
