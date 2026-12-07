// #T1324 Delay equations
export const path = '/science/delay-equations/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/delay-equations/`); await page.waitForTimeout(300);
  // TODO 3 to 5 checks: the worked example, an edge case, and each control changing the result.
  check((await page.textContent('.de .de-out')).length > 0, 'delay-equations: shows a result');
};
