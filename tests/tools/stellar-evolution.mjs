// #T2011 Stellar evolution
export const path = '/science/stellar-evolution/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/stellar-evolution/`); await page.waitForTimeout(300);
  // TODO 3 to 5 checks: the worked example, an edge case, and each control changing the result.
  check((await page.textContent('.se .se-out')).length > 0, 'stellar-evolution: shows a result');
};
