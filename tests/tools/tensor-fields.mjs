// #T1285 Tensor fields
export const path = '/science/tensor-fields/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/tensor-fields/`); await page.waitForTimeout(800);
  const txt = async (s) => (await page.textContent(s)).replace(/\s+/g, ' ').trim();
  // Pure shear: tap the middle, T = [[0, 1], [1, 0]], eigenvalues 1 and -1 at 45 and 135 degrees
  await page.selectOption('.tf-ex', 'shear'); await page.waitForTimeout(500);
  await page.locator('.tf-cv').scrollIntoViewIfNeeded(); const box = await page.locator('.tf-cv').boundingBox();
  await page.mouse.click(box.x + box.width / 2 + 3, box.y + box.height / 2 + 3); await page.waitForTimeout(400);
  const r = await txt('.tf-read');
  check(r.includes('Eigenvalues 1 (direction 45°)') && r.includes('-1 (direction 135°)'), 'tensor-fields: pure shear [[0,1],[1,0]] has eigenvalues 1 and -1 at 45 and 135 degrees');
  // Wedge and trisector have one degenerate point each with index +1/2 and -1/2
  await page.selectOption('.tf-ex', 'wedge'); await page.waitForTimeout(1400);
  check((await txt('.tf-dt')).includes('wedge') && (await txt('.tf-dt')).includes('+0.5'), 'tensor-fields: [[x,y],[y,-x]] has a wedge of index +0.5 at the origin');
  await page.selectOption('.tf-ex', 'trisector'); await page.waitForTimeout(1400);
  check((await txt('.tf-dt')).includes('trisector') && (await txt('.tf-dt')).includes('-0.5'), 'tensor-fields: [[x,-y],[-y,-x]] has a trisector of index -0.5');
  await page.selectOption('.tf-ex', 'hesswild'); await page.waitForTimeout(1400);
  check((await txt('.tf-dt')).includes('trisector'), 'tensor-fields: Hessian of the monkey saddle has a trisector');
  // Mercator: isotropic everywhere
  await page.selectOption('.tf-ex', 'mercator'); await page.waitForTimeout(1400);
  check((await txt('.tf-dn')).includes('Every point here is degenerate'), 'tensor-fields: Mercator tensor is a multiple of the identity everywhere (circles)');
  // Kirsch: stress concentration 3s at the hole; the page shows it at a tapped point close to the hole's top
  await page.selectOption('.tf-ex', 'kirsch'); await page.waitForTimeout(500);
  check((await page.locator('.tf-par').count()) === 2 && (await page.inputValue('.tf-help')).includes('srr'), 'tensor-fields: Kirsch shows two sliders (s and a) and its helper lines');
  // Bad formula: message, no NaN on screen
  await page.fill('.tf-f[data-i="0"]', '1/');
  check((await page.locator('.tf-err').isVisible()) && !(await page.textContent('.tf')).includes('NaN'), 'tensor-fields: broken formula gives a message, no NaN');
  // Helper used before it is defined
  await page.fill('.tf-f[data-i="0"]', 'srr'); await page.fill('.tf-help', 'srr = qq*2\nqq = 3');
  check((await txt('.tf-err')).includes('defined further down'), 'tensor-fields: helper used before it is defined is explained');
};
