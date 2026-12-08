// #T1773 Isotope mixing
export const path = '/science/isotope-mixing-model/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/isotope-mixing-model/`); await page.waitForTimeout(300);
  // TODO 3 to 5 checks: the worked example, an edge case, and each control changing the result.
  check((await page.textContent('.imm .imm-out')).length > 0, 'isotope-mixing-model: shows a result');
};
