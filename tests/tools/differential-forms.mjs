// #T1394 Stokes theorems
export const path = '/science/differential-forms/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/differential-forms/`); await page.waitForTimeout(1500);
  const txt = async (s) => (await page.textContent(`.sk ${s}`)).replace(/\s+/g, ' ');
  const g = () => page.evaluate(() => window.__sk.g);
  let v = await g();
  check(Math.abs(v.circ - 2 * Math.PI * 1.69) < 1e-6 && Math.abs(v.curlInt - v.circ) < 1e-4, 'differential-forms: rotation field, circulation = 2 x area = integral of curl');
  check((await txt('.sk-status')).includes("Green's theorem holds"), 'differential-forms: status says the theorem holds');
  await page.selectOption('.sk .sk-ex', { label: 'Broken: the vortex (−y, x)/(x²+y²)' }); await page.waitForTimeout(500);
  v = await g();
  check(Math.abs(v.circ - 2 * Math.PI) < 1e-6 && Math.abs(v.curlInt) < 1e-4, 'differential-forms: vortex circulation 2 pi but curl integral 0');
  check((await txt('.sk-status')).includes('Hole inside the loop') && (await txt('.sk-exact')).includes('Closed but not exact'), 'differential-forms: hole found and closed-not-exact reported');
  await page.evaluate(() => { window.__sk.loop = { kind: 'circle', cx: 2, cy: 0, r: 0.8 }; }); await page.waitForTimeout(300);
  check((await txt('.sk-status')).includes("Green's theorem holds"), 'differential-forms: moving the loop off the origin makes the sides agree');
  await page.selectOption('.sk .sk-ex', { label: 'Broken: a field with a jump (0, sign x)' }); await page.waitForTimeout(500);
  v = await g();
  check(Math.abs(v.circ - 4) < 1e-6 && Math.abs(v.curlInt) < 1e-6 && (await txt('.sk-status')).includes('disagree'), 'differential-forms: jump field circulation 4, numerical curl 0');
  await page.fill('.sk .sk-p', 'q+1'); await page.waitForTimeout(600);
  check((await txt('.sk-err')).includes('"q"') && !(await page.textContent('.sk')).includes('NaN'), 'differential-forms: unknown letter gives a friendly message');
  await page.fill('.sk .sk-p3', 'y'); await page.fill('.sk .sk-q3', 'z'); await page.fill('.sk .sk-r3', 'x'); await page.waitForTimeout(600);
  check((await txt('.sk-facts3')).includes('7.06858') && (await txt('.sk-note3')).includes('All three agree'), 'differential-forms: 3D hemisphere, a = 1.5: -pi a^2 = -7.06858');
};
