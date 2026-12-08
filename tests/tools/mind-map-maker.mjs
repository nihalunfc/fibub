// #T1487 Mind map maker
export const path = '/documents/mind-map-maker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/documents/mind-map-maker/`); await page.waitForTimeout(400);
  const n0 = await page.locator('.mmm-svg g[data-id]').count();
  check(n0 === 15, 'mind-map-maker: example outline draws 15 ideas, got ' + n0);
  await page.fill('.mmm-text', 'Root\n  A\n    A1\n  B');
  await page.waitForTimeout(150);
  check(await page.locator('.mmm-svg g[data-id]').count() === 4, 'mind-map-maker: editing the outline redraws');
  await page.selectOption('.mmm-mode', 'tree'); await page.waitForTimeout(150);
  check(await page.locator('.mmm-svg g[data-id]').count() === 4, 'mind-map-maker: tree layout keeps all ideas');
  await page.click('.mmm-svg text:text-is("A")'); await page.waitForTimeout(100);
  await page.click('.mmm-fold'); await page.waitForTimeout(100);
  check(await page.locator('.mmm-svg g[data-id]').count() === 3, 'mind-map-maker: collapsing hides a branch');
  await page.fill('.mmm-name', 'C'); await page.click('.mmm-adds'); await page.waitForTimeout(100);
  check((await page.inputValue('.mmm-text')).includes('  C'), 'mind-map-maker: add next to it writes to the outline');
};
