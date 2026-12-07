// #T1367 Elliptic curves
export const path = '/science/elliptic-curves/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/elliptic-curves/`); await page.waitForTimeout(300);
  // TODO 3 to 5 checks: the worked example, an edge case, and each control changing the result.
  check((await page.textContent('.ec .ec-out')).length > 0, 'elliptic-curves: shows a result');
};
