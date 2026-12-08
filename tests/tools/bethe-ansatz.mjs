// #T2117 Bethe ansatz
export const path = '/science/bethe-ansatz/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/bethe-ansatz/`); await page.waitForTimeout(300);
  // TODO 3 to 5 checks: the worked example, an edge case, and each control changing the result.
  check((await page.textContent('.ba .ba-out')).length > 0, 'bethe-ansatz: shows a result');
};
