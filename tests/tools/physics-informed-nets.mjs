// #T1337 PINN playground
export const path = '/science/physics-informed-nets/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/physics-informed-nets/`); await page.waitForTimeout(300);
  // TODO 3 to 5 checks: the worked example, an edge case, and each control changing the result.
  check((await page.textContent('.pin .pin-out')).length > 0, 'physics-informed-nets: shows a result');
};
