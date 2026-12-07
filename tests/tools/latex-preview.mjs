// #T1312 LaTeX preview
export const path = '/science/latex-preview/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/latex-preview/`); await page.waitForTimeout(300);
  // TODO 3 to 5 checks: the worked example, an edge case, and each control changing the result.
  check((await page.textContent('.lp .lp-out')).length > 0, 'latex-preview: shows a result');
};
