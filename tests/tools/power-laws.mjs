// #T1802 Power laws
export const path = '/science/power-laws/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/power-laws/`); await page.waitForTimeout(300);
  // TODO 3 to 5 checks: the worked example, an edge case, and each control changing the result.
  check((await page.textContent('.pl .pl-out')).length > 0, 'power-laws: shows a result');
};
