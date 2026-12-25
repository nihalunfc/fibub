// #T1279 3D surfaces
export const path = '/science/surface-plotter/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/surface-plotter/`, { timeout: 120000 }); await page.waitForTimeout(800);
  const facts = async () => (await page.textContent('.sp .sp-facts')) + ' ' + (await page.textContent('.sp .sp-topo'));
  const area = async () => Number((await page.locator('.sp .sp-facts div').filter({ hasText: 'Surface area' }).locator('dd').textContent()).slice(0, 6).match(/[\d.]+/)[0]);
  check(Math.abs((await area()) - 12.55) < 0.05 && (await facts()).includes('Euler characteristic 2'), 'surface-plotter: default sphere r=1 area 12.55 and Euler characteristic 2');
  await page.fill('.sp .sp-par input[inputmode]', '2'); await page.waitForTimeout(400);
  check(Math.abs((await area()) - 50.2) < 0.2, 'surface-plotter: r = 2 gives area about 50.27');
  check((await facts()).includes('Volume33.5') || (await facts()).replace(/\s/g, '').includes('Volume33.'), 'surface-plotter: r = 2 volume about 33.5');
  await page.selectOption('.sp .sp-ex', 'mobius'); await page.waitForTimeout(500);
  check((await facts()).includes('one-sided'), 'surface-plotter: Moebius strip reported one-sided');
  await page.selectOption('.sp .sp-ex', 'torus'); await page.waitForTimeout(500);
  check((await facts()).includes('Euler characteristic 0') && (await facts()).includes('Volume'), 'surface-plotter: torus Euler characteristic 0 with a volume');
  await page.selectOption('.sp .sp-ex', 'klein'); await page.waitForTimeout(500);
  check((await page.textContent('.sp .sp-note')).includes('four dimensions'), 'surface-plotter: Klein bottle explains it needs 4D');
  // implicit typed by hand
  await page.click('.sp [data-m="implicit"]'); await page.waitForTimeout(300);
  await page.fill('.sp .sp-f', 'x^2 + y^2 + z^2 = 4');
  const rs = page.locator('.sp .sp-r'); const vals = ['-3', '3', '-3', '3', '-3', '3'];
  for (let i = 0; i < 6; i++) await rs.nth(i).fill(vals[i]);
  await page.waitForTimeout(1200);
  check((await facts()).includes('Euler characteristic 2'), 'surface-plotter: implicit sphere is closed with Euler characteristic 2');
  await page.fill('.sp .sp-f', 'x^2 + y^2 + z^2 = 0'); await page.waitForTimeout(1000);
  check((await page.textContent('.sp .sp-topo')).includes('no surface'), 'surface-plotter: x2+y2+z2 = 0 says there is no surface');
  await page.fill('.sp .sp-f', 'x^2 + ('); await page.waitForTimeout(900);
  check(await page.isVisible('.sp .sp-err'), 'surface-plotter: broken formula shows a friendly message');
  check(!(await page.textContent('.sp')).includes('NaN'), 'surface-plotter: no NaN on screen');
  // canvas has drawn something and a download works
  await page.selectOption('.sp .sp-ex', 'gyroid'); await page.waitForTimeout(3500);
  const painted = await page.evaluate(() => { const c = document.querySelector('.sp-cv'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4 * 13) if (d[i] !== d[0] || d[i + 1] !== d[1] || d[i + 2] !== d[2]) n++; return n; });
  check(painted > 200, 'surface-plotter: gyroid is painted on the canvas');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.sp .sp-stl')]);
  check(dl.suggestedFilename().endsWith('.stl'), 'surface-plotter: STL download works');
  // ?eq= prefill
  await page.goto(`${BASE}/science/surface-plotter/?eq=z%3Dx%5E2-y%5E2`, { timeout: 120000 }); await page.waitForTimeout(1500);
  check((await page.inputValue('.sp .sp-f')) === 'x^2-y^2' && (await page.getAttribute('.sp [data-m="graph"]', 'aria-pressed')) === 'true', 'surface-plotter: ?eq= opens z = f(x, y) with the formula');
};
