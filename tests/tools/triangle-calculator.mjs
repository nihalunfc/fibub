// #T1874 Triangle calculator
export const path = '/everyday/triangle-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/triangle-calculator/`); await page.waitForTimeout(400);
  const set = async (o) => { for (const k of ['a', 'b', 'c', 'A', 'B', 'C']) await page.fill(`.tri [data-k="${k}"]`, o[k] ?? ''); await page.waitForTimeout(50); };
  const res = async () => (await page.textContent('.tri .tri-res'));
  check((await page.locator('.tri .tri-sol').count()) === 2 && (await res()).includes('Triangle 2') && (await res()).includes('ambiguous'), 'triangle: default a=10 A=30 b=15 shows two triangles (SSA)');
  check((await res()).includes('19.605') && (await res()).includes('6.376'), 'triangle: SSA third sides 19.605 and 6.376');
  await set({ a: '3', b: '4', c: '5' });
  check((await res()).includes('36.87') && (await res()).includes('right') && (await res()).includes('Area 6'), 'triangle: 3-4-5 has angle 36.87, right, area 6');
  check((await page.locator('.tri .tri-fig svg').count()) === 1, 'triangle: drawing shown');
  await set({ a: '5', b: '7', C: '49' });
  check((await res()).includes('5.299') && (await res()).includes('SAS'), 'triangle: SAS 5, 7, 49 deg gives c = 5.299');
  await set({ A: '40', B: '60', c: '8' });
  check((await res()).includes('5.222') && (await res()).includes('7.035') && (await res()).includes('80'), 'triangle: ASA 40, 60, c=8 gives a=5.222, b=7.035, C=80');
  await set({ a: '1', b: '2', c: '3' });
  check((await page.textContent('.tri .tri-err')).includes('cannot make a triangle'), 'triangle: 1-2-3 is refused');
  await set({ a: '10', A: '30', b: '25' });
  check((await page.textContent('.tri .tri-err')).includes('No triangle') && !(await page.textContent('.tri')).includes('NaN'), 'triangle: SSA with no solution gives a message');
  await set({ a: '10', A: '30' });
  check((await page.textContent('.tri .tri-err')).includes('Fill in three'), 'triangle: two boxes asks for a third');
};
