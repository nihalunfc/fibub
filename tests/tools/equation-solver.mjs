// #T1243 Equation solver
export const path = '/everyday/equation-solver/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/equation-solver/`); await page.waitForTimeout(500);
  const ans = async () => (await page.locator('.eqs .eqs-ans div').allTextContents()).join(' | ');
  const solve = async (t) => { await page.fill('.eqs [data-k="text"]', t); await page.waitForTimeout(80); };
  check((await ans()) === 'x = 3 | x = 2', 'eqs: x^2-5x+6=0 gives 3 and 2');
  check((await page.textContent('.eqs .eqs-ol')).includes('D = b² − 4ac = (-5)² − 4 × 1 × 6 = 25 − 24 = 1'), 'eqs: discriminant working shown');
  await solve('3(x - 2) = x + 4'); check((await ans()) === 'x = 5', 'eqs: 3(x-2)=x+4 gives x=5');
  await solve('x^2 + 2x + 5 = 0'); check((await ans()) === 'x = −1 + 2i | x = −1 − 2i', 'eqs: complex roots -1 ± 2i');
  await solve('3x^2 - 6x + 1 = 0'); check((await ans()).startsWith('x = (3 + √6) / 3 ≈ 1.8165'), 'eqs: surd roots (3 ± √6)/3');
  await solve('x + y = 10\nx - y = 2'); check((await ans()) === 'x = 6 | y = 4', 'eqs: 2x2 system x=6, y=4');
  await page.selectOption('.eqs [data-k="method"]', 'cramer');
  await solve('x + y + z = 6\n2x - y + z = 3\nx + 2y - z = 2');
  check((await ans()) === 'x = 1 | y = 2 | z = 3' && (await page.textContent('.eqs .eqs-ol')).includes("Cramer's rule"), 'eqs: 3x3 by Cramer gives 1, 2, 3');
  await solve('x + y = 2\n2x + 2y = 5'); check((await ans()).includes('No solution'), 'eqs: inconsistent system says no solution');
  await solve('x + 3 = x + 5'); check((await ans()) === 'No solution.', 'eqs: x+3=x+5 no solution');
  await solve('x/0 = 1'); check((await page.textContent('.eqs .eqs-err')).includes('divide by zero'), 'eqs: divide by zero message');
  await solve('2x +'); check((await page.textContent('.eqs .eqs-err')).includes('= sign') && !(await page.textContent('.eqs')).includes('NaN'), 'eqs: junk gives a message, no NaN');
  await solve('x^3 = 1'); check((await page.textContent('.eqs .eqs-err')).includes('polynomial zeros'), 'eqs: cubic points to polynomial zeros');
};
