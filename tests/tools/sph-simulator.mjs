// #T1825 SPH simulator
export const path = '/science/sph-simulator/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/sph-simulator/`); await page.waitForTimeout(1500);
  const t = (c) => page.textContent('.sp ' + c), until = async (fn, ms = 60000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await fn()) return true; await page.waitForTimeout(300); } return false; };
  check(await until(async () => /Front at Z\/a = 3\./.test(await t('.sp-big'))), 'sph-simulator: dam break runs on load and the front reaches the far end');
  check((await t('.sp-facts')).includes('Particles') && (await t('.sp-note')).includes('dry-bed'), 'sph-simulator: dam break facts and note');
  await page.fill('.sp .sp-dnw', '2'); await page.waitForTimeout(1200);
  check((await t('.sp-err')).includes('from 4 to 30'), 'sph-simulator: friendly message for too few particles');
  await page.fill('.sp .sp-dnw', '10'); await page.click('.sp .sp-mode button[data-m=sod]');
  check(await until(async () => (await t('.sp-big')).includes('Mean density error 0.00') && (await t('.sp-facts')).includes('Mean velocity error')), 'sph-simulator: Sod tube error against the exact solution');
  await page.click('.sp .sp-mode button[data-m=star]');
  check(await until(async () => (await t('.sp-big')).includes('Central density is 9') && (await t('.sp-facts')).includes('Virial ratio')), 'sph-simulator: star settles near the Lane-Emden density');
  check((await t('.sp-facts')).includes('3.2899'), 'sph-simulator: Lane-Emden central density ratio 3.2899 for n = 1');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.sp .sp-csv')]); const f = OUT + 'sp.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r[0] === 'r,rho,rho_LaneEmden' && r.length > 100, 'sph-simulator: CSV download'); }
};
