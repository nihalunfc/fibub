// #T1660 Galactic orbits
export const path = '/science/galactic-orbits/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  const R = '.goc ', t = (c) => page.textContent(R + c), wait = () => page.waitForTimeout(450);
  await page.goto(`${BASE}/science/galactic-orbits/`); await page.waitForTimeout(1200);
  check((await t('.go-big')).startsWith('Orbit between 7.92 and 9.17 kpc from the centre, up to 0.110 kpc'), 'galactic: Sun-like orbit shows its extent');
  { const f = await t('.go-facts'); check(f.includes('0.0729') && f.includes('κ = 36.88, ν = 74.95') && f.includes('6.567 kpc km/s') && f.includes('1857.9'), 'galactic: eccentricity, epicycle frequencies and actions'); }
  check(await page.isVisible(R + '.go-f1') && await page.isVisible(R + '.go-f2') && await page.isVisible(R + '.go-f3'), 'galactic: orbit and rotation-curve figures');
  { const tab = await t('.go-tab'); check(tab.includes('220') && tab.includes('Bulge share'), 'galactic: rotation curve table with the three parts'); }
  await page.selectOption(R + '.go-pre', '3'); await wait();
  check((await page.inputValue(R + '.go-vT')) === '40' && /above the plane/.test(await t('.go-big')) && !(await t('.go-big')).includes('0.110 kpc'), 'galactic: halo star example changes the orbit');
  await page.selectOption(R + '.go-pre', '6'); await wait();
  { const R0 = Number(await page.inputValue(R + '.go-R')); check(R0 > 7.7 && R0 < 7.8 && await page.isVisible(R + '.go-sky'), 'galactic: sky position converted to Galactocentric R'); }
  await page.selectOption(R + '.go-pot', 'kepler'); await page.selectOption(R + '.go-pre', '5'); await wait();
  check((await t('.go-facts')).includes('κ = ' ) && Math.abs(Number((await t('.go-big')).match(/between ([\d.]+) and ([\d.]+)/)[1]) - 8) < 0.01, 'galactic: circular orbit in a point-mass potential stays at 8 kpc');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click(R + '.go-csv')]); const f = OUT + 'go.csv'; await d.saveAs(f); const rows = readFileSync(f, 'utf8').trim().split('\n'); check(rows[0].startsWith('t_Gyr,x_kpc') && rows.length > 500, 'galactic: orbit CSV'); }
  await page.fill(R + '.go-T', '0'); await wait();
  check((await t('.go-err')).includes('between 0 and 20 Gyr'), 'galactic: bad time message');
  await page.fill(R + '.go-T', '2'); await page.fill(R + '.go-v0', 'abc'); await wait();
  check((await t('.go-err')).includes('Type a number'), 'galactic: not a number message');
};
