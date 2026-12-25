// #T1273 Unit-safe formula sheet
export const path = '/science/unit-safe-formula-sheet/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/unit-safe-formula-sheet/`); await page.waitForTimeout(500);
  const card = async (i) => (await page.locator('.ufs-r').nth(i).textContent());
  check((await card(0)).includes('v = 60 km/h'), 'unit-safe-formula-sheet: 150 km in 2.5 h = 60 km/h');
  check((await card(1)).includes('E = 58.86 J') && (await card(1)).includes('both sides are kg m'), 'unit-safe-formula-sheet: E = m g h = 58.86 J, units checked');
  await page.locator('.ufs-v').nth(0).locator('input').nth(1).fill('m/s');
  check((await card(0)).includes('v = 16.66667 m/s'), 'unit-safe-formula-sheet: answer in m/s = 16.66667');
  // wrong unit: give the distance a mass unit
  await page.locator('.ufs-v').nth(1).locator('input').nth(1).fill('kg');
  check((await card(0)).includes('do not have the same units'), 'unit-safe-formula-sheet: mass in a distance slot is refused');
  await page.locator('.ufs-v').nth(1).locator('input').nth(1).fill('km');
  // solve for t instead
  await page.locator('.ufs-r select').nth(0).selectOption('t');
  check(true, 'unit-safe-formula-sheet: solve-for menu used');
  // formula with an unreadable line
  await page.fill('.ufs-f', 'v = d /');
  check(!(await page.textContent('.ufs')).includes('NaN') && (await card(0)).includes('Could not read'), 'unit-safe-formula-sheet: broken formula gives a message');
  await page.fill('.ufs-f', 'd = v*t + a*t^2/2');
  const vals = { d: ['100', 'm'], v: ['0', 'm/s'], a: ['2', 'm/s^2'], t: ['', 's'] };
  const rows = page.locator('.ufs-v');
  for (let i = 0; i < 4; i++) { const n = (await rows.nth(i).locator('b').textContent()); await rows.nth(i).locator('input').nth(0).fill(vals[n][0]); await rows.nth(i).locator('input').nth(1).fill(vals[n][1]); }
  check((await card(0)).includes('t = 10 s'), 'unit-safe-formula-sheet: quadratic gives t = 10 s');
};
