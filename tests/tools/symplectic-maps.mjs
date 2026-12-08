// #T2015 Symplectic maps
export const path = '/science/symplectic-maps/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/symplectic-maps/`); await page.waitForTimeout(2500);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  const dots = (sel) => page.evaluate((s) => { const c = document.querySelector(s); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] !== d[0] || d[i + 1] !== d[1] || d[i + 2] !== d[2]) n++; return n; }, sel);
  check((await dots('.sm-c1')) > 2000, `symplectic-maps: portrait is drawn at load (${await dots('.sm-c1')} marked pixels)`);
  check((await txt('.sm-read')).includes('regular') && (await txt('.sm-read2')).includes('det J'), `symplectic-maps: orbit readout with area check (${(await txt('.sm-read')).slice(0, 120)})`);
  // click adds an orbit
  const before = await txt('.sm-cnt'); await page.locator('.sm-c1').click({ position: { x: 150, y: 150 } }); await page.waitForTimeout(300);
  check((await txt('.sm-cnt')) !== before, `symplectic-maps: tapping adds an orbit (${before} -> ${await txt('.sm-cnt')})`);
  // preset change: K = 6.5 example, golden critical
  await page.selectOption('.sm-ex', '1'); await page.waitForTimeout(800);
  check((await page.inputValue('.sm-k')).startsWith('0.97163'), `symplectic-maps: preset sets K = 0.9716 (${await page.inputValue('.sm-k')})`);
  await page.selectOption('.sm-ex', '3'); await page.waitForTimeout(800);
  check((await txt('.sm-read')).includes('chaotic'), `symplectic-maps: K = 2 big sea is chaotic (${(await txt('.sm-read')).slice(0, 100)})`);
  await page.selectOption('.sm-ex', '7'); await page.waitForTimeout(800);
  check(await page.locator('.sm-c2').isVisible(), 'symplectic-maps: 4D map shows two projections');
  await page.selectOption('.sm-ex', '5'); await page.waitForTimeout(800);
  // edge: bad K
  await page.fill('.sm-a', '2'); await page.waitForTimeout(300);
  check((await page.locator('.sm-err').isVisible()) && !(await txt('.sm')).includes('NaN'), 'symplectic-maps: bad input gives a friendly message, no NaN');
  await page.fill('.sm-a', '0.24'); await page.waitForTimeout(300);
  // Greene
  await page.click('.sm-find'); await page.waitForTimeout(600);
  check((await txt('.sm-gt')).includes('0.206959'), `symplectic-maps: Greene residue of 2/3 at K=0.9 (${(await txt('.sm-gt')).slice(0, 160)})`);
  await page.fill('.sm-gq', '500'); await page.click('.sm-find'); await page.waitForTimeout(200);
  check(await page.locator('.sm-gerr').isVisible(), 'symplectic-maps: q too large gives a message');
  // downloads
  const dl = page.waitForEvent('download'); await page.click('.sm-csv'); const d = await dl; check(d.suggestedFilename().endsWith('.csv'), 'symplectic-maps: orbit CSV downloads');
  // integrators table
  check((await txt('.sm-it')).includes('Explicit Euler') && (await txt('.sm-it')).includes('Yoshida') === false, `symplectic-maps: integrator table (${(await txt('.sm-it')).slice(0, 100)})`);
  // diffusion
  await page.fill('.sm-dn', '60'); await page.fill('.sm-ds', '100'); await page.click('.sm-drun');
  for (let i = 0; i < 60; i++) { if ((await txt('.sm-dprog')) === 'Done') break; await page.waitForTimeout(300); }
  check((await txt('.sm-dprog')) === 'Done', 'symplectic-maps: D(K) run finishes');
  await page.screenshot({ path: OUT + 'symplectic-maps-375.png', fullPage: true });
};
