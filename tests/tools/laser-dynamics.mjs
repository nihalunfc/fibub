// #T1391 Laser dynamics
export const path = '/science/laser-dynamics/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/laser-dynamics/`); await page.waitForTimeout(300);
  // TODO 3 to 5 checks: the worked example, an edge case, and each control changing the result.
  check((await page.textContent('.ld .ld-out')).length > 0, 'laser-dynamics: shows a result');
};
