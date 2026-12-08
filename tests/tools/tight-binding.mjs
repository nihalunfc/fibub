// #T2010 Tight binding
export const path = '/science/tight-binding/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/tight-binding/`); await page.waitForTimeout(300);
  // TODO 3 to 5 checks: the worked example, an edge case, and each control changing the result.
  check((await page.textContent('.tb .tb-out')).length > 0, 'tight-binding: shows a result');
};
