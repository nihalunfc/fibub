// #T1358 Black hole imager
export const path = '/science/black-hole-imager/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/black-hole-imager/`); await page.waitForTimeout(300);
  // TODO 3 to 5 checks: the worked example, an edge case, and each control changing the result.
  check((await page.textContent('.bhi .bhi-out')).length > 0, 'black-hole-imager: shows a result');
};
