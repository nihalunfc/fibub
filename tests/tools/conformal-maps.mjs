// #T1340 Conformal maps
export const path = '/science/conformal-maps/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/conformal-maps/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(s)) || '').trim();
  // tap the z-plane picture; Moebius keeps angle 90
  const box = await page.locator('.cm-c1').boundingBox();
  await page.locator('.cm-c1').click({ position: { x: box.width * 0.62, y: box.height * 0.4 } }); await page.waitForTimeout(300);
  check((await txt('.cm-out')).includes('90') && (await txt('.cm-out')).includes('Angle preserved'), `conformal-maps: Moebius keeps 90 degrees (${(await txt('.cm-out')).slice(0, 90)})`);
  // z^2 at origin doubles angle: tap near the centre
  await page.selectOption('.cm-map', 'sq'); await page.waitForTimeout(300);
  await page.locator('.cm-c1').click({ position: { x: box.width * 0.5, y: box.height * 0.5 } }); await page.waitForTimeout(300);
  check((await txt('.cm-out')).includes('critical point'), `conformal-maps: z^2 at 0 is a critical point (${(await txt('.cm-out')).slice(0, 90)})`);
  // broken: stretch
  await page.selectOption('.cm-map', 'stretch'); await page.waitForTimeout(300);
  await page.locator('.cm-c1').click({ position: { x: box.width * 0.7, y: box.height * 0.3 } }); await page.waitForTimeout(300);
  check((await txt('.cm-out')).includes('not conformal'), 'conformal-maps: x + 2iy is flagged not conformal');
  // bad custom formula
  await page.selectOption('.cm-map', 'custom'); await page.fill('.cm-f', 'foo(z'); await page.waitForTimeout(300);
  check((await page.locator('.cm-err').isVisible()) && !(await txt('.cm')).includes('NaN'), 'conformal-maps: bad formula gives a message');
  // airfoil
  await page.click('[data-m="foil"]'); await page.waitForTimeout(600); await page.selectOption('.cm-fex', 'cam5'); await page.waitForTimeout(500);
  const o = await txt('.cm-out');
  check(o.includes('122.83') && o.includes('7523') && o.includes('1.218'), `conformal-maps: cambered airfoil Gamma 122.83, L 7523, CL 1.218 (${o.slice(0, 120)})`);
  await page.selectOption('.cm-fex', 'plate'); await page.waitForTimeout(500);
  check((await txt('.cm-out')).includes('0.5476'), 'conformal-maps: flat plate CL = 2 pi sin 5 = 0.5476');
  await page.selectOption('.cm-fex', 'nocirc'); await page.waitForTimeout(500);
  check((await txt('.cm-out')).includes('does not enclose'), 'conformal-maps: circle missing the origin is flagged');
  // polygon
  await page.click('[data-m="sc"]'); await page.waitForTimeout(1500);
  check((await txt('.cm-out')).includes('K(k)') && !(await txt('.cm')).includes('NaN'), 'conformal-maps: rectangle map shows K and K prime');
  await page.selectOption('.cm-sex', 'tri'); await page.waitForTimeout(1500);
  check((await txt('.cm-out')).includes('5.2999') && (await txt('.cm-out')).includes('Riemann'), 'conformal-maps: triangle side 5.2999');
  await page.screenshot({ path: `${OUT}conformal-maps.png`, fullPage: true });
};
