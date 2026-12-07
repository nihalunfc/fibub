// #T1364 Persistent homology
export const path = '/science/persistent-homology/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/persistent-homology/`); await page.waitForTimeout(300);
  // TODO 3 to 5 checks: the worked example, an edge case, and each control changing the result.
  check((await page.textContent('.ph .ph-out')).length > 0, 'persistent-homology: shows a result');
};
