// #T1801 Probability paradoxes
export const path = '/science/probability-paradoxes/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/probability-paradoxes/`); await page.waitForTimeout(300);
  // TODO 3 to 5 checks: the worked example, an edge case, and each control changing the result.
  check((await page.textContent('.pp .pp-out')).length > 0, 'probability-paradoxes: shows a result');
};
