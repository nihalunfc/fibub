// #T1393 Ricci flow
export const path = '/science/ricci-flow/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/ricci-flow/`); await page.waitForTimeout(1500);
  const txt = async (s) => (await page.textContent(`.rf ${s}`)).replace(/\s+/g, ' ');
  check((await txt('.rf-status')).includes('Embedded') && (await txt('.rf-facts')).includes('Turning number1'), 'ricci-flow: circle is embedded with turning number 1');
  await page.waitForTimeout(2500);
  const r = await page.evaluate(() => { const c = window.__rf.curve; return c ? c.t : -1; });
  check(r > 0.01, 'ricci-flow: the curve flows (t = ' + r + ')');
  await page.selectOption('.rf .rf-ex', { label: 'Broken: figure eight forms a singularity' }); await page.waitForTimeout(1500);
  check((await txt('.rf-status')).includes('Crosses itself') && (await txt('.rf-note')).includes('0, not 2π'), 'ricci-flow: figure eight flagged as crossing');
  await page.click('.rf .rf-m[data-m=sphere]'); await page.waitForTimeout(2500);
  const gb = await page.evaluate(() => window.__rf.sphere.gaussBonnet());
  check(Math.abs(gb - 4 * Math.PI) < 1e-9, 'ricci-flow: Gauss-Bonnet 4 pi on the surface');
  await page.selectOption('.rf .rf-ex', { label: 'Surface: dumbbell becomes round' }); await page.waitForTimeout(120);
  check((await txt('.rf-status')).includes('Negative curvature'), 'ricci-flow: dumbbell starts with a negative-curvature neck');
  await page.click('.rf .rf-m[data-m=neck]'); await page.waitForTimeout(2500);
  const n = await page.evaluate(() => ({ neck: window.__rf.neck.neck(), wide: window.__rf.neck.widest() }));
  check(n.neck < 0.54 && n.wide > 0.9, 'ricci-flow: neck narrows while the bulges stay wide (' + n.neck.toFixed(3) + ', ' + n.wide.toFixed(2) + ')');
  await page.fill('.rf .rf-p', 'q+1'); await page.waitForTimeout(700);
  check((await txt('.rf-err')).includes('"q"') && !(await page.textContent('.rf')).includes('NaN'), 'ricci-flow: unknown letter gives a friendly message');
};
