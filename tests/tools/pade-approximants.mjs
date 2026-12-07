// #T1500 Padé approximants
export const path = '/science/pade-approximants/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/pade-approximants/`); await page.waitForTimeout(300);
  // TODO 3 to 5 checks: the worked example, an edge case, and each control changing the result.
  check((await page.textContent('.pa .pa-out')).length > 0, 'pade-approximants: shows a result');
};
