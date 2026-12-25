// #T1398 Quintic monodromy
export const path = '/science/galois-solvability/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/galois-solvability/`); await page.waitForTimeout(3000);
  const txt = async (s) => ((await page.textContent(s)) || '').trim();
  let o = await txt('.gs-out');
  check(o.includes('S₅') && o.includes('120') && o.includes('stops shrinking at 60'), 'galois-solvability: quintic group S5, derived series stuck at 60 (' + o.slice(0, 60) + ')');
  await page.selectOption('.gs-ex', 'quad'); await page.waitForTimeout(800);
  o = await txt('.gs-out'); check(o.includes('(1 2)') && o.includes('order 2'.replace('order ', 'Order ')) , 'galois-solvability: z^2 + a swap (1 2)');
  await page.selectOption('.gs-ex', 'cubic-nest'); await page.waitForTimeout(1200);
  o = await txt('.gs-out'); check(o.includes('identity') && o.includes('solvable'), 'galois-solvability: cubic nested commutator is the identity');
  await page.selectOption('.gs-ex', 'quartic'); await page.waitForTimeout(1500);
  check((await txt('.gs-out')).includes('24 → 12 → 4 → 1'), 'galois-solvability: S4 derived series 24 12 4 1');
  await page.selectOption('.gs-ex', 'hit'); await page.waitForTimeout(1200);
  o = await txt('.gs-out'); check(o.includes('discriminant zero') && o.includes('no way to say'), 'galois-solvability: loop through a zero is reported');
  await page.selectOption('.gs-ex', 'big'); await page.waitForTimeout(1000);
  check((await txt('.gs-out')).includes('(1 2 3)') || (await txt('.gs-out')).includes('(1 3 2)'), 'galois-solvability: big loop gives a 3-cycle');
  await page.fill('.gs-c0', 'foo('); await page.waitForTimeout(500);
  check((await page.locator('.gs-err').isVisible()) && !(await txt('.gs')).includes('NaN'), 'galois-solvability: bad coefficient gives a message');
};
