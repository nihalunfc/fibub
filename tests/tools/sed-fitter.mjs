// #T2013 SED fitter
export const path = '/science/sed-fitter/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/sed-fitter/`); await page.waitForTimeout(3000);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  const T = async () => Number((await txt('.sf-read')).match(/T = ([\d.]+)/)[1]);
  const t0 = await T(); check(Math.abs(t0 - 25) < 3 && (await txt('.sf-res')).includes('Dust mass'), `sed-fitter: default synthetic galaxy recovers T near 25 K (${await txt('.sf-read')})`);
  check((await txt('.sf-der')).includes('q_IR') && (await txt('.sf-der')).includes('L_IR (8'), 'sed-fitter: derived table has L_IR and q_IR');
  const px = await page.evaluate(() => { const c = document.querySelector('.sf-cv'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] !== d[0] || d[i + 1] !== d[1]) n++; return n; }); check(px > 1500, `sed-fitter: plot drawn (${px})`);
  await page.selectOption('.sf-ex', '1'); await page.waitForTimeout(1200);
  check(Math.abs(await T() - 35) < 8, `sed-fitter: z = 2 example fits near 35 K (${await txt('.sf-read')})`);
  await page.selectOption('.sf-ex', '3'); await page.waitForTimeout(1200);
  check(Math.abs(await T() - 37.9) < 1 && (await txt('.sf-res')).includes('No degrees of freedom') && !(await txt('.sf')).includes('NaN'), `sed-fitter: published two-band case gives T = 37.9 K with no degrees of freedom (${await txt('.sf-read')})`);
  // change redshift changes the answer
  await page.fill('.sf-z', '2.5'); await page.waitForTimeout(1000);
  check((await txt('.sf-read')) !== '' && !(await txt('.sf')).includes('NaN'), 'sed-fitter: changing z updates without NaN');
  // edge: too few points
  await page.fill('.sf-data', '100 1 0.1'); await page.waitForTimeout(800);
  check(await page.locator('.sf-err').isVisible() && (await txt('.sf-err')).includes('at least 2'), `sed-fitter: one point gives a friendly message (${await txt('.sf-err')})`);
  await page.fill('.sf-data', 'abc def'); await page.waitForTimeout(800);
  check(await page.locator('.sf-err').isVisible(), 'sed-fitter: text instead of numbers gives a message');
  await page.selectOption('.sf-ex', '0'); await page.waitForTimeout(1200);
  await page.fill('.sf-z', '-1'); await page.waitForTimeout(800); check(await page.locator('.sf-err').isVisible(), 'sed-fitter: negative redshift gives a message');
  await page.fill('.sf-z', '0.02'); await page.waitForTimeout(1000);
  const dl = page.waitForEvent('download'); await page.click('.sf-csv'); check((await dl).suggestedFilename().endsWith('.csv'), 'sed-fitter: CSV downloads');
  const dl2 = page.waitForEvent('download'); await page.click('.sf-png'); check((await dl2).suggestedFilename().endsWith('.png'), 'sed-fitter: PNG downloads');
  await page.screenshot({ path: OUT + 'sed-fitter-375.png', fullPage: true });
};
