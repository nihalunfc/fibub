// #T1831 SAT solver
export const path = '/science/sat-solver/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/sat-solver/`); await page.waitForTimeout(300);
  // TODO 3 to 5 checks: the worked example, an edge case, and each control changing the result.
  check((await page.textContent('.ss .ss-out')).length > 0, 'sat-solver: shows a result');
};
