// #T1319 Poincaré sections
export const path = '/science/poincare-sections/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/poincare-sections/`); await page.waitForTimeout(300);
  // TODO 3 to 5 checks: the worked example, an edge case, and each control changing the result.
  check((await page.textContent('.ps .ps-out')).length > 0, 'poincare-sections: shows a result');
};
