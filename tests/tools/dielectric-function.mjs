// #T1386 Dielectric function
export const path = '/science/dielectric-function/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/dielectric-function/`); await page.waitForTimeout(600);
  const t = (c) => page.textContent('.dfn ' + c);
  check((await t('.df-facts')).includes('ε₁ crosses zero') && (await page.isVisible('.dfn .df-f1')) && (await page.isVisible('.dfn .df-f3')), 'dielectric-function: default metal example shows facts and figures');
  // Drude only: eps1 crosses zero at wp / sqrt(einf) = 4.5 eV
  await page.selectOption('.dfn .df-pre', 'blank'); await page.waitForTimeout(200);
  await page.selectOption('.dfn .df-add', 'drude'); await page.waitForTimeout(200);
  await page.fill('.dfn .df-einf', '4'); await page.fill('.dfn .df-from', '1'); await page.fill('.dfn .df-to', '8'); await page.waitForTimeout(500);
  const rows = await page.$$('.dfn .df-pt tbody tr');
  await (await rows[0].$('input')).fill('9'); await (await rows[1].$('input')).fill('0.02'); await page.waitForTimeout(500);
  const z = await t('.df-facts');
  check(/4\.[45]\d* eV|4\.[45]\d* /.test(z) && z.includes('Plasma frequency'), `dielectric-function: Drude edge at 4.5 eV (${z.slice(0, 120)})`);
  // switch unit to nm converts the range
  await page.selectOption('.dfn .df-unit', 'nm'); await page.waitForTimeout(400);
  check(Math.abs(parseFloat(await page.inputValue('.dfn .df-from')) - 155) < 2, 'dielectric-function: unit switch converts the range (8 eV is 155 nm)');
  await page.selectOption('.dfn .df-unit', 'eV'); await page.waitForTimeout(300);
  // bad input
  await page.fill('.dfn .df-from', '-3'); await page.waitForTimeout(500);
  check((await t('.df-err')).length > 5 && !(await t('.df-err')).includes('NaN'), 'dielectric-function: bad range gives a plain message');
  await page.fill('.dfn .df-from', '1'); await page.waitForTimeout(400);
  // fit: example data from the model, then fit
  await page.selectOption('.dfn .df-kind', 'eps'); await page.click('.dfn .df-ex'); await page.waitForTimeout(300);
  await page.click('.dfn .df-fit'); await page.waitForFunction(() => /RMS/.test(document.querySelector('.dfn .df-fitstat')?.textContent || ''), null, { timeout: 30000 });
  check((await page.$$('.dfn .df-fittab tbody tr')).length >= 2 && await page.isVisible('.dfn .df-f7'), 'dielectric-function: fit gives a parameter table and a figure');
  // Kramers-Kronig
  await page.click('.dfn .df-kex'); await page.waitForTimeout(1500);
  check(await page.isVisible('.dfn .df-f8') && (await t('.df-kfacts')).includes('Phase'), 'dielectric-function: Kramers-Kronig runs on the model reflectance');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.dfn .df-csv')]); const f = OUT + 'dielectric.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r[0].startsWith('E_eV,x_eV,eps1,eps2') && r.length > 100, 'dielectric-function: CSV download'); }
};
