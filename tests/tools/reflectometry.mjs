// #T1821 X-ray reflectometry
export const path = '/science/reflectometry/';
export default async ({ page, check, BASE, OUT, readFileSync, writeFileSync }) => {
  await page.goto(`${BASE}/science/reflectometry/`); await page.waitForTimeout(3000);
  const t = (c) => page.textContent('.rfc ' + c), wait = (n = 700) => page.waitForTimeout(n);
  await page.waitForFunction(() => /Fit finished/.test(document.querySelector('.rfc .rf-status')?.textContent || ''), null, { timeout: 60000 });
  check((await t('.rf-parse')).startsWith('150 usable points'), 'refl: example data read');
  { const m = (await t('.rf-tab')).match(/Polymer\s*([\d.]+)/); check(m && Math.abs(+m[1] - 312) < 4 && (await t('.rf-big')).includes('χ²/dof'), `refl: example fit finds the 312 Å film (${m && m[1]})`); }
  check((await t('.rf-facts')).includes('Critical wavevector Qc0.03176') && await page.isVisible('.rfc .rf-fig1') && await page.isVisible('.rfc .rf-fig2') && await page.isVisible('.rfc .rf-fig3'), 'refl: critical Q and three figures');
  await page.click('.rfc .rf-scan'); await wait(1500);
  check(/Strongest thicknesses/.test(await t('.rf-scanout')), 'refl: thickness scan');
  check((await t('.rf-sld')).includes('3.474') , 'refl: SLD of silica');
  await page.selectOption('.rfc .rf-preset', 'nits'); await wait();
  check((await page.locator('.rfc .rf-stack tbody tr').count()) === 12 && (await t('.rf-facts')).includes('1000 Å'), 'refl: multilayer preset has 10 layers');
  await page.click('.rfc .rf-add'); await wait();
  check((await page.locator('.rfc .rf-stack tbody tr').count()) === 13, 'refl: add a layer');
  await page.fill('.rfc [data-k="L0.d"]', '-4'); await wait();
  check((await t('.rf-err')).includes('thickness must be'), 'refl: bad thickness gives a message');
  await page.selectOption('.rfc .rf-preset', 'si'); await wait();
  check((await t('.rf-facts')).includes('Critical wavevector Qc0.0102'), 'refl: bare silicon critical edge');
  await page.fill('.rfc .rf-in', 'tth R\n1 1\n2 0.9\n3 0.01'); await page.selectOption('.rfc .rf-qm', 'tth'); await wait();
  check((await t('.rf-parse')).startsWith('3 usable points'), 'refl: 2θ data converted with the wavelength');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.rfc .rf-csv2')]); const f = OUT + 'rf.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').startsWith('z_A,SLD'), 'refl: SLD profile CSV download'); }
};
