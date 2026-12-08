// #T1704 Broken axis plot
export const path = '/science/broken-axis-plot/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/broken-axis-plot/`); await page.waitForTimeout(300);
  // TODO 3 to 5 checks: the worked example, an edge case, and each control changing the result.
  check((await page.textContent('.bap .bap-out')).length > 0, 'broken-axis-plot: shows a result');
};
