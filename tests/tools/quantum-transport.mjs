// #T1357 Quantum transport
export const path = '/science/quantum-transport/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/quantum-transport/`); await page.waitForTimeout(300);
  // TODO 3 to 5 checks: the worked example, an edge case, and each control changing the result.
  check((await page.textContent('.qt .qt-out')).length > 0, 'quantum-transport: shows a result');
};
