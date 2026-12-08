// #T2118 Surface growth
export const path = '/science/surface-growth/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/surface-growth/`); await page.waitForTimeout(300);
  // TODO 3 to 5 checks: the worked example, an edge case, and each control changing the result.
  check((await page.textContent('.sg .sg-out')).length > 0, 'surface-growth: shows a result');
};
