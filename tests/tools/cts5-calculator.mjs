// #T2231 CTS5 calculator
export const path = '/science/cts5-calculator/';
export default async ({ page, check, BASE }) => {
  const R = '.cts ', txt = (c) => page.textContent(R + c);
  await page.goto(`${BASE}${path}`); await page.waitForTimeout(500);
  // Dowsett et al. 2018 worked example: 54 years, 12 mm, grade 2, node negative -> CTS5 2.61, about 3 %.
  check((await txt('.cts-facts')).includes('CTS5 score2.608') && (await txt('.cts-big')) === '3.0 %: Low risk', 'cts5: paper example 2.61, 3 %');
  check((await page.locator(R + '.cts-icons i.ev').count()) === 3, 'cts5: 3 of 100 dots');
  await page.fill(R + '.cts-age', '60'); await page.fill(R + '.cts-size', '25'); await page.selectOption(R + '.cts-grade', '3'); await page.fill(R + '.cts-nodes', '5'); await page.waitForTimeout(300);
  check((await txt('.cts-facts')).includes('5.113') && (await txt('.cts-big')).endsWith('High risk') && (await txt('.cts-facts')).includes('4 to 9 nodes'), 'cts5: high-risk example');
  await page.fill(R + '.cts-size', '0'); await page.waitForTimeout(300);
  check((await txt('.cts-err')).includes('millimetres'), 'cts5: bad size message');
};
