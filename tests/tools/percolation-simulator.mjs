// #T1316 Percolation simulator
export const path = '/science/percolation-simulator/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/percolation-simulator/`, { timeout: 180000 });
  const t = (c) => page.textContent('.pcs ' + c);
  await page.waitForSelector('.pcs .pc-out:not([hidden])', { timeout: 120000 }); await page.waitForTimeout(500);
  const m = (await t('.pc-big')).match(/p_c = ([0-9.]+)/);
  check(m && Math.abs(Number(m[1]) - 0.5) < 0.02, 'percolation: default square bond example finds p_c near 1/2 (' + (m && m[1]) + ')');
  await page.selectOption('.pcs .pc-pre', '4'); await page.waitForFunction(() => document.querySelector('.pcs .pc-big')?.textContent.includes('Honeycomb'), null, { timeout: 120000 });
  const m2 = (await t('.pc-big')).match(/p_c = ([0-9.]+)/); check(m2 && Math.abs(Number(m2[1]) - 0.6527) < 0.025, 'percolation: honeycomb bond finds p_c near 0.6527 (' + (m2 && m2[1]) + ')');
  await page.fill('.pcs .pc-Ls', '2, 16'); await page.click('.pcs .pc-run'); await page.waitForTimeout(800);
  check((await t('.pc-err')).includes('at least 4'), 'percolation: a tiny size gives a friendly message');
  await page.fill('.pcs .pc-Ls', '16, 32'); await page.fill('.pcs .pc-L', '64'); await page.click('.pcs .pc-snap'); await page.waitForSelector('.pcs .pc-sout:not([hidden])', { timeout: 60000 });
  check((await t('.pc-sfacts')).includes('Largest cluster'), 'percolation: cluster picture and statistics appear');
  // mass-radius fractal dimension at p_c (added 2026-12-08)
  await page.fill('.pcs .pc-L', '256'); await page.fill('.pcs .pc-ns', '40'); await page.click('.pcs .pc-snap'); await page.waitForFunction(() => document.querySelector('.pcs .pc-sfacts')?.textContent.includes('radii 4 to 16'), null, { timeout: 90000 });
  { const f = (await t('.pc-sfacts')).replace(/\s+/g, ' '), mm = f.match(/Fractal dimension \(mass-radius\) ?([0-9.]+)/); check(!!mm && Math.abs(+mm[1] - 1.896) < 0.05 && /91\/48/.test(f), 'percolation: mass-radius fractal dimension at the default p is near 91/48 (' + (mm && mm[1]) + ')'); }
  await page.fill('.pcs .pc-p', '0.2'); await page.click('.pcs .pc-snap'); await page.waitForFunction(() => /no spanning cluster in any run/i.test(document.querySelector('.pcs .pc-sfacts')?.textContent ?? ''), null, { timeout: 90000 });
  check(true, 'percolation: far below p_c the mass-radius estimate gives a friendly message, not NaN');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.pcs .pc-csv')]); const f = OUT + 'pc.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').startsWith('p,'), 'percolation: CSV download'); }
};
