// #T1705 Flow gating
export const path = '/science/flow-gating/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/flow-gating/`); await page.waitForTimeout(300);
  // TODO 3 to 5 checks: the worked example, an edge case, and each control changing the result.
  check((await page.textContent('.fg .fg-out')).length > 0, 'flow-gating: shows a result');
};
