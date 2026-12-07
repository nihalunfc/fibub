// #T1318 Beam propagation
export const path = '/science/beam-propagation/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/beam-propagation/`); await page.waitForTimeout(300);
  // TODO 3 to 5 checks: the worked example, an edge case, and each control changing the result.
  check((await page.textContent('.bp .bp-out')).length > 0, 'beam-propagation: shows a result');
};
