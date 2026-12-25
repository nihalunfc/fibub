// #T2110 CMB acoustic peaks
export const path = '/science/cmb-acoustic-peaks/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/cmb-acoustic-peaks/`);
  const big = () => page.textContent('.cap .cap-big'), wait = async (re) => { await page.waitForFunction((s) => new RegExp(s).test(document.querySelector('.cap .cap-big')?.textContent ?? ''), re, { timeout: 60000 }); };
  await wait('First peak at ℓ ≈ 2[0-4]\\d');
  { const t = await page.textContent('.cap .cap-facts'); check(/1\.04[01]/.test(t) && /30[0-4]/.test(t) && /1090|1089/.test(t), 'cmb-acoustic-peaks: default shows 100 theta_* = 1.041, l_A near 302 and z_* near 1090'); }
  { const t = await page.textContent('.cap .cap-peaks'); check(/peak 1/.test(t) && /peak 2/.test(t) && /trough 1/.test(t), 'cmb-acoustic-peaks: peaks and troughs listed'); }
  check(await page.isVisible('.cap .cap-f1'), 'cmb-acoustic-peaks: spectrum plot shows');
  await page.selectOption('.cap .cap-pre', 'highb'); await wait('First peak at ℓ ≈ 2[3-4]\\d'); // more baryons move the peak up in l
  { const t = await page.textContent('.cap .cap-facts'); check(/1\.02/.test(t) && /30[7-9]/.test(t), 'cmb-acoustic-peaks: more baryons gives 100 theta_* near 1.02 and l_A near 308'); }
  await page.fill('.cap .cap-ombh2', '0.5'); await page.waitForTimeout(1200);
  check((await page.textContent('.cap .cap-err')).includes('baryon'), 'cmb-acoustic-peaks: a silly baryon density gives a friendly message');
  await page.selectOption('.cap .cap-pre', 'planck'); await wait('First peak at ℓ ≈ 2[0-4]\\d');
  await page.fill('.cap .cap-data', 'l, D, err\n220, 5800, 120\n540, 2500, 60\n810, 2500, 60'); await page.waitForTimeout(600);
  check(/χ² = /.test(await page.textContent('.cap .cap-fit')), 'cmb-acoustic-peaks: a pasted spectrum gives a chi-squared');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.cap .cap-csv')]); const f = OUT + 'cmb.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length > 1000 && r[0].startsWith('l,Dl_uK2'), 'cmb-acoustic-peaks: CSV download'); }
};
