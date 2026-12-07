// #T1313 Lie algebras
export const path = '/science/lie-algebras/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/lie-algebras/`); await page.waitForTimeout(300);
  // TODO 3 to 5 checks: the worked example, an edge case, and each control changing the result.
  check((await page.textContent('.la .la-out')).length > 0, 'lie-algebras: shows a result');
};
