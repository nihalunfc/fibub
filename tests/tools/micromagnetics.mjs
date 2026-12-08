// #T1656 Micromagnetics
export const path = '/science/micromagnetics/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/micromagnetics/`); await page.waitForTimeout(300);
  // TODO 3 to 5 checks: the worked example, an edge case, and each control changing the result.
  check((await page.textContent('.m .m-out')).length > 0, 'micromagnetics: shows a result');
};
