// #T2218 Fluid instabilities
export const path = '/science/fluid-instabilities/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/fluid-instabilities/`); await page.waitForTimeout(1200);
  const t = (c) => page.textContent('.fi ' + c), wait = () => page.waitForTimeout(900);
  check((await t('.fi-big')).includes('29.5 mm') && (await t('.fi-facts')).includes('17 mm'), 'fluid-instabilities: default water-over-air Rayleigh-Taylor shows the 29.5 mm fastest and 17 mm cutoff wavelengths');
  await page.selectOption('.fi .fi-kind', 'rb'); await page.waitForTimeout(2500);
  check((await t('.fi-big')).includes('Ra_c = 1707.76'), 'fluid-instabilities: rigid-rigid Rayleigh-Benard gives 1707.76');
  await page.selectOption('.fi .fi-rb-t', 'free'); await page.selectOption('.fi .fi-rb-b', 'free'); await page.waitForTimeout(3000);
  check((await t('.fi-big')).includes('Ra_c = 657.51'), 'fluid-instabilities: free-free gives 27 pi^4/4 = 657.51');
  await page.selectOption('.fi .fi-kind', 'tc'); await page.waitForTimeout(2500);
  check((await t('.fi-big')).includes('Re = 118.157'), 'fluid-instabilities: Taylor-Couette eta = 0.875 gives Re_c = 118.157');
  await page.fill('.fi .fi-tc-m', '0.9'); await wait();
  check((await t('.fi-err')).includes('Rayleigh'), 'fluid-instabilities: Rayleigh-stable rotation gives a friendly message');
  await page.selectOption('.fi .fi-kind', 'os'); await page.waitForTimeout(2500);
  check((await t('.fi-big')).includes('0.237526') && (await t('.fi-big')).startsWith('Unstable'), 'fluid-instabilities: Orr-Sommerfeld at Re = 1e4, alpha = 1 gives the unstable TS wave c_r = 0.237526');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.fi .fi-csv')]); const f = OUT + 'fi.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length > 50 && r[0] === 'c_r,c_i', 'fluid-instabilities: spectrum CSV downloads'); }
};
