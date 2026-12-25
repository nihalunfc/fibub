// #T1397 Modular forms
export const path = '/science/modular-forms/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/modular-forms/`); await page.waitForTimeout(2500);
  const txt = async (s) => ((await page.textContent(s)) || '').trim();
  let o = await txt('.mf-out');
  check(o.includes('744') && o.includes('196884'), 'modular-forms: j q-expansion shows 744 and 196884');
  await page.selectOption('.mf-ex', 'delta'); await page.waitForTimeout(1200);
  check((await txt('.mf-out')).includes('252') && (await txt('.mf-out')).includes('1472'), 'modular-forms: Delta shows tau(n) 252 and -1472');
  // tap at tau = i: with the default view x in [-1.6,1.6], y in [-0.1,3.1]: i is at u=0.5, v=(3.0)/3.2
  await page.selectOption('.mf-ex', 'j'); await page.waitForTimeout(1500);
  await page.locator('.mf-cv').scrollIntoViewIfNeeded(); const b = await page.locator('.mf-cv').boundingBox();
  await page.mouse.click(b.x + b.width * 0.5, b.y + b.height * (3.1 - 1) / 3.2); await page.waitForTimeout(600);
  const r = await txt('.mf-read'); check(/17(27|28)\.|1728/.test(r) || /1727|1728/.test(r), 'modular-forms: tapping i gives j near 1728 (' + r.slice(0, 70) + ')');
  // bad matrix
  await page.fill('.mf-ma', '2'); await page.waitForTimeout(300);
  check(await page.locator('.mf-err').isVisible(), 'modular-forms: det not 1 gives a message');
  await page.fill('.mf-ma', '1'); await page.click('[data-op=S]'); await page.waitForTimeout(500);
  check((await page.inputValue('.mf-mb')) === '-1' && (await page.inputValue('.mf-mc')) === '1', 'modular-forms: S gives the matrix 0 -1 1 0');
  await page.selectOption('.mf-ex', 'naive'); await page.waitForTimeout(1500);
  check((await txt('.mf-out')).includes('natural boundary') && !(await txt('.mf')).includes('NaN'), 'modular-forms: broken example explains the boundary');
  await page.selectOption('.mf-view', 'disk'); await page.waitForTimeout(1200);
  check(!(await txt('.mf')).includes('NaN'), 'modular-forms: disk view');
};
