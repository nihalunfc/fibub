// #T1825 SPH simulator
export const path = '/science/sph-simulator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/sph-simulator/`); await page.waitForTimeout(300);
  // TODO 3 to 5 checks: the worked example, an edge case, and each control changing the result.
  check((await page.textContent('.ss .ss-out')).length > 0, 'sph-simulator: shows a result');
};
