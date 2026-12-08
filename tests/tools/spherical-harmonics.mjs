// #T1394 Spherical harmonics
export const path = '/science/spherical-harmonics/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/spherical-harmonics/`); await page.waitForSelector('.shc .sh-out:not([hidden])', { timeout: 30000 });
  const t = (c) => page.textContent('.shc ' + c), wait = () => page.waitForTimeout(900);
  check((await t('.sh-big')).includes('coefficients up to l = 48') && await page.isVisible('.shc .sh-f1') && await page.isVisible('.shc .sh-f2') && await page.isVisible('.shc .sh-f3'), 'sphharm: default Gaussian bump with three figures');
  await page.selectOption('.shc .sh-pre', '0'); await wait();
  { const row = (await t('.sh-t tbody tr')).replace(/\s+/g, ' '); check(row.startsWith('4') && row.includes('0.70711'), `sphharm: Y(4,3) gives one stored coefficient of size 1/sqrt 2 (${row})`); check((await t('.sh-checks')).includes('Round trip'), 'sphharm: round trip check'); }
  await page.selectOption('.shc .sh-pre', '4'); await wait();
  check((await t('.sh-checks')).includes('ratio to the input'), 'sphharm: random map reports recovered C_l');
  await page.fill('.shc .sh-b', '40'); await page.fill('.shc .sh-a', '25'); await wait();
  check((await t('.sh-checks')).includes('Wigner D'), 'sphharm: rotation check shown');
  await page.selectOption('.shc .sh-pre', '6'); await wait();
  check((await t('.sh-big')).includes('coefficients up to l = 8'), 'sphharm: pasted 18 x 36 grid');
  await page.selectOption('.shc .sh-src', 'fn'); await page.fill('.shc .sh-fn', 'cos(theta'); await wait();
  check((await t('.sh-err')).startsWith('Formula:') && !(await t('.sh-err')).includes('NaN'), 'sphharm: bad formula message');
  await page.fill('.shc .sh-fn', 'sqrt(z)'); await wait();
  check((await t('.sh-err')).includes('not a number'), 'sphharm: function giving NaN is explained');
  await page.fill('.shc .sh-fn', 'z*z'); await page.fill('.shc .sh-lmax', '300'); await wait();
  check((await t('.sh-err')).includes('between 1 and 200'), 'sphharm: lmax limit message');
  await page.fill('.shc .sh-lmax', '8'); await wait();
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.shc .sh-csv')]); const f = OUT + 'alm.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length === 1 + 45 && r[0] === 'l,m,re,im', 'sphharm: a_lm CSV (45 rows for lmax 8)'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.shc .dl button[data-f=pdf]')]); check((await d.suggestedFilename()) === 'spherical-harmonics.pdf', 'sphharm: PDF report'); }
};
