// #T1774 Species distribution
export const path = '/science/species-distribution/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/species-distribution/`); await page.waitForTimeout(300);
  // TODO 3 to 5 checks: the worked example, an edge case, and each control changing the result.
  check((await page.textContent('.sd .sd-out')).length > 0, 'species-distribution: shows a result');
};
