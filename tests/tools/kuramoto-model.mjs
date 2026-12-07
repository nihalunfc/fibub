// #T1321 Kuramoto model
export const path = '/science/kuramoto-model/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/kuramoto-model/`); await page.waitForTimeout(300);
  // TODO 3 to 5 checks: the worked example, an edge case, and each control changing the result.
  check((await page.textContent('.km .km-out')).length > 0, 'kuramoto-model: shows a result');
};
