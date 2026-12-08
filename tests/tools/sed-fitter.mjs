// #T2013 SED fitter
export const path = '/science/sed-fitter/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/sed-fitter/`); await page.waitForTimeout(300);
  // TODO 3 to 5 checks: the worked example, an edge case, and each control changing the result.
  check((await page.textContent('.sf .sf-out')).length > 0, 'sed-fitter: shows a result');
};
