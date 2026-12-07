// #T1326 Integral equations
export const path = '/science/integral-equations/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/integral-equations/`); await page.waitForTimeout(300);
  // TODO 3 to 5 checks: the worked example, an edge case, and each control changing the result.
  check((await page.textContent('.ie .ie-out')).length > 0, 'integral-equations: shows a result');
};
