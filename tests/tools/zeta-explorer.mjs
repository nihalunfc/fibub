// #T1389 Zeta explorer
export const path = '/science/zeta-explorer/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/zeta-explorer/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(s)) || '').trim();
  let o = await txt('.ze-out');
  check(o.includes('14.134725') && o.includes('21.022039'), 'zeta-explorer: first zeros listed (' + o.slice(0, 80) + ')');
  await page.locator('.ze-cv').scrollIntoViewIfNeeded();
  const box = await page.locator('.ze-cv').boundingBox();
  await page.mouse.click(box.x + box.width * 0.5, box.y + box.height * 0.2); await page.waitForTimeout(300);
  check((await txt('.ze-read')).includes('Nearest zero'), 'zeta-explorer: tap reads values');
  await page.selectOption('.ze-ex', 'gram'); await page.waitForTimeout(3500);
  check((await txt('.ze-out')).includes('g126'), 'zeta-explorer: Gram law failure at g126');
  await page.selectOption('.ze-ex', 'sum1'); await page.waitForTimeout(500);
  o = await txt('.ze-out'); check(o.includes('undefined') && o.includes('does not converge'), 'zeta-explorer: s = 1 is the pole and the series diverges');
  await page.selectOption('.ze-ex', 'pole'); await page.waitForTimeout(3000);
  check((await txt('.ze-out')).includes('0.5772') || (await txt('.ze-out')).includes('0.57722'), 'zeta-explorer: pole constant gamma');
  await page.selectOption('.ze-ex', 'primes'); await page.waitForTimeout(600);
  check((await txt('.ze-out')).includes('Explicit formula'), 'zeta-explorer: primes view');
  await page.selectOption('.ze-ex', 'sum2'); await page.fill('.ze-ss', 'abc'); await page.waitForTimeout(400);
  check((await page.locator('.ze-err').isVisible()) && !(await txt('.ze')).includes('NaN'), 'zeta-explorer: bad input gives a message, no NaN');
};
