// #T1504 Orbit determination
export const path = '/science/orbit-determination/';
export default async ({ page, check, OUT, BASE, readFileSync, writeFileSync }) => {
  await page.goto(`${BASE}/science/orbit-determination/`); await page.waitForTimeout(1500);
  const t = (c) => page.textContent('.odc ' + c), wait = () => page.waitForTimeout(900);
  check((await t('.od-big')).startsWith('a = 1.3500 AU, e = 0.4200, i = 8.500°'), 'orbit-det: default NEO recovered (a, e, i)');
  check((await t('.od-sub')).includes('8 observations') && (await t('.od-sub')).includes('10 degrees of freedom'), 'orbit-det: counts observations and dof');
  check(await page.isVisible('.odc .od-f1') && await page.isVisible('.odc .od-f2') && (await t('.od-cmp')).includes('Gauss') && (await t('.od-cmp')).includes('True (preset)'), 'orbit-det: plots and comparison table');
  await page.selectOption('.odc .od-pre', '1'); await wait();
  check((await t('.od-big')).includes('a = 1.35') && (await t('.od-big')).includes('rms residual 0.2'), 'orbit-det: noisy preset gives rms near the noise');
  check((await t('.od-el')).includes('±'), 'orbit-det: elements have uncertainties');
  await page.selectOption('.odc .od-pre', '3'); await wait();
  check((await t('.od-big')).includes('e = 0.97') || (await t('.od-big')).includes('e = 0.969'), 'orbit-det: comet preset');
  await page.selectOption('.odc .od-view', '3d'); await page.fill('.odc .od-az', '120'); await wait();
  check(await page.isVisible('.odc .od-az'), 'orbit-det: 3D view shows the turn slider');
  await page.fill('.odc .od-in', '2026-12-08 04:00:00, 00:11:35.01, +43:04:52.6, G96\n2026-12-09 04:00:00, 00:23:02.4, +42:43:00.2, G96'); await wait();
  check((await t('.od-err')).includes('at least 3'), 'orbit-det: two observations message');
  await page.fill('.odc .od-in', '2026-12-08 04:00:00, 00:11:35.01, +43:04:52.6, G96\nnonsense\n2026-12-10 04:00:00, 00:23:02.4, +42:43:00.2, ZZZ'); await wait();
  check((await t('.od-err')).includes('Line 2') && !(await t('.od-err')).includes('NaN'), 'orbit-det: bad line gives a friendly message');
  await page.selectOption('.odc .od-pre', '2'); await wait();
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.odc .od-csv')]); const f = OUT + 'od.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length === 6 && r[0].startsWith('date_utc'), 'orbit-det: residual CSV (5 rows)'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.odc .od-ecsv')]); const f = OUT + 'od-e.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length === 9, 'orbit-det: ephemeris CSV (8 dates)'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.odc .dl button[data-f=pdf]')]); check((await d.suggestedFilename()) === 'orbit-determination.pdf', 'orbit-det: PDF report'); }
  // wishlist: planetary perturbations and a typed site
  await page.selectOption('.odc .od-pre', '0'); await wait();
  await page.selectOption('.odc .od-pert', 'all'); await page.waitForTimeout(2500);
  check((await t('.od-big')).startsWith('a = 1.3500 AU') && (await t('.od-method')).includes('eight planets') || (await t('.od-method')).includes('all eight planets'), 'orbit-det: fit with all planets still recovers the orbit and says so in the method');
  await page.selectOption('.odc .od-pert', 'none');
  await page.fill('.odc .od-in', '2026-12-08 04:00:00, 00:11:35.01, +43:04:52.6, lon=-110.789 lat=32.4425 alt=2790\n2026-12-08 05:00:00, 00:12:35.01, +43:06:52.6, lon=-110.789 lat=32.4425 alt=2790\n2026-12-09 04:00:00, 00:23:02.4, +42:43:00.2, lon=-110.789 lat=32.4425 alt=2790'); await wait();
  check(!(await t('.od-err')).includes('Line') , 'orbit-det: observations with a typed lon/lat/alt site are accepted');
};
