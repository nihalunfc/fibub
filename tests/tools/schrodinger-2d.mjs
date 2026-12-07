// #T1322 Schrödinger 2D
export const path = '/science/schrodinger-2d/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/schrodinger-2d/`); await page.waitForTimeout(300);
  // TODO 3 to 5 checks: the worked example, an edge case, and each control changing the result.
  check((await page.textContent('.s2 .s2-out')).length > 0, 'schrodinger-2d: shows a result');
};
