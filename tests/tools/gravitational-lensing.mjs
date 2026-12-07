// #T1361 Gravitational lensing
export const path = '/science/gravitational-lensing/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/gravitational-lensing/`); await page.waitForTimeout(300);
  // TODO 3 to 5 checks: the worked example, an edge case, and each control changing the result.
  check((await page.textContent('.gl .gl-out')).length > 0, 'gravitational-lensing: shows a result');
};
