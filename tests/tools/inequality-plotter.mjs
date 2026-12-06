// #T1286 Inequality plotter
export const path = '/science/inequality-plotter/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/inequality-plotter/`); await page.waitForTimeout(300);
  // TODO 3 to 5 checks: the worked example, an edge case, and each control changing the result.
  check((await page.textContent('.ip .ip-out')).length > 0, 'inequality-plotter: shows a result');
};
