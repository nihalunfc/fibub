// #T1325 SDE simulator
export const path = '/science/sde-simulator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/sde-simulator/`); await page.waitForTimeout(300);
  // TODO 3 to 5 checks: the worked example, an edge case, and each control changing the result.
  check((await page.textContent('.ss .ss-out')).length > 0, 'sde-simulator: shows a result');
};
