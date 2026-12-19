// #T2229 Nottingham Prognostic Index
export const path = '/science/nottingham-prognostic-index/';
export default async ({ page, check, BASE }) => {
  const R = '.npi ', txt = (c) => page.textContent(R + c);
  await page.goto(`${BASE}${path}`); await page.waitForTimeout(500);
  // 0.2 x 2.2 + 2 + 2 = 4.44: Moderate II.
  check((await txt('.npi-big')) === 'NPI 4.44: Moderate II prognostic group', 'npi: worked example 4.44');
  check((await page.textContent(R + '.npi-scale .on')) === 'MPG2', 'npi: scale marks the group');
  await page.fill(R + '.npi-size', '12'); await page.selectOption(R + '.npi-grade', '1'); await page.fill(R + '.npi-nodes', '0'); await page.waitForTimeout(200);
  check((await txt('.npi-big')).startsWith('NPI 2.24: Excellent'), 'npi: small grade 1 node-negative is excellent');
  await page.fill(R + '.npi-size', '20'); await page.selectOption(R + '.npi-grade', '1'); await page.waitForTimeout(200);
  check((await txt('.npi-big')).startsWith('NPI 2.40: Excellent'), 'npi: 2.4 exactly is still excellent');
  await page.fill(R + '.npi-size', '45'); await page.selectOption(R + '.npi-grade', '3'); await page.fill(R + '.npi-nodes', '6'); await page.waitForTimeout(200);
  check((await txt('.npi-big')).startsWith('NPI 6.90: Poor'), 'npi: large grade 3 with 6 nodes is poor');
  await page.fill(R + '.npi-nodes', '1.5'); await page.waitForTimeout(200);
  check((await txt('.npi-err')).includes('whole number'), 'npi: bad nodes message');
};
